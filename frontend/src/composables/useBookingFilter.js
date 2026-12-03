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

const isSameQuery = (a, b) => stableQueryKey(a) === stableQueryKey(b);

export function useBookingFilter(onParamsChange) {
    const route = useRoute();
    const router = useRouter();

    const state = reactive({
        search: normalizeQueryValue(route.query.search),
        status: normalizeQueryValue(route.query.status)
    });

    const getCleanQuery = () => ({
        search: state.search.trim() ? sanitizeText(state.search) : undefined,
        status: state.status || undefined
    });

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

    function hasActiveFilters() {
        return Boolean(state.search.trim() || state.status);
    }

    async function resetFilters() {
        const hadActiveFilters = hasActiveFilters();

        state.search = '';
        state.status = '';

        const currentQuery = router.currentRoute.value.query;
        const nextQuery = buildNextQuery();

        if (isSameQuery(currentQuery, nextQuery)) {
            if (hadActiveFilters && onParamsChange) onParamsChange();
            return;
        }

        await router.replace({ query: nextQuery }).catch(() => {});
    }

    return {
        ...toRefs(state),
        resetFilters,
        getCleanParams: getCleanQuery
    };
}
