/**
 * @module composables/useBookingFilter
 * Booking filter state.
 */
import { reactive, watch, toRefs } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { watchDebounced } from '@vueuse/core';
import { sanitizeText } from '@/utils/sanitizers';

const MANAGED_KEYS = ['search', 'status'];
const FILTER_WRITE_DEBOUNCE_MS = 400;

const normalizeQueryValue = value => {
    if (Array.isArray(value)) return value[0] ?? '';
    return value ?? '';
};

const stableQueryKey = query =>
    Object.keys(query)
        .sort()
        .map(key => `${key}=${Array.isArray(query[key]) ? [...query[key]].sort().join(',') : query[key]}`)
        .join('&');

/** Compare two route queries ignoring key order and array order. */
const isSameQuery = (a, b) => stableQueryKey(a) === stableQueryKey(b);

/**
 * Booking list filter state (`search`, `status`) kept in sync with the URL query string (same URL-as-source-of-truth pattern as `useRoomFilter`).
 * Writes are debounced and drop `page`; URL changes update the state and call `onParamsChange`.
 *
 * @param {() => void} [onParamsChange] - Called whenever the URL-driven filters change; typically refetches bookings.
 * @returns {{search: import('vue').Ref<string>, status: import('vue').Ref<string>, getCleanParams: () => object}} Refs for each filter (`search`, `status`) plus `getCleanParams`, which returns the non-empty filters as API query params.
 */
export function useBookingFilter(onParamsChange) {
    const route = useRoute();
    const router = useRouter();

    const state = reactive({
        search: normalizeQueryValue(route.query.search),
        status: normalizeQueryValue(route.query.status)
    });

    /** Build the managed query params from state, omitting empty values. */
    const getCleanQuery = () => ({
        search: state.search.trim() ? sanitizeText(state.search) : undefined,
        status: state.status || undefined
    });

    /** Merge managed filters into the current query: keeps unmanaged keys, drops `page` so results restart at page 1. */
    const buildNextQuery = () => {
        const currentQuery = router.currentRoute.value.query;
        const nextQuery = {};

        Object.keys(currentQuery).forEach(key => {
            if (!MANAGED_KEYS.includes(key) && key !== 'page') nextQuery[key] = currentQuery[key];
        });

        const cleanParams = getCleanQuery();
        MANAGED_KEYS.forEach(key => {
            if (cleanParams[key] !== undefined) nextQuery[key] = cleanParams[key];
        });

        return nextQuery;
    };

    watchDebounced(
        state,
        () => {
            const currentQuery = router.currentRoute.value.query;
            const nextQuery = buildNextQuery();
            if (isSameQuery(currentQuery, nextQuery)) return;
            router.replace({ query: nextQuery }).catch(() => {});
        },
        { debounce: FILTER_WRITE_DEBOUNCE_MS }
    );

    watch(
        [() => normalizeQueryValue(route.query.search), () => normalizeQueryValue(route.query.status)],
        ([qSearch, qStatus]) => {
            state.search = qSearch;
            state.status = qStatus;

            if (onParamsChange) onParamsChange();
        }
    );

    return {
        ...toRefs(state),
        getCleanParams: getCleanQuery
    };
}
