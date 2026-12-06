<script setup>
import { ref } from 'vue';
import AppSidebar from '@/components/layouts/AppSidebar.vue';
import AppHeader from '@/components/layouts/AppHeader.vue';

const isSidebarOpen = ref(false);
</script>

<template>
    <div class="min-h-screen bg-bg-default flex overflow-hidden">
        <AppSidebar :is-open="isSidebarOpen" @close="isSidebarOpen = false" />

        <div class="flex-1 min-w-0 flex flex-col h-screen overflow-hidden">
            <AppHeader :sidebar-open="isSidebarOpen" @toggle-sidebar="isSidebarOpen = !isSidebarOpen" />
            <main class="flex-1 min-w-0 p-300 mobile:p-400 tablet:p-500 overflow-y-auto overflow-x-hidden bg-bg-default">
                <div class="mx-auto w-full min-w-0 desktop:max-w-wide desktop-lg:max-w-ultra">
                    <router-view />
                </div>
            </main>
        </div>
    </div>
</template>
