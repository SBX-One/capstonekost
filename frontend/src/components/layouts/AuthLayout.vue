<script setup></script>

<template>
    <main class="min-h-screen w-full grid grid-cols-1 laptop-sm:grid-cols-2 bg-neutral-50">
        <div class="relative hidden laptop-sm:flex flex-col justify-between px-600 pt-600 pb-700 bg-neutral-900 overflow-hidden">
            <div class="absolute inset-0 z-0">
                <img src="@/assets/images/auth/auth-building-cover.webp" alt="Kosanmu Building" width="1170" height="1463" class="w-full h-full object-cover object-center" />
                <div class="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-black/30"></div>
            </div>

            <div class="relative z-10 flex items-center">
                <router-link to="/" class="inline-block focus:outline-none rounded-default">
                    <img
                        src="@/assets/images/branding/logo-kosanmu-light.svg"
                        alt="Kosanmu - Boarding House Management Platform" width="133" height="44"
                        title="Kosanmu"
                        class="w-33.25 h-11 object-contain select-none"
                        loading="eager"
                        fetchpriority="high"
                    />
                </router-link>
            </div>

            <div class="relative z-10 flex flex-col max-w-md">
                <h1 class="text-h1 text-white">A place that feels like home</h1>
            </div>
        </div>

        <div class="flex items-center justify-center px-300 py-500 mobile-sm:p-500 tablet:p-600 laptop-sm:px-1000 overflow-y-auto">
            <div class="w-full max-w-135 flex flex-col gap-600">
                <router-view />
            </div>
        </div>
    </main>
</template>
