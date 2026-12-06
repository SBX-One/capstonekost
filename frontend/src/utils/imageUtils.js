/** Inline SVG data URI shown when a room image is missing or broken.
 * @type {string} */
export const ROOM_FALLBACK_IMAGE =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='225' viewBox='0 0 24 24' fill='none' stroke='%23a3a3a3' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='3' y='3' width='18' height='18' rx='2' ry='2'%3E%3C/rect%3E%3Ccircle cx='8.5' cy='8.5' r='1.5'%3E%3C/circle%3E%3Cpolyline points='21 15 16 10 5 21'%3E%3C/polyline%3E%3C/svg%3E";

/**
 * Resolve an image path to an absolute URL. Absolute URLs pass through; others map to
 * `<VITE_API_URL without /api or http://localhost:8000>/storage/<path>`.
 * @param {string} path
 * @returns {string} URL, or `''` for empty input.
 */
export const getImageUrl = (path) => {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://')) return path;

    const baseUrl = import.meta.env.VITE_API_URL
        ? import.meta.env.VITE_API_URL.replace('/api', '')
        : 'http://localhost:8000';

    const cleanPath = path.replace(/^\//, '');
    const storagePath = cleanPath.startsWith('storage/') ? cleanPath : `storage/${cleanPath}`;

    return `${baseUrl.replace(/\/$/, '')}/${storagePath}`;
};

/**
 * Sort raw images by `sort_order` and map them to `{ id, path, url, sort_order }`.
 * @param {Array<string|{id?: number, image_path?: string, path?: string, sort_order?: number}>} rawImages
 * @returns {Array<{id: number|null, path: string, url: string, sort_order: number}>}
 */
export const normalizeImages = (rawImages) => {
    if (!Array.isArray(rawImages)) return [];

    return [...rawImages]
        .sort((a, b) => (a?.sort_order || 0) - (b?.sort_order || 0))
        .map((img, index) => {
            const path = typeof img === 'string' ? img : (img?.image_path || img?.path || '');
            if (!path) return null;

            return {
                id: img?.id ?? null,
                path,
                url: getImageUrl(path),
                sort_order: img?.sort_order ?? index + 1,
            };
        })
        .filter(Boolean);
};