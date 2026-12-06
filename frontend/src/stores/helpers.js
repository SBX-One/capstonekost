/**
 * @module stores/helpers
 * Shared helpers for Pinia stores: id validation, API response unwrapping, export error/filename parsing, cache eviction.
 */
import { toRaw } from 'vue';

/**
 * Coerce a value to a positive integer id.
 * @param {number|string} id - Candidate id.
 * @returns {number|null} The id, or `null` if not a positive integer.
 * @example
 * getValidNumericId('12') // => 12
 * getValidNumericId('0')  // => null
 */
export function getValidNumericId(id) {
    if (typeof id === 'number' || typeof id === 'string') {
        const num = Number(id);
        if (Number.isInteger(num) && num > 0) {
            return num;
        }
    }
    return null;
}

/**
 * Filter one id or a list of ids down to valid positive integers.
 * @param {number|string|Array<number|string>} payloadIds - Single id or array.
 * @returns {number[]} Valid ids only (invalid entries dropped).
 */
export function getValidNumericIds(payloadIds) {
    const idArray = Array.isArray(payloadIds) ? payloadIds : [payloadIds];
    return idArray.reduce((acc, item) => {
        const num = getValidNumericId(item);
        if (num) acc.push(num);
        return acc;
    }, []);
}

/**
 * Deep-clone a (possibly reactive) value with `structuredClone`.
 * @param {*} value - Value to clone.
 * @returns {*} Clone, or the raw (un-proxied) value if cloning fails.
 */
export function cloneRaw(value) {
    const raw = toRaw(value);
    try {
        return structuredClone(raw);
    } catch {
        return raw;
    }
}

/**
 * Pick the first object-valued `errors`, `error`, or `fields` key from a response body.
 *
 * @param {*} data
 * @returns {object} `{}` if none.
 */
function extractValidationErrorsFromObject(data) {
    if (!data || typeof data !== 'object') return {};
    if (data.errors && typeof data.errors === 'object' && !Array.isArray(data.errors)) return data.errors;
    if (data.error && typeof data.error === 'object' && !Array.isArray(data.error)) return data.error;
    if (data.fields && typeof data.fields === 'object' && !Array.isArray(data.fields)) return data.fields;
    return {};
}

/**
 * Read field validation errors from an Axios error (`errors`, `error`, or `fields` object).
 * @param {Error & {response?: {data?: object}}} err - Axios error.
 * @returns {Record<string, string[]|string>} Field-to-message map, `{}` if none.
 */
export function extractValidationErrors(err) {
    return extractValidationErrorsFromObject(err?.response?.data);
}

/**
 * Parse a JSON error body delivered as a Blob (export endpoints use `responseType: 'blob'`).
 * @param {Blob} blob - Response body.
 * @param {string} [fallbackMessage='Failed to export records.'] - Message when parsing fails.
 * @returns {Promise<{message: string, fields: object}>}
 */
export async function parseBlobJsonError(blob, fallbackMessage = 'Failed to export records.') {
    if (!(blob instanceof Blob)) {
        return { message: fallbackMessage, fields: {} };
    }

    try {
        const rawText = await blob.text();
        const parsed = JSON.parse(rawText);
        return {
            message: parsed?.message || fallbackMessage,
            fields: extractValidationErrorsFromObject(parsed),
        };
    } catch {
        return {
            message: fallbackMessage,
            fields: {},
        };
    }
}

/**
 * Normalize an export request error, handling Blob and JSON bodies.
 * @param {Error & {response?: {data?: *}}} err - Axios error.
 * @param {string} [fallbackMessage='Failed to export records.'] - Default message.
 * @returns {Promise<{message: string, fields: object}>}
 */
export async function parseExportError(err, fallbackMessage = 'Failed to export records.') {
    const responseData = err?.response?.data;
    if (responseData instanceof Blob) {
        return parseBlobJsonError(responseData, fallbackMessage);
    }

    return {
        message: responseData?.message || fallbackMessage,
        fields: extractValidationErrors(err),
    };
}

/**
 * Extract a filename from a `Content-Disposition` header (`filename*=UTF-8''` first, then `filename=`).
 * @param {string} dispositionHeader - Raw header value.
 * @param {string} [fallback='export.csv'] - Used when no filename is found.
 * @returns {string}
 */
export function extractFilenameFromHeader(dispositionHeader, fallback = 'export.csv') {
    if (!dispositionHeader || typeof dispositionHeader !== 'string') return fallback;
    const utfMatch = dispositionHeader.match(/filename\*=UTF-8''([^;]+)/i);
    if (utfMatch?.[1]) return decodeURIComponent(utfMatch[1].trim());

    const plainMatch = dispositionHeader.match(/filename="?([^";]+)"?/i);
    if (plainMatch?.[1]) return plainMatch[1].trim();

    return fallback;
}

/**
 * Normalize an export status filter. `'all'`/empty become `undefined`.
 * @param {string} rawStatus - Status from the form.
 * @param {string[]|null} [allowedStatuses=null] - Whitelist; unknown values become `undefined`.
 * @param {Record<string,string>} [aliases={}] - Alias map applied before the whitelist.
 * @returns {string|undefined}
 */
export function normalizeExportStatus(rawStatus, allowedStatuses = null, aliases = {}) {
    if (!rawStatus || typeof rawStatus !== 'string') return undefined;
    const normalized = rawStatus.trim().toLowerCase();
    if (!normalized || normalized === 'all') return undefined;
    if (aliases[normalized]) return aliases[normalized];
    if (allowedStatuses && !allowedStatuses.includes(normalized)) return undefined;
    return normalized;
}

/**
 * Unwrap a Laravel-style list response (`{ data: [] }` or a bare array).
 * @param {*} responseData - `response.data`.
 * @returns {Array} The list, or `[]`.
 */
export function unwrapList(responseData) {
    return Array.isArray(responseData?.data)
        ? responseData.data
        : (Array.isArray(responseData) ? responseData : []);
}

/**
 * Unwrap a single-item response (`{ data: {} }`, bare object, or one-element array).
 * @param {*} responseData - `response.data`.
 * @returns {*} The item.
 */
export function unwrapSingleItem(responseData) {
    const data = responseData?.data ?? responseData;
    return Array.isArray(data) ? data[0] : data;
}

/**
 * Evict the oldest (first-inserted) entry when the cache has reached `maxSize`.
 * @param {Map} cache - Cache map.
 * @param {number} [maxSize=50] - Size threshold.
 * @returns {boolean} `true` if an entry was removed.
 */
export function evictOldestCacheEntry(cache, maxSize = 50) {
    if (cache.size < maxSize) return false;
    const firstKey = cache.keys().next().value;
    cache.delete(firstKey);
    return true;
}
