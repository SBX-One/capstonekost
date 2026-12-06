const DURATION = 500;
const FALLBACK_MS = 1500;

const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const resolveDelay = value => {
    if (typeof value === 'number') return value;
    return Number(value?.delay) || 0;
};

const clearStyles = el => {
    el.style.opacity = '';
    el.style.transform = '';
    el.style.transition = '';
    el.style.willChange = '';
};

function reveal(el) {
    const state = el._reveal;
    if (!state || state.done) return;
    state.done = true;
    state.observer?.disconnect();
    clearTimeout(state.fallback);

    const finish = () => {
        clearTimeout(state.cleanup);
        el.removeEventListener('transitionend', onEnd);
        clearStyles(el);
    };
    const onEnd = event => {
        if (event.target === el && event.propertyName === 'transform') finish();
    };
    el.addEventListener('transitionend', onEnd);

    el.style.opacity = '1';
    el.style.transform = 'translateY(0)';
    state.cleanup = setTimeout(finish, DURATION + state.delay + 100);
}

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
