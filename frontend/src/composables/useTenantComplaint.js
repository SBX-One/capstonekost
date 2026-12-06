/**
 * @module composables/useTenantComplaint
 * Tenant issue facade.
 */
import { computed } from 'vue';
import { storeToRefs } from 'pinia';
import { useTenantComplaintStore } from '@/stores/tenantComplaintStore';
import { formatDate, formatDateTime } from '@/utils/formatters';
import { normalizeImages } from '@/utils/imageUtils';

const TENANT_COMPLAINT_FILTER_TABS = [
    { label: 'All', value: 'all' },
    { label: 'Open', value: 'open' },
    { label: 'In Progress', value: 'progress' },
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
 * Wrap `useTenantComplaintStore` for tenant issue views. Rows and details are normalized for display; `activeRoomOptions` builds the room/common-area dropdown for the create form; actions are the store's, unchanged.
 * @returns {{formattedIssues: import('vue').ComputedRef<Array<object>>, activeRoomOptions: import('vue').ComputedRef<Array<{value: string, room_id: number|null, location_name: string, label: string, rawName: string}>>, filterTabs: Array<{label: string, value: string}>, getIssueDetailById: (id: number|string) => object|null, fetchIssues: Function, fetchIssueDetails: Function, fetchActiveRooms: Function, createIssue: Function, clearError: Function, clearValidationErrors: Function, isFetching: object, isFetchingDetail: object, isFetchingFormRooms: object, isMutating: object, error: object, validationErrors: object, totalCount: object}}
 */
export function useTenantComplaint() {
    const tenantComplaintStore = useTenantComplaintStore();

    const {
        issuesMap,
        issues,
        issueDetails,
        activeRooms,
        isFetching,
        isFetchingDetail,
        isFetchingFormRooms,
        isMutating,
        error,
        validationErrors,
        totalCount,
    } = storeToRefs(tenantComplaintStore);

    /**
     * Map a raw issue to a list-row/card view model (title, location, status, date labels, images, thumbnail).
     *
     * @param {object|null} item - Raw API issue.
     * @returns {object|null} View model with `raw` kept for reference.
     */
    function normalizeIssueCard(item) {
        if (!item) return null;

        const images = normalizeImages(item.image_path || item.image_paths);

        return {
            id: item.id,
            title: item.title || '-',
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

        const targetId = item.id ?? info.id;
        const fallback = issuesMap.value.get(Number(targetId)) || {};
        const status = normalizeStatus(info.status || item.status || fallback.status);

        const images = normalizeImages(
            info.image_paths || info.image_path || item.image_paths || item.image_path || fallback.image_path
        );

        const adminResponse = item.admin_response && typeof item.admin_response === 'object'
            ? {
                id: item.admin_response.id ?? null,
                description: item.admin_response.response || item.admin_response.description || '',
                images: normalizeImages(item.admin_response.image_paths || item.admin_response.image_path),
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
        issues.value.map(normalizeIssueCard).filter(Boolean)
    );

    /** Dropdown options for rooms/common areas; entries without a name are dropped and non-room locations get a synthetic `common-<index>-<name>` value. */
    const activeRoomOptions = computed(() =>
        activeRooms.value
            .filter(item => item && typeof item === 'object' && String(item.name || item.location_name || '').trim() !== '')
            .map((item, index) => {
                const rawId = item.room_id !== undefined ? item.room_id : item.id;
                const parsedId = rawId !== null && rawId !== '' ? Number(rawId) : null;
                const isRoom = Number.isInteger(parsedId) && parsedId > 0;

                const rawName = String(item.name || item.location_name || '').trim();
                const label = isRoom
                    ? (rawName.toLowerCase().startsWith('room ') ? rawName : `Room ${rawName}`)
                    : rawName;

                return {
                    value: isRoom ? `room-${parsedId}` : `common-${index}-${rawName.toLowerCase()}`,
                    room_id: isRoom ? parsedId : null,
                    location_name: label,
                    label,
                    rawName,
                };
            })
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
        activeRoomOptions,
        isFetching,
        isFetchingDetail,
        isFetchingFormRooms,
        isMutating,
        error,
        validationErrors,
        totalCount,

        filterTabs: TENANT_COMPLAINT_FILTER_TABS,
        getIssueDetailById,

        fetchIssues: tenantComplaintStore.fetchIssues,
        fetchIssueDetails: tenantComplaintStore.fetchIssueDetails,
        fetchActiveRooms: tenantComplaintStore.fetchActiveRooms,
        createIssue: tenantComplaintStore.createIssue,
        clearError: tenantComplaintStore.clearError,
        clearValidationErrors: tenantComplaintStore.clearValidationErrors,
    };
}