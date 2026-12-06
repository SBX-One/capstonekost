/**
 * @module composables/useAdminPayment
 * Admin payment facade.
 */
import { computed } from 'vue';
import { storeToRefs } from 'pinia';
import { useAdminPaymentStore } from '@/stores/adminPaymentStore';
import {
    formatRupiah,
    formatDate,
    formatDateRange,
    formatPaymentPlan,
    formatRoomTypeName,
} from '@/utils/formatters';
import {
    sanitizeRecordPaymentPayload,
    sanitizeExportPaymentParams,
} from '@/utils/sanitizers';
import { downloadBlob } from '@/utils/downloadUtils';

/** Payment method choices for the record-payment form. */
const PAYMENT_METHOD_OPTIONS = [
    { label: 'Cash', value: 'cash' },
    { label: 'Bank Transfer', value: 'transfer' },
];

const PAYMENT_METHOD_LABELS = {
    cash: 'Cash',
    transfer: 'Bank Transfer',
    'bank transfer': 'Bank Transfer',
};

/**
 * Turn a raw payment method into a label (`Cash`, `Bank Transfer`); unknown values pass through trimmed.
 *
 * @param {string} rawMethod
 * @returns {string} `'-'` when empty.
 */
function formatPaymentMethod(rawMethod) {
    if (!rawMethod || typeof rawMethod !== 'string') return '-';
    const normalized = rawMethod.trim().toLowerCase();
    return PAYMENT_METHOD_LABELS[normalized] || rawMethod.trim();
}

/**
 * Find a record by id in a `Map` (numeric/raw/string keys), array, or plain object. Needed because the API returns ids as numbers or strings.
 *
 * @param {Map|Array|object|null} collection
 * @param {number|string} id
 * @returns {object|null}
 */
function lookupRecordById(collection, id) {
    if (id === undefined || id === null || id === '' || !collection) return null;

    if (collection instanceof Map) {
        return (
            collection.get(Number(id)) ||
            collection.get(id) ||
            collection.get(String(id)) ||
            null
        );
    }

    if (Array.isArray(collection)) {
        return collection.find(item => String(item?.id) === String(id)) || null;
    }

    return collection[id] || collection[String(id)] || null;
}

/**
 * Flatten a raw admin payment item (booking, payment record, room, tenant contact) into the labels both row and detail views need.
 *
 * @param {object} item - Raw API payment.
 * @returns {object} Context with ids, `tenantName`, `roomNumber`, amount and date labels, `statusKey`.
 */
function extractAdminPaymentContext(item) {
    const booking = item.booking_record || {};
    const payment = item.payment_record || item;
    const room = booking.room || {};
    const roomType = room.room_type || booking.room_type || {};
    const contact = room.contact || booking.contact || item.contact || {};

    const tenantName = contact.name ? String(contact.name).trim() : '-';
    const roomNumber = room.name || room.room_number || '-';
    const roomTypeName = formatRoomTypeName(roomType.name, '');
    const roomDetailLabel = roomTypeName ? `${roomTypeName} ${roomNumber}` : roomNumber;

    const amountRaw = Number(payment.amount) || 0;
    const rawStatus = String(payment.payment_status || payment.status || 'paid')
        .toLowerCase()
        .trim();

    return {
        id: item.id ?? payment.id,
        booking,
        payment,
        room,
        roomType,
        tenantName,
        roomNumber,
        roomDetailLabel,
        amountRaw,
        formattedAmount: formatRupiah(amountRaw),
        paymentPlanLabel: formatPaymentPlan(payment.payment_plan),
        paymentDateLabel: formatDate(payment.payment_date),
        paymentMethodLabel: formatPaymentMethod(payment.payment_method),
        rentalPeriod: formatDateRange(booking.move_in, booking.move_out),
        statusKey: rawStatus || 'paid',
    };
}

/**
 * Wrap `useAdminPaymentStore` for admin payment views: normalizes rows/details for display, builds the booking dropdown, and sanitizes record and export payloads before calling the store.
 * @returns {object} `formattedPayments`, `bookingDropdownOptions`, loading/error refs, `paymentMethodOptions`, `getPaymentDetailById`, `getRecordableBookingById`, `submitPaymentRecord`, `downloadPaymentsCsv`, and the store's fetch/clear actions.
 */
export function useAdminPayment() {
    const adminPaymentStore = useAdminPaymentStore();

    const {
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
    } = storeToRefs(adminPaymentStore);

    /**
     * Map a raw payment to a table-row model.
     *
     * @param {object|null} item
     * @returns {object|null}
     */
    function normalizePaymentRow(item) {
        if (!item) return null;

        const {
            id,
            tenantName,
            roomNumber,
            paymentPlanLabel,
            paymentDateLabel,
            amountRaw,
            formattedAmount,
            paymentMethodLabel,
        } = extractAdminPaymentContext(item);

        return {
            id,
            tenantName,
            roomNumber,
            paymentPlanLabel,
            paymentDateLabel,
            amountRaw,
            formattedAmount,
            paymentMethodLabel,
            raw: item,
        };
    }

    /**
     * Map a raw payment to a detail-drawer model, including notes (`'-'` when empty) and rental period.
     *
     * @param {object|null} item
     * @returns {object|null}
     */
    function normalizePaymentDetail(item) {
        if (!item) return null;

        const {
            id,
            payment,
            tenantName,
            roomDetailLabel,
            amountRaw,
            formattedAmount,
            paymentPlanLabel,
            paymentDateLabel,
            paymentMethodLabel,
            rentalPeriod,
            statusKey,
        } = extractAdminPaymentContext(item);

        const rawNotes = payment.payment_notes ?? payment.notes ?? '';
        const cleanedNotes = typeof rawNotes === 'string' ? rawNotes.trim() : '';

        return {
            id,
            statusKey,
            statusLabel: statusKey === 'paid' ? 'Paid' : statusKey,
            amountRaw,
            formattedAmount,
            paymentDateLabel,
            paymentMethodLabel,
            paymentPlanLabel,
            paymentNotes: cleanedNotes || '-',
            hasNotes: Boolean(cleanedNotes),
            tenantName,
            roomLabel: roomDetailLabel,
            rentalPeriod,
            raw: item,
        };
    }

    /**
     * Map a booking eligible for a new payment record to a dropdown option; ids that are not positive integers are rejected.
     *
     * @param {object|null} item
     * @returns {{id: number, value: number, label: string, tenantName: string, roomName: string, remainingBalance: number|null, raw: object}|null}
     */
    function normalizeRecordableBooking(item) {
        if (!item) return null;

        const id = Number(item.id);
        if (!Number.isInteger(id) || id <= 0) return null;

        const tenantName = item.name ? String(item.name).trim() : 'Unknown Tenant';
        const roomName = item.room ? String(item.room).trim() : '-';

        const rawBalance = item.remaining_balance ?? item.amount_left ?? item.total_left;
        const parsedBalance = Number(rawBalance);
        const remainingBalance = Number.isFinite(parsedBalance) ? parsedBalance : null;

        return {
            id,
            value: id,
            label: `${tenantName} - ${roomName}`,
            tenantName,
            roomName,
            remainingBalance,
            raw: item,
        };
    }

    /** Payments from the store mapped to table-row models. */
    const formattedPayments = computed(() =>
        payments.value.map(normalizePaymentRow).filter(Boolean)
    );

    /** Recordable bookings as dropdown options, excluding fully paid ones (`remainingBalance === 0`). */
    const bookingDropdownOptions = computed(() =>
        recordableBookings.value
            .map(normalizeRecordableBooking)
            .filter(booking => booking && booking.remainingBalance !== 0)
    );

    /**
     * Look up a raw payment detail in the store.
     *
     * @param {number|string} id
     * @returns {object|null}
     */
    function getRawPaymentDetailById(id) {
        return lookupRecordById(paymentDetails.value, id);
    }

    /**
     * Get the normalized payment detail for an id.
     *
     * @param {number|string} id
     * @returns {object|null}
     */
    function getPaymentDetailById(id) {
        return normalizePaymentDetail(getRawPaymentDetailById(id));
    }

    /**
     * Find a dropdown option by booking id.
     *
     * @param {number|string} id
     * @returns {object|null}
     */
    function getRecordableBookingById(id) {
        return (
            bookingDropdownOptions.value.find(option => String(option.id) === String(id)) ||
            null
        );
    }

    /**
     * Sanitize the form, then create the payment record via the store.
     *
     * @param {object} rawFormData
     * @returns {Promise<boolean>} `true` on success; field errors land in `validationErrors`.
     */
    async function submitPaymentRecord(rawFormData) {
        const cleanPayload = sanitizeRecordPaymentPayload(rawFormData);
        return await adminPaymentStore.createPaymentRecord(cleanPayload);
    }

    /**
     * Sanitize the filters, export payments, and trigger a browser download.
     *
     * @param {object} [rawFilterParams]
     * @returns {Promise<boolean>} `false` when the export failed or returned no file.
     */
    async function downloadPaymentsCsv(rawFilterParams = {}) {
        const cleanParams = sanitizeExportPaymentParams(rawFilterParams);
        const result = await adminPaymentStore.exportPayments(cleanParams);

        if (!result?.blob) {
            return false;
        }

        return downloadBlob(result.blob, result.filename || 'payments.csv');
    }

    return {
        formattedPayments,
        bookingDropdownOptions,
        isFetching,
        isFetchingDetail,
        isFetchingBookings,
        isMutating,
        isExporting,
        error,
        validationErrors,
        totalCount,

        paymentMethodOptions: PAYMENT_METHOD_OPTIONS,

        getPaymentDetailById,
        getRecordableBookingById,

        fetchPayments: adminPaymentStore.fetchPayments,
        fetchPaymentDetails: adminPaymentStore.fetchPaymentDetails,
        fetchRecordableBookings: adminPaymentStore.fetchRecordableBookings,
        submitPaymentRecord,
        downloadPaymentsCsv,
        clearError: adminPaymentStore.clearError,
        clearValidationErrors: adminPaymentStore.clearValidationErrors,
    };
}