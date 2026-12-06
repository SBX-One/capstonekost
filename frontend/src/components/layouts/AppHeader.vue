<script setup>
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { watchDebounced } from '@vueuse/core';
import { X } from 'lucide-vue-next';
import { useAuthStore } from '@/stores/authStore';

const emit = defineEmits(['toggle-sidebar']);
defineProps({
    sidebarOpen: { type: Boolean, default: false },
});

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const pageTitle = computed(() => route.meta.title || 'Dashboard');
const showSearch = computed(() => !!route.meta.showSearchInHeader);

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

const searchInput = ref(null);

const clearSearch = async () => {
    searchQuery.value = '';
    searchInput.value?.focus();

    const query = { ...router.currentRoute.value.query };
    if (!('search' in query) && !('page' in query)) return;
    delete query.search;
    delete query.page;
    await router.replace({ query }).catch(() => {});
};

watch(
    () => route.query.search,
    newSearch => {
        const safeSearch = newSearch || '';
        if (searchQuery.value !== safeSearch) {
            searchQuery.value = safeSearch;
        }
    }
);

const userName = computed(() => authStore.user?.name || 'Guest');
const userRoleDisplay = computed(() => {
    const role = authStore.user?.role || authStore.userRole;
    return role ? role.charAt(0).toUpperCase() + role.slice(1) : 'User';
});

const userInitials = computed(() => {
    const name = userName.value;
    if (name === 'Guest') return 'GU';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
        return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
});

const userAvatar = computed(() => authStore.user?.avatar || null);
</script>

<template>
    <header class="h-1000 bg-neutral-50 border-b border-border-default px-200 mobile-sm:px-300 tablet:px-600 laptop:px-700 desktop-lg:px-800 flex items-center justify-between gap-100 mobile-sm:gap-200 sticky top-0 z-20">
        <div class="flex items-center gap-100 mobile-sm:gap-200 min-w-0">
            <button
                type="button"
                class="laptop-sm:hidden w-10 h-10 flex items-center justify-center rounded-xl text-text-primary hover:bg-action-secondary-hover active:scale-[0.97] transform-gpu transition-[background-color,translate,scale,transform] duration-150 ease-smooth motion-reduce:transition-none cursor-pointer shrink-0 focus-ring"
                :aria-label="sidebarOpen ? 'Close menu' : 'Open menu'"
                :aria-expanded="sidebarOpen"
                @click="emit('toggle-sidebar')"
            >
                <svg class="w-6 h-6" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="3" y1="6" x2="21" y2="6" class="origin-center transition-transform duration-300 ease-smooth motion-reduce:transition-none" :class="sidebarOpen ? 'translate-y-[6px] rotate-45' : ''" />
                    <line x1="3" y1="12" x2="21" y2="12" class="origin-center transition-[opacity,translate,scale,transform] duration-300 ease-smooth motion-reduce:transition-none" :class="sidebarOpen ? 'scale-x-0 opacity-0' : ''" />
                    <line x1="3" y1="18" x2="21" y2="18" class="origin-center transition-transform duration-300 ease-smooth motion-reduce:transition-none" :class="sidebarOpen ? '-translate-y-[6px] -rotate-45' : ''" />
                </svg>
            </button>
            <div class="min-w-0">
                <h2 class="text-h5 mobile-sm:text-h4 tablet:text-h3 text-text-primary tracking-tight truncate">{{ pageTitle }}</h2>
                <p class="hidden mobile:block text-body-sm text-text-secondary truncate">Welcome back to Kosanmu web app.</p>
            </div>
        </div>

        <div class="flex items-center gap-100 mobile-sm:gap-200 tablet:gap-400 shrink-0">
            <div v-if="showSearch" class="relative hidden tablet:block w-72 transition-all duration-300">
                <span class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-text-secondary">
                    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                            d="M18 10C18 5.59 14.41 2 10 2C5.59 2 2 5.59 2 10C2 14.41 5.59 18 10 18C11.85 18 13.54 17.37 14.9 16.31L20 21.41L21.41 20L16.31 14.9C17.4015 13.4995 17.9961 11.7756 18 10ZM4 10C4 6.69 6.69 4 10 4C13.31 4 16 6.69 16 10C16 13.31 13.31 16 10 16C6.69 16 4 13.31 4 10Z"
                            fill="currentColor"
                        />
                    </svg>
                </span>
                <input
                    ref="searchInput"
                    v-model="searchQuery"
                    type="text"
                    aria-label="Search"
                    placeholder="Search..."
                    class="w-full pl-10 pr-10 py-2 bg-neutral-100 border border-border-default rounded-default text-body-md focus:outline-none focus:border-border-focus transition-colors"
                    @keydown.esc="clearSearch"
                />
                <button
                    v-if="searchQuery"
                    type="button"
                    aria-label="Clear search"
                    class="absolute inset-y-0 right-0 pr-3 flex items-center text-text-secondary hover:text-text-primary active:scale-[0.97] transform-gpu transition-[color,scale,transform] duration-150 ease-smooth motion-reduce:transition-none cursor-pointer focus-ring rounded-default"
                    @click="clearSearch"
                >
                    <X class="w-4 h-4" aria-hidden="true" />
                </button>
            </div>

            <div class="flex items-center gap-3 mobile:pl-4 mobile:border-l border-border-default select-none">
                <div
                    class="w-9 h-9 mobile-sm:w-10 mobile-sm:h-10 rounded-full border border-border-default bg-action-primary text-text-inverse font-bold text-body-sm shadow-default flex items-center justify-center overflow-hidden shrink-0"
                >
                    <img v-if="userAvatar" :src="userAvatar" :alt="userName" class="w-full h-full object-cover" />
                    <span v-else class="leading-none text-center">{{ userInitials }}</span>
                </div>
                <div class="hidden laptop-sm:block text-left leading-tight">
                    <p class="text-body-sm font-bold text-text-primary">{{ userName }}</p>
                    <p class="text-body-sm text-text-secondary">{{ userRoleDisplay }}</p>
                </div>
            </div>
        </div>
    </header>
</template>
