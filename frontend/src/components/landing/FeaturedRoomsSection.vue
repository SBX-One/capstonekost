<script setup>
import { onMounted, onBeforeUnmount } from 'vue';
import { useAosRefresh } from '@/composables/useAosRefresh';
import { useIsolatedTenantRooms } from '@/composables/useIsolatedTenantRooms';
import RoomCard from '@/components/rooms/RoomCard.vue';
import RoomCardSkeleton from '@/components/rooms/RoomCardSkeleton.vue';
import BaseButton from '@/components/common/BaseButton.vue';

const emit = defineEmits(['browse', 'view-room']);
const { localRooms, isLocalFetching, fetchIsolatedRooms, abortIsolatedFetch } = useIsolatedTenantRooms();

useAosRefresh(() => localRooms.value.length);

onMounted(async () => {
    await fetchIsolatedRooms({ limit: 6 });
});

onBeforeUnmount(() => {
    abortIsolatedFetch();
});

</script>

<template>
    <section aria-labelledby="featured-rooms-heading" class="w-full px-300 mobile:px-400 tablet:px-600 laptop:px-800 mx-auto desktop:max-w-wide desktop-lg:max-w-ultra py-500 tablet:py-700 laptop-sm:py-800 laptop:py-1000 desktop-lg:py-1100 bg-bg-default flex flex-col gap-500 tablet:gap-800">
        <span class="px-4 py-2 w-fit border border-border-default rounded-xl text-body-md text-text-secondary bg-transparent select-none"> Our Rooms </span>
        <div class="flex flex-col gap-500 tablet:gap-800">
            <div data-aos="fade-up" class="grid grid-cols-1 laptop-sm:grid-cols-2 gap-6 laptop-sm:gap-12 items-end w-full">
                <h2 id="featured-rooms-heading" class="text-h3 tablet:text-h2 text-text-primary tracking-tight leading-snug text-balance">Choose Your Perfect Space</h2>
                <div class="flex flex-col items-start laptop-sm:items-end">
                    <p class="text-body-md tablet:text-body-lg max-w-md text-text-secondary text-left text-pretty laptop-sm:text-right">
                        Explore our available rooms and choose the space that matches your needs, comfort, and everyday lifestyle.
                    </p>
                </div>
            </div>

            <div class="grid grid-cols-1 mobile:grid-cols-2 laptop-sm:grid-cols-3 laptop:grid-cols-4 gap-400 tablet:gap-500 w-full" :aria-busy="isLocalFetching">
                <template v-if="isLocalFetching && localRooms.length === 0">
                    <RoomCardSkeleton v-for="index in 6" :key="`skeleton-${index}`" />
                </template>

                <template v-else-if="localRooms.length > 0">
                    <div v-for="(room, i) in localRooms" :key="room.id" data-aos="fade-up" :data-aos-delay="(i % 3) * 75">
                        <RoomCard :room="room" @view="emit('view-room', $event)" />
                    </div>
                </template>

                <div v-else class="col-span-full py-16 text-center text-text-secondary flex flex-col items-center justify-center gap-2">
                    <p class="text-body-lg font-medium">No rooms available at the moment.</p>
                    <p class="text-body-sm">Please check back later or contact our administrator.</p>
                </div>
            </div>

            <div class="flex justify-center w-full">
                <BaseButton variant="primary" size="md" class="shadow-default transition-all select-none" @click="emit('browse')"> See all Rooms </BaseButton>
            </div>
        </div>
    </section>
</template>
