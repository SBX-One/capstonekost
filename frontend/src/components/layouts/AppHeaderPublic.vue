<script setup>
import { ref, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { watchDebounced } from '@vueuse/core';
import { useAuthStore } from '@/stores/authStore';
import BaseButton from '@/components/common/BaseButton.vue';
import TenantProfileDropdown from '@/components/layouts/TenantProfileDropdown.vue';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const searchInput = ref(null);

const showSearch = computed(() => !!route.meta.showSearchInNavbar);

const searchQuery = ref(route.query.search || '');

watchDebounced(
    searchQuery,
    async newVal => {
        const freshQuery = router.currentRoute.value.query;
        if (newVal === (freshQuery.search || '')) return;

        const query = { ...freshQuery };
        if (newVal.trim()) {
            query.search = newVal.trim();
        } else {
            delete query.search;
        }
        delete query.page;

        await router.replace({ query }).catch(() => {});
    },
    { debounce: 400 }
);

watch(
    () => route.query.search,
    newSearch => {
        const safeSearch = newSearch || '';
        if (searchQuery.value !== safeSearch) {
            searchQuery.value = safeSearch;
        }
    }
);

const onSearchSubmit = () => {
    searchInput.value?.blur();
};

const isAuthenticated = computed(() => authStore.isAuthenticated);
const user = computed(() => authStore.user);

const clearSearch = () => {
    searchQuery.value = '';
    searchInput.value?.focus();
};
</script>

<template>
    <div class="sticky top-0 z-50 bg-bg-default pt-200 tablet:pt-300 pb-100">
    <div class="w-full mx-auto px-300 mobile:px-400 tablet:px-600 laptop:px-800 desktop:max-w-wide desktop-lg:max-w-ultra">
    <header class="bg-neutral-100 rounded-xl w-full">
        <nav aria-label="Main Navigation" class="py-2 px-3 mobile-sm:px-4 tablet:px-8 flex items-center justify-between gap-2">
            <div class="flex items-center shrink-0">
                <router-link to="/" aria-label="Go to Kosanmu Homepage">
                    <img src="@/assets/images/branding/logo-kosanmu-dark.svg" alt="Kosanmu Logo" width="132" height="44" fetchpriority="high" class="h-6 mobile-sm:h-7 tablet:h-8 w-auto" />
                </router-link>
            </div>

            <div v-if="showSearch" class="hidden tablet:flex flex-1 max-w-xl mx-8">
                <form @submit.prevent="onSearchSubmit" role="search" class="relative w-full">
                    <label for="room-search" class="sr-only">Search for your room</label>

                    <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none" aria-hidden="true">
                        <svg class="h-4.5 w-4.5 text-text-secondary" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path
                                d="M8.74984 15.8341C10.3998 15.8341 11.9248 15.2591 13.1248 14.3091L16.6665 17.8508L17.8415 16.6758L14.2998 13.1341C15.286 11.8889 15.8233 10.3475 15.8248 8.75911C15.8248 4.85078 12.6498 1.67578 8.7415 1.67578C4.83317 1.67578 1.6665 4.84245 1.6665 8.75078C1.6665 12.6591 4.8415 15.8341 8.74984 15.8341ZM8.74984 3.33411C11.7332 3.33411 14.1665 5.76745 14.1665 8.75078C14.1665 11.7341 11.7332 14.1674 8.74984 14.1674C5.7665 14.1674 3.33317 11.7341 3.33317 8.75078C3.33317 5.76745 5.7665 3.33411 8.74984 3.33411Z"
                                fill="currentColor"
                            />
                        </svg>
                    </div>

                    <input
                        id="room-search"
                        ref="searchInput"
                        type="search"
                        v-model="searchQuery"
                        class="peer block w-full pl-9 pr-9 py-2.5 bg-neutral-200 border border-border-default rounded-xl text-body-md text-text-primary placeholder:text-neutral-600 focus:outline-none focus:bg-white focus:border-border-focus transition-all [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
                        placeholder="find your room!"
                        autocomplete="off"
                    />

                    <button
                        v-if="searchQuery && searchQuery.length > 0"
                        type="button"
                        @click="clearSearch"
                        aria-label="Clear search input"
                        class="absolute inset-y-0 right-0 pr-3 flex items-center text-text-secondary hover:text-text-primary focus:outline-none rounded-full"
                    >
                        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                    </button>
                </form>
            </div>

            <div class="flex items-center gap-2 mobile-sm:gap-3 shrink-0">
                <template v-if="!isAuthenticated">
                    <router-link to="/register">
                        <BaseButton variant="primary" size="sm"> Sign Up </BaseButton>
                    </router-link>
                    <router-link to="/login">
                        <BaseButton variant="secondary" size="sm"> Log In </BaseButton>
                    </router-link>
                </template>

                <TenantProfileDropdown v-else :user="user" @logout="authStore.logout()" @navigate="name => router.push({ name })" />
            </div>
        </nav>
    </header>
    </div>
    </div>
</template>
