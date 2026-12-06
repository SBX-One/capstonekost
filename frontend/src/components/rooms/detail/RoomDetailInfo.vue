<script setup>
import RoomStatusBadge from '@/components/common/RoomStatusBadge.vue';
import FacilityIcon from '@/components/common/FacilityIcon.vue';
import { formatRoomTypeName } from '@/utils/formatters';

defineProps({
    room: {
        type: Object,
        required: true,
    },
});
</script>

<template>
    <div v-if="room" class="flex flex-col gap-500 tablet:gap-600 w-full min-w-0">
        <section aria-labelledby="room-title" class="flex flex-col gap-200 tablet:gap-300">
            <div class="flex items-center gap-200 mobile:gap-300 flex-wrap">
                <h1 id="room-title" class="text-h2 tablet:text-h1 font-bold text-text-primary leading-tight wrap-break-word min-w-0">
                    {{ formatRoomTypeName(room.room_type?.name) }}
                </h1>
                <RoomStatusBadge :status="room.status" />
            </div>
            <p class="text-h5 mobile:text-h4 text-text-secondary">Room {{ room.name }} &bull; Floor {{ room.floor }}</p>
        </section>

        <section aria-labelledby="room-description" class="flex flex-col gap-200">
            <h2 id="room-description" class="text-h3 text-text-primary">Description</h2>
            <p class="text-body-md mobile:text-body-lg text-text-secondary leading-relaxed text-left tablet:text-justify wrap-break-word">
                {{ room.description || room.overview || 'No description available for this room.' }}
            </p>
        </section>

        <section v-if="room.facilities && room.facilities.length > 0" aria-labelledby="room-facilities" class="flex flex-col gap-200">
            <h2 id="room-facilities" class="text-h3 text-text-primary">Facilities included</h2>
            <div class="grid grid-cols-1 mobile-sm:grid-cols-2 tablet:grid-cols-3 gap-200 mobile-sm:gap-300 w-full min-w-0">
                <div
                    v-for="facility in room.facilities"
                    :key="facility.id"
                    class="flex flex-col gap-200 p-300 min-w-0 bg-surface-default border border-border-default rounded-default transition-colors duration-300 ease-in-out hover:bg-neutral-100 cursor-default"
                >
                    <span class="text-h5 text-text-secondary wrap-break-word">
                        {{ facility.name }}
                    </span>
                    <div class="flex items-start gap-200 w-full min-w-0">
                        <FacilityIcon :name="facility.icon_name || facility.name" class="w-6 h-6 text-text-primary shrink-0" />
                        <span class="text-body-lg text-text-primary wrap-break-word min-w-0">
                            {{ facility.information }}
                        </span>
                    </div>
                </div>
            </div>
        </section>

        <section v-if="room.utilities && room.utilities.length > 0" aria-labelledby="room-utilities" class="flex flex-col gap-200">
            <h2 id="room-utilities" class="text-h3 text-text-primary">Utilities</h2>
            <div class="grid grid-cols-1 mobile-sm:grid-cols-2 tablet:grid-cols-3 gap-200 mobile-sm:gap-300 w-full min-w-0">
                <div
                    v-for="utility in room.utilities"
                    :key="utility.id"
                    class="flex flex-col gap-200 p-300 min-w-0 bg-surface-default border border-border-default rounded-default transition-colors duration-300 ease-in-out hover:bg-neutral-100 cursor-default"
                >
                    <span class="text-h5 text-text-secondary wrap-break-word">
                        {{ utility.name }}
                    </span>
                    <div class="flex items-start gap-200 w-full min-w-0">
                        <FacilityIcon :name="utility.icon_name || utility.name" class="w-6 h-6 text-text-primary shrink-0" />
                        <span class="text-body-lg text-text-primary wrap-break-word min-w-0">
                            {{ utility.information }}
                        </span>
                    </div>
                </div>
            </div>
        </section>

        <section v-if="room.rules" aria-labelledby="room-rules" class="flex flex-col gap-200">
            <h2 id="room-rules" class="text-h3 text-text-primary">Rules</h2>
            <p class="text-body-md mobile:text-body-lg text-text-secondary leading-relaxed text-left tablet:text-justify wrap-break-word">
                {{ room.rules }}
            </p>
        </section>
    </div>
</template>
