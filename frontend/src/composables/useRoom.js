/**
 * @module composables/useRoom
 * Admin room facade.
 */
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import { useRoomStore } from '@/stores/roomStore'
import { sanitizeExportRoomParams } from '@/utils/sanitizers'

/**
 * Wrap `useRoomStore` for admin room views.
 * @returns {object}
 */
export function useRoom() {
    const roomStore = useRoomStore()
    const router = useRouter()

    const {
        rooms,
        isFetching,
        isFetchingDetail,
        isMutating,
        isExporting,
        error,
        validationErrors,
        totalCount
    } = storeToRefs(roomStore)

    /**
     * Sanitize the filters, then export rooms as CSV.
     *
     * @param {object} [rawParams] - Raw export form values.
     * @returns {Promise<{blob: Blob, filename: string}|null>}
     */
    async function exportRooms(rawParams = {}) {
        const cleanPayload = sanitizeExportRoomParams(rawParams)
        return roomStore.exportRooms(cleanPayload)
    }

    /**
     * Navigate to the `admin-room-add` route.
     *
     * @returns {void}
     */
    function navigateToCreate() {
        router.push({ name: 'admin-room-add' })
    }

    /**
     * Navigate to the `admin-room-edit` route.
     *
     * @param {number|string} id - Room id.
     * @returns {void}
     */
    function navigateToEdit(id) {
        router.push({ name: 'admin-room-edit', params: { id } })
    }

    return {
        rooms,
        isFetching,
        isFetchingDetail,
        isMutating,
        isExporting,
        error,
        validationErrors,
        totalCount,

        fetchRooms: roomStore.fetchRooms,
        fetchRoomById: roomStore.fetchRoomById,
        fetchRoomDetail: roomStore.fetchRoomDetail,
        createRoom: roomStore.createRoom,
        updateRoom: roomStore.updateRoom,
        addFacility: roomStore.addFacility,
        deleteRoom: roomStore.deleteRoom,
        exportRooms,
        clearError: roomStore.clearError,
        clearValidationErrors: roomStore.clearValidationErrors,

        navigateToCreate,
        navigateToEdit
    }
}