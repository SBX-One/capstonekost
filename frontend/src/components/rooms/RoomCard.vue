<script setup>
import { computed } from 'vue';
import { useMediaQuery } from '@vueuse/core';
import RoomStatusBadge from '@/components/common/RoomStatusBadge.vue';
import FacilityIcon from '@/components/common/FacilityIcon.vue';
import { getImageUrl, normalizeImages, ROOM_FALLBACK_IMAGE } from '@/utils/imageUtils';
import { formatRupiah, formatRoomTypeName } from '@/utils/formatters';

const props = defineProps({
    room: {
        type: Object,
        required: true,
        default: () => ({
            id: '',
            name: '',
            room_type: null,
            floor: 1,
            price: 0,
            status: 'available',
            overview: '',
            description: '',
            image_paths: [],
            facilities: [],
        }),
    },
});

const emit = defineEmits(['view']);

const primaryImage = computed(() => {
    const images = normalizeImages(props.room?.image_paths);
    return images.length > 0 ? getImageUrl(images[0].path) : null;
});

const handleImageError = event => {
    if (event?.target) {
        event.target.onerror = null;
        event.target.src = ROOM_FALLBACK_IMAGE;
    }
};

const displayTitle = computed(() => {
    return formatRoomTypeName(props.room.room_type?.name, props.room.name || 'Room');
});

const displayOverview = computed(() => {
    return props.room.overview || props.room.description || '';
});

const normalizedFacilities = computed(() => {
    if (!Array.isArray(props.room.facilities)) return [];
    return props.room.facilities.map(item => (typeof item === 'object' ? item.name : item));
});

const isTabletUp = useMediaQuery('(min-width: 768px)');
const maxVisibleFacilities = computed(() => (isTabletUp.value ? 3 : 2));

const displayedFacilities = computed(() => {
    return normalizedFacilities.value.slice(0, maxVisibleFacilities.value);
});

const extraFacilitiesCount = computed(() => {
    const total = normalizedFacilities.value.length;
    return Math.max(total - maxVisibleFacilities.value, 0);
});

const resolveFacilityIcon = facilityName => {
    if (facilityName.toLowerCase().includes('bed')) return 'Bed';
    return facilityName;
};

const handleCardClick = () => {
    if (props.room.id) {
        emit('view', props.room.id);
    }
};
</script>

<template>
    <article
        @click="handleCardClick"
        class="group relative w-full h-87.5 mobile-sm:h-92.5 tablet:h-97.5 laptop:h-[400px] desktop:h-105 rounded-xl overflow-hidden shadow-default cursor-pointer select-none transition-[translate,scale,transform,box-shadow] duration-250 ease-smooth transform-gpu hover:-translate-y-1 hover:shadow-default active:scale-[0.98] motion-reduce:transform-none flex flex-col justify-between p-5 tablet:p-6"
        :aria-label="`Room card: ${displayTitle}, Room ${room.name}`"
    >
        <img
            :src="primaryImage || ROOM_FALLBACK_IMAGE"
            :alt="`Interior of ${displayTitle} - Room ${room.name}`"
            class="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-smooth transform-gpu group-hover:scale-[1.03]"
            loading="lazy"
            decoding="async"
            width="400"
            height="420"
            @error="handleImageError"
        />

        <div
            class="absolute inset-x-0 bottom-0 h-[55%] backdrop-blur-md tablet:backdrop-blur-lg [-webkit-mask-image:linear-gradient(to_top,black_45%,transparent_100%)] mask-[linear-gradient(to_top,black_45%,transparent_100%)] pointer-events-none transition-opacity duration-500"
            aria-hidden="true"
        />

        <div class="absolute inset-0 bg-linear-to-t from-black/90 via-black/35 via-50% to-transparent pointer-events-none transition-opacity duration-500 group-hover:opacity-95" aria-hidden="true" />
        <div class="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10 pointer-events-none" aria-hidden="true" />

        <div class="relative z-10 flex justify-end items-start w-full">
            <RoomStatusBadge :status="room.status" />
        </div>

        <div class="relative z-10 flex flex-col gap-3 tablet:gap-4 text-text-inverse min-w-0">
            <div class="flex flex-col gap-1.5">
                <div class="flex items-center justify-between gap-2">
                    <h3 class="text-h4 text-text-inverse font-semibold tracking-tight truncate drop-shadow-xs">
                        {{ displayTitle }}
                    </h3>
                    <span class="px-2 py-1 text-body-sm text-text-inverse bg-black/40 backdrop-blur-md rounded-xl shrink-0 font-medium border border-white/15">
                        Floor {{ room.floor }} · Room {{ room.name }}
                    </span>
                </div>

                <p class="text-body-md text-text-inverse line-clamp-1 leading-relaxed">
                    {{ displayOverview }}
                </p>
            </div>

            <div class="flex items-baseline gap-1">
                <span class="text-h4 font-bold text-text-inverse tracking-tight drop-shadow-xs">
                    {{ formatRupiah(room.price) }}
                </span>
                <span class="text-body-sm text-text-inverse font-normal"> /month </span>
            </div>

            <div class="flex items-center gap-2 flex-nowrap overflow-hidden">
                <div
                    v-for="facility in displayedFacilities"
                    :key="facility"
                    class="inline-flex items-center gap-2 px-2 py-1 min-w-0 shrink whitespace-nowrap text-body-sm text-text-inverse bg-black/40 backdrop-blur-md rounded-xl border border-white/15 transition-colors hover:bg-black/55"
                >
                    <FacilityIcon :name="resolveFacilityIcon(facility)" class="w-3.5 h-3.5 text-text-inverse" />
                    <span class="truncate">{{ facility }}</span>
                </div>

                <span v-if="extraFacilitiesCount > 0" class="text-body-sm text-text-inverse font-medium px-2 py-1 shrink-0"> +{{ extraFacilitiesCount }} </span>
            </div>
        </div>
    </article>
</template>
