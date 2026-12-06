<script setup>
import ErrorBanner from '@/components/common/ErrorBanner.vue';
import PageHeader from '@/components/common/PageHeader.vue';
import { ref, computed, watch, onMounted } from 'vue';
import { useRouter } from 'vue-router';

import { useTenantPayment } from '@/composables/useTenantPayment';
import { usePaymentCountdown } from '@/composables/usePaymentCountdown';
import { formatRupiah, formatPaymentPlan } from '@/utils/formatters';

import RoomStatusBadge from '@/components/common/RoomStatusBadge.vue';
import PaymentStatusBadge from '@/components/common/PaymentStatusBadge.vue';
import BaseButton from '@/components/common/BaseButton.vue';
import PaymentCountdownSection from '@/components/payment/PaymentCountdownSection.vue';
import UpcomingPaymentCard from '@/components/payment/UpcomingPaymentCard.vue';
import PaymentPlanCard from '@/components/payment/PaymentPlanCard.vue';
import ConfirmPaymentPlanModal from '@/components/payment/ConfirmPaymentPlanModal.vue';
import PaymentInstructionsSection from '@/components/payment/PaymentInstructionsSection.vue';

const props = defineProps({
    id: {
        type: [String, Number],
        required: true,
    },
});

const router = useRouter();

const { isFetchingCurrent, isMutating, error, validationErrors, clearError, clearValidationErrors, getCurrentPaymentById, fetchCurrentPayment, confirmPaymentPlan } = useTenantPayment();

const selectedPlan = ref('');
const localConfirmedPlan = ref('');
const isConfirmModalOpen = ref(false);
const actionError = ref('');

const validationErrorMessages = computed(() =>
    Object.entries(validationErrors.value || {})
        .filter(([, message]) => Boolean(message))
        .map(([, message]) => message)
);

const currentPayment = computed(() => getCurrentPaymentById(props.id));

const { formattedRemainingTime, formattedDeadline, isApproaching, isExpired } = usePaymentCountdown(() => currentPayment.value?.deadlineSource);

const activeConfirmedPlan = computed(() => {
    return localConfirmedPlan.value || currentPayment.value?.confirmedPlan || '';
});

const isPlanConfirmed = computed(() => Boolean(activeConfirmedPlan.value));

const summaryPlanLabel = computed(() => {
    return activeConfirmedPlan.value ? formatPaymentPlan(activeConfirmedPlan.value) : '-';
});

const upcomingAmountDueLabel = computed(() => {
    const payment = currentPayment.value;
    if (!payment) return 'Rp0';
    if (payment.upcomingPayment?.hasApiAmount) {
        return payment.upcomingPayment.formattedAmount;
    }
    const fallbackAmount = activeConfirmedPlan.value === 'monthly' ? payment.monthlyCostRaw : payment.totalCostRaw;
    return formatRupiah(fallbackAmount);
});

const modalAmountLabel = computed(() => {
    if (!currentPayment.value) return 'Rp0';
    return selectedPlan.value === 'monthly' ? currentPayment.value.formattedMonthlyCost : currentPayment.value.formattedTotalCost;
});

const planHelperText = computed(() => {
    if (isExpired.value) return 'The 24-hour payment setup window has expired.';
    if (selectedPlan.value) return 'Plan selected. Continue to review and confirm';
    return 'Select a payment plan to continue';
});

async function loadCurrentPayment() {
    if (!props.id) {
        router.replace({ name: 'tenant-bookings' });
        return;
    }
    clearError();
    clearValidationErrors();
    actionError.value = '';
    await fetchCurrentPayment(props.id);
}

function handleBack() {
    if (window.history.length > 1) {
        router.back();
    } else {
        router.push({ name: 'tenant-bookings' });
    }
}

function handleSelectPlan(planKey) {
    if (isExpired.value || isMutating.value || isPlanConfirmed.value) return;
    selectedPlan.value = planKey;
    actionError.value = '';
}

function handleOpenModal() {
    if (!selectedPlan.value || isExpired.value) return;
    actionError.value = '';
    isConfirmModalOpen.value = true;
}

async function handleConfirm() {
    if (!selectedPlan.value || isMutating.value) return;
    actionError.value = '';

    const billingId = currentPayment.value?.billingId || props.id;
    const success = await confirmPaymentPlan(billingId, selectedPlan.value, props.id);
    if (success) {
        localConfirmedPlan.value = selectedPlan.value;
    } else {
        actionError.value = error.value || 'Failed to confirm your payment plan. Please try again.';
    }
    isConfirmModalOpen.value = false;
}

watch(
    () => props.id,
    (newId, oldId) => {
        if (newId && newId !== oldId) {
            selectedPlan.value = '';
            localConfirmedPlan.value = '';
            loadCurrentPayment();
        }
    }
);

onMounted(() => {
    loadCurrentPayment();
});
</script>

<template>
    <div class="w-full min-w-0 min-h-screen" :aria-busy="isFetchingCurrent">
        <PageHeader title="Current Payment" subtitle="Review and complete payment setup for this booking">
            <template #back>
                <button type="button" @click="handleBack" class="flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors w-fit cursor-pointer rounded-default focus-ring">
                    <svg class="w-5 h-5 shrink-0" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                        <path d="M3.33398 10H16.6673" stroke-width="1.5" stroke-linejoin="round" stroke="currentColor" />
                        <path d="M8.33398 5L3.33398 10L8.33398 15" stroke-width="1.5" stroke-linejoin="round" stroke="currentColor" />
                    </svg>
                    <span class="text-body-lg">Booking History</span>
                </button>
            </template>
        </PageHeader>

        <ErrorBanner
            v-if="error || actionError || validationErrorMessages.length > 0"
            :message="actionError || error"
            :retryable="Boolean(error)"
            :dismissible="Boolean(actionError) || validationErrorMessages.length > 0"
            @retry="loadCurrentPayment"
            @dismiss="
                actionError = '';
                clearValidationErrors();
            "
        >
            <ul v-if="validationErrorMessages.length > 0" class="flex flex-col gap-50 list-disc list-inside">
                <li v-for="(message, index) in validationErrorMessages" :key="`${index}-${message}`" class="text-body-sm">
                    {{ message }}
                </li>
            </ul>
        </ErrorBanner>

        <div v-if="isFetchingCurrent && !currentPayment" class="flex flex-col gap-12 animate-pulse" aria-busy="true" aria-label="Loading current payment details">
            <div class="flex flex-col gap-6">
                <div class="flex items-start mobile:items-center gap-4">
                    <div class="w-10 h-10 rounded-full bg-neutral-200 shrink-0"></div>
                    <div class="h-12 mobile:h-6 w-full max-w-2xl bg-neutral-200 rounded-default"></div>
                </div>
                <div class="grid grid-cols-1 tablet:grid-cols-2 gap-6">
                    <div v-for="i in 2" :key="'countdown-skel-' + i" class="bg-neutral-900 rounded-default p-6 mobile:p-8 flex flex-col items-center justify-center gap-2">
                        <div class="h-6 bg-neutral-700 rounded-default w-32"></div>
                        <div class="h-9 mobile:h-950 bg-neutral-700 rounded-default w-48 max-w-full"></div>
                    </div>
                </div>
            </div>

            <div class="grid grid-cols-1 laptop-sm:grid-cols-2 gap-6 desktop-lg:gap-8">
                <div class="bg-neutral-100 rounded-default p-6 flex flex-col gap-6">
                    <div class="h-9 bg-neutral-200 rounded-default w-56 max-w-full"></div>
                    <div class="flex flex-col gap-4">
                        <template v-for="i in 4" :key="'info-skel-' + i">
                            <hr v-if="i > 1" class="border-t border-border-default m-0" />
                            <div class="flex items-center justify-between gap-4">
                                <div class="h-7.5 bg-neutral-200 rounded-default w-28"></div>
                                <div class="h-7.5 bg-neutral-200 rounded-default w-36"></div>
                            </div>
                        </template>
                    </div>
                </div>
                <div class="bg-neutral-100 rounded-default p-6 flex flex-col justify-between gap-6">
                    <div class="h-9 bg-neutral-200 rounded-default w-48 max-w-full"></div>
                    <div class="flex flex-col items-center gap-1 py-2">
                        <div class="h-12 bg-neutral-200 rounded-default w-52 max-w-full"></div>
                        <div class="h-6 bg-neutral-200 rounded-default w-36"></div>
                    </div>
                    <div class="flex flex-col gap-4">
                        <hr class="border-t border-border-default m-0" />
                        <div class="flex items-center justify-between gap-4">
                            <div class="h-7.5 bg-neutral-200 rounded-default w-32"></div>
                            <div class="h-7.5 bg-neutral-200 rounded-default w-36"></div>
                        </div>
                        <hr class="border-t border-border-default m-0" />
                        <div class="flex items-center justify-between gap-4">
                            <div class="h-7.5 bg-neutral-200 rounded-default w-32"></div>
                            <div class="h-8 bg-neutral-200 rounded-xl w-24"></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="flex flex-col gap-6">
                <div class="flex flex-col gap-1">
                    <div class="h-9 bg-neutral-200 rounded-default w-72 max-w-full"></div>
                    <div class="h-6 bg-neutral-200 rounded-default w-96 max-w-full"></div>
                </div>
                <div class="grid grid-cols-1 tablet:grid-cols-2 gap-6">
                    <div v-for="i in 2" :key="'plan-skel-' + i" class="w-full rounded-default px-4 mobile-sm:px-6 tablet:px-10 py-5 mobile-sm:py-8 flex items-start justify-between gap-3 mobile-sm:gap-4 border border-border-default bg-neutral-100">
                        <div class="flex flex-col gap-2 min-w-0">
                            <div class="h-7.5 bg-neutral-200 rounded-default w-40"></div>
                            <div class="h-9 mobile-sm:h-12 bg-neutral-200 rounded-default w-44 max-w-full"></div>
                            <div class="h-6 bg-neutral-200 rounded-default w-28"></div>
                        </div>
                        <div class="w-4 h-4 rounded-full bg-neutral-200 shrink-0"></div>
                    </div>
                </div>
                <div class="flex flex-col mobile-sm:flex-row mobile-sm:items-center justify-between gap-4">
                    <div class="h-6 bg-neutral-200 rounded-default w-64 max-w-full"></div>
                    <div class="h-10 bg-neutral-200 rounded-xl w-full mobile-sm:w-28"></div>
                </div>
            </div>
        </div>

        <div v-else-if="currentPayment" class="flex flex-col gap-12">
            <PaymentCountdownSection :remaining-time="formattedRemainingTime" :deadline-label="formattedDeadline" :is-approaching="isApproaching" :is-expired="isExpired" />

            <section aria-label="Booking and payment summary" class="grid grid-cols-1 laptop-sm:grid-cols-2 gap-6 desktop-lg:gap-8">
                <article class="bg-neutral-100 rounded-default p-6 flex flex-col gap-6">
                    <h2 class="text-h3 text-text-primary tracking-tight">Booking Information</h2>

                    <dl class="flex flex-col gap-4 m-0">
                        <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                            <dt class="text-h4 text-text-secondary">Room</dt>
                            <dd class="text-h4 text-text-primary text-right m-0">{{ currentPayment.roomLabel }}</dd>
                        </div>

                        <hr class="border-t border-border-default m-0" />

                        <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                            <dt class="text-h4 text-text-secondary">Rental Period</dt>
                            <dd class="text-h4 text-text-primary text-right m-0">{{ currentPayment.rentalPeriod }}</dd>
                        </div>

                        <hr class="border-t border-border-default m-0" />

                        <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                            <dt class="text-h4 text-text-secondary">Rental Duration</dt>
                            <dd class="text-h4 text-text-primary text-right m-0">{{ currentPayment.durationLabel }}</dd>
                        </div>

                        <hr class="border-t border-border-default m-0" />

                        <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                            <dt class="text-h4 text-text-secondary">Booking Status</dt>
                            <dd class="m-0">
                                <RoomStatusBadge :status="currentPayment.bookingStatus" />
                            </dd>
                        </div>
                    </dl>
                </article>

                <article class="bg-neutral-100 rounded-default p-6 flex flex-col justify-between gap-6">
                    <h2 class="text-h3 text-text-primary tracking-tight">Payment Summary</h2>

                    <div class="flex flex-col items-center text-center gap-1 py-2">
                        <strong class="text-h2 text-text-primary tracking-tight wrap-break-word">
                            {{ currentPayment.formattedTotalCost }}
                        </strong>
                        <span class="text-body-lg text-text-secondary">Total Rental Cost</span>
                    </div>

                    <dl class="flex flex-col gap-4 m-0">
                        <hr class="border-t border-border-default m-0" />

                        <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                            <dt class="text-h4 text-text-secondary">Payment Plan</dt>
                            <dd class="text-h4 text-text-primary text-right m-0">{{ summaryPlanLabel }}</dd>
                        </div>

                        <hr class="border-t border-border-default m-0" />

                        <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                            <dt class="text-h4 text-text-secondary">Payment Status</dt>
                            <dd class="m-0">
                                <PaymentStatusBadge :status="currentPayment.statusKey" :label="currentPayment.statusLabel" />
                            </dd>
                        </div>
                    </dl>
                </article>
            </section>

            <template v-if="isPlanConfirmed">
                <section aria-label="Upcoming payment" class="grid grid-cols-1 laptop-sm:grid-cols-2 gap-6 desktop-lg:gap-8">
                    <UpcomingPaymentCard :amount-due="upcomingAmountDueLabel" :due-date-label="currentPayment.upcomingPayment.dueDateLabel" />
                </section>

                <PaymentInstructionsSection />
            </template>

            <section v-else aria-labelledby="plan-selection-heading" class="flex flex-col gap-6">
                <header class="flex flex-col gap-1">
                    <h2 id="plan-selection-heading" class="text-h3 text-text-primary tracking-tight">Payment Plan Selection <span class="text-status-error" aria-hidden="true">*</span></h2>
                    <p class="text-body-lg text-text-secondary">Choose one payment plan to continue with your rental payment</p>
                </header>

                <div role="radiogroup" aria-labelledby="plan-selection-heading" aria-required="true" class="grid grid-cols-1 tablet:grid-cols-2 gap-6">
                    <PaymentPlanCard
                        title="Monthly Payment"
                        :amount="currentPayment.formattedMonthlyCost"
                        subtitle="Per month"
                        :selected="selectedPlan === 'monthly'"
                        :disabled="isExpired || isMutating"
                        @select="handleSelectPlan('monthly')"
                    />

                    <PaymentPlanCard
                        title="Full Payment"
                        :amount="currentPayment.formattedTotalCost"
                        subtitle="One-time payment"
                        :selected="selectedPlan === 'full'"
                        :disabled="isExpired || isMutating"
                        @select="handleSelectPlan('full')"
                    />
                </div>

                <footer class="flex flex-col mobile-sm:flex-row mobile-sm:items-center justify-between gap-4">
                    <p class="text-label-btn-md text-text-secondary" aria-live="polite">
                        {{ planHelperText }}
                    </p>

                    <BaseButton variant="primary" size="md" :disabled="!selectedPlan || isExpired || isMutating" @click="handleOpenModal"> Continue </BaseButton>
                </footer>
            </section>

            <ConfirmPaymentPlanModal
                :is-open="isConfirmModalOpen"
                :plan="selectedPlan"
                :formatted-amount="modalAmountLabel"
                :duration-label="currentPayment.durationLabel"
                :is-submitting="isMutating"
                @close="isConfirmModalOpen = false"
                @confirm="handleConfirm"
            />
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
