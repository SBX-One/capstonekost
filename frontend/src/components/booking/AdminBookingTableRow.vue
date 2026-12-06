<script setup>
import { computed } from 'vue';
import { formatDate, formatDateRange, formatDuration, formatRupiah } from '@/utils/formatters';
import { Eye } from 'lucide-vue-next';
import RoomStatusBadge from '@/components/common/RoomStatusBadge.vue';

const props = defineProps({
    booking: {
        type: Object,
        required: true,
        default: () => ({}),
    },
    variant: {
        type: String,
        default: 'management',
        validator: val => ['management', 'dashboard'].includes(val),
    },
});

const isSelected = defineModel({ default: false });
defineEmits(['view']);

const isDashboard = computed(() => props.variant === 'dashboard');

const roomName = computed(() => props.booking.booking_records?.room_name || '-');
const tenantName = computed(() => props.booking.booking_contacts?.name || '-');
const tenantEmail = computed(() => props.booking.booking_contacts?.email || '-');
const tenantPhone = computed(() => props.booking.booking_contacts?.phone || '-');

const rawMoveIn = computed(() => props.booking.booking_records?.move_in);
const rawMoveOut = computed(() => props.booking.booking_records?.move_out);

const moveIn = computed(() => formatDate(rawMoveIn.value, 'DD MMM YYYY'));
const moveOut = computed(() => formatDate(rawMoveOut.value, 'DD MMM YYYY'));

const bookingPeriod = computed(() => formatDateRange(rawMoveIn.value, rawMoveOut.value));

const duration = computed(() => formatDuration(props.booking.booking_records?.rental_duration));
const priceTotal = computed(() => formatRupiah(props.booking.booking_records?.total || 0));
const status = computed(() => props.booking.booking_records?.status || 'pending');
</script>

<template>
    <tr class="border-b border-border-default last:border-none transition-colors duration-200 ease-smooth" :class="isDashboard ? '' : 'hover:bg-neutral-50/80'">
        <td v-if="!isDashboard" class="py-4 px-4 align-middle w-10">
            <input
                type="checkbox"
                aria-label="Select booking"
                v-model="isSelected"
                class="w-5 h-5 rounded-default border border-border-default bg-bg-default checked:bg-neutral-900 checked:border-neutral-900 focus:ring-0 focus:ring-offset-0 cursor-pointer appearance-none relative flex items-center justify-center transition-colors checked:after:content-[''] checked:after:w-1.5 checked:after:h-2.5 checked:after:border-r-2 checked:after:border-b-2 checked:after:border-white checked:after:rotate-45 checked:after:absolute checked:after:-mt-0.5"
            />
        </td>

        <td class="py-4 px-4 align-middle text-body-md text-text-primary font-medium whitespace-nowrap">{{ roomName }}</td>
        <td class="py-4 px-4 align-middle text-body-md text-text-primary max-w-52 truncate" :title="tenantName">{{ tenantName }}</td>
        <td class="py-4 px-4 align-middle text-body-md text-text-secondary max-w-52 truncate" :title="tenantEmail">{{ tenantEmail }}</td>
        <td v-if="!isDashboard" class="py-4 px-4 align-middle text-body-md text-text-secondary whitespace-nowrap">{{ tenantPhone }}</td>
        <td v-if="isDashboard" class="py-4 px-4 align-middle text-body-md text-text-secondary whitespace-nowrap">{{ bookingPeriod }}</td>
        <td v-if="!isDashboard" class="py-4 px-4 align-middle text-body-md text-text-secondary whitespace-nowrap">{{ moveIn }}</td>
        <td v-if="!isDashboard" class="py-4 px-4 align-middle text-body-md text-text-secondary whitespace-nowrap">{{ moveOut }}</td>
        <td class="py-4 px-4 align-middle text-body-md text-text-secondary whitespace-nowrap">{{ duration }}</td>
        <td class="py-4 px-4 align-middle text-body-md text-text-primary whitespace-nowrap">{{ priceTotal }}</td>
        <td class="py-4 px-4 align-middle whitespace-nowrap">
            <RoomStatusBadge :status="status" />
        </td>
        <td class="py-4 px-4 align-middle text-center whitespace-nowrap">
            <button
                @click="$emit('view', booking)"
                class="inline-flex items-center justify-center w-8 h-8 shrink-0 rounded-default text-text-secondary hover:text-action-primary hover:bg-action-secondary-hover transition-colors cursor-pointer focus-ring"
                title="View Booking Detail"
                aria-label="View booking detail"
                type="button"
            >
                <Eye class="w-5 h-5 shrink-0 block" />
            </button>
        </td>
    </tr>
</template>
