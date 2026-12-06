<script setup>
import PageHeader from '@/components/common/PageHeader.vue';
import ErrorBanner from '@/components/common/ErrorBanner.vue';
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useRoom } from '@/composables/useRoom';
import { useExportRoomValidation, ROOM_EXPORT_STATUS_OPTIONS } from '@/composables/useExportRoomValidation';
import { useRoomMeta } from '@/composables/useRoomMeta';
import { useRoomFilter } from '@/composables/useRoomFilter';
import { usePagination } from '@/composables/usePagination';

import BaseButton from '@/components/common/BaseButton.vue';
import RoomFilterBar from '@/components/rooms/RoomFilterBar.vue';
import RoomTable from '@/components/rooms/RoomTable.vue';
import RoomDetailDrawer from '@/components/rooms/RoomDetailDrawer.vue';
import AppPagination from '@/components/common/AppPagination.vue';
import AppConfirmModal from '@/components/common/AppConfirmModal.vue';
import AppSuccessModal from '@/components/common/AppSuccessModal.vue';
import AppExportModal from '@/components/common/AppExportModal.vue';

const ROOM_EXPORT_STATUS_FILTER_OPTIONS = Object.freeze([
    { label: 'All Rooms Status', value: '' },
    ...ROOM_EXPORT_STATUS_OPTIONS,
]);

function scrollToTop() {
    const scrollContainer = document.querySelector('main') || document.querySelector('.overflow-y-auto') || document.documentElement;

    scrollContainer.scrollTo({
        top: 0,
        behavior: 'smooth',
    });
}

const router = useRouter();

const {
    rooms,
    isFetching,
    isFetchingDetail,
    isExporting,
    error,
    validationErrors,
    totalCount,
    fetchRooms,
    fetchRoomDetail,
    deleteRoom,
    exportRooms,
    clearError,
    clearValidationErrors,
    navigateToCreate,
    navigateToEdit,
} = useRoom();

const { roomTypes, floors, isMetaFetching, fetchRoomMeta } = useRoomMeta();

const { currentPage, perPage, setPage, resetPage } = usePagination(10, newPage => {
    loadRooms(newPage);
    setTimeout(() => {
        scrollToTop();
    }, 50);
});

const { search, roomType, floor, minPrice, maxPrice, status, resetFilters, getCleanParams } = useRoomFilter(() => {
    resetPage();
    loadRooms(1);
});

const isFiltered = computed(() => Boolean(search.value?.trim() || roomType.value || floor.value || minPrice.value || maxPrice.value || status.value));

const totalPages = computed(() => {
    return Math.ceil(totalCount.value / perPage.value) || 1;
});

const selectedRoomIds = ref([]);
const isDeleteModalOpen = ref(false);
const roomToDelete = ref(null);
const isBulkDelete = ref(false);
const isExportModalOpen = ref(false);

const isDrawerOpen = ref(false);
const selectedRoomDetail = ref({});

const isSuccessModalOpen = ref(false);
const successModalTitle = ref('Success!');
const successModalMessage = ref('Action completed successfully.');

const roomTypeFilterOptions = computed(() => [{ label: 'All Rooms Type', value: '' }, ...roomTypes.value]);

const floorFilterOptions = computed(() => [{ label: 'All Floors', value: '' }, ...floors.value]);

const exportModalFilters = computed(() => [
    {
        key: 'room_status',
        label: 'Rooms Status',
        placeholder: 'All Rooms Status',
        options: ROOM_EXPORT_STATUS_FILTER_OPTIONS,
    },
    {
        key: 'room_type',
        label: 'Rooms Type',
        placeholder: isMetaFetching.value ? 'Loading room types...' : 'All Rooms Type',
        options: roomTypeFilterOptions.value,
        disabled: isMetaFetching.value,
    },
    {
        key: 'floors',
        label: 'Floors',
        placeholder: isMetaFetching.value ? 'Loading floors...' : 'All Floors',
        options: floorFilterOptions.value,
        disabled: isMetaFetching.value,
    },
]);

async function loadRooms(page = currentPage.value) {
    const params = {
        page,
        limit: perPage.value,
        ...getCleanParams(),
    };
    await fetchRooms(page, params);
}

async function handleView(room) {
    if (!room?.id) return;

    clearError();
    selectedRoomDetail.value = { room, booking_record: [] };
    isDrawerOpen.value = true;

    const detail = await fetchRoomDetail(room.id);
    if (detail === undefined || !isDrawerOpen.value) return;

    if (detail) {
        selectedRoomDetail.value = detail;
    }
}

function handleCloseDrawer() {
    isDrawerOpen.value = false;
    clearError();
}

function handleDrawerEdit(room) {
    isDrawerOpen.value = false;
    if (room?.id) {
        navigateToEdit(room.id);
    }
}

function handleDrawerViewComplaints(complaint) {
    const complaintId = Number(complaint?.id);
    isDrawerOpen.value = false;
    if (Number.isInteger(complaintId) && complaintId > 0) {
        router.push({ name: 'admin-complaints', query: { complaint: complaintId } });
    } else {
        router.push({ name: 'admin-complaints' });
    }
}

function handleEdit(room) {
    navigateToEdit(room.id);
}

function handleDeleteClick(room = null) {
    if (room) {
        roomToDelete.value = room;
        isBulkDelete.value = false;
    } else {
        roomToDelete.value = null;
        isBulkDelete.value = true;
    }
    isDeleteModalOpen.value = true;
}

async function confirmDeleteRoom() {
    const deletedIds = isBulkDelete.value ? [...selectedRoomIds.value] : [roomToDelete.value?.id].filter(Boolean);
    const wasLastItemOnPage = rooms.value.length === deletedIds.length;

    let deletedCount;
    let success;
    if (isBulkDelete.value) {
        if (selectedRoomIds.value.length === 0) return;
        deletedCount = selectedRoomIds.value.length;
        success = await deleteRoom(selectedRoomIds.value);
    } else {
        if (!roomToDelete.value) return;
        deletedCount = 1;
        success = await deleteRoom(roomToDelete.value.id);
    }

    isDeleteModalOpen.value = false;

    if (success) {
        const activeDrawerRoomId = selectedRoomDetail.value?.room?.id ?? selectedRoomDetail.value?.id;
        if (isDrawerOpen.value && activeDrawerRoomId && deletedIds.includes(activeDrawerRoomId)) {
            isDrawerOpen.value = false;
        }

        const roomText = deletedCount > 1 ? 'rooms' : 'room';
        successModalTitle.value = 'Success!';
        successModalMessage.value = isBulkDelete.value ? `${deletedCount} ${roomText} have been deleted.` : `Room ${roomToDelete.value?.name || ''} deleted successfully.`;
        isSuccessModalOpen.value = true;

        selectedRoomIds.value = [];

        let targetPage = currentPage.value;
        if (wasLastItemOnPage && targetPage > 1) {
            targetPage -= 1;
        }

        if (targetPage !== currentPage.value) {
            setPage(targetPage, totalCount.value);
        } else {
            await loadRooms(targetPage);
        }
    }

    roomToDelete.value = null;
    isBulkDelete.value = false;
}

function handleOpenExportModal() {
    clearError();
    clearValidationErrors();
    isExportModalOpen.value = true;
    fetchRoomMeta();
}

function handleCloseExportModal() {
    isExportModalOpen.value = false;
    clearError();
    clearValidationErrors();
}

async function handleExportSubmit(filterParams) {
    const result = await exportRooms(filterParams);
    if (!result) return;

    if (result.blob instanceof Blob) {
        const blobUrl = URL.createObjectURL(result.blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = result.filename || 'rooms.csv';
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(blobUrl);
    }

    handleCloseExportModal();
}

onMounted(() => {
    loadRooms(currentPage.value);
});

</script>

<template>
    <div class="w-full min-w-0 min-h-full">
        <PageHeader title="Room List" subtitle="Manage your Room.">
            <template #actions>
                    <BaseButton v-if="selectedRoomIds.length > 0" variant="destructive" size="md" @click="handleDeleteClick(null)">
                        <template #icon-left>
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                                <path
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                />
                            </svg>
                        </template>
                        Delete Selected ({{ selectedRoomIds.length }})
                    </BaseButton>

                    <BaseButton variant="secondary" size="md" @click="handleOpenExportModal">
                        <template #icon-left>
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
                            </svg>
                        </template>
                        Export Data
                    </BaseButton>

                    <BaseButton variant="primary" size="md" @click="navigateToCreate">
                        <template #icon-left>
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"></path>
                            </svg>
                        </template>
                        Add Room
                    </BaseButton>
            </template>
        </PageHeader>

        <div class="mb-6">
            <RoomFilterBar v-model:room-type="roomType" v-model:floor="floor" v-model:min-price="minPrice" v-model:max-price="maxPrice" v-model:status="status" @reset="resetFilters" />
        </div>

        <ErrorBanner v-if="error && !isExportModalOpen && !isDrawerOpen" :message="error" retryable @retry="loadRooms()" />

        <div v-reveal class="mb-8">
            <div class="overflow-hidden">
            <RoomTable :rooms="rooms" :is-fetching="isFetching" :is-filtered="isFiltered" v-model:selected-room-ids="selectedRoomIds" @view="handleView" @edit="handleEdit" @delete="handleDeleteClick" @add="navigateToCreate" @reset-filters="resetFilters" />
        </div>
        </div>

        <div v-if="totalCount > 0" class="flex flex-col mobile:flex-row items-center justify-between gap-200">
            <p class="text-body-sm text-text-secondary pl-2">
                Showing page <span class="font-semibold text-text-primary">{{ currentPage }}</span> of <span class="font-semibold text-text-primary">{{ totalPages }}</span> (<span
                    class="font-semibold text-text-primary"
                    >{{ totalCount }}</span
                >
                total rooms)
            </p>
            <AppPagination v-model="currentPage" :total-pages="totalPages" />
        </div>

        <RoomDetailDrawer
            :is-open="isDrawerOpen"
            :room-detail="selectedRoomDetail"
            :is-loading="isFetchingDetail"
            :error="error"
            @close="handleCloseDrawer"
            @edit="handleDrawerEdit"
            @view-complaints="handleDrawerViewComplaints"
        />

        <AppConfirmModal
            :is-open="isDeleteModalOpen"
            title="Delete Room?"
            :message="
                isBulkDelete
                    ? `Are you sure you want to delete ${selectedRoomIds.length} selected rooms? This action cannot be undone.`
                    : `Are you sure you want to delete room ${roomToDelete?.name || ''}? This action cannot be undone.`
            "
            confirm-text="Delete"
            cancel-text="Cancel"
            @close="isDeleteModalOpen = false"
            @confirm="confirmDeleteRoom"
        />

        <AppSuccessModal :is-open="isSuccessModalOpen" :title="successModalTitle" :message="successModalMessage" @close="isSuccessModalOpen = false" />

        <AppExportModal
            :is-open="isExportModalOpen"
            title="Export Rooms Data"
            subtitle="Select the room data you want to export."
            :show-date-range="false"
            :filters="exportModalFilters"
            :validator="useExportRoomValidation"
            :is-exporting="isExporting"
            :error="error"
            :validation-errors="validationErrors"
            @close="handleCloseExportModal"
            @submit="handleExportSubmit"
            @clear-error="clearError"
        />
    </div>
</template>
