/**
 * @module composables/useUnsavedChangesGuard
 * Route-leave and beforeunload guard for dirty forms.
 */
import { onBeforeUnmount, unref, watch } from 'vue';
import { onBeforeRouteLeave } from 'vue-router';
import { useConfirmDialog } from '@/composables/useConfirmDialog';

/**
 * Guards a form against accidental loss of unsaved changes.
 * @param {import('vue').Ref<boolean>} isDirtyRef
 * @param {{ isSubmitting?: import('vue').Ref<boolean>, blockWhile?: import('vue').Ref<boolean>, dialog?: object }} options
 *   isSubmitting: while true, navigation is allowed without confirmation.
 *   blockWhile: while true, navigation is cancelled outright (e.g. request in flight).
 */
export function useUnsavedChangesGuard(isDirtyRef, { isSubmitting, blockWhile, dialog } = {}) {
    const { state, confirmNavigation, respond } = useConfirmDialog();
    // `ownsDialog` marks that THIS guard opened the shared dialog, so on unmount we only dismiss a dialog
    // we own and never close one that belongs to another component.
    let ownsDialog = false;

    onBeforeRouteLeave(async () => {
        // Request in flight: cancel navigation outright instead of asking, so data is not lost mid-save.
        if (unref(blockWhile)) return false;
        if (!unref(isDirtyRef) || unref(isSubmitting)) return true;

        // If a dialog is already open (e.g. repeated back presses) we did not open it and must not claim it.
        const opensDialog = !state.isOpen;
        if (opensDialog) ownsDialog = true;
        const allowed = await confirmNavigation(dialog);
        if (opensDialog) ownsDialog = false;
        return allowed;
    });

    // Native prompt for tab close/refresh, which the router guard cannot intercept.
    const handleBeforeUnload = event => {
        event.preventDefault();
        event.returnValue = '';
    };

    // Add the beforeunload listener only while there is something to lose; a permanent listener would
    // block every refresh and defeat bfcache.
    let listening = false;
    const setListener = active => {
        if (active === listening) return;
        listening = active;
        if (active) window.addEventListener('beforeunload', handleBeforeUnload);
        else window.removeEventListener('beforeunload', handleBeforeUnload);
    };

    watch(
        () => Boolean(unref(isDirtyRef)) && !unref(isSubmitting),
        shouldProtect => setListener(shouldProtect),
        { immediate: true }
    );

    onBeforeUnmount(() => {
        setListener(false);
        if (ownsDialog) respond(false);
    });
}
