import { storeToRefs } from 'pinia';
import { useBookingStore } from '@/stores/bookingStore';
import { sanitizeExportBookingParams } from '@/utils/sanitizers';

export function useAdminBooking() {
    const bookingStore = useBookingStore()

    const {
        bookings,
        isFetching,
        isMutating,
        isExporting,
        error,
        validationErrors,
        totalCount
    } = storeToRefs(bookingStore)

    async function exportBookings(rawParams = {}) {
        const cleanPayload = sanitizeExportBookingParams(rawParams)
        return bookingStore.exportBookings(cleanPayload)
    }

    return {
        bookings,
        isFetching,
        isMutating,
        isExporting,
        error,
        validationErrors,
        totalCount,

        fetchBookings: bookingStore.fetchBookings,
        fetchBookingDetails: bookingStore.fetchBookingDetails,
        approveBookings: bookingStore.approveBookings,
        rejectBookings: bookingStore.rejectBookings,
        exportBookings,
        clearError: bookingStore.clearError,
        clearValidationErrors: bookingStore.clearValidationErrors
    }
}