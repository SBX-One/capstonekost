<script setup>
defineProps({
    title: { type: String, required: true },
});
</script>

<template>
    <section class="flex flex-col gap-300 w-full shrink-0">
        <div class="flex items-center justify-between gap-200">
            <h3 class="text-h5 text-text-secondary min-w-0 wrap-break-word">{{ title }}</h3>
            <slot name="header-action"></slot>
        </div>
        <div class="w-full bg-surface-default rounded-default px-200 mobile-sm:px-300 py-300 flex flex-col gap-300 text-left">
            <slot></slot>
        </div>
    </section>
</template>
