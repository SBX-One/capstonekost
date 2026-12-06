/**
 * @module composables/useRoomValidation
 * Room form validation.
 */
import { useValidation } from '@/composables/useValidation'
import { required, isNumeric, minValue, maxLength, validateFileArray } from '@/utils/validators'
import { formatRupiah } from '@/utils/formatters'

/**
 * Validation rules for the room form (name, type, floor, price >= Rp50.000, overview, description, rules, facilities, images). When `isEdit` is true the primary image is not required; images are always limited to 4 files of 2MB.
 * @returns {object}
 */
export function useRoomValidation(isEdit = false) {

    const rules = {
        name: [
            v => required(v, 'Room Name'),
            v => maxLength(v, 255, 'Room Name')
        ],
        room_type: [
            v => required(v, 'Room Type')
        ],
        floor: [
            v => required(v, 'Floor'),
            v => isNumeric(v, 'Floor')
        ],
        price: [
            v => required(v, 'Price'),
            v => isNumeric(v, 'Price'),
            v => {
                const result = minValue(v, 50000, 'Price')

                if (!result.valid) {
                    return {
                        valid: false,
                        message: `Price must be at least ${formatRupiah(50000)}.`
                    }
                }
                return result
            }
        ],
        overview: [
            v => required(v, 'Overview'),
            v => maxLength(v, 500, 'Overview')
        ],
        description: [
            v => required(v, 'Description'),
            v => maxLength(v, 1000, 'Description')
        ],
        rules: [
            v => required(v, 'Rules')
        ],
        facilities: [
            v => required(v, 'Facilities')
        ],
        images: isEdit ? [
            v => validateFileArray(v, 4, 2, 'Room Image')
        ] : [
            v => required(v ? v[0] : null, 'Primary Room Image is required'),
            v => validateFileArray(v, 4, 2, 'Room Image')
        ]
    }

    return useValidation(rules)
}