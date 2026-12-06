<script setup>
import ErrorBanner from '@/components/common/ErrorBanner.vue';
import PageHeader from '@/components/common/PageHeader.vue';
import { reactive, computed, watch, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import BookingContactCard from '@/components/booking/BookingContactCard.vue';
import BookingPeriodCard from '@/components/booking/BookingPeriodCard.vue';
import BookingSummaryCard from '@/components/booking/BookingSummaryCard.vue';

import { useAuthStore } from '@/stores/authStore';
import { useTenantRoom } from '@/composables/useTenantRoom';
import { useBookingValidation } from '@/composables/useBookingValidation';
import { useTenantBooking } from '@/composables/useTenantBooking';
import { parseApiDate } from '@/utils/formatters';

const props = defineProps({
    id: {
        type: [String, Number],
        required: true,
    },
});

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const { fetchTenantRoomById, getRoomById, isFetchingDetail: isRoomFetching, error: roomError } = useTenantRoom();
const roomDetail = computed(() => getRoomById(props.id));

const { submitBooking, isMutating: isSubmitting, error: submitError, clearError } = useTenantBooking();

const form = reactive({
    fullName: '',
    phoneNumber: '',
    email: '',
    moveIn: '',
    moveOut: '',
});

const { validateAll, validateField, errors, setFieldError, isValid } = useBookingValidation(form);

watch(
    () => route.query.moveIn,
    newDateParams => {
        const parsed = parseApiDate(newDateParams);
        if (parsed.isValid()) {
            form.moveIn = parsed.format('YYYY-MM-DD');
            validateField('moveIn', form.moveIn);
        }
    },
    { immediate: true }
);

watch(
    () => authStore.user,
    newUser => {
        if (newUser) {
            form.fullName = newUser.name || '';
            form.phoneNumber = newUser.phone || '';
            form.email = newUser.email || '';

            if (form.fullName) validateField('fullName', form.fullName);
            if (form.phoneNumber) validateField('phoneNumber', form.phoneNumber);
            if (form.email) validateField('email', form.email);
        }
    },
    { immediate: true }
);

watch(
    form,
    () => {
        if (submitError.value) {
            clearError();
        }
    },
    { deep: true }
);

const rentalDurationMonths = computed(() => {
    if (!form.moveIn || !form.moveOut) return 0;

    const start = parseApiDate(form.moveIn).startOf('day');
    const end = parseApiDate(form.moveOut).startOf('day');

    if (!start.isValid() || !end.isValid() || end.isBefore(start) || end.isSame(start)) return 0;

    const exactMonths = end.diff(start, 'month', true);
    return exactMonths > 0 ? Math.ceil(exactMonths) : 1;
});

const totalPrice = computed(() => {
    if (rentalDurationMonths.value === 0 || !roomDetail.value?.price) return 0;
    return rentalDurationMonths.value * roomDetail.value.price;
});

const isSubmitDisabled = computed(() => {
    return !isValid.value || isRoomFetching.value || isSubmitting.value || rentalDurationMonths.value === 0;
});

async function loadRoom() {
    try {
        await fetchTenantRoomById(props.id);
        if (!roomDetail.value && !roomError.value) {
            router.replace({ name: 'public-rooms' });
        }
    } catch (error) {
        console.error('Failed to load room details:', error);
        router.replace({ name: 'public-rooms' });
    }
}

onMounted(loadRoom);

const handleBack = () => router.back();

const handleSubmit = async () => {
    if (!validateAll(form)) return;

    clearError();

    const bookingPayload = {
        name: form.fullName,
        email: form.email,
        phone: form.phoneNumber,
        move_in: parseApiDate(form.moveIn).format('YYYY-MM-DD'),
        move_out: parseApiDate(form.moveOut).format('YYYY-MM-DD'),
        rental_duration: rentalDurationMonths.value,
    };

    const success = await submitBooking(props.id, bookingPayload);

    if (success) {
        router.replace({ name: 'tenant-dashboard' });
    } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
};
</script>

<template>
    <div class="w-full min-w-0 min-h-screen" :aria-busy="isRoomFetching">
        <PageHeader title="Book Your Room" subtitle="Fill in your details and select your preferred stay dates to submit your booking request.">
            <template #back>
                <button @click="handleBack" class="flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors w-fit cursor-pointer rounded-default focus-ring">
                    <svg class="w-5 h-5" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M3.33301 10H16.6663" stroke-width="1.5" stroke-linejoin="round" stroke="currentColor" />
                        <path d="M8.33301 5L3.33301 10L8.33301 15" stroke-width="1.5" stroke-linejoin="round" stroke="currentColor" />
                    </svg>
                    <span class="text-body-lg font-medium">Back to Room Detail</span>
                </button>
            </template>
        </PageHeader>

        <ErrorBanner v-if="submitError" title="Booking Failed" :message="submitError" />

        <div v-if="isRoomFetching && !roomDetail" class="grid grid-cols-1 laptop-sm:grid-cols-12 gap-6 desktop-lg:gap-8 animate-pulse" aria-busy="true" aria-label="Loading room details">
            <div class="laptop-sm:col-span-8 flex flex-col gap-6">
                <div class="bg-white border border-border-default rounded-default p-4 mobile-sm:p-5 tablet:p-6 laptop-sm:p-10">
                    <div class="h-7.5 mobile-sm:h-9 bg-neutral-200 rounded-default w-1/3 mb-2"></div>
                    <div class="h-6 bg-neutral-200 rounded-default w-1/2 tablet:w-1/3 mb-6 mobile-sm:mb-8"></div>
                    <div class="space-y-6">
                        <div class="flex flex-col gap-2">
                            <div class="h-6 bg-neutral-200 rounded-default w-1/4"></div>
                            <div class="h-12 bg-neutral-200 rounded-default w-full"></div>
                        </div>
                        <div class="grid grid-cols-1 mobile-sm:grid-cols-2 gap-3">
                            <div v-for="i in 2" :key="'contact-input-' + i" class="flex flex-col gap-2">
                                <div class="h-6 bg-neutral-200 rounded-default w-1/3"></div>
                                <div class="h-12 bg-neutral-200 rounded-default w-full"></div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="bg-white border border-border-default rounded-default p-4 mobile-sm:p-5 tablet:p-6 laptop-sm:p-10">
                    <div class="h-7.5 mobile-sm:h-9 bg-neutral-200 rounded-default w-1/3 mb-2"></div>
                    <div class="h-6 bg-neutral-200 rounded-default w-2/3 tablet:w-1/2 mb-6 mobile-sm:mb-8"></div>
                    <div class="grid grid-cols-1 mobile-sm:grid-cols-2 gap-4 mb-4">
                        <div v-for="i in 2" :key="'date-input-' + i" class="space-y-4">
                            <div class="h-7.5 bg-neutral-200 rounded-default w-1/3"></div>
                            <div class="h-12 bg-neutral-200 rounded-default w-full"></div>
                        </div>
                    </div>
                    <div class="flex justify-end items-center gap-4 mb-6 mobile-sm:mb-10">
                        <div class="h-4 w-32 bg-neutral-200 rounded-default"></div>
                    </div>
                    <div class="bg-neutral-100 rounded-default px-4 py-4 mobile-sm:py-6 flex items-center justify-between gap-2">
                        <div class="h-6 w-36 bg-neutral-200 rounded-default"></div>
                        <div class="h-6 w-20 bg-neutral-200 rounded-default"></div>
                    </div>
                </div>
            </div>

            <div class="laptop-sm:col-span-4 relative">
                <div class="sticky top-24">
                    <div class="bg-surface-default border border-border-default rounded-default p-400 mobile:px-500 mobile:py-600">
                        <div class="h-9 bg-neutral-200 rounded-default w-2/3 mb-2"></div>
                        <div class="h-6 bg-neutral-200 rounded-default w-5/6 mb-8"></div>
                        <div class="aspect-video w-full rounded-default bg-neutral-200 mb-6 border border-border-default"></div>
                        <div class="flex flex-col gap-8">
                            <div class="flex flex-col mobile-sm:flex-row justify-between items-start gap-3">
                                <div class="flex flex-col gap-1 min-w-0">
                                    <div class="h-7.5 w-32 bg-neutral-200 rounded-default"></div>
                                    <div class="h-4 w-28 bg-neutral-200 rounded-default"></div>
                                </div>
                                <div class="flex flex-col gap-1">
                                    <div class="h-4 w-20 bg-neutral-200 rounded-default"></div>
                                    <div class="h-7.5 w-28 bg-neutral-200 rounded-default"></div>
                                </div>
                            </div>
                            <div class="flex flex-col gap-4">
                                <div class="h-6 w-32 bg-neutral-200 rounded-default"></div>
                                <div class="flex flex-wrap gap-3">
                                    <div v-for="i in 3" :key="'chip-' + i" class="h-7 w-20 bg-neutral-200 rounded-default"></div>
                                </div>
                            </div>
                            <div class="flex flex-col gap-4">
                                <div class="h-7.5 w-36 bg-neutral-200 rounded-default"></div>
                                <div class="flex flex-col gap-4 p-3 bg-neutral-100 rounded-default">
                                    <div v-for="i in 3" :key="'detail-' + i" class="h-6 w-full bg-neutral-200 rounded-default"></div>
                                </div>
                            </div>
                            <div class="flex flex-col gap-4 p-3 bg-neutral-100 rounded-default">
                                <div v-for="i in 2" :key="'price-' + i" class="h-6 w-full bg-neutral-200 rounded-default"></div>
                            </div>
                            <div class="flex justify-between items-center">
                                <div class="h-7.5 w-16 bg-neutral-200 rounded-default"></div>
                                <div class="h-9 w-28 bg-neutral-200 rounded-default"></div>
                            </div>
                            <div class="flex flex-col gap-4">
                                <div class="h-10 w-full bg-neutral-200 rounded-xl"></div>
                                <div class="h-6 w-3/4 mx-auto bg-neutral-200 rounded-default"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <ErrorBanner v-else-if="!roomDetail && roomError" title="Couldn't load this room" :message="roomError" retryable @retry="loadRoom" />

        <div v-else-if="roomDetail" class="grid grid-cols-1 laptop-sm:grid-cols-12 gap-6 desktop-lg:gap-8 relative">
            <div class="laptop-sm:col-span-8 flex flex-col gap-6">
                <BookingContactCard v-model="form" :errors="errors" @clear="setFieldError" @validate="validateField" />

                <BookingPeriodCard
                    v-model:move-in="form.moveIn"
                    v-model:move-out="form.moveOut"
                    :duration-months="rentalDurationMonths"
                    :errors="errors"
                    :booked-dates="roomDetail?.booking_records || []"
                    @clear="setFieldError"
                    @validate="validateField"
                />
            </div>

            <div class="laptop-sm:col-span-4 relative">
                <div class="sticky top-24">
                    <BookingSummaryCard
                        :room="roomDetail"
                        :move-in="form.moveIn"
                        :move-out="form.moveOut"
                        :duration="rentalDurationMonths"
                        :total-price="totalPrice"
                        :is-valid="!isSubmitDisabled"
                        :is-submitting="isSubmitting"
                        @submit="handleSubmit"
                    />
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.animate-fade-in {
    animation: fadeIn 0.3s ease-out both;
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
