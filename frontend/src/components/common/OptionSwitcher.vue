<script setup>
import { ref, watch, onMounted, onBeforeUnmount, nextTick } from 'vue';

const modelValue = defineModel();

const props = defineProps({
    options: {
        type: Array,
        default: () => [],
    },
    ariaLabel: {
        type: String,
        default: 'Filter Options',
    },
});

const containerRef = ref(null);
const itemRefs = ref([]);
const isAnimated = ref(false);

const indicatorStyle = ref({
    transform: 'translate3d(0px, 0, 0)',
    width: '0px',
    opacity: 0,
});

const getVal = opt => (typeof opt === 'object' && opt !== null ? opt.value : opt);
const getLabel = opt => (typeof opt === 'object' && opt !== null ? opt.label : opt);
const findCurrentIndex = () => props.options.findIndex(opt => getVal(opt) === modelValue.value);

let metrics = [];

const measure = () => {
    metrics = itemRefs.value.map(el => (el ? { left: el.offsetLeft, width: el.offsetWidth } : null));
};

const applyIndicator = () => {
    const target = metrics[findCurrentIndex()];

    if (!target) {
        indicatorStyle.value = { ...indicatorStyle.value, opacity: 0 };
        return;
    }

    indicatorStyle.value = {
        transform: `translate3d(${target.left}px, 0, 0)`,
        width: `${target.width}px`,
        opacity: 1,
    };
};

const updateIndicator = () => {
    measure();
    applyIndicator();
};

const selectOption = opt => {
    const val = getVal(opt);
    if (val === modelValue.value) return;
    modelValue.value = val;
};

const onKeyDown = e => {
    const total = props.options.length;
    const currentIdx = findCurrentIndex();
    if (currentIdx === -1) return;

    const keyMap = {
        ArrowRight: (currentIdx + 1) % total,
        ArrowDown: (currentIdx + 1) % total,
        ArrowLeft: (currentIdx - 1 + total) % total,
        ArrowUp: (currentIdx - 1 + total) % total,
        Home: 0,
        End: total - 1,
    };

    if (!(e.key in keyMap)) return;

    e.preventDefault();
    const nextIdx = keyMap[e.key];

    selectOption(props.options[nextIdx]);
    nextTick(() => {
        itemRefs.value[nextIdx]?.focus();
    });
};

let resizeObserver = null;
let isUnmounted = false;
let rafId = 0;

onMounted(() => {
    nextTick(() => {
        rafId = requestAnimationFrame(() => {
            if (isUnmounted) return;
            updateIndicator();

            rafId = requestAnimationFrame(() => {
                isAnimated.value = true;
            });

            if (document.fonts?.ready) {
                document.fonts.ready.then(() => {
                    if (!isUnmounted) updateIndicator();
                });
            }

            if (containerRef.value && typeof ResizeObserver !== 'undefined') {
                resizeObserver = new ResizeObserver(() => requestAnimationFrame(updateIndicator));
                resizeObserver.observe(containerRef.value);
                itemRefs.value.forEach(el => el && resizeObserver.observe(el));
            }
        });
    });
});

onBeforeUnmount(() => {
    isUnmounted = true;
    cancelAnimationFrame(rafId);
    resizeObserver?.disconnect();
});

watch(modelValue, applyIndicator);
watch(
    () => props.options,
    () => nextTick(updateIndicator),
    { deep: true }
);
</script>

<template>
    <div class="max-w-full overflow-x-auto scrollbar-none py-1">
        <div ref="containerRef" role="radiogroup" :aria-label="ariaLabel" class="relative inline-flex items-center p-1 bg-neutral-100 rounded-full select-none whitespace-nowrap" @keydown="onKeyDown">
            <div
                class="absolute top-1 bottom-1 left-0 rounded-full bg-neutral-900 pointer-events-none shadow-default will-change-transform"
                :class="isAnimated ? 'transition-[translate,scale,transform,opacity] duration-350 ease-[cubic-bezier(0.16,1,0.3,1)]' : 'transition-none'"
                :style="indicatorStyle"
                aria-hidden="true"
            />
            <button
                v-for="(option, index) in options"
                :key="getVal(option)"
                :ref="
                    el => {
                        if (el) itemRefs[index] = el;
                    }
                "
                type="button"
                role="radio"
                :aria-checked="getVal(option) === modelValue"
                :tabindex="getVal(option) === modelValue ? 0 : -1"
                class="relative z-10 px-5 tablet:px-6 py-2 tablet:py-3 rounded-full text-h5 font-medium transition-colors duration-300 focus:outline-none"
                :class="[getVal(option) === modelValue ? 'text-text-inverse font-semibold' : 'text-text-primary active:scale-[0.97]']"
                @click="selectOption(option)"
            >
                {{ getLabel(option) }}
            </button>
        </div>
    </div>
</template>

<style scoped>
.scrollbar-none::-webkit-scrollbar {
    display: none;
}
.scrollbar-none {
    -ms-overflow-style: none;
    scrollbar-width: none;
}
</style>
