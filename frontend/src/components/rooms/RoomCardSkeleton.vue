<script setup></script>

<template>
    <div
        class="relative w-full h-[350px] mobile-sm:h-[370px] tablet:h-[390px] laptop:h-[400px] desktop:h-[420px] rounded-xl overflow-hidden shadow-default select-none flex flex-col justify-between p-5 tablet:p-6 bg-neutral-800 animate-pulse"
        aria-hidden="true"
    >
        <div class="absolute inset-0 bg-linear-to-t from-black/90 via-black/35 via-50% to-transparent pointer-events-none" />
        <div class="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10 pointer-events-none" />

        <div class="relative z-10 flex justify-end items-start w-full">
            <div class="h-8 w-20 rounded-xl bg-neutral-700/80" />
        </div>

        <div class="relative z-10 flex flex-col gap-3 tablet:gap-4 min-w-0">
            <div class="flex flex-col gap-1.5">
                <div class="flex items-center justify-between gap-2">
                    <div class="h-7.5 w-36 max-w-full rounded-default bg-neutral-700/90" />
                    <div class="h-6.5 w-28 shrink-0 rounded-xl bg-neutral-700/60 border border-white/15" />
                </div>

                <div class="h-5.5 w-4/5 rounded-default bg-neutral-700/60" />
            </div>

            <div class="flex items-baseline gap-1">
                <div class="h-7.5 w-32 rounded-default bg-neutral-700/90" />
                <div class="h-4 w-12 rounded-default bg-neutral-700/50" />
            </div>

            <div class="flex items-center gap-2 flex-nowrap overflow-hidden">
                <div class="h-6.5 w-24 shrink-0 rounded-xl bg-neutral-700/60 border border-white/15" />
                <div class="h-6.5 w-16 shrink-0 rounded-xl bg-neutral-700/60 border border-white/15" />
                <div class="h-6.5 w-16 shrink-0 rounded-xl bg-neutral-700/60 border border-white/15" />
            </div>
        </div>
    </div>
</template>
