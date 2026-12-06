<script setup>
import EmptyState from '@/components/common/EmptyState.vue';
import BaseButton from '@/components/common/BaseButton.vue';
import TableSkeletonRows from '@/components/common/TableSkeletonRows.vue';
import { Receipt } from 'lucide-vue-next';
import AdminPaymentTableRow from '@/components/payment/AdminPaymentTableRow.vue';

defineProps({
    payments: {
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
});

defineEmits(['view', 'reset-filters']);

const skeletonColumns = [
    { kind: 'text', width: 'w-32' },
    { kind: 'text', width: 'w-16' },
    { kind: 'text', width: 'w-28' },
    { kind: 'text', width: 'w-28' },
    { kind: 'text', width: 'w-28' },
    { kind: 'text', width: 'w-24' },
    { kind: 'icon', align: 'center' },
];
</script>

<template>
    <div class="bg-bg-default border border-border-default rounded-default overflow-hidden">
        <div class="w-full min-w-0 overflow-x-auto">
            <table class="w-full text-left border-collapse min-w-225">
                <thead>
                    <tr class="border-b border-border-default bg-neutral-100 text-body-md text-text-secondary uppercase tracking-wider">
                        <th class="whitespace-nowrap py-3.5 px-4 font-medium">Name</th>
                        <th class="whitespace-nowrap py-3.5 px-4 font-medium">Room</th>
                        <th class="py-3.5 px-4 font-medium whitespace-nowrap">Payment Plan</th>
                        <th class="py-3.5 px-4 font-medium whitespace-nowrap">Payment Date</th>
                        <th class="py-3.5 px-4 font-medium whitespace-nowrap">Payment Amount</th>
                        <th class="py-3.5 px-4 font-medium whitespace-nowrap">Payment Method</th>
                        <th class="whitespace-nowrap py-3.5 px-4 font-medium text-center">Action</th>
                    </tr>
                </thead>

                <tbody>
                    <TableSkeletonRows v-if="isLoading" :columns="skeletonColumns" :rows="5" />

                    <tr v-else-if="payments.length === 0">
                        <td colspan="7">
                            <EmptyState
                                :icon="Receipt"
                                :title="isFiltered ? 'No matching payments found' : 'No payment records yet'"
                                :description="isFiltered ? 'No payment transactions match the current filters. Try adjusting or clearing them.' : 'Recorded payments will appear here once tenants have paid.'"
                            >
                                <template v-if="isFiltered" #action>
                                    <BaseButton variant="secondary" size="md" @click="$emit('reset-filters')"> Clear Filters </BaseButton>
                                </template>
                            </EmptyState>
                        </td>
                    </tr>

                    <template v-else>
                        <AdminPaymentTableRow v-for="payment in payments" :key="payment.id" :payment="payment" @view="$emit('view', payment)" />
                    </template>
                </tbody>
            </table>
        </div>
    </div>
</template>
