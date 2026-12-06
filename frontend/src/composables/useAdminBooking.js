/**
 * @module composables/useAdminBooking
 * Admin booking facade.
 */
import { storeToRefs } from 'pinia';
import { useBookingStore } from '@/stores/bookingStore';
import { sanitizeExportBookingParams } from '@/utils/sanitizers';

/**
 * Wrap `useBookingStore` for admin views; sanitizes export params before exporting.
 * @returns {object}
 */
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

    /**
     * Sanitize the filters, then export bookings as CSV.
     *
     * @param {object} [rawParams] - Raw export form values.
     * @returns {Promise<{blob: Blob, filename: string}|null>}
     */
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