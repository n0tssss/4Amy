<template>
    <div
        class="modal-actions"
        :class="{
            'modal-actions-stacked': stacked,
            'modal-actions-right-only': !hasLeft
        }"
    >
        <!-- 左侧操作（如删除按钮） -->
        <div v-if="$slots.left" class="modal-actions-left">
            <slot name="left" />
        </div>

        <!-- 右侧主要操作 -->
        <div class="modal-actions-right">
            <slot />
        </div>
    </div>
</template>

<script setup lang="ts">
import { useSlots } from "vue";

withDefaults(
    defineProps<{
        stacked?: boolean; // 是否强制垂直堆叠
    }>(),
    {
        stacked: false
    }
);

const slots = useSlots();
const hasLeft = computed(() => !!slots.left);
</script>

<style scoped>
.modal-actions {
    @apply flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 w-full;
}

.modal-actions-left {
    @apply flex justify-center sm:justify-start;
}

.modal-actions-left :deep(button) {
    @apply w-full sm:w-auto justify-center;
    white-space: nowrap;
}

.modal-actions-right {
    @apply flex flex-col-reverse sm:flex-row gap-2;
}

.modal-actions-right :deep(button) {
    @apply w-full sm:w-auto justify-center;
    white-space: nowrap;
}

/* 强制堆叠模式 */
.modal-actions-stacked {
    @apply flex-col-reverse items-stretch;
}

.modal-actions-stacked .modal-actions-left {
    @apply justify-center;
}

.modal-actions-stacked .modal-actions-left :deep(button) {
    @apply w-full;
}

.modal-actions-stacked .modal-actions-right {
    @apply flex-col-reverse;
}

.modal-actions-stacked .modal-actions-right :deep(button) {
    @apply w-full;
}

/* 当只有右侧操作时，靠右对齐 */
.modal-actions-right-only {
    @apply justify-end;
}

.modal-actions-right-only .modal-actions-right {
    @apply w-full sm:w-auto;
}
</style>
