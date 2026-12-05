import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';
import { useTenantBookingStore } from '@/stores/tenantBookingStore';

export function useTenantBooking() {
    const tenantBookingStore = useTenantBookingStore()
    const router = useRouter()

    const {
        recentBooking,
        historyBookings,
        isFetching,
        isMutating,
        error,
        totalCount
    } = storeToRefs(tenantBookingStore)

    function navigateToRoomDetail(roomId) {
        router.push({ name: 'tenant-room-detail', params: { id: roomId } })
    }

    return {
        recentBooking,
        historyBookings,
        isFetching,
        isMutating,
        error,
        totalCount,

        fetchBookings: tenantBookingStore.fetchBookings,
        fetchBookingDetails: tenantBookingStore.fetchBookingDetails,
        submitBooking: tenantBookingStore.submitBooking,
        cancelBooking: tenantBookingStore.cancelBooking,
        clearError: tenantBookingStore.clearError,

        navigateToRoomDetail
    }
}