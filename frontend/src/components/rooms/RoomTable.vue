<script setup>
import EmptyState from '@/components/common/EmptyState.vue';
import BaseButton from '@/components/common/BaseButton.vue';
import TableSkeletonRows from '@/components/common/TableSkeletonRows.vue';
import { BedDouble } from 'lucide-vue-next';
import { computed } from 'vue';
import RoomTableRow from '@/components/rooms/RoomTableRow.vue';

const props = defineProps({
    rooms: {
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

const skeletonColumns = [
    { kind: 'check' },
    { kind: 'thumb' },
    { kind: 'text', width: 'w-20' },
    { kind: 'text', width: 'w-10' },
    { kind: 'text', width: 'w-28' },
    { kind: 'text', width: 'w-40' },
    { kind: 'badge', width: 'w-24' },
    { kind: 'actions', align: 'right' },
];

const selectedRoomIds = defineModel('selectedRoomIds', { default: () => [] });

defineEmits(['view', 'edit', 'delete', 'add', 'reset-filters']);

const isAllSelected = computed(() => {
    if (props.rooms.length === 0) return false;
    return props.rooms.every(room => selectedRoomIds.value.includes(room.id));
});

const isIndeterminate = computed(() => {
    if (selectedRoomIds.value.length === 0) return false;
    return !isAllSelected.value && props.rooms.some(room => selectedRoomIds.value.includes(room.id));
});

const toggleSelectAll = event => {
    const checked = event.target.checked;
    const pageRoomIds = props.rooms.map(room => room.id);

    if (checked) {
        selectedRoomIds.value = Array.from(new Set([...selectedRoomIds.value, ...pageRoomIds]));
    } else {
        selectedRoomIds.value = selectedRoomIds.value.filter(id => !pageRoomIds.includes(id));
    }
};
</script>

<template>
    <div class="bg-bg-default border border-border-default rounded-default overflow-hidden">
        <div class="w-full min-w-0 overflow-x-auto">
            <table class="w-full text-left border-collapse min-w-225">
                <thead>
                    <tr class="border-b border-border-default bg-neutral-100 text-body-md text-text-secondary uppercase tracking-wider">
                        <th class="whitespace-nowrap py-3.5 px-4 w-10">
                            <input
                                type="checkbox"
                                aria-label="Select all rooms"
                                :checked="isAllSelected"
                                :indeterminate="isIndeterminate"
                                @change="toggleSelectAll"
                                class="w-5 h-5 rounded-default border border-border-default bg-bg-default checked:bg-neutral-900 checked:border-neutral-900 indeterminate:bg-neutral-900 indeterminate:border-neutral-900 focus:ring-0 focus:ring-offset-0 cursor-pointer appearance-none relative flex items-center justify-center transition-colors checked:after:content-[''] checked:after:w-1.5 checked:after:h-2.5 checked:after:border-r-2 checked:after:border-b-2 checked:after:border-white checked:after:rotate-45 checked:after:absolute checked:after:-mt-0.5 indeterminate:after:content-[''] indeterminate:after:w-2.5 indeterminate:after:h-0.5 indeterminate:after:bg-white indeterminate:after:absolute"
                            />
                        </th>
                        <th class="whitespace-nowrap py-3.5 px-4 font-medium">Room</th>
                        <th class="whitespace-nowrap py-3.5 px-4 font-medium">Type Room</th>
                        <th class="whitespace-nowrap py-3.5 px-4 font-medium">Floor</th>
                        <th class="whitespace-nowrap py-3.5 px-4 font-medium">Price</th>
                        <th class="whitespace-nowrap py-3.5 px-4 font-medium">Facilities</th>
                        <th class="whitespace-nowrap py-3.5 px-4 font-medium">Status</th>
                        <th class="whitespace-nowrap py-3.5 px-4 font-medium text-right">Actions</th>
                    </tr>
                </thead>

                <tbody>
                    <TableSkeletonRows v-if="isFetching" :columns="skeletonColumns" :rows="5" />

                    <tr v-else-if="rooms.length === 0">
                        <td colspan="8">
                            <EmptyState
                                :icon="BedDouble"
                                :title="isFiltered ? 'No matching rooms found' : 'No rooms yet'"
                                :description="isFiltered ? 'No rooms match the selected filters. Try adjusting or clearing them.' : 'Add your first room to start managing your property.'"
                            >
                                <template #action>
                                    <BaseButton v-if="isFiltered" variant="secondary" size="md" @click="$emit('reset-filters')"> Clear Filters </BaseButton>
                                    <BaseButton v-else variant="primary" size="md" @click="$emit('add')"> Add Room </BaseButton>
                                </template>
                            </EmptyState>
                        </td>
                    </tr>

                    <template v-else>
                        <RoomTableRow
                            v-for="room in rooms"
                            :key="room.id"
                            :room="room"
                            :model-value="selectedRoomIds.includes(room.id)"
                            @update:model-value="
                                checked => {
                                    if (checked) {
                                        selectedRoomIds = [...selectedRoomIds, room.id];
                                    } else {
                                        selectedRoomIds = selectedRoomIds.filter(id => id !== room.id);
                                    }
                                }
                            "
                            @view="$emit('view', room)"
                            @edit="$emit('edit', room)"
                            @delete="$emit('delete', room)"
                        />
                    </template>
                </tbody>
            </table>
        </div>
    </div>
</template>
