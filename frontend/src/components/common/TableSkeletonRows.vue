<script setup>
/**
 * Skeleton <tr> rows that mirror admin table rows (same cell padding `py-4 px-4`,
 * same content heights) so the table keeps its footprint when data resolves.
 *
 * columns: Array<{ kind: 'check' | 'text' | 'badge' | 'icon' | 'actions' | 'thumb', width?: string, align?: 'left' | 'center' | 'right' }>
 *   - width: Tailwind width class(es) for the placeholder, e.g. 'w-28'
 */
defineProps({
    columns: { type: Array, required: true },
    rows: { type: Number, default: 5 },
});

const alignClass = { left: '', center: 'text-center', right: 'text-right' };
</script>

<template>
    <tr v-for="row in rows" :key="`table-skeleton-${row}`" class="border-b border-border-default last:border-none animate-pulse" aria-hidden="true">
        <td v-for="(col, index) in columns" :key="index" class="py-4 px-4 align-middle" :class="[alignClass[col.align || 'left'], col.kind === 'check' ? 'w-10' : '']">
            <div v-if="col.kind === 'check'" class="w-5 h-5 rounded-default bg-neutral-200" />

            <div v-else-if="col.kind === 'thumb'" class="flex items-center gap-4">
                <div class="w-16 h-12 mobile-sm:w-20 mobile-sm:h-14 tablet:w-37.5 tablet:h-25 shrink-0 rounded-default bg-neutral-200" />
                <div class="h-5 w-16 rounded-default bg-neutral-200" />
            </div>

            <div v-else-if="col.kind === 'badge'" class="h-8 rounded-xl bg-neutral-200" :class="col.width || 'w-20'" />

            <div v-else-if="col.kind === 'icon'" class="inline-block w-8 h-8 rounded-default bg-neutral-200 align-middle" />

            <div v-else-if="col.kind === 'actions'" class="inline-flex items-center gap-2">
                <div v-for="n in 3" :key="n" class="w-8 h-8 rounded-default bg-neutral-200" />
            </div>

            <div v-else class="h-5 my-0.5 max-w-full rounded-default bg-neutral-200" :class="col.width || 'w-24'" />
        </td>
    </tr>
</template>
