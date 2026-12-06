/**
 * @module composables/useAdminComplaint
 * Admin issue facade.
 */
import { computed } from 'vue';
import { storeToRefs } from 'pinia';
import { useAdminComplaintStore } from '@/stores/adminComplaintStore';
import { formatDate, formatDateTime } from '@/utils/formatters';
import { normalizeImages } from '@/utils/imageUtils';

const ADMIN_COMPLAINT_FILTER_TABS = [
    { label: 'All', value: 'all' },
    { label: 'Open', value: 'open' },
    { label: 'In Progress', value: 'in_progress' },
    { label: 'Resolved', value: 'resolved' },
];

const STATUS_MAP = {
    progress: 'in_progress',
    in_progress: 'in_progress',
    'in progress': 'in_progress',
    resolved: 'resolved',
};

/**
 * Map a raw issue status to `open`, `in_progress`, or `resolved` (unknown/empty becomes `open`).
 *
 * @param {string} rawStatus
 * @returns {'open'|'in_progress'|'resolved'}
 */
function normalizeStatus(rawStatus) {
    const normalized = String(rawStatus || 'open').toLowerCase().trim();
    return STATUS_MAP[normalized] || 'open';
}

/**
 * Format a date, returning `''` instead of `'-'` when missing so the UI can hide the field.
 *
 * @param {string|Date|null} dateValue
 * @returns {string}
 */
function formatOptionalDate(dateValue) {
    if (!dateValue) return '';
    const formatted = formatDate(dateValue);
    return formatted && formatted !== '-' ? formatted : '';
}

/**
 * Wrap `useAdminComplaintStore` for admin issue views. Rows and details are normalized for display (status mapped to `open`/`in_progress`/`resolved`, images via `normalizeImages`); actions are the store's, unchanged.
 * @returns {{formattedIssues: import('vue').ComputedRef<Array<object>>, filterTabs: Array<{label: string, value: string}>, getIssueDetailById: (id: number|string) => object|null, isFetching: object, isFetchingDetail: object, isMutating: object, error: object, validationErrors: object, totalCount: object, fetchIssues: Function, fetchIssueDetails: Function, startHandlingIssue: Function, resolveIssue: Function, clearError: Function, clearValidationErrors: Function}}
 */
export function useAdminComplaint() {
    const adminComplaintStore = useAdminComplaintStore();

    const {
        issuesMap,
        issues,
        issueDetails,
        isFetching,
        isFetchingDetail,
        isMutating,
        error,
        validationErrors,
        totalCount,
    } = storeToRefs(adminComplaintStore);

    /**
     * Map a raw issue to a table-row view model (title, tenant name, location, status, date labels, images, thumbnail).
     *
     * @param {object|null} item - Raw API issue.
     * @returns {object|null} View model with `raw` kept for reference.
     */
    function normalizeIssueRow(item) {
        if (!item) return null;

        const images = normalizeImages(item.image_path || item.image_paths);

        return {
            id: item.id,
            title: item.title || '-',
            tenantName: item.tenant_name || '-',
            description: item.description || '-',
            location: item.location || item.location_name || '-',
            status: normalizeStatus(item.status),
            createdAtLabel: formatDate(item.created_at),
            createdAtDateTimeLabel: formatDateTime(item.created_at),
            images,
            thumbnailUrl: images[0]?.url || '',
            raw: item,
        };
    }

    /**
     * Map a raw issue detail to a view model: tenant contact, location, status, date labels, images, `adminResponse` (description, images), and a `timeline` of submitted/in-progress/resolved timestamps. Falls back across `issues_information` and top-level fields.
     *
     * @param {object|null} item - Raw API detail.
     * @returns {object|null}
     */
    function normalizeIssueDetail(item) {
        if (!item) return null;

        const info = Array.isArray(item.issues_information)
            ? (item.issues_information[0] || {})
            : (item.issues_information || item);

        const tenant = Array.isArray(item.tenant_information)
            ? (item.tenant_information[0] || {})
            : (item.tenant_information || {});

        const targetId = item.id ?? info.id;
        const fallback = issuesMap.value.get(Number(targetId)) || {};
        const status = normalizeStatus(fallback.status || info.status || item.status);

        const images = normalizeImages(
            info.image_path || info.image_paths || item.image_path || item.image_paths || fallback.image_path
        );

        const adminResponse = item.admin_response && typeof item.admin_response === 'object'
            ? {
                id: item.admin_response.id ?? null,
                description: item.admin_response.description || item.admin_response.response || '',
                images: normalizeImages(item.admin_response.image_path || item.admin_response.image_paths),
            }
            : null;

        const createdAtSource = info.created_at || item.created_at || fallback.created_at;

        const timeline = {
            submittedAt: formatOptionalDate(createdAtSource),
            inProgressAt: formatOptionalDate(
                info.in_progress_at ||
                item.in_progress_at ||
                item.admin_response?.created_at ||
                (status === 'in_progress' ? (info.updated_at || item.updated_at) : null)
            ),
            resolvedAt: formatOptionalDate(
                info.resolved_at ||
                item.resolved_at ||
                (status === 'resolved' ? (info.updated_at || item.updated_at) : null)
            ),
        };

        return {
            id: targetId,
            title: item.title || info.title || fallback.title || '-',
            tenantName: tenant.name || item.tenant_name || fallback.tenant_name || '-',
            tenantEmail: tenant.email || '-',
            tenantPhone: tenant.phone || '-',
            location: info.location || item.location || fallback.location || '-',
            description: info.description || item.description || fallback.description || '-',
            status,
            createdAtLabel: formatDate(createdAtSource),
            createdAtDateTimeLabel: formatDateTime(createdAtSource),
            images,
            adminResponse,
            timeline,
            raw: item,
        };
    }

    /** Issues from the store mapped to display view models. */
    const formattedIssues = computed(() =>
        issues.value.map(normalizeIssueRow).filter(Boolean)
    );

    /**
     * Look up a raw issue detail in the store map.
     *
     * @param {number|string} id
     * @returns {object|null}
     */
    function getRawIssueDetailById(id) {
        return issueDetails.value.get(Number(id)) || null;
    }

    /**
     * Get the normalized issue detail for an id.
     *
     * @param {number|string} id
     * @returns {object|null}
     */
    function getIssueDetailById(id) {
        return normalizeIssueDetail(getRawIssueDetailById(id));
    }

    return {
        formattedIssues,
        isFetching,
        isFetchingDetail,
        isMutating,
        error,
        validationErrors,
        totalCount,

        filterTabs: ADMIN_COMPLAINT_FILTER_TABS,
        getIssueDetailById,

        fetchIssues: adminComplaintStore.fetchIssues,
        fetchIssueDetails: adminComplaintStore.fetchIssueDetails,
        startHandlingIssue: adminComplaintStore.startHandlingIssue,
        resolveIssue: adminComplaintStore.resolveIssue,
        clearError: adminComplaintStore.clearError,
        clearValidationErrors: adminComplaintStore.clearValidationErrors,
    };
}