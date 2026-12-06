/**
 * @module composables/useIsolatedTenantRooms
 * Local, store-independent tenant room list.
 */
import { ref, computed } from 'vue';
import apiClient from '@/services/api';

/**
 * Fetch tenant rooms from GET `/tenant/rooms` into local state, independent of `useTenantRoomStore` (abortable).
 * @returns {object}
 */
export function useIsolatedTenantRooms() {
    const localRoomMap = ref(new Map());
    const localRooms = computed(() => Array.from(localRoomMap.value.values()));

    const isLocalFetching = ref(false);

    const localCache = new Map();
    let abortController = null;

    /**
     * Fetch a short room list (page 1) into local state, memoized per `limit` and room type; aborts the previous request.
     *
     * @param {{limit?: number, per_page?: number, room_type?: number|string}} [params]
     * @returns {Promise<void>}
     */
    const fetchIsolatedRooms = async (params = {}) => {
        const limit = parseInt(params.limit || params.per_page, 10) || 6;
        const typeId = params.room_type || '';

        const cacheKey = `isolated-limit-${limit}-type-${typeId}`;

        if (localCache.has(cacheKey)) {
            const cached = localCache.get(cacheKey);
            const newMap = new Map();

            cached.list.forEach((room) => {
                if (room && room.id) {
                    newMap.set(room.id, room);
                }
            });

            localRoomMap.value = newMap;
            isLocalFetching.value = false;
            return;
        }

        abortController?.abort();
        const currentController = new AbortController();
        abortController = currentController;

        isLocalFetching.value = true;

        try {
            const rawParams = {
                page: 1,
                per_page: limit,
                room_type: typeId || undefined,
            };

            const cleanParams = Object.fromEntries(
                Object.entries(rawParams).filter(([, value]) => value !== '' && value !== undefined && value !== null)
            );

            const response = await apiClient.get('/tenant/rooms', {
                params: cleanParams,
                signal: currentController.signal,
            });

            const responseData = response.data;
            const rawList = Array.isArray(responseData.data)
                ? responseData.data
                : (Array.isArray(responseData) ? responseData : []);

            const newMap = new Map()
            rawList.forEach((room) => {
                if (room && room.id) {
                    newMap.set(room.id, room)
                }
            })

            localRoomMap.value = newMap;

            if (localCache.size >= 50) {
                const firstKey = localCache.keys().next().value;
                localCache.delete(firstKey);
            }

            if (rawList.length > 0) {
                localCache.set(cacheKey, {
                    list: rawList,
                });
            }
        } catch (err) {
            if (apiClient.isCancel?.(err) || err.name === 'CanceledError') {
                return;
            }
        } finally {
            if (abortController === currentController) {
                isLocalFetching.value = false;
            }
        }
    };

    /**
     * Abort the in-flight local room request, if any.
     *
     * @returns {void}
     */
    const abortIsolatedFetch = () => {
        abortController?.abort();
    };

    return {
        localRooms,
        isLocalFetching,
        fetchIsolatedRooms,
        abortIsolatedFetch
    };
}
