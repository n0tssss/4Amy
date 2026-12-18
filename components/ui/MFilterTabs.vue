<template>
    <div class="filter-tabs" :class="{ 'filter-tabs-scroll': scrollable }">
        <button
            v-for="tab in tabs"
            :key="tab.value"
            @click="$emit('update:modelValue', tab.value)"
            class="filter-tab"
            :class="{ active: modelValue === tab.value }"
        >
            <span v-if="tab.icon" class="tab-icon">{{ tab.icon }}</span>
            <span class="tab-label">{{ tab.label }}</span>
            <span v-if="tab.count !== undefined" class="tab-count">{{
                tab.count
            }}</span>
        </button>
    </div>
</template>

<script setup lang="ts">
interface Tab {
    label: string;
    value: string;
    icon?: string;
    count?: number;
}

withDefaults(
    defineProps<{
        modelValue: string;
        tabs: Tab[];
        scrollable?: boolean;
    }>(),
    {
        scrollable: false
    }
);

defineEmits<{
    "update:modelValue": [value: string];
}>();
</script>

<style scoped>
.filter-tabs {
    @apply flex gap-2 flex-wrap;
}

.filter-tabs-scroll {
    @apply flex-nowrap overflow-x-auto pb-2;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
}

.filter-tabs-scroll::-webkit-scrollbar {
    display: none;
}

.filter-tab {
    @apply flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-full transition-all flex-shrink-0;
    background: rgba(255, 255, 255, 0.7);
    color: var(--text-secondary);
}

@media (min-width: 640px) {
    .filter-tab {
        @apply px-4 py-2;
    }
}

.filter-tab:hover {
    background: white;
}

.filter-tab.active {
    background: var(--sticker-pink);
    border: 2px solid var(--tape-pink);
    color: var(--text-primary);
    font-weight: 600;
}

.tab-icon {
    font-size: 1rem;
}

.tab-count {
    @apply px-1.5 py-0.5 text-xs rounded-full;
    background: rgba(0, 0, 0, 0.1);
    font-size: 0.65rem;
}

.filter-tab.active .tab-count {
    background: rgba(255, 255, 255, 0.5);
}
</style>
