<template>
    <Teleport to="body">
        <Transition name="modal">
            <div
                v-if="modelValue"
                class="modal-overlay"
                @click.self="handleBackdropClick"
            >
                <div class="modal-container" :class="sizeClass">
                    <!-- 和纸胶带装饰 -->
                    <div class="modal-tape modal-tape-left"></div>
                    <div class="modal-tape modal-tape-right"></div>

                    <!-- 头部 -->
                    <div v-if="title || $slots.header" class="modal-header">
                        <slot name="header">
                            <h3 class="modal-title font-handwriting">
                                {{ title }}
                            </h3>
                        </slot>
                        <button
                            v-if="closable"
                            @click="close"
                            class="modal-close"
                        >
                            ✕
                        </button>
                    </div>

                    <!-- 内容 -->
                    <div
                        class="modal-body"
                        :class="[scrollable ? 'modal-body-scroll' : '']"
                    >
                        <slot />
                    </div>

                    <!-- 底部 -->
                    <div v-if="$slots.footer" class="modal-footer">
                        <slot name="footer" />
                    </div>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>

<script setup lang="ts">
const props = withDefaults(
    defineProps<{
        modelValue: boolean;
        title?: string;
        size?: "sm" | "md" | "lg" | "xl" | "2xl" | "full";
        closable?: boolean;
        closeOnBackdrop?: boolean;
        scrollable?: boolean;
    }>(),
    {
        size: "md",
        closable: true,
        closeOnBackdrop: true,
        scrollable: true
    }
);

const emit = defineEmits<{
    "update:modelValue": [value: boolean];
    close: [];
}>();

const sizeClass = computed(() => {
    const sizes = {
        sm: "modal-sm",
        md: "modal-md",
        lg: "modal-lg",
        xl: "modal-xl",
        "2xl": "modal-2xl",
        full: "modal-full"
    };
    return sizes[props.size];
});

function close() {
    emit("update:modelValue", false);
    emit("close");
}

function handleBackdropClick() {
    if (props.closeOnBackdrop) {
        close();
    }
}

// ESC 键关闭
onMounted(() => {
    const handleEsc = (e: KeyboardEvent) => {
        if (e.key === "Escape" && props.modelValue && props.closable) {
            close();
        }
    };
    document.addEventListener("keydown", handleEsc);
    onUnmounted(() => {
        document.removeEventListener("keydown", handleEsc);
    });
});
</script>

<style scoped>
.modal-overlay {
    @apply fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4;
    background: rgba(93, 78, 55, 0.4);
    backdrop-filter: blur(4px);
}

.modal-container {
    @apply relative w-full;
    background: var(--bg-paper);
    border-radius: 16px;
    box-shadow:
        0 20px 60px rgba(93, 78, 55, 0.25),
        inset 0 0 0 3px var(--tape-pink);
    transform: rotate(-0.5deg);
}

/* 尺寸定义 - 响应式 */
.modal-sm {
    max-width: 24rem; /* 384px */
}

.modal-md {
    max-width: 28rem; /* 448px */
}

.modal-lg {
    max-width: 36rem; /* 576px */
}

.modal-xl {
    max-width: 42rem; /* 672px */
}

.modal-2xl {
    max-width: 56rem; /* 896px */
}

.modal-full {
    max-width: 72rem; /* 1152px */
}

/* 电脑端更大的弹窗 */
@media (min-width: 768px) {
    .modal-lg {
        max-width: 42rem; /* 672px */
    }
    
    .modal-xl {
        max-width: 56rem; /* 896px */
    }
    
    .modal-2xl {
        max-width: 72rem; /* 1152px */
    }
    
    .modal-full {
        max-width: 90vw;
    }
}

@media (min-width: 1024px) {
    .modal-lg {
        max-width: 48rem; /* 768px */
    }
    
    .modal-xl {
        max-width: 64rem; /* 1024px */
    }
    
    .modal-2xl {
        max-width: 80rem; /* 1280px */
    }
}

/* 和纸胶带装饰 */
.modal-tape {
    @apply absolute -top-3 w-14 h-5;
    background: var(--tape-mint);
    z-index: 10;
}

.modal-tape-left {
    left: 24px;
    transform: rotate(-12deg);
}

.modal-tape-right {
    right: 24px;
    transform: rotate(8deg);
}

.modal-tape::before,
.modal-tape::after {
    content: "";
    @apply absolute top-0 bottom-0 w-1;
    background: inherit;
    filter: brightness(0.92);
}

.modal-tape::before {
    left: -3px;
    clip-path: polygon(100% 0, 100% 100%, 0 80%, 0 20%);
}

.modal-tape::after {
    right: -3px;
    clip-path: polygon(0 0, 0 100%, 100% 80%, 100% 20%);
}

.modal-header {
    @apply flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4;
    border-bottom: 2px dashed var(--tape-pink);
}

.modal-title {
    @apply text-lg sm:text-xl font-bold;
    color: var(--text-primary);
}

.modal-close {
    @apply w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all duration-200 text-sm;
    color: var(--text-light);
}

.modal-close:hover {
    background: var(--sticker-pink);
    color: var(--text-primary);
    transform: rotate(90deg);
}

.modal-body {
    @apply px-4 py-4 sm:px-6 sm:py-5;
}

.modal-body-scroll {
    overflow-y: auto;
    max-height: 60vh;
}

/* 电脑端可以显示更多内容 */
@media (min-width: 768px) {
    .modal-body-scroll {
        max-height: 70vh;
    }
}

@media (min-width: 1024px) {
    .modal-body-scroll {
        max-height: 75vh;
    }
}

.modal-footer {
    @apply flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 px-4 py-3 sm:px-6 sm:py-4;
    border-top: 2px dashed var(--tape-pink);
}

/* 当 footer 内直接放按钮时的默认样式 */
.modal-footer > :deep(button) {
    @apply flex-shrink-0 justify-center;
    white-space: nowrap;
}

/* 移动端按钮全宽 */
@media (max-width: 639px) {
    .modal-footer > :deep(button) {
        @apply w-full;
    }
}

/* 兼容旧的 flex 布局写法 - 移动端垂直堆叠 */
.modal-footer :deep(.flex) {
    @apply flex-col-reverse sm:flex-row flex-wrap gap-2 w-full sm:w-auto;
}

.modal-footer :deep(.flex) > button {
    @apply w-full sm:w-auto justify-center;
    white-space: nowrap;
}

/* 弹窗动画 */
.modal-enter-active {
    animation: modal-in 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.modal-leave-active {
    animation: modal-out 0.25s ease-in;
}

.modal-enter-active .modal-container {
    animation: modal-bounce 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.modal-leave-active .modal-container {
    animation: modal-shrink 0.25s ease-in;
}

@keyframes modal-in {
    from {
        opacity: 0;
    }
    to {
        opacity: 1;
    }
}

@keyframes modal-out {
    from {
        opacity: 1;
    }
    to {
        opacity: 0;
    }
}

@keyframes modal-bounce {
    0% {
        opacity: 0;
        transform: rotate(-0.5deg) scale(0.9) translateY(20px);
    }
    50% {
        transform: rotate(-0.5deg) scale(1.02);
    }
    100% {
        opacity: 1;
        transform: rotate(-0.5deg) scale(1) translateY(0);
    }
}

@keyframes modal-shrink {
    from {
        opacity: 1;
        transform: rotate(-0.5deg) scale(1);
    }
    to {
        opacity: 0;
        transform: rotate(-0.5deg) scale(0.95);
    }
}
</style>
