<script setup>
import BaseButton from '@/components/common/BaseButton.vue';
import ctaImage from '@/assets/images/landing/cta-bedroom.webp';

defineEmits(['browse']);
</script>

<template>
    <section aria-labelledby="cta-heading" class="w-full px-300 mobile:px-400 tablet:px-600 laptop:px-800 mx-auto desktop:max-w-wide desktop-lg:max-w-ultra py-500 tablet:py-700 laptop-sm:py-800 laptop:py-1000 desktop-lg:py-1100 bg-bg-default flex flex-col gap-500 tablet:gap-800">
        <span class="px-4 py-2 w-fit border border-border-default rounded-xl text-body-md text-text-secondary bg-transparent select-none"> Join KOSANMU </span>
        <div class="flex flex-col gap-500 tablet:gap-800">
            <div data-aos="fade-up" class="grid grid-cols-1 laptop-sm:grid-cols-2 gap-6 laptop-sm:gap-12 items-end w-full">
                <h2 id="cta-heading" class="text-h3 tablet:text-h2 text-text-primary tracking-tight leading-snug text-balance">Ready to make KOSANMU your next home?</h2>
                <div class="flex flex-col items-start laptop-sm:items-end">
                    <p class="text-body-md tablet:text-body-lg max-w-sm text-text-secondary text-left text-pretty laptop-sm:text-right">Join KOSANMU and discover a comfortable space that feels right for you.</p>
                </div>
            </div>

            <div data-aos="fade-up" data-aos-delay="75">
            <figure class="relative w-full h-75 mobile-sm:h-90 tablet:h-120 laptop-sm:h-150 desktop:h-170 rounded-xl overflow-hidden group">
                <img
                    :src="ctaImage"
                    alt="Cozy KOSANMU bedroom interior" width="1280" height="1280" decoding="async"
                    loading="lazy"
                    class="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-smooth transform-gpu group-hover:scale-[1.03]"
                />
                <div class="absolute inset-0 bg-black/15 transition-colors duration-500 group-hover:bg-black/25 pointer-events-none"></div>
                <div class="absolute inset-0 flex items-center justify-center z-10">
                    <BaseButton variant="primary" size="lg" class="shadow-default" @click="$emit('browse')"> Get Started </BaseButton>
                </div>
            </figure>
            </div>
        </div>
    </section>
</template>
