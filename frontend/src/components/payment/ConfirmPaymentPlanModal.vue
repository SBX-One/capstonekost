<script setup>
import { computed } from 'vue';
import AppModal from '@/components/common/AppModal.vue';
import BaseButton from '@/components/common/BaseButton.vue';
import { formatPaymentPlan } from '@/utils/formatters';

const props = defineProps({
    isOpen: {
        type: Boolean,
        required: true,
        default: false,
    },
    plan: {
        type: String,
        default: 'monthly',
    },
    formattedAmount: {
        type: String,
        required: true,
    },
    durationLabel: {
        type: String,
        required: true,
    },
    isSubmitting: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(['close', 'confirm']);

const isMonthly = computed(() => String(props.plan).toLowerCase() === 'monthly');
const selectedPlanLabel = computed(() => formatPaymentPlan(props.plan));
const amountLabel = computed(() => (isMonthly.value ? 'Monthly Amount' : 'Total Amount'));
const frequencyLabel = computed(() => (isMonthly.value ? 'Every month' : 'One-time payment'));

function handleClose() {
    if (!props.isSubmitting) {
        emit('close');
    }
}
</script>

<template>
    <AppModal :is-open="isOpen" maxWidth="max-w-xl" :persistent="isSubmitting" :hide-close-button="isSubmitting" @close="handleClose">
        <div class="p-4 mobile-sm:p-6 mobile:p-8 pt-10 mobile:pt-12 flex flex-col gap-6">
            <header class="flex flex-col gap-1 pr-8 mobile-sm:pr-10">
                <h2 class="text-h4 mobile-sm:text-h3 leading-snug wrap-break-word text-text-primary tracking-tight">Confirm Payment Plan</h2>
                <p class="text-body-md text-text-secondary">Review your selected plan before continuing</p>
            </header>

            <section aria-labelledby="confirm-booking-details-heading" class="flex flex-col gap-3">
                <h3 id="confirm-booking-details-heading" class="text-h4 text-text-primary">Booking Details</h3>

                <dl class="bg-neutral-100 rounded-default px-4 py-6 flex flex-col gap-4 m-0">
                    <div class="flex items-center justify-between gap-300">
                        <dt class="text-body-md text-text-secondary shrink-0 whitespace-nowrap">Selected Plan</dt>
                        <dd class="min-w-0 truncate text-label-btn-md text-text-primary text-right m-0" :title="String(selectedPlanLabel)">
                            {{ selectedPlanLabel }}
                        </dd>
                    </div>

                    <hr class="border-t border-border-default m-0" />

                    <div class="flex items-center justify-between gap-300">
                        <dt class="text-body-md text-text-secondary shrink-0 whitespace-nowrap">{{ amountLabel }}</dt>
                        <dd class="min-w-0 truncate text-label-btn-md text-text-primary text-right m-0" :title="String(formattedAmount)">
                            {{ formattedAmount }}
                        </dd>
                    </div>

                    <hr class="border-t border-border-default m-0" />

                    <div class="flex items-center justify-between gap-300">
                        <dt class="text-body-md text-text-secondary shrink-0 whitespace-nowrap">Payment Frequency</dt>
                        <dd class="min-w-0 truncate text-label-btn-md text-text-primary text-right m-0" :title="String(frequencyLabel)">
                            {{ frequencyLabel }}
                        </dd>
                    </div>

                    <hr class="border-t border-border-default m-0" />

                    <div class="flex items-center justify-between gap-300">
                        <dt class="text-body-md text-text-secondary shrink-0 whitespace-nowrap">Rental Duration</dt>
                        <dd class="min-w-0 truncate text-label-btn-md text-text-primary text-right m-0" :title="String(durationLabel)">
                            {{ durationLabel }}
                        </dd>
                    </div>
                </dl>
            </section>

            <p class="text-label-badge text-text-secondary">
                The initial payment must be recorded by the admin within 24 hours after booking approval. Payment is made directly to the admin, not through this application.
            </p>

            <footer class="grid grid-cols-1 mobile:grid-cols-2 gap-4">
                <BaseButton variant="secondary" size="md" block :disabled="isSubmitting" @click="handleClose"> Cancel </BaseButton>
                <BaseButton variant="primary" size="md" block :disabled="isSubmitting" aria-label="Confirm Plan" @click="$emit('confirm')">
                    <svg v-if="isSubmitting" class="animate-spin h-5 w-5 text-text-inverse" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span v-else>Confirm Plan</span>
                </BaseButton>
            </footer>
        </div>
    </AppModal>
</template>
