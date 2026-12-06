<script setup>
import { computed } from 'vue';
import AppIcon from '@/components/common/AppIcon.vue';

const props = defineProps({
    label: {
        type: String,
        required: true,
    },
    to: {
        type: [String, Object],
        default: null,
    },
    iconName: {
        type: String,
        required: true,
    },
    isActive: {
        type: Boolean,
        default: false,
    },
    isCollapsed: {
        type: Boolean,
        default: false,
    },
    variant: {
        type: String,
        default: 'default',
        validator: value => ['default', 'danger'].includes(value),
    },
});

const stateClasses = computed(() => {
    if (props.isActive) return 'bg-action-primary text-text-inverse shadow-default';
    if (props.variant === 'danger') return 'text-text-secondary hover:bg-status-error-bg hover:text-status-error';
    return 'text-text-secondary hover:bg-action-secondary-hover hover:text-text-primary';
});
</script>

<template>
    <component
        :is="to ? 'router-link' : 'button'"
        :to="to"
        :type="to ? undefined : 'button'"
        :title="isCollapsed ? label : undefined"
        :aria-label="isCollapsed ? label : undefined"
        :aria-current="isActive ? 'page' : undefined"
        class="group flex w-full min-w-0 items-center overflow-hidden rounded-lg p-200 text-h5 select-none cursor-pointer transition-[background-color,color,box-shadow] duration-300 ease-smooth motion-reduce:transition-none focus-ring"
        :class="stateClasses"
    >
        <AppIcon class="shrink-0 transition-[translate,scale,transform] duration-250 ease-smooth transform-gpu motion-reduce:transition-none group-hover:scale-110" :name="iconName" :is-active="isActive" />
        <span
            class="block min-w-0 overflow-hidden whitespace-nowrap text-left transition-[opacity,max-width,width,padding,translate,scale,transform] duration-300 ease-smooth motion-reduce:transition-none"
            :class="[isCollapsed ? 'pointer-events-none w-0 max-w-0 p-0 opacity-0' : 'max-w-full flex-1 pl-200 opacity-100', isActive ? '' : 'group-hover:translate-x-50']"
        >
            {{ label }}
        </span>
    </component>
</template>
