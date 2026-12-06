<script setup>
import { nextTick, ref, useId, watch, onBeforeUnmount } from 'vue';
import { useConfirmDialog } from '@/composables/useConfirmDialog';
import BaseButton from '@/components/common/BaseButton.vue';

const { state, respond } = useConfirmDialog();

const titleId = useId();
const descId = useId();
const keepButton = ref(null);
const discardButton = ref(null);
const isVisible = ref(false);
let previousFocus = null;

const handleKeydown = event => {
    if (event.key === 'Escape') {
        event.preventDefault();
        respond(false);
        return;
    }

    if (event.key === 'Tab') {
        const first = keepButton.value?.$el;
        const last = discardButton.value?.$el;
        if (!first || !last) return;
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        } else if (!first.contains(document.activeElement) && !last.contains(document.activeElement)) {
            event.preventDefault();
            first.focus();
        }
    }
};

watch(
    () => state.isOpen,
    async open => {
        if (open) {
            isVisible.value = true;
            previousFocus = document.activeElement;
            document.addEventListener('keydown', handleKeydown);
            await nextTick();
            keepButton.value?.$el?.focus();
        } else {
            document.removeEventListener('keydown', handleKeydown);
            if (previousFocus && previousFocus.isConnected && typeof previousFocus.focus === 'function') {
                previousFocus.focus();
            }
            previousFocus = null;
        }
    }
);

const handleAfterLeave = () => {
    if (!state.isOpen) isVisible.value = false;
};

onBeforeUnmount(() => {
    document.removeEventListener('keydown', handleKeydown);
});
</script>

<template>
    <Teleport to="body">
        <div v-if="isVisible" class="fixed inset-0 z-9999 flex items-center justify-center p-300">
            <Transition
                enter-active-class="transition-opacity duration-200 ease-smooth motion-reduce:transition-none"
                leave-active-class="transition-opacity duration-200 ease-smooth motion-reduce:transition-none"
                enter-from-class="opacity-0"
                leave-to-class="opacity-0"
            >
                <div v-if="state.isOpen" class="absolute inset-0 bg-neutral-900/25 backdrop-blur-[2px]" aria-hidden="true" @click="respond(false)"></div>
            </Transition>

            <Transition
                enter-active-class="transition-[opacity,translate,scale,transform] duration-200 ease-smooth transform-gpu motion-reduce:transition-none"
                leave-active-class="transition-[opacity,translate,scale,transform] duration-200 ease-smooth transform-gpu motion-reduce:transition-none"
                enter-from-class="opacity-0 translate-y-1 scale-[0.98]"
                enter-to-class="opacity-100 translate-y-0 scale-100"
                leave-from-class="opacity-100 translate-y-0 scale-100"
                leave-to-class="opacity-0 translate-y-1 scale-[0.98]"
                @after-leave="handleAfterLeave"
            >
                <div
                    v-if="state.isOpen"
                    role="alertdialog"
                    aria-modal="true"
                    :aria-labelledby="titleId"
                    :aria-describedby="descId"
                    class="relative w-full max-w-95 bg-surface-default border border-border-default rounded-default shadow-default p-400"
                >
                    <h2 :id="titleId" class="text-h5 text-text-primary">{{ state.title }}</h2>
                    <p :id="descId" class="mt-100 text-body-md text-text-secondary">{{ state.message }}</p>

                    <div class="mt-400 flex justify-end gap-100">
                        <BaseButton ref="keepButton" size="sm" variant="secondary" class="min-h-9" @click="respond(false)">{{ state.cancelLabel }}</BaseButton>
                        <BaseButton ref="discardButton" size="sm" variant="destructive" class="min-h-9" @click="respond(true)">{{ state.confirmLabel }}</BaseButton>
                    </div>
                </div>
            </Transition>
        </div>
    </Teleport>
</template>
