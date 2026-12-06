<script setup>
import PageHeader from '@/components/common/PageHeader.vue';
import ErrorBanner from '@/components/common/ErrorBanner.vue';
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAdminComplaint } from '@/composables/useAdminComplaint';
import { usePagination } from '@/composables/usePagination';

import AppPagination from '@/components/common/AppPagination.vue';
import AppWhatsAppModal from '@/components/common/AppWhatsAppModal.vue';
import AdminComplaintTable from '@/components/complaints/AdminComplaintTable.vue';
import ComplaintDetailDrawer from '@/components/complaints/ComplaintDetailDrawer.vue';
import AdminIssueActionModal from '@/components/complaints/AdminIssueActionModal.vue';

const route = useRoute();
const router = useRouter();

const { formattedIssues, isFetching, isFetchingDetail, isMutating, error, totalCount, filterTabs, getIssueDetailById, fetchIssues, fetchIssueDetails, clearError } = useAdminComplaint();

const validFilterValues = new Set(filterTabs.map(tab => tab.value));

function parseFilterQuery(queryVal) {
    const normalized = String(queryVal || '')
        .toLowerCase()
        .trim();
    return validFilterValues.has(normalized) ? normalized : 'all';
}

const activeFilter = ref(parseFilterQuery(route.query.filter));
const tabButtonRefs = ref([]);

let latestRequestId = 0;
let latestDetailRequestId = 0;
let scrollTimeoutId = null;

const COMPLAINT_QUERY_KEY = 'complaint';
const deepLinkError = ref('');

const isDetailDrawerOpen = ref(false);
const selectedIssueId = ref(null);

const isContactModalOpen = ref(false);
const contactTargetIssue = ref(null);

const isActionModalOpen = ref(false);
const actionModalMode = ref('handle');
const actionTargetIssue = ref(null);

const selectedIssueDetail = computed(() => {
    if (!selectedIssueId.value) return null;
    return getIssueDetailById(selectedIssueId.value);
});

const contactWhatsAppMessage = computed(() => {
    const issue = contactTargetIssue.value;
    if (!issue) return '';

    const tenantName = issue.tenantName && issue.tenantName !== '-' ? issue.tenantName : 'Tenant';
    const issueTitle = issue.title && issue.title !== '-' ? ` "${issue.title}"` : '';
    return `Hello ${tenantName}, we are following up on your issue report${issueTitle}.`;
});

const drawerError = computed(() => {
    if (!isDetailDrawerOpen.value || isActionModalOpen.value) return '';
    return error.value || '';
});

function scrollToTop() {
    const scrollContainer = document.querySelector('main') || document.querySelector('.overflow-y-auto') || document.documentElement;
    if (scrollContainer && typeof scrollContainer.scrollTo === 'function') {
        scrollContainer.scrollTo({
            top: 0,
            behavior: 'smooth',
        });
    }
}

const { currentPage, perPage, setPage, resetPage } = usePagination(9, newPage => {
    loadIssues(newPage);
    if (scrollTimeoutId) clearTimeout(scrollTimeoutId);
    scrollTimeoutId = setTimeout(() => {
        scrollToTop();
    }, 50);
});

const safeTotalCount = computed(() => {
    const count = Number(totalCount.value);
    return Number.isFinite(count) && count > 0 ? count : 0;
});

const totalPages = computed(() => {
    const limit = Number(perPage.value) > 0 ? Number(perPage.value) : 9;
    return Math.max(1, Math.ceil(safeTotalCount.value / limit));
});

const isFiltered = computed(() => activeFilter.value !== 'all');

async function loadIssues(page = currentPage.value) {
    const requestId = ++latestRequestId;
    clearError();

    await fetchIssues(page, {
        limit: perPage.value,
        filter: activeFilter.value,
    });

    if (requestId !== latestRequestId) return;

    if (!error.value && safeTotalCount.value > 0 && page > totalPages.value) {
        setPage(totalPages.value, safeTotalCount.value);
    }
}

function handleFilterSelect(filterValue) {
    if (activeFilter.value === filterValue) return;
    activeFilter.value = filterValue;
    resetPage();

    const nextQuery = { ...route.query };
    delete nextQuery.page;

    if (filterValue !== 'all') {
        nextQuery.filter = filterValue;
    } else {
        delete nextQuery.filter;
    }

    router.replace({ query: nextQuery }).catch(() => {});
    loadIssues(1);
}

function handleTabKeydown(event, currentIndex) {
    const lastIndex = filterTabs.length - 1;
    let nextIndex = null;

    if (event.key === 'ArrowRight') {
        nextIndex = currentIndex === lastIndex ? 0 : currentIndex + 1;
    } else if (event.key === 'ArrowLeft') {
        nextIndex = currentIndex === 0 ? lastIndex : currentIndex - 1;
    } else if (event.key === 'Home') {
        nextIndex = 0;
    } else if (event.key === 'End') {
        nextIndex = lastIndex;
    }

    if (nextIndex !== null) {
        event.preventDefault();
        const nextTab = filterTabs[nextIndex];
        if (nextTab) {
            handleFilterSelect(nextTab.value);
            tabButtonRefs.value[nextIndex]?.focus();
        }
    }
}

async function handleViewDetail(issue) {
    const issueId = issue?.id;
    if (!issueId) return;

    const detailRequestId = ++latestDetailRequestId;
    clearError();
    deepLinkError.value = '';
    selectedIssueId.value = issueId;
    isDetailDrawerOpen.value = true;

    await fetchIssueDetails([issueId]);
    if (detailRequestId !== latestDetailRequestId) return;
}

function parseComplaintQuery(queryVal) {
    const raw = Array.isArray(queryVal) ? queryVal[0] : queryVal;
    const normalized = String(raw ?? '').trim();
    if (!/^\d+$/.test(normalized)) return null;
    const id = Number(normalized);
    return Number.isSafeInteger(id) && id > 0 ? id : null;
}

async function openComplaintFromQuery(queryVal) {
    if (queryVal === undefined) return;

    const complaintId = parseComplaintQuery(queryVal);

    const nextQuery = { ...route.query };
    delete nextQuery[COMPLAINT_QUERY_KEY];
    router.replace({ query: nextQuery }).catch(() => {});

    deepLinkError.value = '';

    if (!complaintId) {
        deepLinkError.value = 'The requested complaint could not be found.';
        return;
    }

    await handleViewDetail({ id: complaintId });

    if (!isDetailDrawerOpen.value || selectedIssueId.value !== complaintId) return;
    if (selectedIssueDetail.value || error.value) return;

    handleCloseDetailDrawer();
    deepLinkError.value = 'The requested complaint could not be found.';
}

function handleCloseDetailDrawer() {
    latestDetailRequestId++;
    isDetailDrawerOpen.value = false;
    selectedIssueId.value = null;
    clearError();
}

async function handleRetryDetail() {
    if (!selectedIssueId.value) return;

    const detailRequestId = ++latestDetailRequestId;
    clearError();

    await fetchIssueDetails([selectedIssueId.value]);
    if (detailRequestId !== latestDetailRequestId) return;
}

function handleOpenContactModal(issue) {
    if (!issue) return;
    contactTargetIssue.value = issue;
    isContactModalOpen.value = true;
}

function handleCloseContactModal() {
    isContactModalOpen.value = false;
    contactTargetIssue.value = null;
}

function handleOpenActionModal(mode, issue) {
    if (!issue) return;
    clearError();
    actionModalMode.value = mode;
    actionTargetIssue.value = issue;
    isActionModalOpen.value = true;
}

function handleCloseActionModal() {
    isActionModalOpen.value = false;
    actionTargetIssue.value = null;
    clearError();
}

async function handleActionSuccess({ issueId }) {
    isActionModalOpen.value = false;
    actionTargetIssue.value = null;

    await loadIssues(currentPage.value);

    const targetId = issueId || selectedIssueId.value;
    if (isDetailDrawerOpen.value && targetId) {
        const detailRequestId = ++latestDetailRequestId;
        await fetchIssueDetails([targetId]);
        if (detailRequestId !== latestDetailRequestId) return;
    }
}

watch(
    () => route.query.filter,
    newFilterVal => {
        const parsed = parseFilterQuery(newFilterVal);
        if (activeFilter.value !== parsed) {
            activeFilter.value = parsed;
            resetPage();
            loadIssues(1);
        }
    }
);

watch(
    () => route.query[COMPLAINT_QUERY_KEY],
    newVal => {
        if (newVal !== undefined) openComplaintFromQuery(newVal);
    }
);

onMounted(() => {
    loadIssues(currentPage.value);
    openComplaintFromQuery(route.query[COMPLAINT_QUERY_KEY]);
});

onUnmounted(() => {
    latestRequestId++;
    latestDetailRequestId++;
    if (scrollTimeoutId) {
        clearTimeout(scrollTimeoutId);
    }
});
</script>

<template>
    <div class="w-full min-w-0 min-h-full" :aria-busy="isFetching">
        <PageHeader title="Reported Issues" subtitle="Monitor reported issues and ensure every concern is properly addressed." />

        <section aria-label="Reported issues management">
            <div role="tablist" aria-label="Filter complaint status" class="flex flex-wrap items-center gap-1.5 mobile-sm:gap-2 mb-4 mobile-sm:mb-6">
                <button
                    v-for="(tab, index) in filterTabs"
                    :key="tab.value"
                    ref="tabButtonRefs"
                    type="button"
                    role="tab"
                    :aria-selected="activeFilter === tab.value"
                    :tabindex="activeFilter === tab.value ? 0 : -1"
                    @click="handleFilterSelect(tab.value)"
                    @keydown="handleTabKeydown($event, index)"
                    class="px-4 py-2.5 mobile-sm:px-5 tablet:px-6 tablet:py-3 min-h-10 rounded-xl text-label-btn-md border transition-colors cursor-pointer focus-ring"
                    :class="activeFilter === tab.value ? 'bg-action-primary text-text-inverse border-border-focus' : 'bg-bg-default text-text-primary border-border-default hover:bg-neutral-100'"
                >
                    {{ tab.label }}
                </button>
            </div>

        <ErrorBanner v-if="error && !isDetailDrawerOpen && !isActionModalOpen" :message="error" retryable @retry="loadIssues()" />
        <ErrorBanner v-else-if="deepLinkError && !isDetailDrawerOpen" :message="deepLinkError" />

            <div v-reveal class="mb-8">
                <AdminComplaintTable :issues="formattedIssues" :is-fetching="isFetching" :is-filtered="isFiltered" @view="handleViewDetail" @reset-filters="handleFilterSelect('all')" />
            </div>

            <div v-if="safeTotalCount > 0" class="flex flex-col mobile:flex-row items-center justify-between gap-4">
                <p class="text-body-sm text-text-secondary pl-2">
                    Showing page <span class="font-semibold text-text-primary">{{ currentPage }}</span> of <span class="font-semibold text-text-primary">{{ totalPages }}</span> (<span
                        class="font-semibold text-text-primary"
                        >{{ safeTotalCount }}</span
                    >
                    total issues)
                </p>
                <AppPagination v-model="currentPage" :total-pages="totalPages" />
            </div>
        </section>

        <ComplaintDetailDrawer
            :is-open="isDetailDrawerOpen"
            role="admin"
            :issue="selectedIssueDetail"
            :is-loading="isFetchingDetail"
            :is-submitting="isMutating"
            :error="drawerError"
            @close="handleCloseDetailDrawer"
            @retry="handleRetryDetail"
            @start-handling="handleOpenActionModal('handle', $event)"
            @mark-resolved="handleOpenActionModal('resolve', $event)"
            @contact-tenant="handleOpenContactModal"
        />

        <AdminIssueActionModal :is-open="isActionModalOpen" :mode="actionModalMode" :issue="actionTargetIssue" @close="handleCloseActionModal" @success="handleActionSuccess" />

        <AppWhatsAppModal :is-open="isContactModalOpen" :phone="contactTargetIssue?.tenantPhone || ''" :message="contactWhatsAppMessage" @close="handleCloseContactModal" />
    </div>
</template>

<style scoped>
.animate-fade-in {
    animation: fadeIn 0.3s ease-out both;
}

@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(-8px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}
</style>
