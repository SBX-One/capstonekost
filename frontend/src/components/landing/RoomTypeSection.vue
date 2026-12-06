<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue';
import { useAosRefresh } from '@/composables/useAosRefresh';
import { useIsolatedTenantRooms } from '@/composables/useIsolatedTenantRooms';
import OptionSwitcher from '@/components/common/OptionSwitcher.vue';
import RoomCard from '@/components/rooms/RoomCard.vue';
import RoomCardSkeleton from '@/components/rooms/RoomCardSkeleton.vue';
import BaseButton from '@/components/common/BaseButton.vue';

const emit = defineEmits(['browse', 'view-room']);
const { localRooms, isLocalFetching, fetchIsolatedRooms, abortIsolatedFetch } = useIsolatedTenantRooms();

const roomTypeOptions = [
    { label: 'Single Room', value: 1 },
    { label: 'Double Room', value: 2 },
    { label: 'Master Room', value: 3 },
];

const selectedTypeId = ref(1);

useAosRefresh(() => localRooms.value);

onMounted(async () => {
    await fetchIsolatedRooms({ limit: 6, room_type: selectedTypeId.value });
});

watch(selectedTypeId, async newTypeId => {
    await fetchIsolatedRooms({ limit: 6, room_type: newTypeId });
});

onBeforeUnmount(() => {
    abortIsolatedFetch();
});

const handleBrowse = () => emit('browse', { room_type: selectedTypeId.value });

const getSelectedTypeName = () => {
    const opt = roomTypeOptions.find(o => o.value === selectedTypeId.value);
    return opt ? opt.label : 'Room';
};
</script>

<template>
    <section aria-labelledby="room-type-heading" class="w-full px-300 mobile:px-400 tablet:px-600 laptop:px-800 mx-auto desktop:max-w-wide desktop-lg:max-w-ultra py-500 tablet:py-700 laptop-sm:py-800 laptop:py-1000 desktop-lg:py-1100 bg-bg-default flex flex-col items-center gap-500 tablet:gap-700">
        <span class="px-4 py-2 w-fit border border-border-default rounded-xl text-body-md text-text-secondary bg-transparent select-none"> Type Room </span>
        <div class="flex flex-col gap-600 tablet:gap-900 w-full">
            <h2 id="room-type-heading" data-aos="fade-up" class="text-h3 tablet:text-h2 text-center text-text-primary tracking-tight leading-snug text-balance">Find the Room Type That Fits You</h2>
            <div class="flex flex-col gap-500 tablet:gap-800">
                <div class="flex justify-center w-full">
                    <OptionSwitcher v-model="selectedTypeId" :options="roomTypeOptions" aria-label="Filter rooms by type" />
                </div>
                <div class="grid grid-cols-1 mobile:grid-cols-2 laptop-sm:grid-cols-3 laptop:grid-cols-4 gap-400 tablet:gap-500 w-full" :aria-busy="isLocalFetching">
                    <template v-if="isLocalFetching">
                        <RoomCardSkeleton v-for="index in 6" :key="`type-skeleton-${index}`" />
                    </template>

                    <template v-else-if="localRooms.length > 0">
                        <div v-for="(room, i) in localRooms" :key="room.id" data-aos="fade-up" :data-aos-delay="(i % 3) * 75">
                            <RoomCard :room="room" @view="emit('view-room', $event)" />
                        </div>
                    </template>

                    <div v-else class="col-span-full py-16 text-center text-text-secondary flex flex-col items-center justify-center gap-2">
                        <p class="text-body-lg font-medium">No {{ getSelectedTypeName() }}s available at the moment.</p>
                        <p class="text-body-sm">Try selecting another room type or explore all rooms.</p>
                    </div>
                </div>

                <div class="flex justify-center w-full">
                    <BaseButton variant="primary" size="md" class="shadow-default transition-all select-none" @click="handleBrowse"> See all Rooms </BaseButton>
                </div>
            </div>
        </div>
    </section>
</template>
