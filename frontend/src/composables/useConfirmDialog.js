import { reactive, readonly } from 'vue';

const DEFAULTS = {
    title: 'Unsaved changes',
    message: 'You have unsaved changes. If you leave now, they will be lost.',
    confirmLabel: 'Discard & Leave',
    cancelLabel: 'Keep Editing',
};

const state = reactive({
    isOpen: false,
    ...DEFAULTS,
});

const COOLDOWN_MS = 300;

let resolver = null;
let lastDismissedAt = 0;

const respond = value => {
    if (!resolver) return;
    const resolve = resolver;
    resolver = null;
    state.isOpen = false;
    if (!value) lastDismissedAt = Date.now();
    resolve(Boolean(value));
};

const confirmNavigation = (options = {}) => {
    if (state.isOpen) return Promise.resolve(false);
    if (Date.now() - lastDismissedAt < COOLDOWN_MS) return Promise.resolve(false);

    Object.assign(state, DEFAULTS, options, { isOpen: true });
    return new Promise(resolve => {
        resolver = resolve;
    });
};

export function useConfirmDialog() {
    return { state: readonly(state), confirmNavigation, respond };
}
