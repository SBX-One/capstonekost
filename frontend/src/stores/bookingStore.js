/**
 * @module stores/bookingStore
 * Admin booking store.
 */
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import apiClient from '@/services/api';
import {
    getValidNumericIds,
    cloneRaw,
    extractValidationErrors,
    parseBlobJsonError,
    parseExportError,
    extractFilenameFromHeader,
    normalizeExportStatus,
    unwrapList,
    evictOldestCacheEntry,
} from '@/stores/helpers';

/**
 * Pinia store (id `booking`) for admin bookings (`/admin/bookings*`, `/admin/rooms/bookings/*`).
 *
 * @returns {object} Store with `bookings`, `isFetching`, `isMutating`, `isExporting`, `error`, `validationErrors`, `totalCount` and actions.
 */
export const useBookingStore = defineStore('booking', () => {
    let controller = null
    let detailController = null

    const bookingsMap = ref(new Map())
    const isFetching = ref(false)
    const isFetchingDetail = ref(false)
    const isMutating = ref(false)
    const isExporting = ref(false)
    const error = ref(null)
    const validationErrors = ref({})
    const totalCount = ref(0)

    const listCache = new Map()
    const bookingDetails = ref(new Map())

    /** Getter: bookings as an array (insertion order of `bookingsMap`). */
    const bookings = computed(() => Array.from(bookingsMap.value.values()))

    /**
     * Fetch a page of bookings from GET `/admin/bookings`.
     *
     * @param {number} page
     * @param {object} [params]
     * @returns {Promise<void>}
     */
    async function fetchBookings(page, params = {}) {
        const effectivePage = parseInt(page || params.page, 10) || 1
        const limit = parseInt(params.limit, 10) || 10

        const cacheKey = `page-${effectivePage}-limit-${limit}-search-${params.search || ''}-status-${params.status || ''}`

        if (listCache.has(cacheKey)) {
            const cached = listCache.get(cacheKey)
            const newMap = new Map()

            cached.list.forEach((booking) => {
                if (booking && booking.id) {
                    newMap.set(booking.id, booking)
                }
            })

            bookingsMap.value = newMap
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
            }

            const cleanParams = Object.fromEntries(
                Object.entries(rawParams).filter(([, value]) => value !== '' && value !== undefined && value !== null)
            )

            const response = await apiClient.get('/admin/bookings', {
                params: cleanParams,
                signal: currentController.signal,
            })

            const responseData = response.data
            const rawList = unwrapList(responseData)

            const newMap = new Map()
            rawList.forEach((booking) => {
                if (booking && booking.id) {
                    newMap.set(booking.id, booking)
                }
            })

            bookingsMap.value = newMap

            const metaTotal = responseData.meta?.total ?? response.headers?.['x-total-count']
            totalCount.value = metaTotal !== undefined ? parseInt(metaTotal, 10) : rawList.length

            evictOldestCacheEntry(listCache)

            if (rawList.length > 0) {
                listCache.set(cacheKey, {
                    list: rawList,
                    total: totalCount.value,
                })
            }

        } catch (err) {
            if (apiClient.isCancel?.(err) || err.name === 'CanceledError') {
                return
            }
            error.value = err.response?.data?.message || 'Failed to fetch bookings data'
        } finally {
            if (controller === currentController) {
                isFetching.value = false
            }
        }
    }

    /**
     * Fetch booking details from GET `/admin/bookings/detail`.
     *
     * @param {number|string|Array<number|string>} payloadIds
     * @returns {Promise<*>}
     */
    async function fetchBookingDetails(payloadIds) {
        const validNumericIds = getValidNumericIds(payloadIds)

        if (validNumericIds.length === 0) {
            error.value = 'Invalid booking ID(s) provided'
            return []
        }

        const missingIds = validNumericIds.filter(id => !bookingDetails.value.has(id))

        if (missingIds.length > 0) {
            detailController?.abort()
            const currentController = new AbortController()
            detailController = currentController

            isFetchingDetail.value = true
            error.value = null

            try {
                const response = await apiClient.get('/admin/bookings/detail', {
                    params: { id: missingIds },
                    signal: currentController.signal,
                })

                const responseData = response.data
                const fetchedList = unwrapList(responseData)

                const nextDetailsMap = new Map(bookingDetails.value)

                fetchedList.forEach(item => {
                    const detailData = item.booking_record ? item : (item.data || item)

                    if (detailData && detailData.booking_record && detailData.booking_record.id) {
                        const bookingId = detailData.booking_record.id

                        if (nextDetailsMap.size >= 50 && !nextDetailsMap.has(bookingId)) {
                            evictOldestCacheEntry(nextDetailsMap)
                        }

                        nextDetailsMap.set(bookingId, cloneRaw(detailData))
                    }
                })

                bookingDetails.value = nextDetailsMap
            } catch (err) {
                if (apiClient.isCancel?.(err) || err.name === 'CanceledError') {
                    return validNumericIds
                        .map(id => bookingDetails.value.get(id))
                        .filter(Boolean);
                }
                error.value = err.response?.data?.message || 'Failed to fetch booking details'
            } finally {
                if (detailController === currentController) {
                    isFetchingDetail.value = false
                }
            }
        }

        return validNumericIds
            .map(id => bookingDetails.value.get(id))
            .filter(Boolean)
    }

    /**
     * Approve bookings via POST `/admin/rooms/bookings/approve`.
     *
     * @param {number|string|Array<number|string>} payloadIds
     * @returns {Promise<boolean>}
     */
    async function approveBookings(payloadIds) {
        const validNumericIds = getValidNumericIds(payloadIds)

        if (validNumericIds.length === 0) {
            const isMultiple = Array.isArray(payloadIds) && payloadIds.length > 1
            error.value = `Invalid booking ${isMultiple ? 'IDs' : 'ID'} provided`
            return false
        }

        if (isMutating.value) return false
        isMutating.value = true
        error.value = null
        validationErrors.value = {}

        const backupBookings = []
        const backupDetails = []

        validNumericIds.forEach(id => {
            if (bookingsMap.value.has(id)) {
                backupBookings.push(cloneRaw(bookingsMap.value.get(id)))
            }
            if (bookingDetails.value.has(id)) {
                backupDetails.push(cloneRaw(bookingDetails.value.get(id)))
            }
        })

        const nextBookingsMap = new Map(bookingsMap.value)
        const nextDetailsMap = new Map(bookingDetails.value)

        validNumericIds.forEach(id => {
            if (nextBookingsMap.has(id)) {
                const clonedBooking = cloneRaw(nextBookingsMap.get(id))
                clonedBooking.booking_records.status = 'approved'
                nextBookingsMap.set(id, clonedBooking)
            }
            if (nextDetailsMap.has(id)) {
                const clonedDetail = cloneRaw(nextDetailsMap.get(id))
                clonedDetail.booking_record.status = 'approved'
                nextDetailsMap.set(id, clonedDetail)
            }
        })

        bookingsMap.value = nextBookingsMap
        bookingDetails.value = nextDetailsMap

        try {
            await apiClient.post('/admin/rooms/bookings/approve', {
                id: validNumericIds
            })
            return true
        } catch (err) {
            const restoredBookingsMap = new Map(bookingsMap.value)
            backupBookings.forEach(booking => restoredBookingsMap.set(booking.id, booking))
            bookingsMap.value = restoredBookingsMap

            const restoredDetailsMap = new Map(bookingDetails.value)
            backupDetails.forEach(detail => restoredDetailsMap.set(detail.booking_record.id, detail))
            bookingDetails.value = restoredDetailsMap

            error.value = err.response?.data?.message || 'Failed to approve bookings.'
            validationErrors.value = extractValidationErrors(err)
            return false
        } finally {
            isMutating.value = false
        }
    }

    /**
     * Reject bookings via POST `/admin/rooms/bookings/reject`.
     *
     * @param {number|string|Array<number|string>} payloadIds
     * @param {string} rejectReason
     * @returns {Promise<boolean>}
     */
    async function rejectBookings(payloadIds, rejectReason) {
        const validNumericIds = getValidNumericIds(payloadIds)

        if (validNumericIds.length === 0) {
            const isMultiple = Array.isArray(payloadIds) && payloadIds.length > 1
            error.value = `Invalid booking ${isMultiple ? 'IDs' : 'ID'} provided`
            return false
        }

        if (!rejectReason || rejectReason.trim() === '') {
            error.value = 'Rejection reason is required'
            return false
        }

        if (isMutating.value) return false
        isMutating.value = true
        error.value = null
        validationErrors.value = {}

        const reasonMap = validNumericIds.reduce((acc, id) => {
            acc[id] = rejectReason;
            return acc;
        }, {});

        const backupBookings = []
        const backupDetails = []

        validNumericIds.forEach(id => {
            if (bookingsMap.value.has(id)) {
                backupBookings.push(cloneRaw(bookingsMap.value.get(id)))
            }
            if (bookingDetails.value.has(id)) {
                backupDetails.push(cloneRaw(bookingDetails.value.get(id)))
            }
        })

        const nextBookingsMap = new Map(bookingsMap.value)
        const nextDetailsMap = new Map(bookingDetails.value)

        validNumericIds.forEach(id => {
            if (nextBookingsMap.has(id)) {
                const clonedBooking = cloneRaw(nextBookingsMap.get(id))
                clonedBooking.booking_records.status = 'rejected'
                nextBookingsMap.set(id, clonedBooking)
            }
            if (nextDetailsMap.has(id)) {
                const clonedDetail = cloneRaw(nextDetailsMap.get(id))
                clonedDetail.booking_record.status = 'rejected'
                nextDetailsMap.set(id, clonedDetail)
            }
        })

        bookingsMap.value = nextBookingsMap
        bookingDetails.value = nextDetailsMap

        try {
            await apiClient.post('/admin/rooms/bookings/reject', {
                id: validNumericIds,
                reason: reasonMap
            })
            return true
        } catch (err) {
            const restoredBookingsMap = new Map(bookingsMap.value)
            backupBookings.forEach(booking => restoredBookingsMap.set(booking.id, booking))
            bookingsMap.value = restoredBookingsMap

            const restoredDetailsMap = new Map(bookingDetails.value)
            backupDetails.forEach(detail => restoredDetailsMap.set(detail.booking_record.id, detail))
            bookingDetails.value = restoredDetailsMap

            error.value = err.response?.data?.message || 'Failed to reject bookings.'
            validationErrors.value = extractValidationErrors(err)
            return false
        } finally {
            isMutating.value = false
        }
    }

    /**
     * Export bookings as CSV via GET `/admin/bookings/export`.
     *
     * @param {object} [params]
     * @returns {Promise<{blob: Blob, filename: string}|null>}
     */
    async function exportBookings(params = {}) {
        if (isExporting.value) return null

        isExporting.value = true
        error.value = null
        validationErrors.value = {}

        try {
            const numericRoomId = getValidNumericIds(params.rooms)[0]
            const rawParams = {
                start_date: params.start_date || undefined,
                end_date: params.end_date || undefined,
                status: normalizeExportStatus(params.status),
                rooms: numericRoomId || undefined,
            }

            const cleanParams = Object.fromEntries(
                Object.entries(rawParams).filter(([, value]) => value !== '' && value !== undefined && value !== null)
            )

            const response = await apiClient.get('/admin/bookings/export', {
                params: cleanParams,
                responseType: 'blob',
            })

            if (response.data instanceof Blob && response.data.type?.includes('application/json')) {
                const parsedError = await parseBlobJsonError(response.data, 'Failed to export booking records.')
                error.value = parsedError.message
                validationErrors.value = parsedError.fields
                return null
            }

            const filename = extractFilenameFromHeader(
                response.headers?.['content-disposition'],
                'bookings.csv'
            )

            return {
                blob: response.data,
                filename,
            }
        } catch (err) {
            const parsedError = await parseExportError(err, 'Failed to export booking records.')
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
        bookings,
        isFetching,
        isMutating,
        isExporting,
        error,
        validationErrors,
        totalCount,

        fetchBookings,
        fetchBookingDetails,
        approveBookings,
        rejectBookings,
        exportBookings,
        clearError,
        clearValidationErrors
    }
})