<script setup>
import { computed } from 'vue';
import { getImageUrl, normalizeImages, ROOM_FALLBACK_IMAGE } from '@/utils/imageUtils';
import { formatRupiah, formatDate, formatDuration, formatRoomTypeName } from '@/utils/formatters';
import RoomStatusBadge from '@/components/common/RoomStatusBadge.vue';
import BaseButton from '@/components/common/BaseButton.vue';

const props = defineProps({
    booking: {
        type: Object,
        required: true,
    },
    variant: {
        type: String,
        default: 'default',
        validator: val => ['default', 'dashboard'].includes(val),
    },
});

defineEmits(['cancel', 'view-details', 'rebook', 'pay-now']);

const isDashboard = computed(() => props.variant === 'dashboard');

const roomInfo = computed(() => props.booking.booked_room || props.booking.room || {});
const bookingInfo = computed(() => props.booking.booking_records || props.booking || {});

const roomImage = computed(() => {
    const images = normalizeImages(roomInfo.value.image_paths);
    return images.length > 0 ? getImageUrl(images[0].path) : '';
});

const handleImageError = event => {
    if (event?.target) {
        event.target.onerror = null;
        event.target.src = ROOM_FALLBACK_IMAGE;
    }
};

const roomTitle = computed(() => formatRoomTypeName(roomInfo.value.room_type?.name, 'Room'));
const roomSubtitle = computed(() => `Room ${roomInfo.value.name || '-'} • Floor ${roomInfo.value.floor || '-'}`);

const moveIn = computed(() => formatDate(bookingInfo.value.move_in));
const moveOut = computed(() => formatDate(bookingInfo.value.move_out));
const duration = computed(() => formatDuration(bookingInfo.value.rental_duration));
const monthlyRent = computed(() => formatRupiah(roomInfo.value.price));
const totalRent = computed(() => formatRupiah(bookingInfo.value.total));
const status = computed(() => (bookingInfo.value.status || 'pending').toLowerCase());
</script>

<template>
    <article
        class="w-full bg-bg-default rounded-default flex flex-col tablet:flex-row group transition-[border-color,box-shadow] duration-300 ease-smooth hover:shadow-default"
        :class="isDashboard ? 'bg-surface-default px-2 py-3 gap-8' : 'p-4 mobile-sm:p-5 tablet:p-8 gap-4 mobile-sm:gap-6 border border-border-default'"
    >
        <div class="shrink-0 bg-neutral-200 rounded-default overflow-hidden aspect-video tablet:aspect-4/3" :class="isDashboard ? 'w-full tablet:w-48' : 'w-full tablet:w-64'">
            <img v-if="roomImage" :src="roomImage" :alt="`Image of ${roomTitle}`" class="w-full h-full object-cover transition-transform duration-500 ease-smooth transform-gpu group-hover:scale-[1.03]" loading="lazy" @error="handleImageError" />
            <div v-else class="w-full h-full flex items-center justify-center text-text-disabled">
                <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="1.5"
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                </svg>
            </div>
        </div>

        <div class="flex-1 flex flex-col justify-between" :class="isDashboard ? 'gap-4' : 'gap-8'">
            <header class="flex flex-col mobile-sm:flex-row justify-between items-start gap-2 mobile-sm:gap-4">
                <div class="flex flex-col gap-1 min-w-0">
                    <h3 class="text-h4 text-text-primary tracking-tight wrap-break-word">{{ roomTitle }}</h3>
                    <p class="text-body-sm text-text-secondary wrap-break-word">{{ roomSubtitle }}</p>
                </div>
                <RoomStatusBadge :status="status" />
            </header>

            <div
                class="w-full rounded-default grid gap-4 tablet:gap-6 min-w-0"
                :class="isDashboard ? 'grid-cols-2 mobile:grid-cols-3 tablet:grid-cols-5 p-2 bg-bg-default' : 'bg-surface-default px-3 py-4 grid-cols-1 mobile-sm:grid-cols-2 tablet:grid-cols-4'"
            >
                <div class="flex flex-col gap-2 min-w-0">
                    <span class="text-body-sm text-text-secondary truncate">Move-in</span>
                    <strong class="text-body-md text-text-primary font-semibold truncate">{{ moveIn }}</strong>
                </div>

                <div class="flex flex-col gap-2 min-w-0">
                    <span class="text-body-sm text-text-secondary truncate">Move-out</span>
                    <strong class="text-body-md text-text-primary font-semibold truncate">{{ moveOut }}</strong>
                </div>

                <div class="flex flex-col gap-2 min-w-0">
                    <span class="text-body-sm text-text-secondary truncate">Rental Duration</span>
                    <strong class="text-body-md text-text-primary font-semibold truncate" :title="duration">{{ duration }}</strong>
                </div>

                <div class="flex flex-col gap-2 min-w-0">
                    <span class="text-body-sm text-text-secondary truncate">Monthly Rent</span>
                    <strong class="text-body-md text-text-primary font-semibold truncate" :title="monthlyRent">{{ monthlyRent }}</strong>
                </div>

                <div v-if="isDashboard" class="flex flex-col gap-2 min-w-0">
                    <span class="text-body-sm text-text-secondary truncate">Total Rent</span>
                    <strong class="text-body-md text-text-primary font-semibold truncate" :title="totalRent">{{ totalRent }}</strong>
                </div>
            </div>

            <footer v-if="!isDashboard" class="flex flex-col mobile-sm:flex-row justify-between items-start mobile-sm:items-end gap-4 mt-auto">
                <div class="flex flex-col gap-2 min-w-0">
                    <span class="text-h5 text-text-secondary">Total</span>
                    <strong class="text-h4 mobile-sm:text-h3 text-text-primary tracking-tight wrap-break-word">{{ totalRent }}</strong>
                </div>

                <div class="flex flex-col mobile-sm:flex-row mobile-sm:flex-wrap mobile-sm:items-center gap-3 w-full mobile-sm:w-auto mt-2 mobile-sm:mt-0">
                    <BaseButton v-if="status === 'pending'" variant="destructive" size="sm" @click="$emit('cancel', booking.id)" class="flex-1 mobile-sm:flex-none"> Cancel Booking </BaseButton>
                    <BaseButton v-if="status === 'approved'" variant="primary" size="sm" @click="$emit('pay-now', booking)" class="flex-1 mobile-sm:flex-none"> Pay Now </BaseButton>
                    <BaseButton v-if="status === 'completed'" variant="primary" size="sm" @click="$emit('rebook', roomInfo.id)" class="flex-1 mobile-sm:flex-none"> Rebook this room </BaseButton>
                    <BaseButton v-if="status !== 'pending'" variant="secondary" size="sm" @click="$emit('view-details', booking.id)" class="flex-1 mobile-sm:flex-none"> View Details </BaseButton>
                    <BaseButton v-if="status === 'pending'" variant="primary" size="sm" @click="$emit('view-details', booking.id)" class="flex-1 mobile-sm:flex-none"> View Details </BaseButton>
                </div>
            </footer>
        </div>
    </article>
</template>
