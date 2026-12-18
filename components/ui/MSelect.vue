<template>
    <div class="select-wrapper">
        <button
            type="button"
            @click="isOpen = !isOpen"
            class="select-trigger"
            :class="{ active: isOpen }"
        >
            <span
                :class="
                    modelValue
                        ? 'text-[var(--color-brown-dark)]'
                        : 'text-[var(--color-brown-light)]'
                "
            >
                {{ selectedLabel || placeholder }}
            </span>
            <svg
                class="select-arrow"
                :class="{ 'rotate-180': isOpen }"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
            >
                <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M19 9l-7 7-7-7"
                />
            </svg>
        </button>

        <Transition name="dropdown">
            <div v-if="isOpen" class="select-dropdown">
                <button
                    v-for="option in options"
                    :key="option.value"
                    type="button"
                    @click="selectOption(option)"
                    class="select-option"
                    :class="{ selected: modelValue === option.value }"
                >
                    <span v-if="option.icon" class="text-lg">{{
                        option.icon
                    }}</span>
                    <span>{{ option.label }}</span>
                </button>
            </div>
        </Transition>

        <!-- 遮罩 -->
        <div
            v-if="isOpen"
            @click="isOpen = false"
            class="fixed inset-0 z-10"
        ></div>
    </div>
</template>

<script setup lang="ts">
interface Option {
    value: string | number;
    label: string;
    icon?: string;
}

const props = withDefaults(
    defineProps<{
        modelValue: string | number | null;
        options: Option[];
        placeholder?: string;
    }>(),
    {
        placeholder: "请选择"
    }
);

const emit = defineEmits<{
    "update:modelValue": [value: string | number];
}>();

const isOpen = ref(false);

const selectedLabel = computed(() => {
    const option = props.options.find((o) => o.value === props.modelValue);
    return option?.label;
});

function selectOption(option: Option) {
    emit("update:modelValue", option.value);
    isOpen.value = false;
}
</script>

<style scoped>
.select-wrapper {
    @apply relative;
}

.select-trigger {
    @apply w-full px-4 py-3 flex items-center justify-between gap-2 cursor-pointer transition-all duration-200 text-base;
    background: rgba(255, 255, 255, 0.9);
    border: 2px solid var(--color-golden-light);
    border-radius: 12px;
}

.select-trigger:hover {
    border-color: var(--color-golden);
}

.select-trigger.active {
    border-color: var(--color-pink);
    box-shadow: 0 0 0 4px rgba(255, 181, 186, 0.2);
}

.select-arrow {
    @apply w-5 h-5 transition-transform duration-200;
    color: var(--color-brown-light);
}

.select-dropdown {
    @apply absolute top-full left-0 right-0 mt-2 z-20 max-h-60 overflow-y-auto;
    background: white;
    border: 2px solid var(--color-golden);
    border-radius: 16px;
    box-shadow: 0 10px 40px rgba(93, 78, 55, 0.15);
}

.select-option {
    @apply w-full px-4 py-3 text-left transition-colors flex items-center gap-2;
    color: var(--color-brown-dark);
}

.select-option:first-child {
    border-radius: 14px 14px 0 0;
}

.select-option:last-child {
    border-radius: 0 0 14px 14px;
}

.select-option:hover {
    background: var(--color-golden-light);
}

.select-option.selected {
    background: rgba(255, 181, 186, 0.2);
    color: var(--color-brown-dark);
    font-weight: bold;
}

/* 下拉动画 */
.dropdown-enter-active,
.dropdown-leave-active {
    transition: all 0.2s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
    opacity: 0;
    transform: translateY(-8px);
}
</style>
