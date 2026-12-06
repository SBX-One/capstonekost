<script setup>
import HeroSection from '@/components/landing/HeroSection.vue';
import AboutSection from '@/components/landing/AboutSection.vue';
import RoomTypeSection from '@/components/landing/RoomTypeSection.vue';
import FeaturedRoomsSection from '@/components/landing/FeaturedRoomsSection.vue';
import TestimonialSection from '@/components/landing/TestimonialSection.vue';
import CTASection from '@/components/landing/CTASection.vue';
import { useRouter } from 'vue-router';

const router = useRouter();

const goToRooms = (query = {}) => router.push({ name: 'public-rooms', query });
const goToRoomDetail = id => router.push({ name: 'tenant-room-detail', params: { id } });
</script>

<template>
    <HeroSection @browse="goToRooms()" />
    <AboutSection />
    <FeaturedRoomsSection @browse="goToRooms()" @view-room="goToRoomDetail" />
    <RoomTypeSection @browse="goToRooms" @view-room="goToRoomDetail" />
    <TestimonialSection />
    <CTASection @browse="goToRooms()" />
</template>
