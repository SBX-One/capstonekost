import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import { useRoomStore } from '@/stores/roomStore'
import { sanitizeExportRoomParams } from '@/utils/sanitizers'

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

    async function exportRooms(rawParams = {}) {
        const cleanPayload = sanitizeExportRoomParams(rawParams)
        return roomStore.exportRooms(cleanPayload)
    }

    function navigateToCreate() {
        router.push({ name: 'admin-room-add' })
    }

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