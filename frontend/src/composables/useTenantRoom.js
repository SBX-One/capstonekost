import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';
import { useTenantRoomStore } from '@/stores/tenantRoomStore';

export function useTenantRoom() {
    const tenantRoomStore = useTenantRoomStore();
    const router = useRouter();

    const {
        rooms,
        isFetching,
        isFetchingDetail,
        totalCount
    } = storeToRefs(tenantRoomStore);

    function navigateToDetail(id) {
        router.push({ name: 'tenant-room-detail', params: { id } });
    }

    return {
        rooms,
        isFetching,
        isFetchingDetail,
        totalCount,

        getRoomById: tenantRoomStore.getRoomById,
        fetchTenantRooms: tenantRoomStore.fetchTenantRooms,
        fetchTenantRoomById: tenantRoomStore.fetchTenantRoomById,

        navigateToDetail
    };
}
