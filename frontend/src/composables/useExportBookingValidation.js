/**
 * @module composables/useExportBookingValidation
 * Booking export validation.
 */
import { useValidation } from '@/composables/useValidation'
import { oneOf, optionalPositiveInteger, createDateRangeRules } from '@/utils/validators'

export const BOOKING_EXPORT_STATUS_OPTIONS = Object.freeze([
    { label: 'Pending', value: 'pending' },
    { label: 'Approved', value: 'approved' },
    { label: 'Active', value: 'active' },
    { label: 'Completed', value: 'completed' },
    { label: 'Cancelled', value: 'cancelled' },
    { label: 'Rejected', value: 'rejected' },
]);

const BOOKING_EXPORT_STATUSES = BOOKING_EXPORT_STATUS_OPTIONS.map(option => option.value);

/**
 * Validation for the booking export form.
 * @returns {object}
 */
export function useExportBookingValidation(formData) {
    const rules = {
        ...createDateRangeRules(formData),
        status: [
            oneOf(BOOKING_EXPORT_STATUSES, 'Invalid booking status filter.', { optionalAll: true })
        ],
        rooms: [
            v => optionalPositiveInteger(v, 'Room')
        ]
    }

    return useValidation(rules)
}