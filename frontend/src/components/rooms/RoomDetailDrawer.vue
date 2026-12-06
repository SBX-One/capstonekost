<script setup>
import { computed } from 'vue';
import AppDrawer from '@/components/common/AppDrawer.vue';
import BaseButton from '@/components/common/BaseButton.vue';
import RoomStatusBadge from '@/components/common/RoomStatusBadge.vue';
import FacilityIcon from '@/components/common/FacilityIcon.vue';
import DetailSectionCard from '@/components/common/DetailSectionCard.vue';
import { normalizeImages, ROOM_FALLBACK_IMAGE } from '@/utils/imageUtils';
import { formatRupiah, formatDate, formatDuration, formatRoomTypeName } from '@/utils/formatters';

const props = defineProps({
    isOpen: {
        type: Boolean,
        default: false,
    },
    roomDetail: {
        type: [Object, null],
        default: () => ({}),
    },
    isLoading: {
        type: Boolean,
        default: false,
    },
    error: {
        type: String,
        default: null,
    },
});

const emit = defineEmits(['close', 'edit', 'view-complaints']);

const roomData = computed(() => {
    if (!props.roomDetail || typeof props.roomDetail !== 'object') return {};
    if ('room' in props.roomDetail) {
        return props.roomDetail.room && typeof props.roomDetail.room === 'object' ? props.roomDetail.room : {};
    }
    return props.roomDetail;
});

const activeBookingRecord = computed(() => {
    const raw = props.roomDetail?.booking_record;
    if (!raw) return null;

    if (Array.isArray(raw)) {
        const flattened = raw.flat(Infinity).filter(item => item && typeof item === 'object');
        return flattened.find(item => item.tenant_information || item.rental_payment) || flattened[0] || null;
    }

    return typeof raw === 'object' ? raw : null;
});

const tenantInfo = computed(() => activeBookingRecord.value?.tenant_information || null);
const rentalPayment = computed(() => activeBookingRecord.value?.rental_payment || null);

const complaints = computed(() => {
    const raw = props.roomDetail?.complaint ?? roomData.value?.complaint;
    const list = Array.isArray(raw) ? raw : raw && typeof raw === 'object' ? [raw] : [];
    return list
        .map(item => ({
            id: item?.id ?? null,
            complaint: typeof item?.complaint === 'string' ? item.complaint.trim() : '',
        }))
        .filter(item => item.complaint);
});
const hasComplaint = computed(() => complaints.value.length > 0);

const roomStatus = computed(() => (roomData.value?.status || '').toLowerCase().trim());
const isOccupied = computed(() => roomStatus.value === 'occupied');

const primaryImage = computed(() => {
    const rawImages = roomData.value?.image_paths || roomData.value?.images || [];
    return normalizeImages(rawImages)[0]?.url || ROOM_FALLBACK_IMAGE;
});

const roomTitle = computed(() => {
    const type = roomData.value?.room_type;
    const rawName = typeof type === 'object' && type !== null ? type.name : roomData.value?.type_room;
    return formatRoomTypeName(rawName);
});

const roomSubtitle = computed(() => {
    const name = roomData.value?.name || roomData.value?.room_number || '-';
    const floor = roomData.value?.floor ?? '-';
    return `Room ${name} • Floor ${floor}`;
});

const facilities = computed(() => (Array.isArray(roomData.value?.facilities) ? roomData.value.facilities : []));
const utilities = computed(() => (Array.isArray(roomData.value?.utilities) ? roomData.value.utilities : []));

const moveIn = computed(() => formatDate(tenantInfo.value?.move_in, 'DD MMM YYYY'));
const moveOut = computed(() => formatDate(tenantInfo.value?.move_out, 'DD MMM YYYY'));
const monthlyRent = computed(() => formatRupiah(roomData.value?.price));
const rentalDuration = computed(() => formatDuration(rentalPayment.value?.rental_duration));
const nextPaymentDue = computed(() => formatDate(rentalPayment.value?.next_due_date, 'DD MMMM YYYY'));

function handleImageError(event) {
    event.target.onerror = null;
    event.target.src = ROOM_FALLBACK_IMAGE;
}
</script>

<template>
    <AppDrawer :is-open="isOpen" title="Room Detail" @close="emit('close')">
        <div v-if="error" class="p-4 rounded-default bg-status-error-bg border border-status-error text-status-error text-body-md">
            {{ error }}
        </div>

        <section class="flex flex-col gap-4">
            <div class="relative w-full aspect-video rounded-default overflow-hidden border border-border-default bg-neutral-100">
                <img :key="primaryImage" :src="primaryImage" :alt="roomTitle" class="w-full h-full object-cover" @error="handleImageError" />
                <div v-if="roomStatus" class="absolute top-3 right-3">
                    <RoomStatusBadge :status="roomStatus" class="shadow-default" />
                </div>
            </div>

            <div class="flex flex-col gap-1">
                <h3 class="text-h4 text-text-primary">{{ roomTitle }}</h3>
                <p class="text-body-sm text-text-secondary">{{ roomSubtitle }}</p>
            </div>
        </section>

        <section v-if="facilities.length" class="flex flex-col gap-4">
            <h3 class="text-h5 font-semibold text-text-secondary">Room Facilities</h3>
            <div class="flex flex-wrap gap-3">
                <div v-for="fac in facilities" :key="fac.id || fac.name" class="inline-flex items-center gap-2 px-3 py-1.5 rounded-default bg-neutral-100 text-body-sm text-text-primary">
                    <FacilityIcon :name="fac.icon_name || fac.name" class="w-4 h-4 shrink-0" />
                    <span>{{ fac.name }}</span>
                </div>
            </div>
        </section>

        <DetailSectionCard title="Room Information">
            <div class="flex justify-between items-center text-body-md">
                <span class="text-text-secondary">Room type</span>
                <span class="text-text-primary">{{ roomTitle }}</span>
            </div>
            <div class="flex justify-between items-center text-body-md">
                <span class="text-text-secondary">Floor</span>
                <span class="text-text-primary">{{ roomData.floor ?? '-' }}</span>
            </div>
            <div class="flex justify-between items-center text-body-md">
                <span class="text-text-secondary">Currently Status</span>
                <span class="text-text-primary capitalize">{{ roomStatus || '-' }}</span>
            </div>
        </DetailSectionCard>

        <template v-if="isOccupied">
            <div v-if="isLoading && !tenantInfo" class="flex flex-col gap-6 animate-pulse">
                <div class="flex flex-col gap-3">
                    <div class="h-5 w-40 bg-neutral-200 rounded"></div>
                    <div class="h-44 w-full bg-surface-default rounded-default"></div>
                </div>
                <div class="flex flex-col gap-3">
                    <div class="h-5 w-44 bg-neutral-200 rounded"></div>
                    <div class="h-36 w-full bg-surface-default rounded-default"></div>
                </div>
            </div>

            <template v-else>
                <DetailSectionCard v-if="tenantInfo" title="Tenant Information">
                    <div class="flex justify-between items-center text-body-md">
                        <span class="text-text-secondary">Name</span>
                        <span class="text-text-primary text-right min-w-0 wrap-break-word">{{ tenantInfo.name || '-' }}</span>
                    </div>
                    <div class="flex justify-between items-center text-body-md">
                        <span class="text-text-secondary">Email Address</span>
                        <span class="text-text-primary text-right min-w-0 wrap-break-word">{{ tenantInfo.email || '-' }}</span>
                    </div>
                    <div class="flex justify-between items-center text-body-md">
                        <span class="text-text-secondary">Phone</span>
                        <span class="text-text-primary">{{ tenantInfo.phone || '-' }}</span>
                    </div>
                    <div class="flex justify-between items-center text-body-md">
                        <span class="text-text-secondary">Move-in date</span>
                        <span class="text-text-primary">{{ moveIn }}</span>
                    </div>
                    <div class="flex justify-between items-center text-body-md">
                        <span class="text-text-secondary">Move-out date</span>
                        <span class="text-text-primary">{{ moveOut }}</span>
                    </div>
                </DetailSectionCard>

                <DetailSectionCard v-if="rentalPayment" title="Rental and Payment">
                    <div class="flex justify-between items-center text-body-md">
                        <span class="text-text-secondary">Monthly Rent</span>
                        <span class="text-text-primary">{{ monthlyRent }}</span>
                    </div>
                    <div class="flex justify-between items-center text-body-md">
                        <span class="text-text-secondary">Rental Duration</span>
                        <span class="text-text-primary">{{ rentalDuration }}</span>
                    </div>
                    <div class="flex justify-between items-center text-body-md">
                        <span class="text-text-secondary">Payment Status</span>
                        <span class="text-text-primary capitalize">{{ rentalPayment.payment_status || '-' }}</span>
                    </div>
                    <div class="flex justify-between items-center text-body-md">
                        <span class="text-text-secondary">Next payment due</span>
                        <span class="text-text-primary">{{ nextPaymentDue }}</span>
                    </div>
                </DetailSectionCard>
            </template>
        </template>

        <DetailSectionCard v-if="utilities.length" title="Utilities">
            <div v-for="util in utilities" :key="util.id || util.name" class="flex justify-between items-center gap-4 text-body-md">
                <span class="text-text-secondary shrink-0">{{ util.name }}</span>
                <span class="text-text-primary text-right">{{ util.information || '-' }}</span>
            </div>
        </DetailSectionCard>

        <DetailSectionCard title="Description Room">
            <p class="text-body-md text-text-primary leading-relaxed">{{ roomData.description || '-' }}</p>
        </DetailSectionCard>

        <DetailSectionCard title="Rules Room">
            <p class="text-body-md text-text-primary leading-relaxed">{{ roomData.rules || '-' }}</p>
        </DetailSectionCard>

        <DetailSectionCard v-if="hasComplaint" title="Tenant Complaint" variant="danger">
            <ul class="flex flex-col gap-200">
                <li v-for="(item, index) in complaints" :key="item.id ?? index" class="text-body-md leading-relaxed whitespace-pre-line wrap-break-word min-w-0">{{ item.complaint }}</li>
            </ul>
        </DetailSectionCard>

        <template #footer>
            <BaseButton v-if="hasComplaint" variant="primary" block size="md" @click="emit('view-complaints', complaints[0])">View Detail Complaints</BaseButton>
            <BaseButton :variant="hasComplaint ? 'secondary' : 'primary'" block size="md" @click="emit('edit', roomData)">Edit Room</BaseButton>
        </template>
    </AppDrawer>
</template>
