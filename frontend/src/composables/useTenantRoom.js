/**
 * @module composables/useTenantRoom
 * Tenant room facade.
 */
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';
import { useTenantRoomStore } from '@/stores/tenantRoomStore';

/**
 * Wrap `useTenantRoomStore` for tenant/public room views.
 * @returns {object}
 */
export function useTenantRoom() {
    const tenantRoomStore = useTenantRoomStore();
    const router = useRouter();

    const {
        rooms,
        isFetching,
        isFetchingDetail,
        totalCount,
        error
    } = storeToRefs(tenantRoomStore);

    /**
     * Navigate to the `tenant-room-detail` route.
     *
     * @param {number|string} id - Room id.
     * @returns {void}
     */
    function navigateToDetail(id) {
        router.push({ name: 'tenant-room-detail', params: { id } });
    }

    return {
        rooms,
        isFetching,
        isFetchingDetail,
        totalCount,
        error,

        getRoomById: tenantRoomStore.getRoomById,
        fetchTenantRooms: tenantRoomStore.fetchTenantRooms,
        fetchTenantRoomById: tenantRoomStore.fetchTenantRoomById,

        navigateToDetail
    };
}
