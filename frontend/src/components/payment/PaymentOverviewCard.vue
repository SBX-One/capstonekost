<script setup>
import PaymentStatusBadge from '@/components/common/PaymentStatusBadge.vue';
import BaseButton from '@/components/common/BaseButton.vue';

defineProps({
    payment: {
        type: Object,
        required: true,
    },
});

defineEmits(['view-detail']);
</script>

<template>
    <article class="transition-[border-color,box-shadow] duration-300 ease-smooth border border-border-default hover:shadow-default w-full min-w-0 bg-neutral-100 rounded-default p-400 mobile-sm:p-500 tablet:p-600 flex flex-col gap-400">
        <header class="flex flex-col mobile-sm:flex-row mobile-sm:items-center mobile-sm:justify-between gap-200">
            <h2 class="text-h4 text-text-primary tracking-tight wrap-break-word min-w-0">
                {{ payment.title }}
            </h2>
            <PaymentStatusBadge class="shrink-0 self-start mobile-sm:self-auto" :status="payment.statusKey" :label="payment.badgeLabel" />
        </header>

        <hr class="border-t border-border-default m-0" />

        <dl class="grid grid-cols-1 mobile-sm:grid-cols-2 tablet:grid-cols-3 gap-300 m-0">
            <div class="flex flex-col gap-50 min-w-0">
                <dt class="text-body-sm text-text-secondary">{{ payment.dateLabel }}</dt>
                <dd class="m-0 text-body-md font-semibold mobile-sm:text-body-lg tablet:text-h4 wrap-break-word" :class="payment.dateValueClass">
                    {{ payment.dateValue }}
                </dd>
            </div>

            <div class="flex flex-col gap-50 min-w-0">
                <dt class="text-body-sm text-text-secondary">Payment Plan</dt>
                <dd class="m-0 text-body-md font-semibold mobile-sm:text-body-lg tablet:text-h4 text-text-primary wrap-break-word">
                    {{ payment.paymentPlanLabel }}
                </dd>
            </div>

            <div class="flex flex-col gap-50 min-w-0 mobile-sm:col-span-2 tablet:col-span-1">
                <dt class="text-body-sm text-text-secondary">Rental Period</dt>
                <dd class="m-0 text-body-md font-semibold mobile-sm:text-body-lg tablet:text-h4 text-text-primary wrap-break-word">
                    {{ payment.rentalPeriod }}
                </dd>
            </div>
        </dl>

        <dl class="bg-neutral-50 rounded-default p-300 mobile-sm:p-400 flex flex-col gap-200 m-0">
            <div class="flex justify-between items-baseline gap-200">
                <dt class="text-body-md text-text-secondary">Total Amount</dt>
                <dd class="m-0 text-body-md font-semibold mobile-sm:text-body-lg text-text-primary text-right whitespace-nowrap">
                    {{ payment.totalAmount }}
                </dd>
            </div>

            <div class="flex justify-between items-baseline gap-200">
                <dt class="text-body-md text-text-secondary">Total Paid</dt>
                <dd class="m-0 text-body-md font-semibold mobile-sm:text-body-lg text-text-primary text-right whitespace-nowrap">
                    {{ payment.totalPaid }}
                </dd>
            </div>

            <div class="flex flex-col mobile-sm:flex-row mobile-sm:items-baseline mobile-sm:justify-between gap-100 mobile-sm:gap-200 pt-200 border-t border-border-default">
                <dt class="text-body-md text-text-secondary shrink-0">{{ payment.footerLabel }}</dt>
                <dd class="m-0 min-w-0 text-body-md font-semibold mobile-sm:text-body-lg mobile-sm:text-right wrap-break-word" :class="payment.footerValueClass">
                    {{ payment.footerValue }}
                </dd>
            </div>
        </dl>

        <BaseButton
            variant="primary"
            size="sm"
            class="w-full mobile-sm:w-auto mobile-sm:self-end"
            :aria-label="`View payment details for ${payment.title}`"
            @click="$emit('view-detail', payment.id)"
        >
            View Detail
        </BaseButton>
    </article>
</template>
