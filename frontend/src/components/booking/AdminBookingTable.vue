<script setup>
import EmptyState from '@/components/common/EmptyState.vue';
import BaseButton from '@/components/common/BaseButton.vue';
import TableSkeletonRows from '@/components/common/TableSkeletonRows.vue';
import { Inbox } from 'lucide-vue-next';
import { computed } from 'vue';
import AdminBookingTableRow from '@/components/booking/AdminBookingTableRow.vue';

const props = defineProps({
    bookings: {
        type: Array,
        required: true,
        default: () => [],
    },
    isLoading: {
        type: Boolean,
        default: false,
    },
    isFiltered: {
        type: Boolean,
        default: false,
    },
    variant: {
        type: String,
        default: 'management',
        validator: val => ['management', 'dashboard'].includes(val),
    },
});

const selectedBookingIds = defineModel('selectedBookingIds', { default: () => [] });
defineEmits(['view', 'reset-filters']);

const isDashboard = computed(() => props.variant === 'dashboard');

const skeletonColumns = computed(() =>
    isDashboard.value
        ? [
              { kind: 'text', width: 'w-16' },
              { kind: 'text', width: 'w-28' },
              { kind: 'text', width: 'w-40' },
              { kind: 'text', width: 'w-36' },
              { kind: 'text', width: 'w-16' },
              { kind: 'text', width: 'w-24' },
              { kind: 'badge', width: 'w-24' },
              { kind: 'icon', align: 'center' },
          ]
        : [
              { kind: 'check' },
              { kind: 'text', width: 'w-16' },
              { kind: 'text', width: 'w-28' },
              { kind: 'text', width: 'w-40' },
              { kind: 'text', width: 'w-28' },
              { kind: 'text', width: 'w-24' },
              { kind: 'text', width: 'w-24' },
              { kind: 'text', width: 'w-16' },
              { kind: 'text', width: 'w-24' },
              { kind: 'badge', width: 'w-24' },
              { kind: 'icon', align: 'center' },
          ]
);

const isAllSelected = computed(() => {
    if (props.bookings.length === 0) return false;
    return props.bookings.every(booking => selectedBookingIds.value.includes(booking.id));
});

const isIndeterminate = computed(() => {
    if (selectedBookingIds.value.length === 0) return false;
    return !isAllSelected.value && props.bookings.some(booking => selectedBookingIds.value.includes(booking.id));
});

const toggleSelectAll = event => {
    const checked = event.target.checked;
    const pageBookingIds = props.bookings.map(booking => booking.id);
    if (checked) {
        selectedBookingIds.value = Array.from(new Set([...selectedBookingIds.value, ...pageBookingIds]));
    } else {
        selectedBookingIds.value = selectedBookingIds.value.filter(id => !pageBookingIds.includes(id));
    }
};
</script>

<template>
    <div :class="isDashboard ? 'overflow-hidden' : 'bg-bg-default border border-border-default rounded-default overflow-hidden'">
        <div class="w-full min-w-0 overflow-x-auto">
            <table class="w-full text-left border-collapse min-w-250">
                <thead>
                    <tr
                        class="text-body-md uppercase tracking-wider"
                        :class="isDashboard ? 'bg-neutral-900 text-neutral-50 rounded-t-default' : 'bg-neutral-100 text-text-secondary border-b border-border-default'"
                    >
                        <th v-if="!isDashboard" class="whitespace-nowrap py-3.5 px-4 w-10">
                            <input
                                type="checkbox"
                                aria-label="Select all bookings"
                                :checked="isAllSelected"
                                :indeterminate="isIndeterminate"
                                @change="toggleSelectAll"
                                class="w-5 h-5 rounded-default border border-border-default bg-bg-default checked:bg-neutral-900 checked:border-neutral-900 indeterminate:bg-neutral-900 indeterminate:border-neutral-900 focus:ring-0 focus:ring-offset-0 cursor-pointer appearance-none relative flex items-center justify-center transition-colors checked:after:content-[''] checked:after:w-1.5 checked:after:h-2.5 checked:after:border-r-2 checked:after:border-b-2 checked:after:border-white checked:after:rotate-45 checked:after:absolute checked:after:-mt-0.5 indeterminate:after:content-[''] indeterminate:after:w-2.5 indeterminate:after:h-0.5 indeterminate:after:bg-white indeterminate:after:absolute"
                            />
                        </th>
                        <th class="whitespace-nowrap py-3.5 px-4 font-medium" :class="isDashboard ? 'rounded-tl-default' : ''">Room</th>
                        <th class="whitespace-nowrap py-3.5 px-4 font-medium">Name</th>
                        <th class="whitespace-nowrap py-3.5 px-4 font-medium">Email</th>
                        <th v-if="!isDashboard" class="py-3.5 px-4 font-medium whitespace-nowrap">Phone Number</th>
                        <th v-if="isDashboard" class="py-3.5 px-4 font-medium whitespace-nowrap">Booking Period</th>
                        <th v-if="!isDashboard" class="py-3.5 px-4 font-medium whitespace-nowrap">Move-in</th>
                        <th v-if="!isDashboard" class="py-3.5 px-4 font-medium whitespace-nowrap">Move-out</th>
                        <th class="whitespace-nowrap py-3.5 px-4 font-medium">Duration</th>
                        <th class="py-3.5 px-4 font-medium whitespace-nowrap">Price Total</th>
                        <th class="whitespace-nowrap py-3.5 px-4 font-medium">Status</th>
                        <th class="whitespace-nowrap py-3.5 px-4 font-medium text-center rounded-tr-default">Action</th>
                    </tr>
                </thead>

                <tbody>
                    <TableSkeletonRows v-if="isLoading" :columns="skeletonColumns" :rows="5" />

                    <tr v-else-if="bookings.length === 0">
                        <td :colspan="isDashboard ? 8 : 11">
                            <EmptyState
                                :icon="Inbox"
                                :title="isFiltered ? 'No bookings match your filter' : 'No bookings yet'"
                                :description="isFiltered ? 'No booking records match the current search or status filter. Try adjusting or clearing them.' : 'Booking requests from tenants will appear here once they are submitted.'"
                            >
                                <template v-if="isFiltered" #action>
                                    <BaseButton variant="secondary" size="md" @click="$emit('reset-filters')"> Clear Filters </BaseButton>
                                </template>
                            </EmptyState>
                        </td>
                    </tr>

                    <template v-else>
                        <AdminBookingTableRow
                            v-for="booking in bookings"
                            :key="booking.id"
                            :booking="booking"
                            :variant="variant"
                            :model-value="selectedBookingIds.includes(booking.id)"
                            @update:model-value="
                                checked => {
                                    if (checked) {
                                        selectedBookingIds = [...selectedBookingIds, booking.id];
                                    } else {
                                        selectedBookingIds = selectedBookingIds.filter(id => id !== booking.id);
                                    }
                                }
                            "
                            @view="$emit('view', booking)"
                        />
                    </template>
                </tbody>
            </table>
        </div>
    </div>
</template>
