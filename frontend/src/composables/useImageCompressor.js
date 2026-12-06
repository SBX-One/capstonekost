/**
 * @module composables/useImageCompressor
 * Image compression state and action.
 */
import { ref } from 'vue';
import imageCompression from 'browser-image-compression';

/**
 * Image-to-WebP conversion for uploads. Server and validators (`validateFileArray`) only accept WebP, so every
 * picked image is converted client-side first.
 *
 * @returns {{isCompressing: import('vue').Ref<boolean>, compressError: import('vue').Ref<string>, compressToWebP: (file: File, maxOutputMB?: number) => Promise<File|null>}}
 */
export function useImageCompressor() {
    const isCompressing = ref(false);
    const compressError = ref('');

    /**
     * Convert an image to WebP (max side 1920px, quality 0.85, web worker) and return it as a new `File` named `<safe-base>_<timestamp>.webp`.
     *
     * @param {File} file - Source image.
     * @param {number} [maxOutputMB=2] - Target size ceiling.
     * @returns {Promise<File|null>} `null` on invalid input or failure; the message is stored in `compressError`.
     */
    const compressToWebP = async (file, maxOutputMB = 2) => {
        if (!file || !file.type.startsWith('image/')) {
            compressError.value = 'Invalid file format. Please upload an image file.';
            return null;
        }

        isCompressing.value = true;
        compressError.value = '';

        try {
            const options = {
                maxSizeMB: maxOutputMB,
                maxWidthOrHeight: 1920,
                useWebWorker: true,
                fileType: 'image/webp',
                initialQuality: 0.85,
            };

            // WebP at 1920px / 0.85 keeps uploads under the 2MB validator limit while staying visually lossless
            // enough for room photos; the worker keeps the UI thread free on large camera images.
            const compressedBlob = await imageCompression(file, options);

            let baseName = 'image';
            if (file.name) {
                const lastDotIndex = file.name.lastIndexOf('.');
                baseName = lastDotIndex !== -1 ? file.name.substring(0, lastDotIndex) : file.name;
            }

            // Timestamp suffix avoids name collisions between uploads; characters outside [A-Za-z0-9_-] are
            // replaced so the name is safe for storage paths.
            const safeName = (baseName || 'image').replace(/[^a-zA-Z0-9_-]/g, "_");
            const finalFileName = `${safeName}_${Date.now()}.webp`;

            const finalFile = new File([compressedBlob], finalFileName, {
                type: 'image/webp',
                lastModified: Date.now(),
            });

            return finalFile;
        } catch {
            compressError.value = 'Failed to process and optimize the image. Please try again.';
            return null;
        } finally {
            isCompressing.value = false;
        }
    };

    return {
        isCompressing,
        compressError,
        compressToWebP,
    };
}