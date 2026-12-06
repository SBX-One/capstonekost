<script setup>
import PageHeader from '@/components/common/PageHeader.vue';
import ErrorBanner from '@/components/common/ErrorBanner.vue';
import { ref, onMounted, computed } from 'vue';
import { useAdminBooking } from '@/composables/useAdminBooking';
import { useExportBookingValidation, BOOKING_EXPORT_STATUS_OPTIONS } from '@/composables/useExportBookingValidation';
import { useBookingFilter } from '@/composables/useBookingFilter';
import { useRoom } from '@/composables/useRoom';
import { useRoomMeta } from '@/composables/useRoomMeta';
import { usePagination } from '@/composables/usePagination';

import BaseButton from '@/components/common/BaseButton.vue';
import AppPagination from '@/components/common/AppPagination.vue';
import AppExportModal from '@/components/common/AppExportModal.vue';
import AdminBookingFilterBar from '@/components/booking/AdminBookingFilterBar.vue';
import AdminBookingTable from '@/components/booking/AdminBookingTable.vue';
import ActionBookingModal from '@/components/booking/ActionBookingModal.vue';
import BookingSuccessModal from '@/components/booking/BookingSuccessModal.vue';
import BookingDetailDrawer from '@/components/booking/BookingDetailDrawer.vue';

const BOOKING_EXPORT_STATUS_FILTER_OPTIONS = Object.freeze([
    { label: 'All Status', value: '' },
    ...BOOKING_EXPORT_STATUS_OPTIONS,
]);

function scrollToTop() {
    const scrollContainer = document.querySelector('main') || document.querySelector('.overflow-y-auto') || document.documentElement;
    scrollContainer.scrollTo({
        top: 0,
        behavior: 'smooth',
    });
}

const {
    bookings,
    isFetching,
    isMutating,
    isExporting,
    error,
    validationErrors,
    totalCount,
    fetchBookings,
    fetchBookingDetails,
    approveBookings,
    rejectBookings,
    exportBookings,
    clearError,
    clearValidationErrors,
} = useAdminBooking();

const { rooms, isFetching: isFetchingRooms, fetchRooms } = useRoom();
const { bookingStatuses, fetchRoomMeta } = useRoomMeta();

const { currentPage, perPage, resetPage } = usePagination(10, newPage => {
    loadBookings(newPage);
    setTimeout(() => {
        scrollToTop();
    }, 50);
});

const { search, status, getCleanParams } = useBookingFilter(() => {
    resetPage();
    loadBookings(1);
});

const isFiltered = computed(() => Boolean(search.value?.trim() || status.value));

function resetBookingFilters() {
    search.value = '';
    status.value = '';
}

const totalPages = computed(() => Math.ceil(totalCount.value / perPage.value) || 1);
const selectedBookingIds = ref([]);
const hasSelection = computed(() => selectedBookingIds.value.length > 0);
const isFetchingDetails = ref(false);

const isActionModalOpen = ref(false);
const isSuccessModalOpen = ref(false);
const isDrawerOpen = ref(false);
const isExportModalOpen = ref(false);

const currentActionType = ref('');
const selectedDetailsCache = ref([]);
const selectedBookingForDrawer = ref({});

const localUiError = ref('');

const roomFilterOptions = computed(() => [
    { label: 'All Rooms', value: '' },
    ...rooms.value.map(room => ({
        label: room.name || `Room #${room.id}`,
        value: room.id,
    })),
]);

const exportModalFilters = computed(() => [
    {
        key: 'status',
        label: 'Booking Status',
        placeholder: 'All Status',
        options: BOOKING_EXPORT_STATUS_FILTER_OPTIONS,
    },
    {
        key: 'rooms',
        label: 'Rooms',
        placeholder: isFetchingRooms.value ? 'Loading rooms...' : 'All Rooms',
        options: roomFilterOptions.value,
        disabled: isFetchingRooms.value,
    },
]);

async function loadBookings(page = currentPage.value) {
    const params = {
        page,
        limit: perPage.value,
        ...getCleanParams(),
    };
    await fetchBookings(page, params);
}

async function handleView(booking) {
    localUiError.value = '';
    clearError();
    isFetchingDetails.value = true;

    try {
        const details = await fetchBookingDetails([booking.id]);

        if (details && details.length > 0) {
            selectedBookingForDrawer.value = details[0];
            isDrawerOpen.value = true;
        } else {
            localUiError.value = 'Failed to load booking details.';
        }
    } catch (err) {
        console.error('Error fetching details for drawer:', err);
        localUiError.value = err?.response?.data?.message || err.message || 'An unexpected error occurred.';
    } finally {
        isFetchingDetails.value = false;
    }
}

function handleOpenExportModal() {
    localUiError.value = '';
    clearError();
    clearValidationErrors();
    isExportModalOpen.value = true;

    if (rooms.value.length === 0) {
        fetchRooms(1, { limit: 100 });
    }
}

function handleCloseExportModal() {
    isExportModalOpen.value = false;
    clearError();
    clearValidationErrors();
}

async function handleExportSubmit(filterParams) {
    const result = await exportBookings(filterParams);
    if (!result) return;

    if (result.blob instanceof Blob) {
        const blobUrl = URL.createObjectURL(result.blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = result.filename || 'bookings.csv';
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(blobUrl);
    }

    handleCloseExportModal();
}

async function handleAction(actionType, targetIds = selectedBookingIds.value) {
    localUiError.value = '';
    clearError();

    if (!targetIds.length) return;

    const validPendingIds = targetIds.filter(id => {
        const bookingItem = bookings.value.find(b => b.id === id);
        return bookingItem && bookingItem.booking_records?.status === 'pending';
    });

    if (validPendingIds.length === 0) {
        localUiError.value = 'Only bookings with "Pending" status can be approved or rejected.';
        selectedBookingIds.value = [];
        return;
    }

    currentActionType.value = actionType;
    isFetchingDetails.value = true;

    const details = await fetchBookingDetails(validPendingIds);
    selectedDetailsCache.value = details;
    isFetchingDetails.value = false;

    if (actionType === 'reject') {
        isActionModalOpen.value = true;
    } else if (actionType === 'approve') {
        executeAction(actionType, '', false);
    }
}

async function executeAction(actionType, rejectReason = '', isFromDrawer = false) {
    const targetIds = isFromDrawer ? [selectedBookingForDrawer.value.booking_record?.id] : selectedDetailsCache.value.map(item => item.booking_record?.id || item.id);
    let isSuccess = false;

    if (actionType === 'reject') {
        isSuccess = await rejectBookings(targetIds, rejectReason);
    } else if (actionType === 'approve') {
        isSuccess = await approveBookings(targetIds);
    }

    if (isSuccess) {
        selectedBookingIds.value = [];
        isActionModalOpen.value = false;
        isDrawerOpen.value = false;

        if (isFromDrawer) {
            selectedDetailsCache.value = [selectedBookingForDrawer.value];
            currentActionType.value = actionType;
        }

        isSuccessModalOpen.value = true;
    }
}

function handleDrawerApprove() {
    executeAction('approve', '', true);
}

function handleDrawerReject() {
    selectedDetailsCache.value = [selectedBookingForDrawer.value];
    currentActionType.value = 'reject';
    isActionModalOpen.value = true;

    isDrawerOpen.value = false;
}

function closeSuccessModal() {
    isSuccessModalOpen.value = false;
    selectedDetailsCache.value = [];
}

const bannerMessage = computed(() => (error.value && !isExportModalOpen.value ? error.value : '') || localUiError.value);

onMounted(async () => {
    await fetchRoomMeta();
    loadBookings(currentPage.value);
});

</script>

<template>
    <div class="w-full min-w-0 min-h-full">
        <PageHeader title="Booking List" subtitle="Manage tenant bookings, review requests, and track booking statuses.">
            <template #actions>
                <BaseButton variant="secondary" size="md" @click="handleOpenExportModal">
                    <template #icon-left>
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
                        </svg>
                    </template>
                    Export Data
                </BaseButton>
            </template>
        </PageHeader>

        <div class="mb-6 flex items-center">
            <div v-if="hasSelection" class="w-full flex flex-col tablet:flex-row items-stretch tablet:items-center justify-between gap-300 px-300 mobile:px-400 py-300 bg-surface-default border border-border-default rounded-default animate-fade-in">
                <div class="text-body-lg font-semibold text-text-primary">{{ selectedBookingIds.length }} Selected</div>

                <div class="flex flex-col mobile-sm:flex-row mobile-sm:flex-wrap mobile-sm:items-center gap-200 w-full tablet:w-auto [&>button]:w-full mobile-sm:[&>button]:w-auto">
                    <BaseButton variant="success" size="md" @click="handleAction('approve')" :disabled="isFetchingDetails || isMutating">
                        <span v-if="isFetchingDetails && currentActionType === 'approve'" class="flex items-center gap-2">
                            <svg class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Loading...
                        </span>
                        <span v-else>Approve Booking</span>
                    </BaseButton>

                    <BaseButton variant="destructive" size="md" @click="handleAction('reject')" :disabled="isFetchingDetails || isMutating">
                        <span v-if="isFetchingDetails && currentActionType === 'reject'" class="flex items-center gap-2">
                            <svg class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Loading...
                        </span>
                        <span v-else>Reject Booking</span>
                    </BaseButton>

                    <BaseButton variant="secondary" size="md" @click="handleOpenExportModal"> Export Data </BaseButton>
                </div>
            </div>
            <AdminBookingFilterBar v-else v-model:search="search" v-model:status="status" :status-options="bookingStatuses" class="animate-fade-in w-full" />
        </div>

        <ErrorBanner v-if="bannerMessage" :message="bannerMessage" :retryable="Boolean(error)" :dismissible="Boolean(localUiError)" @retry="loadBookings()" @dismiss="localUiError = ''" />

        <div v-reveal class="mb-8">
            <AdminBookingTable :bookings="bookings" :is-loading="isFetching" :is-filtered="isFiltered" v-model:selectedBookingIds="selectedBookingIds" @view="handleView" @reset-filters="resetBookingFilters" />
        </div>

        <div v-if="totalCount > 0" class="flex flex-col mobile:flex-row items-center justify-between gap-200">
            <p class="text-body-sm text-text-secondary pl-2">
                Showing page <span class="font-semibold text-text-primary">{{ currentPage }}</span> of <span class="font-semibold text-text-primary">{{ totalPages }}</span> (<span
                    class="font-semibold text-text-primary"
                    >{{ totalCount }}</span
                >
                total bookings)
            </p>
            <AppPagination v-model="currentPage" :total-pages="totalPages" />
        </div>

        <ActionBookingModal
            :is-open="isActionModalOpen"
            role="admin"
            :type="selectedDetailsCache.length > 1 ? 'bulk' : 'single'"
            :selected-bookings="selectedDetailsCache"
            :is-submitting="isMutating"
            @close="isActionModalOpen = false"
            @confirm="reason => executeAction('reject', reason)"
        />

        <BookingDetailDrawer
            :is-open="isDrawerOpen"
            role="admin"
            :booking="selectedBookingForDrawer"
            :is-submitting="isMutating"
            @close="isDrawerOpen = false"
            @approve="handleDrawerApprove"
            @reject="handleDrawerReject"
        />

        <BookingSuccessModal
            :is-open="isSuccessModalOpen"
            :action-type="currentActionType === 'approve' ? 'approved' : 'rejected'"
            role="admin"
            :type="selectedDetailsCache.length > 1 ? 'bulk' : 'single'"
            :selected-bookings="selectedDetailsCache"
            @close="closeSuccessModal"
        />

        <AppExportModal
            :is-open="isExportModalOpen"
            title="Export Booking Report"
            subtitle="Select the booking records you want to export."
            date-section-label="Booking Date"
            :filters="exportModalFilters"
            :validator="useExportBookingValidation"
            :is-exporting="isExporting"
            :error="error"
            :validation-errors="validationErrors"
            @close="handleCloseExportModal"
            @submit="handleExportSubmit"
            @clear-error="clearError"
        />
    </div>
</template>

<style scoped>
.animate-fade-in {
    animation: fadeIn 0.2s ease-in-out;
}

@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(-4px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}
</style>
