/**
 * @module composables/useRoomFilter
 * Room filter state.
 */
import { reactive, watch, toRefs } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { watchDebounced } from '@vueuse/core';
import { sanitizeText } from '@/utils/sanitizers';

const MANAGED_KEYS = ['search', 'room_type', 'floor', 'min_price', 'max_price', 'status', 'facilities'];
const FILTER_WRITE_DEBOUNCE_MS = 400;

const parseFacilities = val => (Array.isArray(val) ? val : val ? [val] : []);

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
 * Room list filter state kept in sync with the URL query string.
 *
 * Filter edits are written to the URL after a 400ms debounce (`router.replace`, preserving unmanaged
 * keys and dropping `page` so results restart at page 1). URL changes (back/forward, shared links)
 * flow back into the state and invoke `onParamsChange`, so the URL is the single source of truth.
 *
 * @param {() => void} [onParamsChange] - Called whenever the URL-driven filters change; typically refetches rooms.
 * @returns {{search: import('vue').Ref<string>, roomType: import('vue').Ref<string>, floor: import('vue').Ref<string>, minPrice: import('vue').Ref<string>, maxPrice: import('vue').Ref<string>, status: import('vue').Ref<string>, facilities: import('vue').Ref<Array>, resetFilters: () => Promise<void>, getCleanParams: () => object}} `getCleanParams` returns the non-empty filters as API query params.
 */
export function useRoomFilter(onParamsChange) {
    const route = useRoute();
    const router = useRouter();

    const state = reactive({
        search: normalizeQueryValue(route.query.search),
        roomType: normalizeQueryValue(route.query.room_type),
        floor: normalizeQueryValue(route.query.floor),
        minPrice: normalizeQueryValue(route.query.min_price),
        maxPrice: normalizeQueryValue(route.query.max_price),
        status: normalizeQueryValue(route.query.status),
        facilities: parseFacilities(route.query.facilities)
    });

    /** Build the managed query params from state, omitting empty values. */
    const getCleanQuery = () => ({
        search: state.search.trim() ? sanitizeText(state.search) : undefined,
        room_type: state.roomType || undefined,
        floor: state.floor || undefined,
        min_price: state.minPrice || undefined,
        max_price: state.maxPrice || undefined,
        status: state.status || undefined,
        facilities: state.facilities.length > 0 ? [...state.facilities] : undefined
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
        [
            () => normalizeQueryValue(route.query.search),
            () => normalizeQueryValue(route.query.room_type),
            () => normalizeQueryValue(route.query.floor),
            () => normalizeQueryValue(route.query.min_price),
            () => normalizeQueryValue(route.query.max_price),
            () => normalizeQueryValue(route.query.status),
            () => JSON.stringify(parseFacilities(route.query.facilities))
        ],
        ([qSearch, qRoomType, qFloor, qMinPrice, qMaxPrice, qStatus, qFacilities]) => {
            state.search = qSearch;
            state.roomType = qRoomType;
            state.floor = qFloor;
            state.minPrice = qMinPrice;
            state.maxPrice = qMaxPrice;
            state.status = qStatus;

            const newFacilities = JSON.parse(qFacilities);
            if (JSON.stringify(state.facilities) !== JSON.stringify(newFacilities)) {
                state.facilities = newFacilities;
            }

            if (onParamsChange) onParamsChange();
        }
    );

    /**
     * Whether any filter has a value.
     *
     * @returns {boolean}
     */
    function hasActiveFilters() {
        return Boolean(
            state.search.trim() ||
                state.roomType ||
                state.floor ||
                state.minPrice ||
                state.maxPrice ||
                state.status ||
                state.facilities.length > 0
        );
    }

    /**
     * Clear all filters and update the URL; if the URL already matches, still call `onParamsChange` when filters were active.
     *
     * @returns {Promise<void>}
     */
    async function resetFilters() {
        const hadActiveFilters = hasActiveFilters();

        state.search = '';
        state.roomType = '';
        state.floor = '';
        state.minPrice = '';
        state.maxPrice = '';
        state.status = '';
        state.facilities = [];

        const currentQuery = router.currentRoute.value.query;
        const nextQuery = buildNextQuery();

        if (isSameQuery(currentQuery, nextQuery)) {
            if (hadActiveFilters && onParamsChange) onParamsChange();
            return;
        }

        await router.replace({ query: nextQuery }).catch(() => {});
    }

    const stateRefs = toRefs(state);

    return {
        search: stateRefs.search,
        roomType: stateRefs.roomType,
        floor: stateRefs.floor,
        minPrice: stateRefs.minPrice,
        maxPrice: stateRefs.maxPrice,
        status: stateRefs.status,
        facilities: stateRefs.facilities,
        resetFilters,
        getCleanParams: getCleanQuery
    };
}
