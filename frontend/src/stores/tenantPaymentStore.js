/**
 * @module stores/tenantPaymentStore
 * Tenant payment store.
 */
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import apiClient from '@/services/api';
import { immutableSet } from '@/utils/mapUtils';
import {
    getValidNumericId,
    getValidNumericIds,
    cloneRaw,
    extractValidationErrors,
    unwrapList,
    evictOldestCacheEntry,
} from '@/stores/helpers';

/**
 * Pinia store (id `tenantPayment`) for the tenant's payments (`/tenant/payments*`).
 *
 * @returns {object} Store with `payments`, `currentPayments`, `paymentDetails`, loading flags, `error`, `validationErrors`, `totalCount` and actions.
 */
export const useTenantPaymentStore = defineStore('tenantPayment', () => {
    let listController = null;
    let currentController = null;
    let detailController = null;

    const paymentsMap = ref(new Map());
    const currentPayments = ref(new Map());
    const paymentDetails = ref(new Map());
    const listCache = new Map();

    const isFetching = ref(false);
    const isFetchingCurrent = ref(false);
    const isFetchingDetail = ref(false);
    const isMutating = ref(false);
    const error = ref(null);
    const validationErrors = ref({});
    const totalCount = ref(0);
    const counts = ref(0);

    /** Getter: payments as an array (insertion order of `paymentsMap`). */
    const payments = computed(() => Array.from(paymentsMap.value.values()));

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
     * Fetch the tenant's payments from GET `/tenant/payments`.
     *
     * @param {number} page
     * @param {object} [params]
     * @returns {Promise<void>}
     */
    async function fetchPayments(page, params = {}) {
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

            paymentsMap.value = newMap;
            totalCount.value = cached.total;
            counts.value = cached.counts;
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

            const response = await apiClient.get('/tenant/payments', {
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

            paymentsMap.value = newMap;

            const metaTotal = responseData.meta?.total ?? response.headers?.['x-total-count'];
            totalCount.value = metaTotal !== undefined ? parseInt(metaTotal, 10) : rawList.length;
            counts.value = responseData.counts !== undefined ? parseInt(responseData.counts, 10) : totalCount.value;

            evictOldestCacheEntry(listCache);

            if (rawList.length > 0) {
                listCache.set(cacheKey, {
                    list: cloneRaw(rawList),
                    total: totalCount.value,
                    counts: counts.value,
                });
            }
        } catch (err) {
            if (apiClient.isCancel?.(err) || err.name === 'CanceledError') {
                return;
            }
            error.value = err.response?.data?.message || 'Failed to fetch payment records.';
        } finally {
            if (listController === activeListController) {
                isFetching.value = false;
            }
        }
    }

    /**
     * Fetch the current payment for a booking via GET `/tenant/payments/current/:id`.
     *
     * @param {number|string} id
     * @param {boolean} [forceRefresh=false]
     * @returns {Promise<*>}
     */
    async function fetchCurrentPayment(id, forceRefresh = false) {
        const numericId = getValidNumericId(id);
        if (!numericId) {
            error.value = 'Invalid booking ID provided.';
            return null;
        }

        if (!forceRefresh && currentPayments.value.has(numericId)) {
            return currentPayments.value.get(numericId);
        }

        currentController?.abort();
        const activeCurrentController = new AbortController();
        currentController = activeCurrentController;

        isFetchingCurrent.value = true;
        error.value = null;

        try {
            const response = await apiClient.get(`/tenant/payments/current/${numericId}`, {
                signal: activeCurrentController.signal,
            });
            const responseData = response.data;
            const currentData = responseData.data || responseData;

            if (currentData) {
                if (currentPayments.value.size >= 50 && !currentPayments.value.has(numericId)) {
                    const firstKey = currentPayments.value.keys().next().value;
                    const nextMap = new Map(currentPayments.value);
                    nextMap.delete(firstKey);
                    currentPayments.value = nextMap;
                }

                currentPayments.value = immutableSet(currentPayments.value, numericId, currentData);
            }

            return currentData;
        } catch (err) {
            if (apiClient.isCancel?.(err) || err.name === 'CanceledError') {
                return null;
            }
            error.value = err.response?.data?.message || 'Failed to fetch current payment details.';
            return null;
        } finally {
            if (currentController === activeCurrentController) {
                isFetchingCurrent.value = false;
            }
        }
    }

    /**
     * Fetch payment details from GET `/tenant/payments/detail`.
     *
     * @param {number|string|Array<number|string>} payloadIds
     * @returns {Promise<*>}
     */
    async function fetchPaymentDetails(payloadIds) {
        const validNumericIds = getValidNumericIds(payloadIds);

        if (validNumericIds.length === 0) {
            error.value = 'Invalid payment ID(s) provided.';
            return [];
        }

        const missingIds = validNumericIds.filter(id => !paymentDetails.value.has(id));

        if (missingIds.length > 0) {
            detailController?.abort();
            const currentDetailController = new AbortController();
            detailController = currentDetailController;

            isFetchingDetail.value = true;
            error.value = null;

            try {
                const response = await apiClient.get('/tenant/payments/detail', {
                    params: { id: missingIds },
                    signal: currentDetailController.signal,
                });

                const responseData = response.data;
                const rawData = responseData?.data ?? responseData;
                const fetchedList = Array.isArray(rawData)
                    ? rawData
                    : (rawData && typeof rawData === 'object' ? [rawData] : []);

                const nextDetailsMap = new Map(paymentDetails.value);

                fetchedList.forEach(item => {
                    const detailData = item.payment_record || item.booking_information ? item : (item.data || item);
                    const detailId = getValidNumericId(
                        detailData?.payment_record?.id ?? detailData?.id ?? detailData?.booking_information?.id
                    );

                    const cacheKeys = new Set();
                    if (detailId) cacheKeys.add(detailId);
                    if (missingIds.length === 1 && fetchedList.length === 1) {
                        cacheKeys.add(missingIds[0]);
                    }

                    cacheKeys.forEach(key => {
                        if (nextDetailsMap.size >= 50 && !nextDetailsMap.has(key)) {
                            evictOldestCacheEntry(nextDetailsMap);
                        }
                        nextDetailsMap.set(key, cloneRaw(detailData));
                    });
                });

                paymentDetails.value = nextDetailsMap;
            } catch (err) {
                if (apiClient.isCancel?.(err) || err.name === 'CanceledError') {
                    return validNumericIds
                        .map(id => paymentDetails.value.get(id))
                        .filter(Boolean);
                }
                error.value = err.response?.data?.message || 'Failed to fetch payment details.';
            } finally {
                if (detailController === currentDetailController) {
                    isFetchingDetail.value = false;
                }
            }
        }

        return validNumericIds
            .map(id => paymentDetails.value.get(id))
            .filter(Boolean);
    }

    /**
     * Choose a payment plan via PATCH `/tenant/payments/confirm`.
     *
     * @param {number|string} billingId
     * @param {'monthly'|'full'} plan
     * @param {number|null} [currentBookingId=null]
     * @returns {Promise<boolean>}
     */
    async function confirmPaymentPlan(billingId, plan, currentBookingId = null) {
        const numericBillingId = getValidNumericId(billingId);
        if (!numericBillingId) {
            error.value = 'Invalid billing ID provided.';
            return false;
        }

        const normalizedPlan = typeof plan === 'string' ? plan.trim().toLowerCase() : '';
        if (!['monthly', 'full'].includes(normalizedPlan)) {
            error.value = 'Payment plan must be either monthly or full.';
            return false;
        }

        if (isMutating.value) return false;
        isMutating.value = true;
        error.value = null;
        validationErrors.value = {};

        const numericCurrentId = getValidNumericId(currentBookingId);
        const backupCurrent = numericCurrentId && currentPayments.value.has(numericCurrentId)
            ? cloneRaw(currentPayments.value.get(numericCurrentId))
            : null;
        const backupListItem = numericCurrentId && paymentsMap.value.has(numericCurrentId)
            ? cloneRaw(paymentsMap.value.get(numericCurrentId))
            : null;

        if (backupCurrent && backupCurrent.payment_record) {
            const optimisticCurrent = structuredClone(backupCurrent);
            optimisticCurrent.payment_record.payment_plan = normalizedPlan;
            currentPayments.value = immutableSet(currentPayments.value, numericCurrentId, optimisticCurrent);
        }

        if (backupListItem) {
            const optimisticItem = structuredClone(backupListItem);
            if (optimisticItem.payment_record) {
                optimisticItem.payment_record.payment_plan = normalizedPlan;
            } else if (optimisticItem.booking_record) {
                optimisticItem.booking_record.payment_plan = normalizedPlan;
            }
            paymentsMap.value = immutableSet(paymentsMap.value, numericCurrentId, optimisticItem);
        }

        try {
            await apiClient.patch('/tenant/payments/confirm', {
                billing_id: numericBillingId,
                plan: normalizedPlan,
            });

            listCache.clear();
            paymentDetails.value.delete(numericBillingId);

            if (numericCurrentId) {
                await fetchCurrentPayment(numericCurrentId, true);
            }
            return true;
        } catch (err) {
            if (backupCurrent && numericCurrentId) {
                currentPayments.value = immutableSet(currentPayments.value, numericCurrentId, backupCurrent);
            }
            if (backupListItem && numericCurrentId) {
                paymentsMap.value = immutableSet(paymentsMap.value, numericCurrentId, backupListItem);
            }

            error.value = err.response?.data?.message || 'Failed to confirm payment plan.';
            validationErrors.value = extractValidationErrors(err);
            return false;
        } finally {
            isMutating.value = false;
        }
    }

    return {
        payments,
        currentPayments,
        paymentDetails,
        isFetching,
        isFetchingCurrent,
        isFetchingDetail,
        isMutating,
        error,
        validationErrors,
        totalCount,

        fetchPayments,
        fetchCurrentPayment,
        fetchPaymentDetails,
        confirmPaymentPlan,
        clearError,
        clearValidationErrors,
    };
});