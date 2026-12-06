/**
 * Trigger a browser download for a Blob.
 * @param {Blob} blob
 * @param {string} [fallbackFilename='download.csv']
 * @returns {void}
 */
export function downloadBlob(blob, fallbackFilename = 'download.csv') {
    if (!(blob instanceof Blob) || typeof window === 'undefined' || typeof document === 'undefined') {
        return false;
    }

    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.setAttribute('download', fallbackFilename || 'download.csv');
    link.style.display = 'none';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => {
        window.URL.revokeObjectURL(blobUrl);
    }, 100);

    return true;
}
