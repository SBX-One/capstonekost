<script setup></script>

<template>
    <div class="bg-neutral-100 rounded-default p-4 mobile-sm:p-5 tablet:p-6 flex flex-col gap-4 mobile-sm:gap-6 animate-pulse" aria-hidden="true">
        <div class="flex flex-col mobile:flex-row mobile:items-start justify-between gap-4 mobile:gap-5">
            <div class="flex flex-col mobile:flex-row mobile:items-start gap-4 mobile:gap-5 flex-1 min-w-0">
                <div class="w-full mobile:w-56 tablet:w-60 aspect-16/10 rounded-default shrink-0 bg-neutral-200"></div>

                <div class="flex flex-col gap-3 flex-1 min-w-0">
                    <div class="flex items-start justify-between gap-3 mobile:block">
                        <div class="h-7.5 w-56 max-w-full bg-neutral-200 rounded-default"></div>
                        <div class="mobile:hidden shrink-0 h-8 w-20 bg-neutral-200 rounded-xl"></div>
                    </div>

                    <div class="flex flex-col">
                        <div class="h-6 w-full max-w-xl bg-neutral-200 rounded-default"></div>
                        <div class="h-6 w-3/4 max-w-md bg-neutral-200 rounded-default"></div>
                    </div>

                    <div class="flex items-center gap-1.5">
                        <div class="w-4 h-4 bg-neutral-200 rounded-full shrink-0"></div>
                        <div class="h-6 w-32 bg-neutral-200 rounded-default"></div>
                    </div>
                </div>
            </div>

            <div class="hidden mobile:block shrink-0 h-8 w-20 bg-neutral-200 rounded-xl"></div>
        </div>

        <div class="pt-4 mobile-sm:pt-6 border-t border-border-default flex flex-col mobile-sm:flex-row mobile-sm:items-center justify-between gap-3 mobile-sm:gap-4">
            <div class="h-6 w-48 max-w-full bg-neutral-200 rounded-default"></div>
            <div class="h-8 w-full mobile-sm:w-24 bg-neutral-200 rounded-xl"></div>
        </div>
    </div>
</template>
