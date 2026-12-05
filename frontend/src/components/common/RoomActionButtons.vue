<script setup>
import { Eye, SquarePen, Trash2 } from 'lucide-vue-next';

defineEmits(['view', 'edit', 'delete']);
</script>

<template>
    <div class="flex items-center justify-end gap-3 select-none">
        <button
            @click="$emit('view')"
            class="p-1.5 rounded-default text-text-secondary hover:text-action-primary hover:bg-action-secondary-hover transition-colors cursor-pointer"
            title="View Room Detail"
        >
            <Eye class="w-6 h-6" />
        </button>

        <button @click="$emit('edit')" class="p-1.5 rounded-default text-text-secondary hover:text-action-primary hover:bg-action-secondary-hover transition-colors cursor-pointer" title="Edit Room">
            <SquarePen class="w-6 h-6" />
        </button>

        <button @click="$emit('delete')" class="p-1.5 rounded-default text-text-secondary hover:text-status-error hover:bg-status-error-bg transition-colors cursor-pointer" title="Delete Room">
            <Trash2 class="w-6 h-6" />
        </button>
    </div>
</template>
