/**
 * @module stores/roomStore
 * Admin room store.
 */
import { defineStore } from "pinia";
import { ref, computed } from "vue";
import apiClient from "@/services/api";
import { immutableSet } from "@/utils/mapUtils";
import {
    getValidNumericId,
    getValidNumericIds,
    cloneRaw,
    extractValidationErrors,
    parseBlobJsonError,
    parseExportError,
    extractFilenameFromHeader,
    normalizeExportStatus,
    unwrapList,
    unwrapSingleItem,
    evictOldestCacheEntry,
} from "@/stores/helpers";

/**
 * Pinia store (id `room`) for admin room management (`/admin/rooms*`).
 * Keeps rooms in a `Map` (`roomMap`), caches list pages (max 50 entries, cleared on any mutation),
 * and aborts the previous list/detail request before starting a new one.
 *
 * @returns {object} Store with `rooms`, loading flags, `error`, `validationErrors`, `totalCount` and the actions below.
 */
export const useRoomStore = defineStore('room', () => {
    let controller = null
    let detailController = null

    const roomMap = ref(new Map())
    const isFetching = ref(false)
    const isFetchingDetail = ref(false)
    const isMutating = ref(false)
    const isMutatingFacility = ref(false)
    const isExporting = ref(false)
    const error = ref(null)
    const validationErrors = ref({})
    const totalCount = ref(0)
    const cache = new Map()

    /** Getter: rooms as an array (insertion order of `roomMap`). */
    const rooms = computed(() => Array.from(roomMap.value.values()))

    /**
     * Drop cached list pages (and detail data where kept) so the next fetch hits the API. Called after every mutation.
     *
     * @returns {void}
     */
    function clearCache() {
        cache.clear()
    }

    /**
     * Fetch a page of rooms from GET `/admin/rooms` (served from cache on repeat params).
     *
     * @param {number} page - 1-based page.
     * @param {object} [params] - `limit`, `search`, `status`, `room_type`, `floor`, `min_price`, `max_price`, `facilities`.
     * @returns {Promise<void>}
     */
    async function fetchRooms(page, params = {}) {
        const effectivePage = parseInt(page || params.page, 10) || 1
        const limit = parseInt(params.limit, 10) || 10
        const facilitiesKey = Array.isArray(params.facilities)
            ? [...params.facilities].sort().join(',')
            : (params.facilities || '')

        const cacheKey = `page-${effectivePage}-limit-${limit}-search-${params.search || ''}-status-${params.status || ''}-type-${params.room_type || ''}-floor-${params.floor || ''}-min-${params.min_price || ''}-max-${params.max_price || ''}-fac-${facilitiesKey}`

        // Cache hit: restore the page without a request (cache is cleared on every mutation).
        if (cache.has(cacheKey)) {
            const cached = cache.get(cacheKey)
            const newMap = new Map()

            cached.list.forEach((room) => {
                if (room && room.id) {
                    newMap.set(room.id, room)
                }
            })

            roomMap.value = newMap
            totalCount.value = cached.total
            isFetching.value = false
            return
        }

        controller?.abort()
        const currentController = new AbortController()
        controller = currentController

        isFetching.value = true
        error.value = null

        try {
            const rawParams = {
                page: effectivePage,
                per_page: limit,
                search: params.search || undefined,
                status: params.status || undefined,
                room_type: params.room_type || undefined,
                floor: params.floor || undefined,
                min_price: params.min_price || undefined,
                max_price: params.max_price || undefined,
                facilities: params.facilities || undefined,
            }

            const cleanParams = Object.fromEntries(
                Object.entries(rawParams).filter(([, value]) => value !== '' && value !== undefined && value !== null)
            )

            const response = await apiClient.get('/admin/rooms', {
                params: cleanParams,
                signal: currentController.signal,
            })

            const responseData = response.data
            const rawList = unwrapList(responseData)

            const newMap = new Map()
            rawList.forEach((room) => {
                if (room && room.id) {
                    newMap.set(room.id, room)
                }
            })

            roomMap.value = newMap

            const metaTotal = responseData.meta?.total ?? response.headers['x-total-count']
            totalCount.value = metaTotal !== undefined ? parseInt(metaTotal, 10) : rawList.length

            evictOldestCacheEntry(cache)

            // Empty pages are not cached so newly added rooms appear on the next visit.
            if (rawList.length > 0) {
                cache.set(cacheKey, {
                    list: rawList,
                    total: totalCount.value,
                })
            }
        } catch (err) {
            if (apiClient.isCancel?.(err) || err.name === 'CanceledError') {
                return
            }

            error.value = err.response?.data?.message || 'Failed to fetch rooms'
        } finally {
            // Only the latest request may clear the flag; an aborted older request finishing late must not
            // hide the loading state of the newer one.
            if (controller === currentController) {
                isFetching.value = false
            }
        }
    }

    /**
     * Get one room from the map, else GET `/admin/rooms/:id`.
     *
     * @param {number|string} id
     * @returns {Promise<object|null>} Room or `null` (sets `error` on invalid id/failure).
     */
    async function fetchRoomById(id) {
        const numericId = Number(id)
        if (isNaN(numericId) || numericId <= 0) {
            error.value = 'Invalid room ID'
            return null
        }

        if (roomMap.value.has(numericId)) {
            return roomMap.value.get(numericId)
        }

        detailController?.abort()
        const currentController = new AbortController()
        detailController = currentController

        isFetchingDetail.value = true
        error.value = null

        try {
            const response = await apiClient.get(`/admin/rooms/${numericId}`, {
                signal: currentController.signal,
            })
            const roomData = unwrapSingleItem(response.data)

            if (roomData && roomData.id) {
                roomMap.value = immutableSet(roomMap.value, roomData.id, roomData)
            }
            return roomData
        } catch (err) {
            if (apiClient.isCancel?.(err) || err.name === 'CanceledError') {
                return null
            }
            error.value = err.response?.data?.message || 'Failed to fetch room details'
            return null
        } finally {
            if (detailController === currentController) {
                isFetchingDetail.value = false
            }
        }
    }

    /**
     * Normalize the complaint payload of a room detail into `{ id, complaint }` items, dropping empty ones.
     *
     * @param {Array|object|null} raw
     * @returns {Array<{id: number|null, complaint: string}>}
     */
    function normalizeComplaints(raw) {
        const list = Array.isArray(raw) ? raw : raw && typeof raw === 'object' ? [raw] : []
        return list
            .map(item => ({
                id: item?.id ?? null,
                complaint: typeof item?.complaint === 'string' ? item.complaint.trim() : '',
            }))
            .filter(item => item.complaint)
    }

    /**
     * Fetch room detail via GET `/admin/rooms/detail/:id`.
     *
     * @param {number|string} id
     * @returns {Promise<{room: object, booking_record: Array, complaint: Array}|null|undefined>} `undefined` when the request was aborted.
     */
    async function fetchRoomDetail(id) {
        const numericId = getValidNumericId(id)
        if (!numericId) {
            error.value = 'Invalid room ID'
            return null
        }

        detailController?.abort()
        const currentController = new AbortController()
        detailController = currentController

        isFetchingDetail.value = true
        error.value = null

        try {
            const response = await apiClient.get(`/admin/rooms/detail/${numericId}`, {
                signal: currentController.signal,
            })

            const payload = response.data?.data ?? response.data
            if (!payload || typeof payload !== 'object') {
                return null
            }

            const roomData = payload.room || payload
            if (roomData && roomData.id) {
                roomMap.value = immutableSet(roomMap.value, roomData.id, roomData)
            }

            return {
                room: roomData,
                booking_record: payload.booking_record ?? [],
                complaint: normalizeComplaints(payload.complaint),
            }
        } catch (err) {
            if (apiClient.isCancel?.(err) || err.name === 'CanceledError') {
                return undefined
            }

            error.value = err.response?.data?.message || 'Failed to fetch room details'
            return null
        } finally {
            if (detailController === currentController) {
                isFetchingDetail.value = false
            }
        }
    }

    /**
     * Create a room via POST `/admin/rooms/create` (multipart).
     *
     * @param {FormData} roomData
     * @returns {Promise<boolean>} `true` on success; field errors go to `validationErrors`.
     */
    async function createRoom(roomData) {
        if (isMutating.value) return false
        isMutating.value = true
        error.value = null
        validationErrors.value = {}

        try {
            await apiClient.post('/admin/rooms/create', roomData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })

            clearCache()
            return true
        } catch (err) {
            error.value = err.response?.data?.message || 'Failed to add room'
            validationErrors.value = extractValidationErrors(err)
            return false
        } finally {
            isMutating.value = false
        }
    }

    /**
     * Update a room via POST `/admin/rooms/update/:id` (multipart).
     *
     * @param {number|string} id
     * @param {FormData} updatedData
     * @returns {Promise<boolean>}
     */
    async function updateRoom(id, updatedData) {
        const numericId = Number(id)
        if (isNaN(numericId) || numericId <= 0) {
            error.value = 'Invalid room ID'
            return false
        }

        if (isMutating.value) return false
        isMutating.value = true
        error.value = null
        validationErrors.value = {}

        try {
            await apiClient.post(`/admin/rooms/update/${numericId}`, updatedData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })

            clearCache()
            return true
        } catch (err) {
            error.value = err.response?.data?.message || 'Failed to update room'
            validationErrors.value = extractValidationErrors(err)
            return false
        } finally {
            isMutating.value = false
        }
    }

    /**
     * Add a facility via POST `/admin/rooms/facilities/add`.
     *
     * @param {object} facilityData
     * @returns {Promise<boolean>}
     */
    async function addFacility(facilityData) {
        if (isMutatingFacility.value) return false
        isMutatingFacility.value = true
        error.value = null
        validationErrors.value = {}

        try {
            await apiClient.post('/admin/rooms/facilities/add', facilityData)
            clearCache()
            return true
        } catch (err) {
            error.value = err.response?.data?.message || 'Failed to add facility'
            validationErrors.value = extractValidationErrors(err)
            return false
        } finally {
            isMutatingFacility.value = false
        }
    }

    /**
     * Delete rooms via DELETE `/admin/rooms/delete`. Removes them from the map first and restores them on failure.
     *
     * @param {number|string|Array<number|string>} payloadIds
     * @returns {Promise<boolean>}
     */
    async function deleteRoom(payloadIds) {
        const idArray = Array.isArray(payloadIds) ? payloadIds : [payloadIds];
        const validNumericIds = getValidNumericIds(idArray);

        if (validNumericIds.length === 0) {
            const idText = idArray.length > 1 ? 'IDs' : 'ID';
            error.value = `Invalid room ${idText} provided`;
            return false;
        }

        if (isMutating.value) return false
        isMutating.value = true
        error.value = null

        // Optimistic delete: remove rows from the map immediately, keep a clone to restore if the API fails.
        const deletedRoomsBackup = validNumericIds.reduce((acc, id) => {
            if (roomMap.value.has(id)) {
                acc.push(cloneRaw(roomMap.value.get(id)));
            }
            return acc;
        }, []);

        const nextMap = new Map(roomMap.value);
        validNumericIds.forEach(id => nextMap.delete(id));
        roomMap.value = nextMap;

        try {
            await apiClient.delete('/admin/rooms/delete', {
                data: {
                    id: validNumericIds
                }
            });

            totalCount.value = Math.max(0, totalCount.value - validNumericIds.length);
            clearCache()
            return true
        } catch (err) {
            const restoredMap = new Map(roomMap.value);
            deletedRoomsBackup.forEach(room => restoredMap.set(room.id, room));
            roomMap.value = restoredMap;

            const roomText = validNumericIds.length > 1 ? 'rooms' : 'room';
            error.value = err.response?.data?.message || `Failed to delete ${roomText}. Server error.`
            return false
        } finally {
            isMutating.value = false
        }
    }

    /**
     * Export rooms as CSV via GET `/admin/rooms/export` (blob).
     *
     * @param {{room_status?: string, room_type?: number|string, floors?: number|string}} [params]
     * @returns {Promise<{blob: Blob, filename: string}|null>}
     */
    async function exportRooms(params = {}) {
        if (isExporting.value) return null

        isExporting.value = true
        error.value = null
        validationErrors.value = {}

        try {
            const numericRoomType = getValidNumericId(params.room_type)
            const numericFloor = getValidNumericId(params.floors)
            const rawParams = {
                room_status: normalizeExportStatus(params.room_status),
                room_type: numericRoomType || undefined,
                floors: numericFloor || undefined,
            }

            const cleanParams = Object.fromEntries(
                Object.entries(rawParams).filter(([, value]) => value !== '' && value !== undefined && value !== null)
            )

            const response = await apiClient.get('/admin/rooms/export', {
                params: cleanParams,
                responseType: 'blob',
            })

            if (response.data instanceof Blob && response.data.type?.includes('application/json')) {
                const parsedError = await parseBlobJsonError(response.data, 'Failed to export room records.')
                error.value = parsedError.message
                validationErrors.value = parsedError.fields
                return null
            }

            const filename = extractFilenameFromHeader(
                response.headers?.['content-disposition'],
                'rooms.csv'
            )

            return {
                blob: response.data,
                filename,
            }
        } catch (err) {
            const parsedError = await parseExportError(err, 'Failed to export room records.')
            error.value = parsedError.message
            validationErrors.value = parsedError.fields
            return null
        } finally {
            isExporting.value = false
        }
    }

    /**
     * Reset `error`.
     *
     * @returns {void}
     */
    function clearError() {
        error.value = null
    }

    /**
     * Reset `validationErrors`.
     *
     * @returns {void}
     */
    function clearValidationErrors() {
        validationErrors.value = {}
    }

    return {
        rooms,
        isFetching,
        isFetchingDetail,
        isMutating,
        isExporting,
        error,
        validationErrors,
        totalCount,
        fetchRooms,
        fetchRoomById,
        fetchRoomDetail,
        createRoom,
        updateRoom,
        addFacility,
        deleteRoom,
        exportRooms,
        clearError,
        clearValidationErrors,
    }
})