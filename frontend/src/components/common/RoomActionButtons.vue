<script setup>
import { Eye, SquarePen, Trash2 } from 'lucide-vue-next';

defineEmits(['view', 'edit', 'delete']);
</script>

<template>
    <div class="flex flex-nowrap items-center justify-end gap-100 mobile-sm:gap-200 select-none">
        <button
            @click="$emit('view')"
            class="inline-flex items-center justify-center w-8 h-8 shrink-0 rounded-default text-text-secondary hover:text-action-primary hover:bg-action-secondary-hover transition-colors cursor-pointer"
            title="View Room Detail"
        >
            <Eye class="w-5 h-5 shrink-0 block" />
        </button>

        <button @click="$emit('edit')" class="inline-flex items-center justify-center w-8 h-8 shrink-0 rounded-default text-text-secondary hover:text-action-primary hover:bg-action-secondary-hover transition-colors cursor-pointer" title="Edit Room">
            <SquarePen class="w-5 h-5 shrink-0 block" />
        </button>

        <button @click="$emit('delete')" class="inline-flex items-center justify-center w-8 h-8 shrink-0 rounded-default text-text-secondary hover:text-status-error hover:bg-status-error-bg transition-colors cursor-pointer" title="Delete Room">
            <Trash2 class="w-5 h-5 shrink-0 block" />
        </button>
    </div>
</template>
