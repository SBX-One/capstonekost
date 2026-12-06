<script setup>
defineProps({
    amountDue: {
        type: String,
        required: true,
    },
    dueDateLabel: {
        type: String,
        default: 'Within 24 hours',
    },
});
</script>

<template>
    <article class="transition-[border-color,box-shadow] duration-300 ease-smooth border border-border-default hover:shadow-default w-full min-w-0 bg-neutral-100 rounded-default p-4 mobile-sm:p-5 tablet:p-6 flex flex-col gap-4 mobile-sm:gap-6">
        <h2 class="text-h4 mobile-sm:text-h3 text-text-primary tracking-tight">Upcoming Payment</h2>

        <dl class="flex flex-col gap-4 m-0">
            <div class="grid grid-cols-1 mobile-sm:grid-cols-2 gap-1 mobile-sm:gap-4">
                <dt class="text-h4 text-text-secondary">Amount Due</dt>
                <dt class="text-h4 text-text-secondary">Due Date</dt>
            </div>

            <hr class="border-t border-border-default m-0" />

            <div class="grid grid-cols-1 mobile-sm:grid-cols-2 gap-1 mobile-sm:gap-4">
                <dd class="min-w-0 text-h4 mobile-sm:text-h3 text-text-primary tracking-tight wrap-break-word m-0">
                    {{ amountDue }}
                </dd>
                <dd class="min-w-0 text-h4 mobile-sm:text-h3 text-text-primary tracking-tight wrap-break-word m-0">
                    {{ dueDateLabel }}
                </dd>
            </div>
        </dl>
    </article>
</template>
