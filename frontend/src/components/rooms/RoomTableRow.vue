<script setup>
import { computed } from 'vue';
import { formatRupiah, formatRoomTypeName } from '@/utils/formatters';
import { getImageUrl, normalizeImages, ROOM_FALLBACK_IMAGE } from '@/utils/imageUtils';
import RoomStatusBadge from '@/components/common/RoomStatusBadge.vue';
import RoomActionButtons from '@/components/common/RoomActionButtons.vue';

const props = defineProps({
    room: {
        type: Object,
        required: true,
        default: () => ({}),
    },
});

const isSelected = defineModel({ default: false });
defineEmits(['view', 'edit', 'delete']);

const roomImage = computed(() => {
    const images = normalizeImages(props.room?.image_paths);
    return images.length > 0 ? getImageUrl(images[0].path) : ROOM_FALLBACK_IMAGE;
});

const handleImageError = event => {
    if (event?.target) {
        event.target.onerror = null;
        event.target.src = ROOM_FALLBACK_IMAGE;
    }
};

const roomName = computed(() => {
    return props.room.name || props.room.room_number || 'N/A';
});

const roomTypeName = computed(() => {
    const type = props.room.room_type;
    const rawName = typeof type === 'object' && type !== null ? type.name : props.room.type_room;
    return formatRoomTypeName(rawName);
});

const formattedFacilities = computed(() => {
    if (!props.room.facilities) return '-';

    if (Array.isArray(props.room.facilities)) {
        return props.room.facilities
            .map(facility => (typeof facility === 'object' ? facility.name : facility))
            .filter(Boolean)
            .join(', ');
    }

    return String(props.room.facilities);
});
</script>

<template>
    <tr class="hover:bg-neutral-50/80 transition-colors duration-200 ease-smooth border-b border-border-default last:border-none">
        <td class="py-4 px-4 align-middle w-10">
            <input
                type="checkbox"
                aria-label="Select room"
                v-model="isSelected"
                class="w-5 h-5 rounded-default border border-border-default bg-bg-default checked:bg-neutral-900 checked:border-neutral-900 focus:ring-0 focus:ring-offset-0 cursor-pointer appearance-none relative flex items-center justify-center transition-colors checked:after:content-[''] checked:after:w-1.5 checked:after:h-2.5 checked:after:border-r-2 checked:after:border-b-2 checked:after:border-white checked:after:rotate-45 checked:after:absolute checked:after:-mt-0.5"
            />
        </td>

        <td class="py-4 px-4 align-middle">
            <div class="flex items-center gap-4">
                <img
                    :src="roomImage"
                    :alt="roomName"
                    class="w-16 h-12 mobile-sm:w-20 mobile-sm:h-14 tablet:w-37.5 tablet:h-25 shrink-0 object-cover rounded-default border border-border-default shadow-default"
                    @error="handleImageError"
                />
                <span class="text-body-md text-text-primary font-medium whitespace-nowrap shrink-0" :title="roomName">
                    {{ roomName }}
                </span>
            </div>
        </td>

        <td class="py-4 px-4 align-middle text-body-md text-text-secondary whitespace-nowrap" :title="roomTypeName">
            {{ roomTypeName }}
        </td>

        <td class="py-4 px-4 align-middle text-body-md text-text-secondary whitespace-nowrap">
            {{ room.floor ?? '-' }}
        </td>

        <td class="py-4 px-4 align-middle text-body-md text-text-primary whitespace-nowrap">
            {{ formatRupiah(room.price) }}
        </td>

        <td class="py-4 px-4 align-middle text-body-sm text-text-secondary max-w-52 truncate" :title="formattedFacilities">
            {{ formattedFacilities }}
        </td>

        <td class="py-4 px-4 align-middle whitespace-nowrap">
            <RoomStatusBadge :status="room.status" />
        </td>

        <td class="py-4 px-4 align-middle text-right whitespace-nowrap">
            <RoomActionButtons @view="$emit('view', room)" @edit="$emit('edit', room)" @delete="$emit('delete', room)" />
        </td>
    </tr>
</template>
