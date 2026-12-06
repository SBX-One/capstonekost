/**
 * @module utils/sanitizers
 * Payload and param sanitizers (trim, strip tags, normalize email/phone) applied before store calls. Each `sanitize*Payload`/`sanitize*Params` takes the raw form object and returns the cleaned object.
 */
/** Trim a string; non-strings pass through. Internal.
 * @param {*} value
 * @returns {*}
 */
function trimString(value) {
    if (typeof value !== 'string') return value
    return value.trim()
}

/**
 * Remove `<...>` tags from a string. Internal.
 *
 * @param {*} value
 * @returns {*}
 */
function stripTags(value) {
    if (typeof value !== 'string') return value
    return value.replace(/<[^>]*>/g, '')
}

/**
 * Trim and lowercase an email. Internal.
 *
 * @param {*} email
 * @returns {*}
 */
function sanitizeEmail(email) {
    if (typeof email !== 'string') return email
    return email.trim().toLowerCase()
}

/**
 * Trim a phone number and drop characters other than digits, `+`, `-`, and spaces. Internal.
 *
 * @param {*} phone
 * @returns {*}
 */
function sanitizePhone(phone) {
    if (typeof phone !== 'string') return phone
    return phone.trim().replace(/[^0-9+\-\s]/g, '')
}

/**
 * Coerce a value to a finite number.
 * @param {*} value
 * @param {number} [defaultValue=0]
 * @returns {number}
 */
export function sanitizeNumber(value, defaultValue = 0) {
    const num = Number(value)
    return Number.isFinite(num) ? num : defaultValue
}

/**
 * Escape HTML special characters to entities. Internal.
 *
 * @param {*} text
 * @returns {*}
 */
function escapeHtml(text) {
    if (typeof text !== 'string') return text

    const htmlEntities = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#x27;',
        '/': '&#x2F;'
    }

    return text.replace(/[&<>"'/]/g, char => htmlEntities[char])
}

/**
 * Trim text, strip HTML tags, then HTML-escape `& < > " ' /`. Non-strings are returned unchanged.
 * @param {*} text
 * @returns {*} Sanitized string.
 */
export function sanitizeText(text) {
    return escapeHtml(stripTags(trimString(text)))
}

/**
 * Clean a login/register payload: sanitized `name`, trimmed lowercase `email`, phone stripped to digits/`+`/`-`/spaces, `password` passed through untouched. Other keys are kept.
 *
 * @param {object} data - Raw form values.
 * @returns {object} Cleaned payload, `{}` for non-objects.
 */
export function sanitizeAuthPayload(data) {
    if (!data || typeof data !== 'object') return {}

    return {
        ...data,
        name: data.name ? sanitizeText(data.name) : undefined,
        email: data.email ? sanitizeEmail(data.email) : undefined,
        phone: data.phone ? sanitizePhone(data.phone) : undefined,
        password: data.password ? data.password : undefined
    }
}

/**
 * Clean the admin room form payload: sanitized text fields, numeric `room_type`/`floor`/`price`, `status` forced to `available` or `occupied`, `facilities` reduced to numeric ids. Other keys are kept.
 *
 * @param {object} data - Raw form values.
 * @returns {object} Cleaned payload.
 */
export function sanitizeRoomPayload(data) {
    if (!data || typeof data !== 'object') return {}

    const hasValue = val => val !== null && val !== undefined && val !== ''

    return {
        ...data,
        name: hasValue(data.name) ? sanitizeText(data.name) : '',
        room_type: hasValue(data.room_type) ? sanitizeNumber(data.room_type, null) : null,
        floor: hasValue(data.floor) ? sanitizeNumber(data.floor, null) : null,
        price: hasValue(data.price) ? sanitizeNumber(data.price, 0) : 0,
        status: data.status === 'occupied' ? 'occupied' : 'available',
        overview: hasValue(data.overview) ? sanitizeText(data.overview) : '',
        description: hasValue(data.description) ? sanitizeText(data.description) : '',
        rules: hasValue(data.rules) ? sanitizeText(data.rules) : '',
        facilities: Array.isArray(data.facilities) ? data.facilities.map(id => sanitizeNumber(id)).filter(Boolean) : []
    }
}

/**
 * Clean the add-facility payload: sanitized `name` and `information`, `icon_name` defaulting to `'Home'`. Other keys are kept.
 *
 * @param {object} data - Raw form values.
 * @returns {object} Cleaned payload.
 */
export function sanitizeFacilityPayload(data) {
    if (!data || typeof data !== 'object') return {}

    return {
        ...data,
        name: data.name ? sanitizeText(data.name) : '',
        information: data.information ? sanitizeText(data.information) : '',
        icon_name: data.icon_name ? sanitizeText(data.icon_name) : 'Home'
    }
}

/**
 * Clean the record-payment payload: numeric `bookings_id`, truncated integer `amount`, `method` limited to `transfer`/`cash`, sanitized `notes` (or `null`).
 *
 * @param {object} data - Raw form values.
 * @returns {object} Cleaned payload.
 */
export function sanitizeRecordPaymentPayload(data) {
    if (!data || typeof data !== 'object') return {}

    const rawMethod = typeof data.method === 'string' ? data.method.trim().toLowerCase() : ''
    const cleanedNotes = typeof data.notes === 'string' ? sanitizeText(data.notes) : ''

    return {
        bookings_id: data.bookings_id !== null && data.bookings_id !== undefined && data.bookings_id !== ''
            ? sanitizeNumber(data.bookings_id, null)
            : null,
        payment_date: data.payment_date ? trimString(String(data.payment_date)) : '',
        amount: data.amount !== null && data.amount !== undefined && data.amount !== ''
            ? Math.trunc(sanitizeNumber(data.amount, 0))
            : 0,
        method: ['transfer', 'cash'].includes(rawMethod) ? rawMethod : '',
        notes: cleanedNotes || null
    }
}

/**
 * Clean payment export filters; `status` is limited to `unpaid`, `partially paid`, `paid` (`partial`/`partially_paid` are aliased).
 *
 * @param {object} data - Raw filters.
 * @returns {object} Cleaned params; invalid values become `undefined`.
 */
export function sanitizeExportPaymentParams(data) {
    if (!data || typeof data !== 'object') return {}

    const rawStatus = typeof data.status === 'string' ? data.status.trim().toLowerCase() : ''
    const normalizedStatus = rawStatus === 'partial' || rawStatus === 'partially_paid'
        ? 'partially paid'
        : rawStatus

    return {
        start_date: data.start_date ? trimString(String(data.start_date)) : '',
        end_date: data.end_date ? trimString(String(data.end_date)) : '',
        status: ['unpaid', 'partially paid', 'paid'].includes(normalizedStatus) ? normalizedStatus : undefined,
        room_id: data.room_id ? sanitizeNumber(data.room_id, null) : undefined
    }
}

/**
 * Clean booking export filters; `status` is limited to pending, cancelled, rejected, approved, active, completed.
 *
 * @param {object} data - Raw filters.
 * @returns {object} Cleaned params; invalid values become `undefined`.
 */
export function sanitizeExportBookingParams(data) {
    if (!data || typeof data !== 'object') return {}

    const rawStatus = typeof data.status === 'string' ? data.status.trim().toLowerCase() : ''
    const validStatuses = ['pending', 'cancelled', 'rejected', 'approved', 'active', 'completed']

    return {
        start_date: data.start_date ? trimString(String(data.start_date)) : '',
        end_date: data.end_date ? trimString(String(data.end_date)) : '',
        status: validStatuses.includes(rawStatus) ? rawStatus : undefined,
        rooms: data.rooms ? sanitizeNumber(data.rooms, null) : undefined
    }
}

/**
 * Clean room export filters; `room_status` is limited to `available`/`occupied`.
 *
 * @param {object} data - Raw filters.
 * @returns {object} Cleaned params; invalid values become `undefined`.
 */
export function sanitizeExportRoomParams(data) {
    if (!data || typeof data !== 'object') return {}

    const rawStatus = typeof data.room_status === 'string' ? data.room_status.trim().toLowerCase() : ''

    return {
        room_status: ['available', 'occupied'].includes(rawStatus) ? rawStatus : undefined,
        room_type: data.room_type ? sanitizeNumber(data.room_type, null) : undefined,
        floors: data.floors ? sanitizeNumber(data.floors, null) : undefined
    }
}

/**
 * Clean the tenant issue payload; keeps only `File`/`Blob` images and a positive integer `room_id` (else `null`).
 *
 * @param {object} data - Raw form values.
 * @returns {object} Cleaned payload.
 */
export function sanitizeCreateIssuePayload(data) {
    if (!data || typeof data !== 'object') return {}

    const rawRoomId = data.room_id ? sanitizeNumber(data.room_id, null) : null

    return {
        room_id: Number.isInteger(rawRoomId) && rawRoomId > 0 ? rawRoomId : null,
        location_name: data.location_name ? sanitizeText(data.location_name) : '',
        title: data.title ? sanitizeText(data.title) : '',
        description: data.description ? sanitizeText(data.description) : '',
        images: Array.isArray(data.images)
            ? data.images.filter(file => file instanceof File || file instanceof Blob)
            : []
    }
}

/**
 * Clean the admin start-handling payload (`issue_id`, `description`, image files).
 *
 * @param {object} data - Raw form values.
 * @returns {object} Cleaned payload.
 */
export function sanitizeStartHandlingIssuePayload(data) {
    if (!data || typeof data !== 'object') return {}

    const rawIssueId = data.issue_id ? sanitizeNumber(data.issue_id, null) : null

    return {
        issue_id: Number.isInteger(rawIssueId) && rawIssueId > 0 ? rawIssueId : null,
        description: data.description ? sanitizeText(data.description) : '',
        images: Array.isArray(data.images)
            ? data.images.filter(file => file instanceof File || file instanceof Blob)
            : []
    }
}

/**
 * Clean the admin resolve payload: positive integer `response_id`/`issue_id`, sanitized `description`, `File`/`Blob` images, and numeric `deleted_images` ids.
 *
 * @param {object} data - Raw form values.
 * @returns {object} Cleaned payload.
 */
export function sanitizeResolveIssuePayload(data) {
    if (!data || typeof data !== 'object') return {}

    const rawResponseId = data.response_id ? sanitizeNumber(data.response_id, null) : null
    const rawIssueId = data.issue_id ? sanitizeNumber(data.issue_id, null) : null

    return {
        response_id: Number.isInteger(rawResponseId) && rawResponseId > 0 ? rawResponseId : null,
        issue_id: Number.isInteger(rawIssueId) && rawIssueId > 0 ? rawIssueId : null,
        description: data.description ? sanitizeText(data.description) : '',
        images: Array.isArray(data.images)
            ? data.images.filter(file => file instanceof File || file instanceof Blob)
            : [],
        deleted_images: Array.isArray(data.deleted_images)
            ? data.deleted_images
                .map(id => sanitizeNumber(id, null))
                .filter(id => Number.isInteger(id) && id > 0)
            : []
    }
}