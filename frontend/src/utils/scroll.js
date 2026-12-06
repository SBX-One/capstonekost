function prefersReducedMotion() {
    return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function getScrollRoot() {
    const main = document.querySelector('main');
    if (main) {
        const overflowY = window.getComputedStyle(main).overflowY;
        if ((overflowY === 'auto' || overflowY === 'scroll') && main.scrollHeight > main.clientHeight) {
            return main;
        }
    }
    return document.scrollingElement || document.documentElement;
}

export function scrollToTop({ smooth = true } = {}) {
    const root = getScrollRoot();
    const behavior = smooth && !prefersReducedMotion() ? 'smooth' : 'auto';
    root.scrollTo({ top: 0, left: 0, behavior });
}

export function ensureScrolledToTop() {
    const root = getScrollRoot();
    if (root.scrollTop > 0) {
        root.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
}
