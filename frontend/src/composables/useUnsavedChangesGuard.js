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
    let ownsDialog = false;

    onBeforeRouteLeave(async () => {
        if (unref(blockWhile)) return false;
        if (!unref(isDirtyRef) || unref(isSubmitting)) return true;

        const opensDialog = !state.isOpen;
        if (opensDialog) ownsDialog = true;
        const allowed = await confirmNavigation(dialog);
        if (opensDialog) ownsDialog = false;
        return allowed;
    });

    const handleBeforeUnload = event => {
        event.preventDefault();
        event.returnValue = '';
    };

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
