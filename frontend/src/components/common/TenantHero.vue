<script setup>
import BaseButton from '@/components/common/BaseButton.vue';
import heroImage from '@/assets/images/landing/hero-building.webp';

defineProps({
    label: {
        type: String,
        default: 'My Booking',
    },
    title: {
        type: String,
        default: 'Your Stay, All in One Place.',
    },
    subtitle: {
        type: String,
        default: 'Easily track your bookings, check your rental status, and stay updated throughout your stay.',
    },
    buttonText: {
        type: String,
        default: 'Browse Rooms',
    },
});

defineEmits(['action']);
</script>

<template>
    <section
        class="relative w-full rounded-xl overflow-hidden min-h-81.25 flex items-center"
        :style="{ backgroundImage: `url(${heroImage})`, backgroundPosition: 'center right', backgroundSize: 'cover', backgroundRepeat: 'no-repeat' }"
    >
        <div class="absolute inset-0 bg-[#5B9BD5]/80 tablet:hidden z-0"></div>

        <div class="relative z-10 p-5 mobile-sm:p-6 mobile:p-10 laptop:p-12 flex flex-col gap-6 w-full max-w-xl">
            <header class="flex flex-col gap-1">
                <span class="text-body-sm uppercase font-semibold text-text-inverse tracking-widest">
                    <slot name="label">{{ label }}</slot>
                </span>
                <h1 class="text-h2 tablet:text-h1 font-bold text-text-inverse leading-tight text-balance">
                    {{ title }}
                </h1>
            </header>

            <p class="text-body-md text-text-inverse max-w-md text-pretty">
                {{ subtitle }}
            </p>

            <BaseButton variant="primary" size="sm" @click="$emit('action')">
                {{ buttonText }}
            </BaseButton>
        </div>
    </section>
</template>
