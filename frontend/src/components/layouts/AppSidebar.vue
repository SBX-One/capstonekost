<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useMediaQuery } from '@vueuse/core';
import AdminSidebarItem from '@/components/layouts/AdminSidebarItem.vue';
import { useAuthStore } from '@/stores/authStore';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const props = defineProps({
    isOpen: { type: Boolean, default: false },
});
const emit = defineEmits(['close']);

const isDesktop = useMediaQuery('(min-width: 1024px)');
const collapsedPreference = ref(false);
// Collapsing only applies on desktop; the mobile drawer is always expanded.
const isCollapsed = computed(() => collapsedPreference.value && isDesktop.value);

watch(
    () => route.fullPath,
    () => emit('close')
);

const toggleCollapse = () => {
    collapsedPreference.value = !collapsedPreference.value;
};

const menuItems = computed(() => {
    const activeRole = authStore.userRole || (route.path.startsWith('/admin') ? 'admin' : 'tenant');

    if (activeRole === 'admin') {
        return [
            { label: 'Dashboard', routeName: 'admin-dashboard', iconName: 'dashboard' },
            { label: 'Room', routeName: 'admin-rooms', iconName: 'room' },
            { label: 'Booking', routeName: 'admin-bookings', iconName: 'booking' },
            { label: 'Payment', routeName: 'admin-payments', iconName: 'payment' },
            { label: 'Issues Report', routeName: 'admin-complaints', iconName: 'issues' },
        ];
    }

    return [
        { label: 'Dashboard', routeName: 'tenant-dashboard', iconName: 'dashboard' },
        { label: 'Search Rooms', routeName: 'public-rooms', iconName: 'room' },
        { label: 'Booking', routeName: 'tenant-bookings', iconName: 'booking' },
        { label: 'Payment', routeName: 'tenant-payments', iconName: 'payment' },
        { label: 'Issues Report', routeName: 'tenant-complaints', iconName: 'issues' },
    ];
});

const generalItems = [{ label: 'Log Out', onClick: authStore.logout, iconName: 'logout', variant: 'danger' }];

const sectionLabelClass = 'overflow-hidden px-200 text-body-sm font-semibold text-text-disabled tracking-wider uppercase whitespace-nowrap transition-[opacity,max-height,margin] duration-300 ease-smooth motion-reduce:transition-none';

// Below laptop-sm a closed drawer is off-screen: hide it from focus and assistive tech.
const isDrawerHidden = computed(() => !props.isOpen && !isDesktop.value);

// Lock page scroll while the mobile drawer is open; always restore on close, resize to desktop or unmount.
const isScrollLocked = computed(() => props.isOpen && !isDesktop.value);
let previousBodyOverflow = null;
const releaseScrollLock = () => {
    if (previousBodyOverflow === null) return;
    document.body.style.overflow = previousBodyOverflow;
    previousBodyOverflow = null;
};
watch(
    isScrollLocked,
    locked => {
        if (locked) {
            previousBodyOverflow = document.body.style.overflow;
            document.body.style.overflow = 'hidden';
        } else if (previousBodyOverflow !== null) {
            releaseScrollLock();
        }
    },
    { immediate: true }
);
onBeforeUnmount(releaseScrollLock);

const isItemActive = item => {
    if (!item.routeName) return false;
    if (route.name === item.routeName) return true;
    if (!router.hasRoute(item.routeName)) return false;

    const resolved = router.resolve({ name: item.routeName });
    return resolved.path !== '/' && route.path.startsWith(`${resolved.path}/`);
};
</script>

<template>
    <Transition
        enter-active-class="transition-opacity duration-300 ease-smooth motion-reduce:transition-none"
        leave-active-class="transition-opacity duration-300 ease-smooth motion-reduce:transition-none"
        enter-from-class="opacity-0"
        leave-to-class="opacity-0"
    >
        <div v-if="isOpen" class="fixed inset-0 z-40 bg-neutral-900/50 backdrop-blur-xs overscroll-contain touch-none laptop-sm:hidden" aria-hidden="true" @click="emit('close')"></div>
    </Transition>
    <aside
        aria-label="Sidebar navigation"
        class="bg-surface-default border-r border-border-default flex flex-col h-dvh overscroll-contain fixed inset-y-0 left-0 w-64 laptop-sm:sticky laptop-sm:top-0 laptop-sm:translate-x-0 transition-[width,translate,transform,visibility] duration-300 ease-smooth motion-reduce:transition-none max-laptop-sm:will-change-transform select-none z-50 laptop-sm:z-30"
        :class="[isCollapsed ? 'laptop-sm:w-20' : 'laptop-sm:w-64', isOpen ? 'translate-x-0' : '-translate-x-full', { invisible: isDrawerHidden }]"
        :inert="isDrawerHidden"
    >
        <div class="h-1000 flex items-center shrink-0 mb-300 border-b border-border-default" :class="isCollapsed ? 'justify-center px-0' : 'justify-between px-400'">
            <div
                class="flex items-center overflow-hidden transition-[opacity,max-width] duration-300 ease-smooth motion-reduce:transition-none"
                :class="isCollapsed ? 'max-w-0 opacity-0' : 'max-w-full opacity-100'"
                :aria-hidden="isCollapsed ? 'true' : undefined"
            >
                <img src="@/assets/images/branding/logo-kosanmu-dark.svg" alt="Kosanmu Logo" class="h-500 w-auto shrink-0" />
            </div>

            <button
                type="button"
                @click="toggleCollapse"
                class="hidden laptop-sm:flex p-100 rounded-lg text-text-primary hover:bg-action-secondary-hover transition-[background-color,translate,scale,transform] duration-250 ease-smooth transform-gpu motion-reduce:transition-none hover:scale-110 active:scale-[0.97] items-center justify-center shrink-0 cursor-pointer focus-ring"
                :title="isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'"
                :aria-label="isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'"
                :aria-expanded="!isCollapsed"
            >
                <svg class="w-6 h-6" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                    <rect width="18" height="18" x="3" y="3" rx="2.5" />
                    <path d="M9 3v18" />
                    <path d="m15 9-3 3 3 3" class="transition-transform duration-300 ease-smooth motion-reduce:transition-none origin-[13.5px_12px]" :class="{ 'rotate-180': isCollapsed }" />
                </svg>
            </button>

            <button type="button" class="group laptop-sm:hidden p-100 rounded-lg text-text-primary hover:bg-action-secondary-hover transition-[background-color,translate,scale,transform] duration-250 ease-smooth transform-gpu motion-reduce:transition-none hover:scale-110 active:scale-[0.97] cursor-pointer focus-ring" aria-label="Close menu" @click="emit('close')">
                <svg class="w-6 h-6 transition-transform duration-300 ease-smooth motion-reduce:transition-none group-hover:rotate-90" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
            </button>
        </div>

        <div class="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain px-300">
            <p :class="[sectionLabelClass, isCollapsed ? 'max-h-0 mb-0 opacity-0' : 'max-h-6 mb-100 opacity-100']" :aria-hidden="isCollapsed ? 'true' : undefined">MENU</p>
            <nav aria-label="Main menu" class="space-y-50">
                <AdminSidebarItem
                    v-for="item in menuItems"
                    :key="item.routeName"
                    :label="item.label"
                    :to="item.routeName ? { name: item.routeName } : undefined"
                    :icon-name="item.iconName"
                    :is-active="isItemActive(item)"
                    :is-collapsed="isCollapsed"
                />
            </nav>
        </div>

        <div class="shrink-0 border-t border-border-default px-300 py-300">
            <p :class="[sectionLabelClass, isCollapsed ? 'max-h-0 mb-0 opacity-0' : 'max-h-6 mb-100 opacity-100']" :aria-hidden="isCollapsed ? 'true' : undefined">GENERAL</p>
            <nav aria-label="General menu" class="space-y-50">
                <AdminSidebarItem
                    v-for="item in generalItems"
                    :key="item.label"
                    :label="item.label"
                    :icon-name="item.iconName"
                    :variant="item.variant"
                    :is-collapsed="isCollapsed"
                    @click="item.onClick?.()"
                />
            </nav>
        </div>
    </aside>
</template>
