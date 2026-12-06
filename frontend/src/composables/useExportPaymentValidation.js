/**
 * @module composables/useExportPaymentValidation
 * Payment export validation.
 */
import { useValidation } from '@/composables/useValidation'
import { oneOf, optionalPositiveInteger, createDateRangeRules } from '@/utils/validators'

export const PAYMENT_EXPORT_STATUS_OPTIONS = Object.freeze([
    { label: 'Unpaid', value: 'unpaid' },
    { label: 'Partially Paid', value: 'partially paid' },
    { label: 'Paid', value: 'paid' },
]);

const PAYMENT_EXPORT_STATUSES = PAYMENT_EXPORT_STATUS_OPTIONS.map(option => option.value);

/**
 * Validation for the payment export form.
 * @returns {object}
 */
export function useExportPaymentValidation(formData) {
    const rules = {
        ...createDateRangeRules(formData),
        status: [
            oneOf(PAYMENT_EXPORT_STATUSES, 'Invalid payment status filter.', { optionalAll: true })
        ],
        room_id: [
            v => optionalPositiveInteger(v, 'Room')
        ]
    }

    return useValidation(rules)
}