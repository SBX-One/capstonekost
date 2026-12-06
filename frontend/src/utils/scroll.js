/**
 * @module utils/scroll
 * Scroll helpers used by `usePagination`.
 */
function prefersReducedMotion() {
    return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Find the active scroll container: `<main>` when it scrolls (App Shell layout), else the document.
 * @returns {Element}
 */
export function getScrollRoot() {
    const main = document.querySelector('main');
    if (main) {
        const overflowY = window.getComputedStyle(main).overflowY;
        // App Shell (h-dvh) makes <main> the scroll container instead of the window; only use it when it
        // actually overflows, otherwise fall back to the document scroller.
        if ((overflowY === 'auto' || overflowY === 'scroll') && main.scrollHeight > main.clientHeight) {
            return main;
        }
    }
    return document.scrollingElement || document.documentElement;
}

/**
 * Scroll the scroll root to top; smooth unless `prefers-reduced-motion`.
 * @param {{smooth?: boolean}} [options]
 * @returns {void}
 */
export function scrollToTop({ smooth = true } = {}) {
    const root = getScrollRoot();
    const behavior = smooth && !prefersReducedMotion() ? 'smooth' : 'auto';
    root.scrollTo({ top: 0, left: 0, behavior });
}

/**
 * Force an instant scroll to top if the root has drifted (guards against mid-flight scroll clamping).
 * @returns {void}
 */
export function ensureScrolledToTop() {
    const root = getScrollRoot();
    // Second stage of the scroll snap: only fires if the smooth scroll was clamped or interrupted.
    if (root.scrollTop > 0) {
        root.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
}
