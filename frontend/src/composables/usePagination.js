/**
 * @module composables/usePagination
 * URL-synced pagination with centralized scroll-to-top.
 */
import { ref, computed, watch, nextTick } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { scrollToTop, ensureScrolledToTop } from '@/utils/scroll';

/**
 * Sync the `?page=` query param with local page state and scroll to top on change.
 * `onPageChangeCallback(page)` runs after each page change (route watch or `setPage`).
 *
 * @param {number} [defaultPerPage=10] - Items per page.
 * @param {(page: number) => (void|Promise<void>)} [onPageChangeCallback]
 * @returns {{currentPage: import('vue').WritableComputedRef<number>, perPage: import('vue').ComputedRef<number>, setPage: (page: number, totalCount?: number) => void, resetPage: () => void}}
 * @example
 * const { currentPage, perPage, setPage } = usePagination(10, page => store.fetchRooms(page))
 */
export function usePagination(defaultPerPage = 10, onPageChangeCallback) {
    const route = useRoute();
    const router = useRouter();

    const parsePage = val => {
        const parsed = parseInt(val, 10);
        return Number.isNaN(parsed) || parsed < 1 ? 1 : parsed;
    };

    const page = ref(parsePage(route.query.page));
    const perPage = computed(() => {
        const safePerPage = Number(defaultPerPage);
        return Number.isFinite(safePerPage) && safePerPage > 0 ? safePerPage : 1;
    });

    /**
     * Scroll to top, run the page callback, then snap to top again once the DOM has settled.
     *
     * @param {number} newPage
     * @returns {Promise<void>}
     */
    async function handlePageChange(newPage) {
        if (!onPageChangeCallback) return;

        // Stage 1: smooth scroll immediately for feedback while data loads.
        scrollToTop();

        try {
            await onPageChangeCallback(newPage);
        } finally {
            // Stage 2: the re-render changes page height and can clamp/shift the smooth scroll mid-flight,
            // so snap instantly to top once the DOM has settled.
            await nextTick();
            ensureScrolledToTop();
        }
    }

    watch(
        () => route.query.page,
        newPageVal => {
            const parsed = parsePage(newPageVal);
            // setPage() already updated `page` before writing the URL; skip so the callback does not run twice.
            if (page.value === parsed) return;
            page.value = parsed;
            handlePageChange(parsed).catch(() => {});
        }
    );

    /**
     * Set the page (clamped to the last page when `totalCount` is known) and mirror it to `?page=` via `router.replace`; page 1 removes the param.
     *
     * @param {number|string} newPage
     * @param {number} [totalCount=0] - Total items, used to clamp.
     * @returns {void}
     */
    function setPage(newPage, totalCount = 0) {
        const maxPage = Math.ceil(totalCount / perPage.value) || 1;
        const safePage = parsePage(newPage);
        const targetPage = totalCount > 0 && safePage > maxPage ? maxPage : safePage;

        const currentUrlPage = parsePage(route.query.page);
        // No-op when state and URL already agree; prevents redundant router.replace and refetches.
        if (page.value === targetPage && currentUrlPage === targetPage) return;

        page.value = targetPage;

        const nextQuery = { ...route.query };
        if (targetPage > 1) nextQuery.page = String(targetPage);
        else delete nextQuery.page;

        router.replace({ query: nextQuery }).catch(() => {});

        handlePageChange(targetPage).catch(() => {});
    }

    /**
     * Reset the local page to 1 without touching the URL or firing the callback.
     *
     * @returns {void}
     */
    function resetPage() {
        page.value = 1;
    }

    return {
        currentPage: computed({
            get: () => page.value,
            set: val => setPage(val, 0)
        }),
        perPage,
        setPage,
        resetPage
    };
}
