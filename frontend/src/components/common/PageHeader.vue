<script setup>
defineProps({
    title: { type: String, required: true },
    subtitle: { type: String, default: '' },
});
</script>

<template>
    <div class="mb-900">
        <div v-if="$slots.back" class="mb-400">
            <slot name="back"></slot>
        </div>
        <div class="flex flex-col md:flex-row md:items-start md:justify-between gap-300">
            <div class="flex flex-col gap-50">
                <h1 class="text-h2 text-text-primary tracking-tight">{{ title }}</h1>
                <p v-if="subtitle" class="text-body-lg text-text-secondary">{{ subtitle }}</p>
                <slot name="subtitle"></slot>
            </div>
            <div v-if="$slots.actions" class="flex flex-wrap items-center gap-100 w-full md:w-auto">
                <slot name="actions"></slot>
            </div>
        </div>
    </div>
</template>
