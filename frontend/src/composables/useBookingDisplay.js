/**
 * @module composables/useBookingDisplay
 * Booking display helpers.
 */
import { computed } from 'vue';
import { getImageUrl, ROOM_FALLBACK_IMAGE } from '@/utils/imageUtils';
import { formatRupiah, formatDate, formatDuration, formatRoomTypeName } from '@/utils/formatters';

/**
 * Derive display values for one or many selected bookings, tolerating both the admin shape
 * (`room`, `booking_record`, `contacts`) and the tenant shape (`booked_room`, flat fields).
 *
 * @param {import('vue').Ref<Array<object>>} selectedBookings - Selected booking records.
 * @param {import('vue').Ref<boolean>} isBulk - `true` when several bookings are selected (single-booking fields become empty).
 * @returns {object} `singleBooking`, `totalAmount`, `getPrimaryImage(item)`, `display*` computeds, `handleImageError(event)`.
 */
export function useBookingDisplay(selectedBookings, isBulk) {
    const singleBooking = computed(() => (isBulk.value || !selectedBookings.value.length ? {} : selectedBookings.value[0]));

    const totalAmount = computed(() => {
        const total = selectedBookings.value.reduce((sum, item) => sum + (item?.booking_record?.total || item?.total || 0), 0);
        return formatRupiah(total);
    });

    const getPrimaryImage = item => {
        if (!item) return ROOM_FALLBACK_IMAGE;
        return getImageUrl(item.room?.images?.[0]?.image_path || item.booked_room?.image_paths?.[0]?.path) || ROOM_FALLBACK_IMAGE;
    };

    const displayRoomType = computed(() =>
        formatRoomTypeName(singleBooking.value.room?.room_type?.name || singleBooking.value.booked_room?.room_type?.name, 'Room')
    );

    const displayRoomName = computed(() => singleBooking.value.room?.name || singleBooking.value.booked_room?.name || '-');
    const displayFloor = computed(() => singleBooking.value.room?.floor || singleBooking.value.booked_room?.floor || '-');
    const displayTenantName = computed(() => singleBooking.value.contacts?.name || singleBooking.value.user?.name || '-');
    const displayMoveIn = computed(() => formatDate(singleBooking.value.booking_record?.move_in || singleBooking.value.move_in));
    const displayMoveOut = computed(() => formatDate(singleBooking.value.booking_record?.move_out || singleBooking.value.move_out));
    const displayDuration = computed(() => formatDuration(singleBooking.value.booking_record?.rental_duration || singleBooking.value.rental_duration || 1));

    const displayAmenities = computed(() => {
        if (isBulk.value || !selectedBookings.value.length) return [];
        const room = singleBooking.value.room || singleBooking.value.booked_room || {};
        return room.facilities && Array.isArray(room.facilities) && room.facilities.length > 0
            ? room.facilities.map(f => ({ name: f.name, icon_name: f.icon_name || '' })).slice(0, 4)
            : [];
    });

    const handleImageError = event => {
        if (event?.target) {
            event.target.onerror = null;
            event.target.src = ROOM_FALLBACK_IMAGE;
        }
    };

    return {
        singleBooking,
        totalAmount,
        getPrimaryImage,
        displayRoomType,
        displayRoomName,
        displayFloor,
        displayTenantName,
        displayMoveIn,
        displayMoveOut,
        displayDuration,
        displayAmenities,
        handleImageError,
    };
}
