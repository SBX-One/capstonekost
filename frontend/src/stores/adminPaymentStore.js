/**
 * @module stores/adminPaymentStore
 * Admin payment store.
 */
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import apiClient from '@/services/api';
import {
    getValidNumericId,
    getValidNumericIds,
    cloneRaw,
    extractValidationErrors,
    parseBlobJsonError,
    parseExportError,
    extractFilenameFromHeader,
    normalizeExportStatus,
    unwrapList,
    evictOldestCacheEntry,
} from '@/stores/helpers';

/**
 * Pinia store (id `adminPayment`) for admin payments (`/admin/payments*`).
 *
 * @returns {object} Store with `payments`, `paymentDetails`, `recordableBookings`, loading flags, `error`, `validationErrors`, `totalCount` and actions.
 */
export const useAdminPaymentStore = defineStore('adminPayment', () => {
    let listController = null;
    let bookingsController = null;
    let detailController = null;

    const paymentsMap = ref(new Map());
    const paymentDetails = ref(new Map());
    const recordableBookings = ref([]);
    const listCache = new Map();

    const isFetching = ref(false);
    const isFetchingDetail = ref(false);
    const isFetchingBookings = ref(false);
    const isMutating = ref(false);
    const isExporting = ref(false);
    const error = ref(null);
    const validationErrors = ref({});
    const totalCount = ref(0);

    /** Getter: payments as an array (insertion order of `paymentsMap`). */
    const payments = computed(() => Array.from(paymentsMap.value.values()));

    /**
     * Drop cached list pages (and detail data where kept) so the next fetch hits the API. Called after every mutation.
     *
     * @returns {void}
     */
    function clearCache() {
        listCache.clear();
        paymentDetails.value.clear();
        recordableBookings.value = [];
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
     * Fetch a page of payments from GET `/admin/payments`.
     *
     * @param {number} page
     * @param {object} [params]
     * @returns {Promise<void>}
     */
    async function fetchPayments(page, params = {}) {
        const effectivePage = parseInt(page || params.page, 10) || 1;
        const limit = parseInt(params.limit, 10) || 9;
        const cacheKey = `page-${effectivePage}-limit-${limit}`;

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
            isFetching.value = false;
            return;
        }

        listController?.abort();
        const activeListController = new AbortController();
        listController = activeListController;

        isFetching.value = true;
        error.value = null;

        try {
            const response = await apiClient.get('/admin/payments', {
                params: {
                    page: effectivePage,
                    per_page: limit,
                },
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
            error.value = err.response?.data?.message || 'Failed to fetch payment records.';
        } finally {
            if (listController === activeListController) {
                isFetching.value = false;
            }
        }
    }

    /**
     * Fetch payment details from GET `/admin/payments/detail`.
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
            const currentController = new AbortController();
            detailController = currentController;

            isFetchingDetail.value = true;
            error.value = null;

            try {
                const response = await apiClient.get('/admin/payments/detail', {
                    params: { id: missingIds },
                    signal: currentController.signal,
                });

                const responseData = response.data;
                const fetchedList = unwrapList(responseData);

                const nextDetailsMap = new Map(paymentDetails.value);

                fetchedList.forEach(item => {
                    const detailData = item.payment_record ? item : (item.data || item);
                    const detailId = getValidNumericId(detailData?.id ?? detailData?.payment_record?.id);

                    if (detailId) {
                        if (nextDetailsMap.size >= 50 && !nextDetailsMap.has(detailId)) {
                            evictOldestCacheEntry(nextDetailsMap);
                        }

                        nextDetailsMap.set(detailId, cloneRaw(detailData));
                    }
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
                if (detailController === currentController) {
                    isFetchingDetail.value = false;
                }
            }
        }

        return validNumericIds
            .map(id => paymentDetails.value.get(id))
            .filter(Boolean);
    }

    /**
     * Fetch bookings that can receive a manual payment record via GET `/admin/payments/record`.
     *
     * @param {boolean} [forceRefresh=false] - Bypass cached list.
     * @returns {Promise<void>}
     */
    async function fetchRecordableBookings(forceRefresh = false) {
        if (!forceRefresh && recordableBookings.value.length > 0) {
            return recordableBookings.value;
        }

        bookingsController?.abort();
        const activeBookingsController = new AbortController();
        bookingsController = activeBookingsController;

        isFetchingBookings.value = true;
        error.value = null;

        try {
            const response = await apiClient.get('/admin/payments/record', {
                signal: activeBookingsController.signal,
            });

            const responseData = response.data;
            const list = Array.isArray(responseData.data)
                ? responseData.data
                : (Array.isArray(responseData) ? responseData : []);

            recordableBookings.value = list;
            return list;
        } catch (err) {
            if (apiClient.isCancel?.(err) || err.name === 'CanceledError') {
                return [];
            }
            error.value = err.response?.data?.message || 'Failed to fetch eligible bookings.';
            return [];
        } finally {
            if (bookingsController === activeBookingsController) {
                isFetchingBookings.value = false;
            }
        }
    }

    /**
     * Record a payment via POST `/admin/payments/record`.
     *
     * @param {object} payload
     * @returns {Promise<boolean>}
     */
    async function createPaymentRecord(payload) {
        if (isMutating.value) return false;

        isMutating.value = true;
        error.value = null;
        validationErrors.value = {};

        try {
            await apiClient.post('/admin/payments/record', payload);
            clearCache();
            return true;
        } catch (err) {
            error.value = err.response?.data?.message || 'Failed to create payment record.';
            validationErrors.value = extractValidationErrors(err);
            return false;
        } finally {
            isMutating.value = false;
        }
    }

    /**
     * Export payments as CSV via GET `/admin/payments/export`.
     *
     * @param {object} [params]
     * @returns {Promise<{blob: Blob, filename: string}|null>}
     */
    async function exportPayments(params = {}) {
        if (isExporting.value) return null;

        isExporting.value = true;
        error.value = null;
        validationErrors.value = {};

        try {
            const numericRoomId = getValidNumericId(params.room_id);
            const rawParams = {
                start_date: params.start_date || undefined,
                end_date: params.end_date || undefined,
                status: normalizeExportStatus(params.status, ['unpaid', 'partially paid', 'paid'], {
                    partial: 'partially paid',
                    partially_paid: 'partially paid',
                }),
                room_id: numericRoomId || undefined,
            };

            const cleanParams = Object.fromEntries(
                Object.entries(rawParams).filter(([, value]) => value !== '' && value !== undefined && value !== null)
            );

            const response = await apiClient.get('/admin/payments/export', {
                params: cleanParams,
                responseType: 'blob',
            });

            if (response.data instanceof Blob && response.data.type?.includes('application/json')) {
                const parsedError = await parseBlobJsonError(response.data, 'Failed to export payment records.');
                error.value = parsedError.message;
                validationErrors.value = parsedError.fields;
                return null;
            }

            const filename = extractFilenameFromHeader(
                response.headers?.['content-disposition'],
                'payments.csv'
            );

            return {
                blob: response.data,
                filename,
            };
        } catch (err) {
            const parsedError = await parseExportError(err, 'Failed to export payment records.');
            error.value = parsedError.message;
            validationErrors.value = parsedError.fields;
            return null;
        } finally {
            isExporting.value = false;
        }
    }

    return {
        payments,
        paymentDetails,
        recordableBookings,
        isFetching,
        isFetchingDetail,
        isFetchingBookings,
        isMutating,
        isExporting,
        error,
        validationErrors,
        totalCount,

        fetchPayments,
        fetchPaymentDetails,
        fetchRecordableBookings,
        createPaymentRecord,
        exportPayments,
        clearError,
        clearValidationErrors,
    };
});