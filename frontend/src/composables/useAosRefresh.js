import { nextTick, watch } from 'vue';
import AOS from 'aos';

export function useAosRefresh(source) {
    watch(
        source,
        () => nextTick(() => setTimeout(() => AOS.refresh(), 50)),
        { flush: 'post' },
    );
}
