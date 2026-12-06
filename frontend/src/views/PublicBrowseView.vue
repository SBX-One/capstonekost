<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import BrowseHeroSection from '@/components/landing/BrowseHeroSection.vue';
import BrowseFilterSection from '@/components/landing/BrowseFilterSection.vue';
import RoomCard from '@/components/rooms/RoomCard.vue';
import RoomCardSkeleton from '@/components/rooms/RoomCardSkeleton.vue';
import AppPagination from '@/components/common/AppPagination.vue';
import BaseButton from '@/components/common/BaseButton.vue';
import EmptyState from '@/components/common/EmptyState.vue';
import ErrorBanner from '@/components/common/ErrorBanner.vue';
import { SearchX, BedDouble } from 'lucide-vue-next';

import { useAosRefresh } from '@/composables/useAosRefresh';
import { useTenantRoom } from '@/composables/useTenantRoom';
import { useRoomFilter } from '@/composables/useRoomFilter';
import { usePagination } from '@/composables/usePagination';

function scrollAfterPagination() {
    const scrollContainer = document.querySelector('main') || document.querySelector('.overflow-y-auto') || document.documentElement;
    const filterElement = document.getElementById('browse-filter-section');

    if (filterElement) {
        filterElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
        scrollContainer.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

const { rooms, isFetching, totalCount, error, fetchTenantRooms, navigateToDetail } = useTenantRoom();

useAosRefresh(rooms);

const ITEMS_PER_PAGE = 9;

const { currentPage, perPage, resetPage } = usePagination(ITEMS_PER_PAGE, async newPage => {
    await fetchData(newPage);

    setTimeout(() => {
        scrollAfterPagination();
    }, 50);
});

const totalPages = computed(() => {
    const total = Number(totalCount.value) || 0;
    return Math.ceil(total / perPage.value) || 1;
});

const { search, roomType, floor, minPrice, maxPrice, facilities, resetFilters, getCleanParams } = useRoomFilter(() => {
    resetPage();
    fetchData(1);
});

const isFiltered = computed(() => Boolean(search.value?.trim() || roomType.value || floor.value || minPrice.value || maxPrice.value || facilities.value.length > 0));

const draft = ref({
    roomType: roomType.value,
    floor: floor.value,
    minPrice: minPrice.value,
    maxPrice: maxPrice.value,
    facilities: [...facilities.value],
});

watch([roomType, floor, minPrice, maxPrice, facilities], ([rt, fl, min, max, fac]) => {
    draft.value = {
        roomType: rt,
        floor: fl,
        minPrice: min,
        maxPrice: max,
        facilities: [...fac],
    };
});

async function fetchData(page = currentPage.value) {
    const params = {
        page,
        limit: perPage.value,
        per_page: perPage.value,
        ...getCleanParams(),
    };
    await fetchTenantRooms(page, params);
}

const handleApplyFilters = () => {
    roomType.value = draft.value.roomType;
    floor.value = draft.value.floor;
    minPrice.value = draft.value.minPrice;
    maxPrice.value = draft.value.maxPrice;
    facilities.value = [...draft.value.facilities];
};

const handleResetFilters = () => {
    draft.value = { roomType: '', floor: '', minPrice: '', maxPrice: '', facilities: [] };
    resetFilters();
};

onMounted(() => {
    fetchData(currentPage.value);
});
</script>

<template>
    <div class="flex flex-col w-full px-300 mobile:px-400 tablet:px-600 laptop:px-800 pt-400 mobile:pt-500 tablet:pt-600 laptop-sm:pt-700 laptop:pt-800 desktop-lg:pt-900 pb-500 tablet:pb-700 laptop-sm:pb-800 laptop:pb-1000 desktop-lg:pb-1100 mx-auto min-w-0 desktop:max-w-wide desktop-lg:max-w-ultra">
        <BrowseHeroSection />
        <div id="browse-filter-section" class="mt-500 tablet:mt-600 w-full">
            <BrowseFilterSection
                v-model:roomType="draft.roomType"
                v-model:floor="draft.floor"
                v-model:minPrice="draft.minPrice"
                v-model:maxPrice="draft.maxPrice"
                v-model:facilities="draft.facilities"
                :isFetching="isFetching"
                @applyFilters="handleApplyFilters"
                @reset="handleResetFilters"
            />
        </div>
        <section aria-label="Room Results" class="w-full mt-600 tablet:mt-800 laptop:mt-900">
            <ErrorBanner v-if="error && !isFetching" :message="error" retryable @retry="fetchData()" />
            <div class="grid grid-cols-1 mobile:grid-cols-2 laptop-sm:grid-cols-3 laptop:grid-cols-4 gap-400 tablet:gap-500 w-full" :aria-busy="isFetching">
                <template v-if="isFetching">
                    <RoomCardSkeleton v-for="n in perPage" :key="`skeleton-${n}`" />
                </template>

                <template v-else-if="rooms.length > 0">
                    <div v-for="(room, i) in rooms" :key="room.id" data-aos="fade-up" :data-aos-delay="(i % 3) * 75">
                        <RoomCard :room="room" @view="navigateToDetail" />
                    </div>
                </template>

                <template v-else-if="!error">
                    <EmptyState v-if="isFiltered" class="col-span-full" :icon="SearchX" title="No matching rooms found" description="We couldn't find any rooms matching your current filters. Try adjusting or clearing them.">
                        <template #action>
                            <BaseButton variant="primary" size="md" @click="handleResetFilters"> Clear All Filters </BaseButton>
                        </template>
                    </EmptyState>
                    <EmptyState v-else class="col-span-full" :icon="BedDouble" title="No rooms available yet" description="There are no rooms listed right now. Please check back soon." />
                </template>
            </div>
        </section>

        <section v-if="!isFetching && rooms.length > 0" aria-label="Page navigation" class="w-full mt-600 tablet:mt-800 laptop:mt-900">
            <div class="flex justify-center w-full">
                <AppPagination v-model="currentPage" :total-pages="totalPages" />
            </div>
        </section>
    </div>
</template>
