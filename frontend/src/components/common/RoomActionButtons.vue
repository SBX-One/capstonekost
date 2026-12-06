<script setup>
import { Eye, SquarePen, Trash2 } from 'lucide-vue-next';

defineEmits(['view', 'edit', 'delete']);
</script>

<template>
    <div class="flex flex-nowrap items-center justify-end gap-100 mobile-sm:gap-200 select-none">
        <button
            type="button"
            @click="$emit('view')"
            aria-label="View room detail"
            class="inline-flex items-center justify-center w-8 h-8 shrink-0 rounded-default text-text-secondary hover:text-action-primary hover:bg-action-secondary-hover transition-colors cursor-pointer focus-ring"
            title="View Room Detail"
        >
            <Eye class="w-5 h-5 shrink-0 block" aria-hidden="true" />
        </button>

        <button type="button" aria-label="Edit room" @click="$emit('edit')" class="focus-ring inline-flex items-center justify-center w-8 h-8 shrink-0 rounded-default text-text-secondary hover:text-action-primary hover:bg-action-secondary-hover transition-colors cursor-pointer" title="Edit Room">
            <SquarePen class="w-5 h-5 shrink-0 block" aria-hidden="true" />
        </button>

        <button type="button" aria-label="Delete room" @click="$emit('delete')" class="focus-ring inline-flex items-center justify-center w-8 h-8 shrink-0 rounded-default text-text-secondary hover:text-status-error hover:bg-status-error-bg transition-colors cursor-pointer" title="Delete Room">
            <Trash2 class="w-5 h-5 shrink-0 block" aria-hidden="true" />
        </button>
    </div>
</template>
