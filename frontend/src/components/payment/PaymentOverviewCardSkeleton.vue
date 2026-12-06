<script setup></script>

<template>
    <div class="w-full min-w-0 bg-neutral-100 rounded-default p-400 mobile-sm:p-500 tablet:p-600 flex flex-col gap-400 animate-pulse" aria-hidden="true">
        <div class="flex flex-col mobile-sm:flex-row mobile-sm:items-center mobile-sm:justify-between gap-200">
            <div class="h-7.5 w-44 max-w-full bg-neutral-200 rounded-default"></div>
            <div class="h-8 w-24 shrink-0 self-start mobile-sm:self-auto bg-neutral-200 rounded-xl"></div>
        </div>

        <hr class="border-t border-border-default m-0" />

        <div class="grid grid-cols-1 mobile-sm:grid-cols-2 tablet:grid-cols-3 gap-300">
            <div v-for="n in 3" :key="n" class="flex flex-col gap-50 min-w-0" :class="n === 3 ? 'mobile-sm:col-span-2 tablet:col-span-1' : ''">
                <div class="h-4 w-24 bg-neutral-200 rounded-default"></div>
                <div class="h-6 tablet:h-7.5 w-36 max-w-full bg-neutral-200 rounded-default"></div>
            </div>
        </div>

        <div class="bg-neutral-50 rounded-default p-300 mobile-sm:p-400 flex flex-col gap-200">
            <div v-for="n in 2" :key="n" class="flex justify-between items-baseline gap-200">
                <div class="h-6 w-28 bg-neutral-200 rounded-default"></div>
                <div class="h-6 w-32 bg-neutral-200 rounded-default"></div>
            </div>
            <div class="flex flex-col mobile-sm:flex-row mobile-sm:items-baseline mobile-sm:justify-between gap-100 mobile-sm:gap-200 pt-200 border-t border-border-default">
                <div class="h-6 w-32 bg-neutral-200 rounded-default"></div>
                <div class="h-6 w-36 bg-neutral-200 rounded-default"></div>
            </div>
        </div>

        <div class="h-8 w-full mobile-sm:w-28 mobile-sm:self-end bg-neutral-200 rounded-xl"></div>
    </div>
</template>
