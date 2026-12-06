/**
 * @module composables/useExportRoomValidation
 * Room export validation.
 */
import { useValidation } from '@/composables/useValidation'
import { oneOf, optionalPositiveInteger } from '@/utils/validators'

export const ROOM_EXPORT_STATUS_OPTIONS = Object.freeze([
    { label: 'Available', value: 'available' },
    { label: 'Occupied', value: 'occupied' },
]);

const ROOM_EXPORT_STATUSES = ROOM_EXPORT_STATUS_OPTIONS.map(option => option.value);

/**
 * Validation for the room export form.
 * @returns {object}
 */
export function useExportRoomValidation() {
    const rules = {
        room_status: [
            oneOf(ROOM_EXPORT_STATUSES, 'Invalid room status filter.', { optionalAll: true })
        ],
        room_type: [
            v => optionalPositiveInteger(v, 'Room Type')
        ],
        floors: [
            v => optionalPositiveInteger(v, 'Floor')
        ]
    }

    return useValidation(rules)
}