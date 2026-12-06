<script setup>
import heroTenant1 from '@/assets/images/avatars/hero-tenant-1.webp';
import heroTenant2 from '@/assets/images/avatars/hero-tenant-2.webp';
import heroTenant3 from '@/assets/images/avatars/hero-tenant-3.webp';

const highlightImages = [
    { src: heroTenant1, alt: 'Happy KOSANMU tenant, first portrait' },
    { src: heroTenant2, alt: 'Happy KOSANMU tenant, second portrait' },
    { src: heroTenant3, alt: 'Happy KOSANMU tenant, third portrait' },
];
</script>

<template>
    <section aria-labelledby="browse-hero-title" class="w-full">
        <div class="relative w-full h-72 mobile-sm:h-80 tablet:h-120.75 rounded-xl overflow-hidden flex flex-col justify-end tablet:justify-center px-4 mobile-sm:px-6 tablet:px-8 pb-6 mobile-sm:pb-8 tablet:pb-0">
            <img src="@/assets/images/landing/hero-building.webp" alt="" width="1361" height="436" class="absolute inset-0 w-full h-full object-cover object-center" loading="eager" fetchpriority="high" decoding="async" aria-hidden="true" />
            <div class="absolute inset-0 bg-linear-to-t from-neutral-950/75 via-neutral-900/35 to-transparent tablet:bg-linear-to-r tablet:from-neutral-950/75 tablet:via-neutral-900/40 tablet:to-transparent" aria-hidden="true"></div>
            <div class="relative z-10 flex flex-col gap-2 mobile-sm:gap-3 max-w-2xl">
                <h1 id="browse-hero-title" class="text-h3 mobile-sm:text-h2 laptop-sm:text-h1 text-text-inverse tracking-tight leading-tight hero-text-shadow">
                    Your Everyday

                    <span class="inline-flex items-center -space-x-1.5 tablet:-space-x-2 align-middle mx-1 mobile-sm:mx-2">
                        <img
                            v-for="(img, index) in highlightImages"
                            :key="index"
                            :src="img.src"
                            :alt="img.alt" width="160" height="160" loading="lazy" decoding="async"
                            class="w-7 h-7 mobile-sm:w-8 mobile-sm:h-8 tablet:w-10 tablet:h-10 rounded-full border-2 border-neutral-50 object-cover"
                        />
                    </span>

                    <br class="hidden mobile:block" />
                    Space Starts Here
                </h1>

                <p class="text-body-md mobile-sm:text-body-lg tablet:text-h5 text-neutral-50 hero-text-shadow max-w-xs mobile-sm:max-w-sm">Find a room that supports your daily routine with comfort and simplicity.</p>
            </div>
        </div>
    </section>
</template>

<style scoped>
.hero-text-shadow {
    text-shadow: 0 1px 8px rgb(0 0 0 / 0.35);
}
</style>
