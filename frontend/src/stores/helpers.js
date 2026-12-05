import { toRaw } from 'vue';

export function getValidNumericId(id) {
    if (typeof id === 'number' || typeof id === 'string') {
        const num = Number(id);
        if (Number.isInteger(num) && num > 0) {
            return num;
        }
    }
    return null;
}

export function getValidNumericIds(payloadIds) {
    const idArray = Array.isArray(payloadIds) ? payloadIds : [payloadIds];
    return idArray.reduce((acc, item) => {
        const num = getValidNumericId(item);
        if (num) acc.push(num);
        return acc;
    }, []);
}

export function cloneRaw(value) {
    const raw = toRaw(value);
    try {
        return structuredClone(raw);
    } catch {
        return raw;
    }
}

function extractValidationErrorsFromObject(data) {
    if (!data || typeof data !== 'object') return {};
    if (data.errors && typeof data.errors === 'object' && !Array.isArray(data.errors)) return data.errors;
    if (data.error && typeof data.error === 'object' && !Array.isArray(data.error)) return data.error;
    if (data.fields && typeof data.fields === 'object' && !Array.isArray(data.fields)) return data.fields;
    return {};
}

export function extractValidationErrors(err) {
    return extractValidationErrorsFromObject(err?.response?.data);
}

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

export function extractFilenameFromHeader(dispositionHeader, fallback = 'export.csv') {
    if (!dispositionHeader || typeof dispositionHeader !== 'string') return fallback;
    const utfMatch = dispositionHeader.match(/filename\*=UTF-8''([^;]+)/i);
    if (utfMatch?.[1]) return decodeURIComponent(utfMatch[1].trim());

    const plainMatch = dispositionHeader.match(/filename="?([^";]+)"?/i);
    if (plainMatch?.[1]) return plainMatch[1].trim();

    return fallback;
}

export function normalizeExportStatus(rawStatus, allowedStatuses = null, aliases = {}) {
    if (!rawStatus || typeof rawStatus !== 'string') return undefined;
    const normalized = rawStatus.trim().toLowerCase();
    if (!normalized || normalized === 'all') return undefined;
    if (aliases[normalized]) return aliases[normalized];
    if (allowedStatuses && !allowedStatuses.includes(normalized)) return undefined;
    return normalized;
}

export function unwrapList(responseData) {
    return Array.isArray(responseData?.data)
        ? responseData.data
        : (Array.isArray(responseData) ? responseData : []);
}

export function unwrapSingleItem(responseData) {
    const data = responseData?.data ?? responseData;
    return Array.isArray(data) ? data[0] : data;
}

export function evictOldestCacheEntry(cache, maxSize = 50) {
    if (cache.size < maxSize) return false;
    const firstKey = cache.keys().next().value;
    cache.delete(firstKey);
    return true;
}
