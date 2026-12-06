<script setup>
defineProps({
    title: {
        type: String,
        required: true,
    },
    subtitle: {
        type: String,
        default: '',
    },
});
</script>

<template>
    <section class="transition-[border-color,box-shadow] duration-300 ease-smooth border border-border-default hover:shadow-default bg-surface-default rounded-default p-400 mobile-sm:p-500 tablet:p-600 flex flex-col w-full min-w-0 h-full">
        <header class="flex flex-col mobile:flex-row mobile:items-center mobile:justify-between gap-300 mb-300 mobile-sm:mb-400">
            <div class="flex flex-col min-w-0">
                <h3 class="text-h5 mobile-sm:text-h4 text-text-primary wrap-break-word">{{ title }}</h3>
                <p v-if="subtitle" class="text-body-md text-text-secondary">{{ subtitle }}</p>
            </div>

            <div v-if="$slots.action" class="w-full mobile:w-auto shrink-0 flex">
                <slot name="action"></slot>
            </div>
        </header>

        <div class="flex-1 flex flex-col">
            <slot></slot>
        </div>

        <footer v-if="$slots.footer" class="pt-400 border-t border-border-default">
            <slot name="footer"></slot>
        </footer>
    </section>
</template>
