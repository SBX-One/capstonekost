/**
 * @module composables/useAosRefresh
 * AOS refresh on reactive change.
 */
import { nextTick, watch } from 'vue';
import AOS from 'aos';

/**
 * Call `AOS.refresh()` after the DOM updates whenever `source` changes, so AOS re-measures elements that
 * appeared after async data loaded (AOS only measures at init and on refresh).
 * @param {import('vue').WatchSource} source - Reactive source to watch (e.g. a list length).
 * @returns {void}
 */
export function useAosRefresh(source) {
    watch(
        source,
        () => nextTick(() => setTimeout(() => AOS.refresh(), 50)),
        { flush: 'post' },
    );
}
