<script setup></script>

<template>
    <div class="animate-pulse" aria-busy="true" aria-label="Loading room form">
        <div class="grid grid-cols-1 laptop-sm:grid-cols-12 gap-800" aria-hidden="true">
            <div class="laptop-sm:col-span-7 flex flex-col gap-500">
                <div class="grid grid-cols-1 tablet:grid-cols-2 gap-400">
                    <div v-for="n in 2" :key="`row1-${n}`" class="flex flex-col gap-200 w-full">
                        <div class="h-6 w-28 rounded-default bg-neutral-200" />
                        <div class="h-12 w-full rounded-default bg-neutral-200" />
                    </div>
                </div>

                <div class="grid grid-cols-1 tablet:grid-cols-2 gap-400">
                    <div v-for="n in 2" :key="`row2-${n}`" class="flex flex-col gap-200 w-full">
                        <div class="h-6 w-20 rounded-default bg-neutral-200" />
                        <div class="h-12 w-full rounded-default bg-neutral-200" />
                    </div>
                </div>

                <div class="flex flex-col gap-200 w-full">
                    <div class="h-6 w-24 rounded-default bg-neutral-200" />
                    <div class="flex flex-wrap gap-200">
                        <div v-for="n in 5" :key="`fac-${n}`" class="h-10 w-28 rounded-xl bg-neutral-200" />
                    </div>
                </div>

                <div class="flex flex-col gap-200 w-full">
                    <div class="h-6 w-24 rounded-default bg-neutral-200" />
                    <div class="h-24 w-full rounded-default bg-neutral-200" />
                </div>
                <div class="flex flex-col gap-200 w-full">
                    <div class="h-6 w-28 rounded-default bg-neutral-200" />
                    <div class="h-36 w-full rounded-default bg-neutral-200" />
                </div>
                <div class="flex flex-col gap-200 w-full">
                    <div class="h-6 w-16 rounded-default bg-neutral-200" />
                    <div class="h-30 w-full rounded-default bg-neutral-200" />
                </div>
            </div>

            <div class="laptop-sm:col-span-5 flex flex-col gap-200">
                <div class="h-6 w-24 rounded-default bg-neutral-200" />
                <div class="w-full aspect-4/3 rounded-lg bg-neutral-200" />
                <div class="grid grid-cols-3 gap-200">
                    <div v-for="n in 3" :key="`img-${n}`" class="aspect-square rounded-default bg-neutral-200" />
                </div>
            </div>
        </div>

        <div class="mt-600 pt-500 border-t border-border-default flex flex-col-reverse mobile-sm:flex-row mobile-sm:justify-end gap-200 mobile-sm:gap-300" aria-hidden="true">
            <div class="h-12 w-full mobile-sm:w-28 rounded-default bg-neutral-200" />
            <div class="h-12 w-full mobile-sm:w-40 rounded-default bg-neutral-200" />
        </div>
    </div>
</template>
