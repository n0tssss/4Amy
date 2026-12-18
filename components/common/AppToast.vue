<template>
    <Teleport to="body">
        <TransitionGroup name="toast" tag="div" class="toast-container">
            <div
                v-for="toast in toasts"
                :key="toast.id"
                class="toast-item"
                :class="toast.type"
            >
                <span class="toast-icon">{{ icons[toast.type] }}</span>
                <span class="toast-message">{{ toast.message }}</span>
                <button @click="removeToast(toast.id)" class="toast-close">
                    ✕
                </button>
            </div>
        </TransitionGroup>
    </Teleport>
</template>

<script setup lang="ts">
const { toasts, removeToast } = useToast();

const icons: Record<string, string> = {
    success: "✅",
    error: "❌",
    warning: "⚠️",
    info: "💡"
};
</script>

<style scoped>
.toast-container {
    @apply fixed top-5 right-5 z-[100] flex flex-col gap-3;
}

.toast-item {
    @apply flex items-center gap-3 px-4 py-3 min-w-[250px] max-w-[350px];
    background: white;
    border-radius: 12px;
    border: 2px solid var(--tape-mint);
    box-shadow: var(--shadow-sticker);
    transform: rotate(-1deg);
}

.toast-item.success {
    border-color: var(--tape-mint);
    background: var(--sticker-green);
}

.toast-item.error {
    border-color: #ffb4b4;
    background: #fff0f0;
}

.toast-item.warning {
    border-color: var(--tape-yellow);
    background: var(--sticker-yellow);
}

.toast-item.info {
    border-color: var(--tape-blue);
    background: var(--sticker-blue);
}

.toast-icon {
    @apply text-lg;
}

.toast-message {
    @apply flex-1 text-sm;
    color: var(--text-primary);
}

.toast-close {
    @apply w-6 h-6 rounded-full flex items-center justify-center text-xs transition-all;
    color: var(--text-light);
}

.toast-close:hover {
    background: rgba(0, 0, 0, 0.1);
}

/* 动画 */
.toast-enter-active {
    animation: toast-in 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.toast-leave-active {
    animation: toast-out 0.3s ease-in;
}

@keyframes toast-in {
    0% {
        opacity: 0;
        transform: translateX(100%) rotate(-1deg);
    }
    100% {
        opacity: 1;
        transform: translateX(0) rotate(-1deg);
    }
}

@keyframes toast-out {
    0% {
        opacity: 1;
        transform: translateX(0) rotate(-1deg);
    }
    100% {
        opacity: 0;
        transform: translateX(100%) rotate(-1deg);
    }
}
</style>
