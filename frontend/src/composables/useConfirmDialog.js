/**
 * @module composables/useConfirmDialog
 * Promise-based confirm dialog state.
 */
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

// Back-button spam guard: after a dismissal, ignore new confirmations for 300ms. Browsers re-fire
// popstate/leave guards rapidly, which would otherwise reopen the dialog the moment it closes.
const COOLDOWN_MS = 300;

let resolver = null;
let lastDismissedAt = 0;

/**
 * Resolve the pending confirmation and close the dialog. Called by `ConfirmDialog.vue`.
 *
 * @param {boolean} value - `true` confirms.
 * @returns {void}
 */
const respond = value => {
    if (!resolver) return;
    const resolve = resolver;
    resolver = null;
    state.isOpen = false;
    if (!value) lastDismissedAt = Date.now();
    resolve(Boolean(value));
};

/**
 * Open the dialog and wait for the user.
 *
 * @param {{title?: string, message?: string, confirmLabel?: string, cancelLabel?: string}} [options] - Overrides for the default "Unsaved changes" copy.
 * @returns {Promise<boolean>} `true` = confirmed, `false` = dismissed or suppressed.
 */
const confirmNavigation = (options = {}) => {
    // Only one dialog at a time; a second request is treated as "stay" rather than stacking dialogs.
    if (state.isOpen) return Promise.resolve(false);
    if (Date.now() - lastDismissedAt < COOLDOWN_MS) return Promise.resolve(false);

    Object.assign(state, DEFAULTS, options, { isOpen: true });
    return new Promise(resolve => {
        resolver = resolve;
    });
};

/**
 * Access the module-level confirm dialog singleton rendered by `ConfirmDialog.vue` (mounted once in `App.vue`).
 * State lives at module scope so any composable (e.g. `useUnsavedChangesGuard`) and the single dialog component share it.
 *
 * @returns {{state: Readonly<{isOpen: boolean, title: string, message: string, confirmLabel: string, cancelLabel: string}>, confirmNavigation: (options?: object) => Promise<boolean>, respond: (value: boolean) => void}}
 */
export function useConfirmDialog() {
    return { state: readonly(state), confirmNavigation, respond };
}
