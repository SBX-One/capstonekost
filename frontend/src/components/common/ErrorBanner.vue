<script setup>
defineProps({
    message: { type: String, default: '' },
    retryable: { type: Boolean, default: false },
    dismissible: { type: Boolean, default: false },
});

defineEmits(['retry', 'dismiss']);
</script>

<template>
    <div v-if="message" role="alert" class="mb-400 p-300 rounded-default bg-status-error-bg border border-status-error text-status-error flex items-center justify-between gap-300 animate-fade-in">
        <span class="text-body-md">{{ message }}</span>
        <div v-if="retryable || dismissible" class="flex items-center gap-200">
            <button v-if="retryable" type="button" class="text-label-btn-md cursor-pointer" @click="$emit('retry')">Retry</button>
            <button v-if="dismissible" type="button" class="text-label-btn-md cursor-pointer" @click="$emit('dismiss')">Dismiss</button>
        </div>
    </div>
</template>
