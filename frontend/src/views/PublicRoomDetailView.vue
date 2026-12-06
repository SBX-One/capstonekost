<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useTenantRoom } from '@/composables/useTenantRoom';
import { useAuthStore } from '@/stores/authStore';
import { WHATSAPP_CONTACT_NUMBER, formatDate, formatRoomTypeName, formatRupiah } from '@/utils/formatters';
import { setPageMeta } from '@/utils/seo';

const APP_NAME = import.meta.env.VITE_APP_NAME || 'Kost Management';

import RoomDetailGallery from '@/components/rooms/detail/RoomDetailGallery.vue';
import RoomDetailInfo from '@/components/rooms/detail/RoomDetailInfo.vue';
import RoomDetailSidebar from '@/components/rooms/detail/RoomDetailSidebar.vue';
import AppWhatsAppModal from '@/components/common/AppWhatsAppModal.vue';
import ErrorBanner from '@/components/common/ErrorBanner.vue';
import AppLoginModal from '@/components/common/AppLoginModal.vue';

const props = defineProps({
    id: {
        type: [String, Number],
        required: true,
    },
});

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const { fetchTenantRoomById, getRoomById, isFetchingDetail, error } = useTenantRoom();

const room = computed(() => getRoomById(props.id));

const isWhatsAppModalOpen = ref(false);
const isLoginModalOpen = ref(false);

const whatsappMessage = computed(() => {
    const roomName = room.value?.name || `Room #${props.id}`;
    return `Hello, I would like to ask about the availability of "${roomName}".`;
});

const loadRoomData = async roomId => {
    try {
        await fetchTenantRoomById(roomId);
        if (!room.value && !error.value) {
            router.replace({ name: 'public-rooms' });
        }
    } catch (err) {
        console.error('Failed to fetch room detail:', err);
        router.replace({ name: 'public-rooms' });
    }
};

onMounted(() => {
    loadRoomData(props.id);
});

watch(
    () => props.id,
    newId => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        loadRoomData(newId);
    }
);

watch(
    room,
    value => {
        if (!value) return;
        const roomType = formatRoomTypeName(value.room_type?.name ?? value.room_type, 'Room');
        const summary = value.description || value.overview || '';
        setPageMeta({
            title: `${roomType} ${value.name} — ${APP_NAME}`,
            description: `${roomType} ${value.name}${value.price ? ` for ${formatRupiah(value.price)} per month` : ''}. ${summary}`.trim().slice(0, 160),
        });
    },
    { immediate: true }
);

const handleBack = () => {
    router.back();
};

const handleAskClick = () => {
    isWhatsAppModalOpen.value = true;
};

const handleLoginModalSubmit = () => {
    isLoginModalOpen.value = false;
    router.push({ name: 'login', query: { redirect: route.fullPath } });
};

const handleBookClick = payload => {
    if (!authStore.isAuthenticated) {
        isLoginModalOpen.value = true;
        return;
    }

    const selectedDate = payload?.checkInDate || formatDate(new Date(), 'YYYY-MM-DD');

    router.push({
        name: 'tenant-booking-request',
        params: { id: props.id },
        query: { moveIn: selectedDate },
    });
};
</script>

<template>
    <div class="w-full px-300 mobile:px-400 tablet:px-600 laptop:px-800 pt-400 mobile:pt-500 tablet:pt-600 laptop-sm:pt-700 laptop:pt-800 desktop-lg:pt-900 pb-500 tablet:pb-700 laptop-sm:pb-800 laptop:pb-1000 desktop-lg:pb-1100 mx-auto min-w-0 desktop:max-w-wide desktop-lg:max-w-ultra" :aria-busy="isFetchingDetail">
        <button @click="handleBack" class="flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors mb-300 tablet:mb-400 min-h-10 w-fit cursor-pointer rounded-default focus-ring">
            <svg class="w-5 h-5" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M3.33301 10H16.6663" stroke-width="1.5" stroke-linejoin="round" stroke="currentColor" />
                <path d="M8.33301 5L3.33301 10L8.33301 15" stroke-width="1.5" stroke-linejoin="round" stroke="currentColor" />
            </svg>
            <span class="text-body-lg font-medium">Back to Room</span>
        </button>

        <div v-if="isFetchingDetail && !room" class="flex flex-col w-full gap-500 tablet:gap-800 animate-pulse" aria-busy="true" aria-label="Loading room details">
            <div class="grid grid-cols-1 laptop-sm:grid-cols-12 gap-4 laptop-sm:gap-8 w-full">
                <div class="laptop-sm:col-span-9 w-full aspect-4/3 laptop-sm:aspect-auto laptop-sm:h-125 laptop:h-150 desktop:h-173 rounded-lg bg-neutral-200"></div>
                <div class="hidden laptop-sm:flex laptop-sm:col-span-3 flex-col gap-4 laptop-sm:h-125 laptop:h-150 desktop:h-173">
                    <div v-for="i in 4" :key="'thumb-' + i" class="w-full flex-1 rounded-lg bg-neutral-200"></div>
                </div>
            </div>

            <div class="grid grid-cols-1 laptop-sm:grid-cols-12 gap-500 laptop-sm:gap-600 items-start min-w-0">
                <div class="laptop-sm:col-span-8 flex flex-col min-w-0">
                    <div class="flex flex-col gap-500 tablet:gap-600 w-full min-w-0">
                        <section class="flex flex-col gap-200 tablet:gap-300">
                            <div class="flex items-center gap-200 mobile:gap-300 flex-wrap">
                                <div class="w-3/4 tablet:w-1/2 h-10 tablet:h-12 bg-neutral-200 rounded-default"></div>
                                <div class="w-24 h-8 bg-neutral-200 rounded-xl"></div>
                            </div>
                            <div class="w-1/3 h-6 bg-neutral-200 rounded-default"></div>
                        </section>

                        <section class="flex flex-col gap-200">
                            <div v-for="i in 3" :key="'desc-' + i" class="h-6 bg-neutral-200 rounded-default" :class="i === 3 ? 'w-5/6' : 'w-full'"></div>
                        </section>

                        <section v-for="group in 2" :key="'group-' + group" class="flex flex-col gap-200">
                            <div class="grid grid-cols-1 mobile-sm:grid-cols-2 tablet:grid-cols-3 gap-200 mobile-sm:gap-300 w-full min-w-0">
                                <div v-for="i in 3" :key="'card-' + group + '-' + i" class="flex flex-col gap-200 p-300 min-w-0 bg-surface-default border border-border-default rounded-default">
                                    <div class="w-2/3 h-6 bg-neutral-200 rounded-default"></div>
                                    <div class="flex items-start gap-200 w-full min-w-0">
                                        <div class="w-6 h-6 bg-neutral-200 rounded-full shrink-0"></div>
                                        <div class="h-6 flex-1 bg-neutral-200 rounded-default"></div>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>

                <aside class="laptop-sm:col-span-4 laptop-sm:sticky laptop-sm:top-24 min-w-0">
                    <div class="bg-neutral-200 rounded-default p-400 mobile:px-400 mobile:py-500 flex flex-col gap-400 mobile:gap-500 shadow-default w-full min-w-0">
                        <div class="flex flex-col gap-1 min-w-0">
                            <div class="w-24 h-6 bg-neutral-300 rounded-default"></div>
                            <div class="w-3/4 h-10 mobile:h-15 bg-neutral-300 rounded-default"></div>
                        </div>
                        <div class="flex flex-col gap-3">
                            <div class="w-28 h-6 bg-neutral-300 rounded-default"></div>
                            <div class="w-full h-13.5 bg-neutral-300 rounded-xl"></div>
                        </div>
                        <div class="flex flex-col gap-4">
                            <div class="w-full h-11 bg-neutral-300 rounded-xl"></div>
                            <div class="w-full h-11 bg-neutral-300 rounded-xl"></div>
                            <div class="flex items-center justify-center gap-3 p-3">
                                <div class="w-40 h-5 bg-neutral-300 rounded-default"></div>
                            </div>
                        </div>
                    </div>
                </aside>
            </div>
        </div>

        <ErrorBanner v-else-if="!room && error" title="Couldn't load this room" :message="error" retryable @retry="loadRoomData(props.id)" />

        <div v-else-if="room" class="flex flex-col w-full gap-500 tablet:gap-800">
            <RoomDetailGallery :image-paths="room.image_paths" />
            <div class="grid grid-cols-1 laptop-sm:grid-cols-12 gap-500 laptop-sm:gap-600 items-start min-w-0">
                <div class="laptop-sm:col-span-8 flex flex-col min-w-0">
                    <RoomDetailInfo :room="room" />
                </div>
                <aside class="laptop-sm:col-span-4 laptop-sm:sticky laptop-sm:top-24 min-w-0">
                    <RoomDetailSidebar :price="room.price" @ask="handleAskClick" @book="handleBookClick" />
                </aside>
            </div>
        </div>

        <AppWhatsAppModal
            :is-open="isWhatsAppModalOpen"
            :phone="WHATSAPP_CONTACT_NUMBER"
            :message="whatsappMessage"
            title="Ask the Owner"
            description="Ask about room availability, facilities, or visit schedules via WhatsApp."
            @close="isWhatsAppModalOpen = false"
        />

        <AppLoginModal
            :is-open="isLoginModalOpen"
            message="Sign in to your account to continue booking this room"
            @close="isLoginModalOpen = false"
            @submit="handleLoginModalSubmit"
        />
    </div>
</template>
