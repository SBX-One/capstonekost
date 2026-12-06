/**
 * @module composables/useTenantBooking
 * Tenant booking facade.
 */
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';
import { useTenantBookingStore } from '@/stores/tenantBookingStore';

/**
 * Wrap `useTenantBookingStore` for tenant booking views.
 * @returns {object}
 */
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

    /**
     * Navigate to the `tenant-room-detail` route for a booked room.
     *
     * @param {number|string} roomId
     * @returns {void}
     */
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