<script setup>
defineProps({
    title: { type: String, default: '' },
    message: { type: String, default: '' },
    retryable: { type: Boolean, default: false },
    dismissible: { type: Boolean, default: false },
});

defineEmits(['retry', 'dismiss']);
</script>

<template>
    <div role="alert" class="mb-400 p-300 rounded-default bg-status-error-bg border border-status-error text-status-error flex items-center justify-between gap-300 animate-fade-in">
        <div class="flex flex-col gap-50 min-w-0">
            <h3 v-if="title" class="text-h5">{{ title }}</h3>
            <span v-if="message" class="text-body-md">{{ message }}</span>
            <slot></slot>
        </div>
        <div v-if="retryable || dismissible" class="flex items-center gap-300 shrink-0">
            <button v-if="retryable" type="button" class="text-label-btn-md cursor-pointer rounded-default focus-ring" @click="$emit('retry')">Retry</button>
            <button v-if="dismissible" type="button" class="text-label-btn-md cursor-pointer rounded-default focus-ring" @click="$emit('dismiss')">Dismiss</button>
        </div>
    </div>
</template>
