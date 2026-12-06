<script setup>
const highlightImages = [
    'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&q=80&w=150&h=150',
    'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&q=80&w=150&h=150',
    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=150&h=150',
];
</script>

<template>
    <section aria-labelledby="browse-hero-title" class="w-full">
        <div class="relative w-full h-72 mobile-sm:h-80 tablet:h-120.75 rounded-xl overflow-hidden flex flex-col justify-end tablet:justify-center px-4 mobile-sm:px-6 tablet:px-8 pb-6 mobile-sm:pb-8 tablet:pb-0">
            <img src="@/assets/images/landing/hero-building.webp" alt="" class="absolute inset-0 w-full h-full object-cover object-center" loading="eager" aria-hidden="true" />
            <div class="absolute inset-0 bg-linear-to-t from-neutral-950/60 via-neutral-900/20 to-transparent tablet:bg-linear-to-r tablet:from-neutral-950/60 tablet:via-neutral-900/25 tablet:to-transparent" aria-hidden="true"></div>
            <div class="relative z-10 flex flex-col gap-2 mobile-sm:gap-3 max-w-2xl">
                <h1 id="browse-hero-title" class="text-h3 mobile-sm:text-h2 laptop-sm:text-h1 text-text-inverse tracking-tight leading-tight hero-text-shadow">
                    Your Everyday

                    <span class="inline-flex items-center -space-x-1.5 tablet:-space-x-2 align-middle mx-1 mobile-sm:mx-2" aria-hidden="true">
                        <img
                            v-for="(img, index) in highlightImages"
                            :key="index"
                            :src="img"
                            alt=""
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
