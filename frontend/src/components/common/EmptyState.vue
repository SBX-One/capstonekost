<script setup>
defineProps({
    icon: { type: [Object, Function], default: null },
    title: { type: String, required: true },
    description: { type: String, default: '' },
});
</script>

<template>
    <div role="status" class="flex flex-col items-center justify-center text-center py-700 px-300">
        <div v-if="icon" class="w-16 h-16 bg-surface-default text-text-secondary rounded-full flex items-center justify-center mb-200">
            <component :is="icon" :size="28" aria-hidden="true" />
        </div>
        <h3 class="text-h4 text-text-primary mb-100">{{ title }}</h3>
        <p v-if="description" class="text-body-md text-text-secondary max-w-md">{{ description }}</p>
        <div v-if="$slots.action" class="mt-400">
            <slot name="action"></slot>
        </div>
    </div>
</template>
