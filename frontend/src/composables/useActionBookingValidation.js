/**
 * @module composables/useActionBookingValidation
 * Booking action validation.
 */
import { useValidation } from '@/composables/useValidation';
import { required, maxLength } from '@/utils/validators';

/**
 * Validation for the booking action modal: `reasonDropdown` is required; `reasonText` is required only when `role === 'admin'` and the dropdown is `'Others'`, max 255 chars.
 * @returns {object}
 */
export function useActionBookingValidation(role, formData) {
    const rules = {
        reasonDropdown: [
            v => required(v, 'Reason')
        ],
        reasonText: [
            v => {
                if (role === 'admin' && formData.reasonDropdown === 'Others') {
                    return required(v, 'Specific Reason')
                }
                return { valid: true, message: '' }
            },
            v => maxLength(v, 255, 'Specific Reason')
        ]
    }

    return useValidation(rules)
}