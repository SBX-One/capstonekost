/**
 * @module directives/vReveal
 * IntersectionObserver-based reveal animation directive (`v-reveal`).
 */
/** Transition length in ms. */
const DURATION = 500;
/** Reveal anyway after this long, so content never stays invisible if the observer never fires. */
/** Reveal anyway after this long, so content never stays invisible if the observer never fires. */
const FALLBACK_MS = 1500;

/** Whether the user asked for reduced motion; reveal is skipped entirely in that case. */
const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Accept a number or `{ delay }` as the directive value. */
const resolveDelay = value => {
    if (typeof value === 'number') return value;
    return Number(value?.delay) || 0;
};

/** Remove inline styles so the element's own CSS (hover transforms, etc.) applies again after the reveal. */
const clearStyles = el => {
    el.style.opacity = '';
    el.style.transform = '';
    el.style.transition = '';
    el.style.willChange = '';
};

/**
 * Play the reveal once: stop observing, set final styles, and clean up after `transform` finishes (timeout fallback in case `transitionend` never fires).
 *
 * @param {HTMLElement} el
 * @returns {void}
 */
function reveal(el) {
    const state = el._reveal;
    if (!state || state.done) return;
    state.done = true;
    state.observer?.disconnect();
    clearTimeout(state.fallback);

    // Runs on `transitionend` or the timeout below, whichever comes first; idempotent cleanup.
    const finish = () => {
        clearTimeout(state.cleanup);
        el.removeEventListener('transitionend', onEnd);
        clearStyles(el);
    };
    // Only the element's own transform transition counts; child transitions bubble up and must be ignored.
    const onEnd = event => {
        if (event.target === el && event.propertyName === 'transform') finish();
    };
    el.addEventListener('transitionend', onEnd);

    el.style.opacity = '1';
    el.style.transform = 'translateY(0)';
    state.cleanup = setTimeout(finish, DURATION + state.delay + 100);
}

/**
 * Scroll-reveal directive: fades and slides an element up (16px) when it enters the viewport.
 * Skipped when `prefers-reduced-motion` is set or IntersectionObserver is missing.
 * A fallback timer reveals the element after 1500ms (+ delay); inline styles are cleared after the transition.
 *
 * @type {import('vue').Directive<HTMLElement, number | { delay?: number } | undefined>}
 * @example
 * <div v-reveal="{ delay: 100 }">Card</div>
 * // registered globally in main.js: app.directive('reveal', vReveal)
 */
export const vReveal = {
    mounted(el, { value }) {
        if (typeof window === 'undefined' || prefersReducedMotion() || !('IntersectionObserver' in window)) return;

        const delay = resolveDelay(value);
        const state = { delay, done: false, observer: null, fallback: null, cleanup: null };
        el._reveal = state;

        el.style.opacity = '0';
        el.style.transform = 'translateY(16px)';
        el.style.transition = `opacity ${DURATION}ms var(--ease-smooth) ${delay}ms, transform ${DURATION}ms var(--ease-smooth) ${delay}ms`;
        el.style.willChange = 'opacity, transform';

        state.fallback = setTimeout(() => reveal(el), FALLBACK_MS + delay);

        try {
            state.observer = new IntersectionObserver(
                entries => {
                    if (entries.some(entry => entry.isIntersecting)) reveal(el);
                },
                { root: null, threshold: 0.08, rootMargin: '0px 0px -24px 0px' },
            );
            state.observer.observe(el);
        } catch {
            reveal(el);
        }
    },
    unmounted(el) {
        const state = el._reveal;
        if (!state) return;
        state.observer?.disconnect();
        clearTimeout(state.fallback);
        clearTimeout(state.cleanup);
        clearStyles(el);
        delete el._reveal;
    },
};

export default vReveal;
