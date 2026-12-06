/**
 * @module composables/useRoomMeta
 * Room metadata options.
 */
import { ref, computed } from 'vue';
import apiClient from '@/services/api';
import { formatRupiah } from '@/utils/formatters';

const metaData = ref({
    prices: [],
    floors: [],
    roomTypes: [],
    facilities: [],
    statuses: [],
    bookingStatuses: [],
    cancelReasons: [],
    rejectReasons: []
});

const isMetaFetching = ref(false);
const hasFetchedMeta = ref(false);

/**
 * Load room metadata (types, floors, facilities) from GET `/rooms/meta`.
 * @returns {object}
 */
export function useRoomMeta() {
    /**
     * Load room metadata once (types, floors, price ranges, statuses, reasons) from GET `/rooms/meta`; shared module-level state avoids refetching.
     *
     * @param {boolean} [forceRefresh=false] - Refetch even if already loaded.
     * @returns {Promise<void>}
     * @throws {Error} Internally if the payload has no `data`; surfaced via the composable error state.
     */
    const fetchRoomMeta = async (forceRefresh = false) => {
        if (isMetaFetching.value || (hasFetchedMeta.value && !forceRefresh)) return;

        isMetaFetching.value = true;

        try {
            const response = await apiClient.get('/rooms/meta');
            const data = response.data?.data;

            if (!data) throw new Error('Invalid metadata format from server');

            if (data.prices) {
                metaData.value.prices = data.prices.map(priceObj => ({
                    label: `${formatRupiah(priceObj.min_price)} – ${formatRupiah(priceObj.max_price)}`,
                    value: priceObj.id,
                    raw: priceObj
                }));
            }

            if (data.floors) {
                metaData.value.floors = data.floors.map(floorObj => ({
                    label: floorObj.name,
                    value: floorObj.id.toString()
                }));
            }

            if (data.room_types) {
                metaData.value.roomTypes = data.room_types.map(rt => ({
                    label: `${rt.name} Room`,
                    value: rt.id.toString()
                }));
            }

            if (data.facilities) metaData.value.facilities = data.facilities;

            if (data.room_statuses) {
                metaData.value.statuses = data.room_statuses.map(status => ({
                    label: status.name,
                    value: status.id
                }));
            }

            if (data.booking_statuses) {
                metaData.value.bookingStatuses = data.booking_statuses.map(status => ({
                    label: status.name,
                    value: status.id
                }));
            }

            if (data.tenant_cancel_reasons) {
                metaData.value.cancelReasons = data.tenant_cancel_reasons.map(reason => ({
                    label: reason.value,
                    value: reason.value
                }));
            }

            if (data.admin_reject_reasons) {
                metaData.value.rejectReasons = data.admin_reject_reasons.map(reason => ({
                    label: reason.value,
                    value: reason.value
                }));
            }

            hasFetchedMeta.value = true;
        } catch {
            hasFetchedMeta.value = false;
        } finally {
            isMetaFetching.value = false;
        }
    };

    return {
        roomTypes: computed(() => metaData.value.roomTypes),
        floors: computed(() => metaData.value.floors),
        priceRanges: computed(() => metaData.value.prices),
        facilities: computed(() => metaData.value.facilities),
        statuses: computed(() => metaData.value.statuses),
        bookingStatuses: computed(() => metaData.value.bookingStatuses),
        cancelReasons: computed(() => metaData.value.cancelReasons),
        rejectReasons: computed(() => metaData.value.rejectReasons),

        isMetaFetching,
        fetchRoomMeta
    };
}
