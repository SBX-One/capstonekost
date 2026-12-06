/**
 * @module stores/adminComplaintStore
 * Admin issue/complaint store.
 */
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import apiClient from '@/services/api';
import {
    getValidNumericId,
    getValidNumericIds,
    cloneRaw,
    extractValidationErrors,
    unwrapList,
    evictOldestCacheEntry,
} from '@/stores/helpers';

/**
 * Pinia store (id `adminComplaint`) for admin reported issues (`/admin/issues*`).
 *
 * @returns {object} Store with `issues`, `issueDetails`, loading flags, `error`, `validationErrors`, `totalCount` and actions.
 */
export const useAdminComplaintStore = defineStore('adminComplaint', () => {
    let listController = null;
    let detailController = null;

    const issuesMap = ref(new Map());
    const issueDetails = ref(new Map());
    const listCache = new Map();

    const isFetching = ref(false);
    const isFetchingDetail = ref(false);
    const isMutating = ref(false);
    const error = ref(null);
    const validationErrors = ref({});
    const totalCount = ref(0);

    /** Getter: issues as an array (insertion order of `issuesMap`). */
    const issues = computed(() => Array.from(issuesMap.value.values()));

    /**
     * Drop cached list pages (and detail data where kept) so the next fetch hits the API. Called after every mutation.
     *
     * @returns {void}
     */
    function clearCache() {
        listCache.clear();
        issueDetails.value.clear();
    }

    /**
     * Reset `error`.
     *
     * @returns {void}
     */
    function clearError() {
        error.value = null;
    }

    /**
     * Reset `validationErrors`.
     *
     * @returns {void}
     */
    function clearValidationErrors() {
        validationErrors.value = {};
    }

    /**
     * Fetch a page of issues from GET `/admin/issues`.
     *
     * @param {number} page
     * @param {object} [params] - List filters/limit/search.
     * @returns {Promise<void>}
     */
    async function fetchIssues(page, params = {}) {
        const effectivePage = parseInt(page || params.page, 10) || 1;
        const limit = parseInt(params.limit, 10) || 9;
        const normalizedFilter = params.filter && params.filter !== 'all'
            ? String(params.filter).toLowerCase().trim()
            : '';

        const cacheKey = `page-${effectivePage}-limit-${limit}-filter-${normalizedFilter}`;

        if (listCache.has(cacheKey)) {
            const cached = listCache.get(cacheKey);
            const newMap = new Map();

            cached.list.forEach(item => {
                if (item && item.id) {
                    newMap.set(item.id, cloneRaw(item));
                }
            });

            issuesMap.value = newMap;
            totalCount.value = cached.total;
            isFetching.value = false;
            return;
        }

        listController?.abort();
        const activeListController = new AbortController();
        listController = activeListController;

        isFetching.value = true;
        error.value = null;

        try {
            const rawParams = {
                page: effectivePage,
                per_page: limit,
                filter: normalizedFilter || undefined,
            };

            const cleanParams = Object.fromEntries(
                Object.entries(rawParams).filter(([, value]) => value !== '' && value !== undefined && value !== null)
            );

            const response = await apiClient.get('/admin/issues', {
                params: cleanParams,
                signal: activeListController.signal,
            });

            const responseData = response.data;
            const rawList = unwrapList(responseData);

            const newMap = new Map();
            rawList.forEach(item => {
                if (item && item.id) {
                    newMap.set(item.id, item);
                }
            });

            issuesMap.value = newMap;

            const metaTotal =
                responseData.meta?.total ??
                responseData.data?.meta?.total ??
                response.headers?.['x-total-count'];
            totalCount.value = metaTotal !== undefined ? parseInt(metaTotal, 10) : rawList.length;

            evictOldestCacheEntry(listCache);

            if (rawList.length > 0) {
                listCache.set(cacheKey, {
                    list: cloneRaw(rawList),
                    total: totalCount.value,
                });
            }
        } catch (err) {
            if (apiClient.isCancel?.(err) || err.name === 'CanceledError') {
                return;
            }
            error.value = err.response?.data?.message || 'Failed to fetch complaint records.';
        } finally {
            if (listController === activeListController) {
                isFetching.value = false;
            }
        }
    }

    /**
     * Fetch issue details from GET `/admin/issues/detail`.
     *
     * @param {number|string|Array<number|string>} payloadIds
     * @returns {Promise<*>}
     */
    async function fetchIssueDetails(payloadIds) {
        const validNumericIds = getValidNumericIds(payloadIds);

        if (validNumericIds.length === 0) {
            error.value = 'Invalid complaint ID(s) provided.';
            return [];
        }

        const missingIds = validNumericIds.filter(id => !issueDetails.value.has(id));

        if (missingIds.length > 0) {
            detailController?.abort();
            const currentController = new AbortController();
            detailController = currentController;

            isFetchingDetail.value = true;
            error.value = null;

            try {
                const response = await apiClient.get('/admin/issues/detail', {
                    params: { id: missingIds },
                    signal: currentController.signal,
                });

                const responseData = response.data;
                const fetchedList = unwrapList(responseData);

                const nextDetailsMap = new Map(issueDetails.value);

                fetchedList.forEach(item => {
                    const detailData = item.issues_information ? item : (item.data || item);
                    const detailId = getValidNumericId(detailData?.id);

                    if (detailId) {
                        if (nextDetailsMap.size >= 50 && !nextDetailsMap.has(detailId)) {
                            evictOldestCacheEntry(nextDetailsMap);
                        }

                        nextDetailsMap.set(detailId, cloneRaw(detailData));
                    }
                });

                issueDetails.value = nextDetailsMap;
            } catch (err) {
                if (apiClient.isCancel?.(err) || err.name === 'CanceledError') {
                    return validNumericIds
                        .map(id => issueDetails.value.get(id))
                        .filter(Boolean);
                }
                error.value = err.response?.data?.message || 'Failed to fetch complaint details.';
            } finally {
                if (detailController === currentController) {
                    isFetchingDetail.value = false;
                }
            }
        }

        return validNumericIds
            .map(id => issueDetails.value.get(id))
            .filter(Boolean);
    }

    /**
     * Mark an issue as being handled via POST `/admin/issues/handle`.
     *
     * @param {object} handlingData
     * @returns {Promise<boolean>}
     */
    async function startHandlingIssue(handlingData) {
        if (isMutating.value) return false;

        isMutating.value = true;
        error.value = null;
        validationErrors.value = {};

        try {
            await apiClient.post('/admin/issues/handle', handlingData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            clearCache();
            return true;
        } catch (err) {
            error.value = err.response?.data?.message || 'Failed to start handling complaint.';
            validationErrors.value = extractValidationErrors(err);
            return false;
        } finally {
            isMutating.value = false;
        }
    }

    /**
     * Resolve an issue via POST `/admin/issues/resolve`.
     *
     * @param {object} resolveData
     * @returns {Promise<boolean>}
     */
    async function resolveIssue(resolveData) {
        if (isMutating.value) return false;

        isMutating.value = true;
        error.value = null;
        validationErrors.value = {};

        try {
            await apiClient.post('/admin/issues/resolve', resolveData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            clearCache();
            return true;
        } catch (err) {
            error.value = err.response?.data?.message || 'Failed to resolve complaint.';
            validationErrors.value = extractValidationErrors(err);
            return false;
        } finally {
            isMutating.value = false;
        }
    }

    return {
        issuesMap,
        issues,
        issueDetails,
        isFetching,
        isFetchingDetail,
        isMutating,
        error,
        validationErrors,
        totalCount,

        fetchIssues,
        fetchIssueDetails,
        startHandlingIssue,
        resolveIssue,
        clearError,
        clearValidationErrors,
    };
});