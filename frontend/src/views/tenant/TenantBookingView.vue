<script setup>
import EmptyState from '@/components/common/EmptyState.vue';
import TenantBookingCardSkeleton from '@/components/booking/TenantBookingCardSkeleton.vue';
import { Inbox, SearchX } from 'lucide-vue-next';
import ErrorBanner from '@/components/common/ErrorBanner.vue';
import { ref, onMounted, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useTenantBooking } from '@/composables/useTenantBooking';
import { usePagination } from '@/composables/usePagination';
import { useRoomMeta } from '@/composables/useRoomMeta';

import AppPagination from '@/components/common/AppPagination.vue';
import BaseButton from '@/components/common/BaseButton.vue';
import TenantBookingHero from '@/components/common/TenantHero.vue';
import TenantBookingCard from '@/components/booking/TenantBookingCard.vue';
import ActionBookingModal from '@/components/booking/ActionBookingModal.vue';
import BookingSuccessModal from '@/components/booking/BookingSuccessModal.vue';
import BookingDetailDrawer from '@/components/booking/BookingDetailDrawer.vue';

function scrollToTop() {
    const scrollContainer = document.querySelector('main') || document.querySelector('.overflow-y-auto') || document.documentElement;
    scrollContainer.scrollTo({
        top: 0,
        behavior: 'smooth',
    });
}

const route = useRoute();
const router = useRouter();

const { recentBooking, historyBookings, isFetching, isMutating, error, totalCount, fetchBookings, fetchBookingDetails, cancelBooking, clearError, navigateToRoomDetail } = useTenantBooking();

const { currentPage, perPage, resetPage } = usePagination(5, newPage => {
    loadBookings(newPage);
    setTimeout(() => {
        scrollToTop();
    }, 50);
});

const { fetchRoomMeta } = useRoomMeta();

const totalPages = computed(() => Math.ceil(totalCount.value / perPage.value) || 1);

const isSearching = computed(() => String(route.query.search || '').trim().length > 0);

const clearSearchQuery = () => {
    const query = { ...route.query };
    delete query.search;
    delete query.page;
    router.replace({ query });
};

const navigateToBrowseRooms = () => {
    router.push({ name: 'public-rooms' });
};

const navigateToPayments = () => {
    router.push({ name: 'tenant-payments' });
};

const isActionModalOpen = ref(false);
const isSuccessModalOpen = ref(false);
const isDrawerOpen = ref(false);

const isFetchingDetails = ref(false);
const localUiError = ref('');

const targetCancelId = ref(null);
const selectedDetailsCache = ref([]);
const selectedBookingForDrawer = ref({});

watch(
    () => route.query.search,
    (newSearch, oldSearch) => {
        if (newSearch !== oldSearch) {
            resetPage();
            loadBookings(1);
        }
    }
);

async function loadBookings(page = currentPage.value) {
    const currentSearch = route.query.search || '';

    const params = {
        page,
        limit: perPage.value,
        search: currentSearch,
    };
    await fetchBookings(page, params);
}

async function handleView(bookingId) {
    localUiError.value = '';
    clearError();
    isFetchingDetails.value = true;

    try {
        const details = await fetchBookingDetails([bookingId]);

        if (details && details.length > 0) {
            selectedBookingForDrawer.value = details[0];
            isDrawerOpen.value = true;
        } else {
            localUiError.value = 'Failed to load booking details. Please try again.';
        }
    } catch (err) {
        console.error('Error fetching details for drawer:', err);
        localUiError.value = err?.response?.data?.message || err.message || 'An unexpected error occurred.';
    } finally {
        isFetchingDetails.value = false;
    }
}

function handlePayNow(booking) {
    const targetPaymentId = booking?.payment_record?.id || booking?.payment_id || booking?.id;
    if (!targetPaymentId) return;

    router.push({
        name: 'tenant-payment-current',
        params: { id: targetPaymentId },
    });
}

async function handleCancelInitiation(bookingId, isFromDrawer = false) {
    localUiError.value = '';
    clearError();
    targetCancelId.value = bookingId;

    if (!isFromDrawer) {
        isFetchingDetails.value = true;
        try {
            const details = await fetchBookingDetails([bookingId]);
            if (details && details.length > 0) {
                selectedDetailsCache.value = details;
                isActionModalOpen.value = true;
            } else {
                localUiError.value = 'Cannot initiate cancellation. Data not found.';
            }
        } catch {
            localUiError.value = 'Failed to prepare cancellation.';
        } finally {
            isFetchingDetails.value = false;
        }
    } else {
        selectedDetailsCache.value = [selectedBookingForDrawer.value];
        isActionModalOpen.value = true;
        isDrawerOpen.value = false;
    }
}

async function executeCancel(cancelReason) {
    const targetId = targetCancelId.value;
    if (!targetId) return;

    const isSuccess = await cancelBooking(targetId, cancelReason);

    if (isSuccess) {
        isActionModalOpen.value = false;
        targetCancelId.value = null;
        isSuccessModalOpen.value = true;
    }
}

function handleRebook(roomId) {
    if (roomId) navigateToRoomDetail(roomId);
}

function closeSuccessModal() {
    isSuccessModalOpen.value = false;
    selectedDetailsCache.value = [];
}

const bannerMessage = computed(() => error.value || localUiError.value);

onMounted(async () => {
    await Promise.all([fetchRoomMeta(), loadBookings(currentPage.value)]);
});
</script>

<template>
    <div class="w-full min-w-0 min-h-full">
        <div class="mb-500 tablet:mb-900">
            <TenantBookingHero @action="navigateToBrowseRooms" />
        </div>

        <ErrorBanner v-if="bannerMessage" :message="bannerMessage" :retryable="Boolean(error)" :dismissible="Boolean(localUiError)" @retry="loadBookings()" @dismiss="localUiError = ''" />

        <div v-if="isFetching && !recentBooking && historyBookings.length === 0" aria-busy="true" aria-label="Loading bookings">
            <section class="mb-14">
                <div class="h-10 w-64 max-w-full rounded-default bg-neutral-200 animate-pulse mb-6" aria-hidden="true" />
                <TenantBookingCardSkeleton />
            </section>
        </div>

        <template v-else>
            <section v-if="recentBooking" v-reveal class="mb-14">
                <h2 class="text-h2 text-text-primary mb-6">Recent Booking</h2>
                <TenantBookingCard :booking="recentBooking" @view-details="handleView" @cancel="handleCancelInitiation($event, false)" @rebook="handleRebook" @pay-now="handlePayNow" />
            </section>

            <section v-if="historyBookings.length > 0" v-reveal="{ delay: 75 }" class="mb-8">
                <h2 class="text-h2 text-text-primary mb-6">Booking History</h2>
                <div class="flex flex-col gap-6">
                    <TenantBookingCard
                        v-for="booking in historyBookings"
                        :key="booking.id"
                        :booking="booking"
                        @view-details="handleView"
                        @cancel="handleCancelInitiation($event, false)"
                        @rebook="handleRebook"
                        @pay-now="handlePayNow"
                    />
                </div>
            </section>

            <EmptyState
                v-if="!recentBooking && historyBookings.length === 0 && !error"
                :icon="isSearching ? SearchX : Inbox"
                :title="isSearching ? 'No matching bookings found' : 'No bookings yet'"
                :description="isSearching ? 'No bookings match your search. Try a different keyword or clear the search.' : 'You haven\'t made any booking requests. Browse available rooms to get started.'"
                class="bg-surface-default rounded-default border border-border-default"
            >
                <template #action>
                    <BaseButton v-if="isSearching" variant="secondary" size="md" @click="clearSearchQuery"> Clear Search </BaseButton>
                    <BaseButton v-else variant="primary" size="md" @click="navigateToBrowseRooms"> Browse Rooms </BaseButton>
                </template>
            </EmptyState>

            <div v-if="totalCount > 0 && totalPages > 1" class="flex flex-col mobile:flex-row items-center justify-between">
                <p class="text-body-sm text-text-secondary pl-2">
                    Showing page <span class="font-semibold text-text-primary">{{ currentPage }}</span> of <span class="font-semibold text-text-primary">{{ totalPages }}</span> (<span
                        class="font-semibold text-text-primary"
                        >{{ totalCount }}</span
                    >
                    total history)
                </p>
                <AppPagination v-model="currentPage" :total-pages="totalPages" />
            </div>
        </template>

        <ActionBookingModal
            :is-open="isActionModalOpen"
            role="tenant"
            type="single"
            :selected-bookings="selectedDetailsCache"
            :is-submitting="isMutating"
            @close="isActionModalOpen = false"
            @confirm="executeCancel"
        />

        <BookingDetailDrawer
            :is-open="isDrawerOpen"
            role="tenant"
            :booking="selectedBookingForDrawer"
            :is-submitting="isMutating"
            @close="isDrawerOpen = false"
            @view-payment="navigateToPayments"
            @browse="navigateToBrowseRooms"
            @reject="handleCancelInitiation(selectedBookingForDrawer?.booking_record?.id, true)"
            @rebook="handleRebook(selectedBookingForDrawer?.booked_room?.id || selectedBookingForDrawer?.room?.id)"
        />

        <BookingSuccessModal :is-open="isSuccessModalOpen" action-type="cancelled" role="tenant" type="single" :selected-bookings="selectedDetailsCache" @close="closeSuccessModal" />
    </div>
</template>

<style scoped>
.animate-fade-in {
    animation: fadeIn 0.3s ease-in-out;
}

@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(-8px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}
</style>
