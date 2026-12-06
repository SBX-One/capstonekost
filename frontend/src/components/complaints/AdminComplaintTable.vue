<script setup>
import BaseButton from '@/components/common/BaseButton.vue';
import EmptyState from '@/components/common/EmptyState.vue';
import { ClipboardList } from 'lucide-vue-next';
import AdminComplaintTableRow from '@/components/complaints/AdminComplaintTableRow.vue';

defineProps({
    issues: {
        type: Array,
        required: true,
        default: () => [],
    },
    isFetching: {
        type: Boolean,
        default: false,
    },
    isFiltered: {
        type: Boolean,
        default: false,
    },
});

defineEmits(['view', 'reset-filters']);
</script>

<template>
    <div class="bg-bg-default border border-border-default rounded-default overflow-hidden">
        <div class="w-full min-w-0 overflow-x-auto">
            <table class="w-full text-left border-collapse min-w-225">
                <thead>
                    <tr class="border-b border-border-default bg-neutral-100 text-body-md text-text-secondary uppercase tracking-wider">
                        <th class="py-3.5 px-4 font-medium whitespace-nowrap">Attached Photo</th>
                        <th class="whitespace-nowrap py-3.5 px-4 font-medium">Location</th>
                        <th class="py-3.5 px-4 font-medium whitespace-nowrap">Tenant Name</th>
                        <th class="whitespace-nowrap py-3.5 px-4 font-medium">Issues</th>
                        <th class="py-3.5 px-4 font-medium whitespace-nowrap">Reported Date</th>
                        <th class="whitespace-nowrap py-3.5 px-4 font-medium">Status</th>
                        <th class="whitespace-nowrap py-3.5 px-4 font-medium text-center">Actions</th>
                    </tr>
                </thead>

                <tbody v-if="isFetching && issues.length === 0" class="animate-pulse">
                    <tr v-for="i in 5" :key="'admin-complaint-skeleton-' + i" class="border-b border-border-default last:border-none">
                        <td class="py-4 px-4 align-middle">
                            <div class="w-16 h-12 mobile-sm:w-20 mobile-sm:h-14 tablet:w-37.5 tablet:h-25 bg-neutral-200 rounded-default shrink-0"></div>
                        </td>
                        <td class="py-4 px-4 align-middle max-w-44">
                            <div class="h-5 my-0.5 w-28 max-w-full bg-neutral-200 rounded-default"></div>
                        </td>
                        <td class="py-4 px-4 align-middle whitespace-nowrap">
                            <div class="h-5 my-0.5 w-32 bg-neutral-200 rounded-default"></div>
                        </td>
                        <td class="py-4 px-4 align-middle max-w-52">
                            <div class="h-5 my-0.5 w-44 max-w-full bg-neutral-200 rounded-default"></div>
                        </td>
                        <td class="py-4 px-4 align-middle whitespace-nowrap">
                            <div class="h-5 my-0.5 w-28 bg-neutral-200 rounded-default"></div>
                        </td>
                        <td class="py-4 px-4 align-middle whitespace-nowrap">
                            <div class="h-8 w-20 bg-neutral-200 rounded-xl"></div>
                        </td>
                        <td class="py-4 px-4 align-middle text-center whitespace-nowrap">
                            <div class="w-8 h-8 bg-neutral-200 rounded-default inline-block"></div>
                        </td>
                    </tr>
                </tbody>

                <tbody v-else-if="issues.length === 0">
                    <tr>
                        <td colspan="7" class="py-16 mobile:py-20 px-6 mobile:px-10 text-center">
                            <EmptyState
                                :icon="ClipboardList"
                                :title="isFiltered ? 'No Matching Reports' : 'No Reports Yet'"
                                :description="isFiltered ? 'There are no reported issues under this status filter. Try switching to another status.' : 'No reported issues have been submitted yet. Tenant reports will appear here once created.'"
                            >
                                <template v-if="isFiltered" #action>
                                    <BaseButton variant="secondary" size="md" @click="$emit('reset-filters')"> Show All Reports </BaseButton>
                                </template>
                            </EmptyState>
                        </td>
                    </tr>
                </tbody>

                <tbody v-else class="transition-opacity duration-150" :class="isFetching ? 'opacity-60 pointer-events-none' : 'opacity-100'">
                    <AdminComplaintTableRow v-for="issue in issues" :key="issue.id" :issue="issue" @view="$emit('view', issue)" />
                </tbody>
            </table>
        </div>
    </div>
</template>
