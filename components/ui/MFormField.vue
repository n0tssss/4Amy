<template>
    <div class="form-field" :class="{ 'form-field-error': error }">
        <label v-if="label" class="form-field-label">
            {{ label }}
            <span v-if="required" class="required-mark">*</span>
        </label>

        <div class="form-field-content">
            <slot />
        </div>

        <p v-if="hint && !error" class="form-field-hint">{{ hint }}</p>
        <p v-if="error" class="form-field-error-msg">{{ error }}</p>
    </div>
</template>

<script setup lang="ts">
defineProps<{
    label?: string;
    hint?: string;
    error?: string;
    required?: boolean;
}>();
</script>

<style scoped>
.form-field {
    @apply mb-4;
}

.form-field-label {
    @apply block text-sm font-medium mb-1.5;
    color: var(--text-primary);
}

@media (min-width: 640px) {
    .form-field-label {
        @apply mb-2;
    }
}

.required-mark {
    @apply text-red-400 ml-0.5;
}

.form-field-content {
    @apply w-full;
}

/* 优化子元素输入框在移动端的表现 */
.form-field-content :deep(input),
.form-field-content :deep(textarea),
.form-field-content :deep(select) {
    @apply w-full text-sm;
}

@media (min-width: 640px) {
    .form-field-content :deep(input),
    .form-field-content :deep(textarea),
    .form-field-content :deep(select) {
        @apply text-base;
    }
}

.form-field-hint {
    @apply mt-1 text-xs;
    color: var(--text-light);
}

.form-field-error-msg {
    @apply mt-1 text-xs text-red-500;
}

.form-field-error .form-field-label {
    @apply text-red-500;
}

.form-field-error :deep(input),
.form-field-error :deep(textarea),
.form-field-error :deep(select) {
    border-color: #f87171 !important;
}
</style>
