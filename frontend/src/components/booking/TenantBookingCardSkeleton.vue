<script setup>
import { computed } from 'vue';

const props = defineProps({
    variant: {
        type: String,
        default: 'default',
        validator: val => ['default', 'dashboard'].includes(val),
    },
});

const isDashboard = computed(() => props.variant === 'dashboard');
</script>

<template>
    <div
        class="w-full rounded-default flex flex-col tablet:flex-row animate-pulse"
        :class="isDashboard ? 'bg-surface-default px-2 py-3 gap-8' : 'bg-bg-default p-4 mobile-sm:p-5 tablet:p-8 gap-4 mobile-sm:gap-6 border border-border-default'"
        aria-hidden="true"
    >
        <div class="shrink-0 bg-neutral-200 rounded-default aspect-video tablet:aspect-4/3" :class="isDashboard ? 'w-full tablet:w-48' : 'w-full tablet:w-64'" />

        <div class="flex-1 flex flex-col justify-between min-w-0" :class="isDashboard ? 'gap-4' : 'gap-8'">
            <div class="flex flex-col mobile-sm:flex-row justify-between items-start gap-2 mobile-sm:gap-4">
                <div class="flex flex-col gap-1 min-w-0">
                    <div class="h-7.5 w-48 max-w-full rounded-default bg-neutral-200" />
                    <div class="h-4 w-32 max-w-full rounded-default bg-neutral-200" />
                </div>
                <div class="h-8 w-24 shrink-0 rounded-xl bg-neutral-200" />
            </div>

            <div
                class="w-full rounded-default grid gap-4 tablet:gap-6 min-w-0"
                :class="isDashboard ? 'grid-cols-2 mobile:grid-cols-3 tablet:grid-cols-5 p-2 bg-bg-default' : 'bg-surface-default px-3 py-4 grid-cols-1 mobile-sm:grid-cols-2 tablet:grid-cols-4'"
            >
                <div v-for="n in isDashboard ? 5 : 4" :key="n" class="flex flex-col gap-2 min-w-0">
                    <div class="h-4 w-20 rounded-default bg-neutral-200" />
                    <div class="h-6 w-28 max-w-full rounded-default bg-neutral-200" />
                </div>
            </div>

            <div v-if="!isDashboard" class="flex flex-col mobile-sm:flex-row justify-between items-start mobile-sm:items-end gap-4 mt-auto">
                <div class="flex flex-col gap-2 min-w-0">
                    <div class="h-6 w-14 rounded-default bg-neutral-200" />
                    <div class="h-7.5 mobile-sm:h-9 w-40 rounded-default bg-neutral-200" />
                </div>

                <div class="flex flex-col mobile-sm:flex-row mobile-sm:items-center gap-3 w-full mobile-sm:w-auto mt-2 mobile-sm:mt-0">
                    <div class="h-8 w-full mobile-sm:w-28 rounded-default bg-neutral-200" />
                    <div class="h-8 w-full mobile-sm:w-28 rounded-default bg-neutral-200" />
                </div>
            </div>
        </div>
    </div>
</template>
