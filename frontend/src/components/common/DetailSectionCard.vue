<script setup>
import { computed } from 'vue';

const props = defineProps({
    title: { type: String, required: true },
    variant: {
        type: String,
        default: 'default',
        validator: (value) => ['default', 'danger'].includes(value),
    },
});

const isDanger = computed(() => props.variant === 'danger');
</script>

<template>
    <section class="flex flex-col gap-300 w-full shrink-0">
        <div class="flex items-center justify-between gap-200">
            <h3
                class="text-h5 min-w-0 wrap-break-word"
                :class="isDanger ? 'text-status-error' : 'text-text-secondary'"
            >{{ title }}</h3>
            <slot name="header-action"></slot>
        </div>
        <div
            class="w-full rounded-default px-200 mobile-sm:px-300 py-300 flex flex-col gap-300 text-left"
            :class="isDanger ? 'bg-status-error-bg border border-status-error/30 text-status-error' : 'bg-surface-default'"
        >
            <slot></slot>
        </div>
    </section>
</template>
