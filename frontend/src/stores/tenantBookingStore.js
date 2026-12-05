import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import apiClient from '@/services/api';
import { immutableSet } from '@/utils/mapUtils';
import {
    getValidNumericIds,
    cloneRaw,
    extractValidationErrors,
    unwrapList,
    evictOldestCacheEntry,
} from '@/stores/helpers';

export const useTenantBookingStore = defineStore('tenantBooking', () => {
    let controller = null;
    let detailController = null;
    const listCache = new Map();
    const bookingDetails = ref(new Map());

    const recentBooking = ref(null);
    const historyBookingsMap = ref(new Map());

    const isFetching = ref(false);
    const isFetchingDetail = ref(false);
    const isMutating = ref(false);
    const error = ref(null);
    const validationErrors = ref({});
    const totalCount = ref(0);

    const historyBookings = computed(() => Array.from(historyBookingsMap.value.values()));

    function clearCache() {
        listCache.clear();
        bookingDetails.value.clear();
    }

    function formatBookingPayload(formData) {
        return {
            move_in: formData.move_in,
            move_out: formData.move_out,
            rental_duration: parseInt(formData.rental_duration, 10),
            name: formData.name,
            email: formData.email,
            phone: formData.phone
        };
    }

    async function fetchBookings(page, params = {}) {
        const effectivePage = parseInt(page || params.page, 10) || 1;
        const limit = parseInt(params.limit, 10) || 5;
        const safeSearch = params.search || '';

        const cacheKey = `page-${effectivePage}-limit-${limit}-search-${safeSearch}`;

        if (listCache.has(cacheKey)) {
            const cached = listCache.get(cacheKey)
            recentBooking.value = cached.recent

            const newMap = new Map()
            cached.historyList.forEach((booking) => {
                if (booking && booking.id) {
                    newMap.set(booking.id, booking)
                }
            })

            historyBookingsMap.value = newMap
            totalCount.value = cached.total
            isFetching.value = false
            return
        }

        controller?.abort()
        const currentController = new AbortController()
        controller = currentController

        isFetching.value = true
        error.value = null

        try {
            const rawParams = {
                page: effectivePage,
                per_page: limit,
                search: safeSearch || undefined,
            }

            const cleanParams = Object.fromEntries(
                Object.entries(rawParams).filter(([_, value]) => value !== '' && value !== undefined && value !== null)
            )

            const response = await apiClient.get('/tenant/bookings', {
                params: cleanParams,
                signal: currentController.signal,
            })

            const responseData = response.data?.data || {};
            recentBooking.value = responseData.recent_booking || null;

            const historyPaginated = responseData.history_bookings || {};
            const rawHistoryList = Array.isArray(historyPaginated.data)
                ? historyPaginated.data
                : [];

            const newMap = new Map();
            rawHistoryList.forEach((booking) => {
                if (booking && booking.id) {
                    newMap.set(booking.id, booking);
                }
            })

            historyBookingsMap.value = newMap;

            const metaTotal = historyPaginated.meta?.total ?? historyPaginated.total ?? response.headers?.['x-total-count'];
            totalCount.value = metaTotal !== undefined ? parseInt(metaTotal, 10) : rawHistoryList.length;

            evictOldestCacheEntry(listCache);

            if (rawHistoryList.length > 0 || recentBooking.value) {
                listCache.set(cacheKey, {
                    recent: recentBooking.value,
                    historyList: rawHistoryList,
                    total: totalCount.value,
                });
            }

        } catch (err) {
            if (apiClient.isCancel?.(err) || err.name === 'CanceledError') {
                return
            }
            error.value = err.response?.data?.message || 'Failed to fetch your booking history.';
        } finally {
            if (controller === currentController) {
                isFetching.value = false;
            }
        }
    }

    async function fetchBookingDetails(payloadIds) {
        const validNumericIds = getValidNumericIds(payloadIds);

        if (validNumericIds.length === 0) {
            error.value = 'Invalid booking ID(s) provided';
            return []
        }

        const missingIds = validNumericIds.filter(id => !bookingDetails.value.has(id));

        if (missingIds.length > 0) {
            detailController?.abort();
            const currentController = new AbortController();
            detailController = currentController;

            isFetchingDetail.value = true;
            error.value = null;

            try {
                const response = await apiClient.get('/tenant/rooms/book/detail', {
                    params: { id: missingIds },
                    signal: currentController.signal,
                })

                const responseData = response.data;
                const fetchedList = unwrapList(responseData);

                const nextDetailsMap = new Map(bookingDetails.value);

                fetchedList.forEach(item => {
                    const detailData = item.booking_record ? item : (item.data || item)

                    if (detailData && detailData.booking_record && detailData.booking_record.id) {
                        const bookingId = detailData.booking_record.id;

                        if (nextDetailsMap.size >= 50 && !nextDetailsMap.has(bookingId)) {
                            evictOldestCacheEntry(nextDetailsMap);
                        }

                        nextDetailsMap.set(bookingId, cloneRaw(detailData));
                    }
                });

                bookingDetails.value = nextDetailsMap
            } catch (err) {
                if (apiClient.isCancel?.(err) || err.name === 'CanceledError') {
                    return validNumericIds
                        .map(id => bookingDetails.value.get(id))
                        .filter(Boolean);
                }
                error.value = err.response?.data?.message || 'Failed to fetch booking details.';
            } finally {
                if (detailController === currentController) {
                    isFetchingDetail.value = false;
                }
            }
        }

        return validNumericIds
            .map(id => bookingDetails.value.get(id))
            .filter(Boolean);
    }

    async function submitBooking(roomId, bookingData) {
        if (!roomId) {
            error.value = 'Room ID is required to create a booking.';
            return false;
        }

        if (isMutating.value) return false;

        isMutating.value = true;
        error.value = null;
        validationErrors.value = {};

        try {
            const formattedPayload = formatBookingPayload(bookingData);

            await apiClient.post(`/tenant/rooms/book/${roomId}`, formattedPayload);

            clearCache();
            return true;
        } catch (err) {
            if (err.response?.status === 409) {
                error.value = err.response?.data?.message || 'This room is already booked for the selected dates.';
            } else {
                error.value = err.response?.data?.message || 'Failed to submit booking request.';
            }

            validationErrors.value = extractValidationErrors(err);
            return false;
        } finally {
            isMutating.value = false;
        }
    }

    async function cancelBooking(id, cancelReason) {
        const numericId = parseInt(id, 10);
        if (!numericId || numericId <= 0) {
            error.value = 'Invalid booking ID provided for cancellation.';
            return false;
        }
        if (!cancelReason || cancelReason.trim() === '') {
            error.value = 'Cancellation reason is required.';
            return false;
        }

        if (isMutating.value) return false;
        isMutating.value = true;
        error.value = null;
        validationErrors.value = {};

        const isRecent = recentBooking.value?.id === numericId;
        const backupRecent = isRecent ? cloneRaw(recentBooking.value) : null;

        const backupHistory = historyBookingsMap.value.has(numericId)
            ? cloneRaw(historyBookingsMap.value.get(numericId))
            : null;

        const backupDetail = bookingDetails.value.has(numericId)
            ? cloneRaw(bookingDetails.value.get(numericId))
            : null;

        if (isRecent && recentBooking.value.booking_records) {
            recentBooking.value.booking_records.status = 'cancelled';
        } else if (backupHistory) {
            const cloned = structuredClone(backupHistory);
            cloned.booking_records.status = 'cancelled';
            historyBookingsMap.value = immutableSet(historyBookingsMap.value, numericId, cloned);
        }

        if (backupDetail) {
            const cloned = structuredClone(backupDetail);
            cloned.booking_record.status = 'cancelled';
            bookingDetails.value = immutableSet(bookingDetails.value, numericId, cloned);
        }

        try {
            await apiClient.post(`/tenant/rooms/book/cancel/${numericId}`, {
                reason: cancelReason
            });
            clearCache()
            return true
        } catch (err) {
            if (isRecent) recentBooking.value = backupRecent;
            if (backupHistory) historyBookingsMap.value = immutableSet(historyBookingsMap.value, numericId, backupHistory);
            if (backupDetail) bookingDetails.value = immutableSet(bookingDetails.value, numericId, backupDetail);

            error.value = err.response?.data?.message || 'Failed to cancel the booking.';
            validationErrors.value = extractValidationErrors(err);
            return false;
        } finally {
            isMutating.value = false;
        }
    }

    function clearError() {
        error.value = null
    }

    return {
        recentBooking,
        historyBookings,
        isFetching,
        isMutating,
        error,
        totalCount,

        fetchBookings,
        fetchBookingDetails,
        submitBooking,
        cancelBooking,
        clearError
    }
})