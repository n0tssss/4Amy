<template>
    <MModal
        :model-value="modelValue"
        @update:model-value="emit('update:modelValue', $event)"
        :title="title"
        size="sm"
        :close-on-backdrop="false"
    >
        <div class="text-center py-4">
            <div class="confirm-icon">
                <GifSticker
                    :src="displayImage"
                    size="lg"
                    :rotation="0"
                    :ribbon="false"
                    :float="false"
                />
            </div>
            <p class="confirm-message">{{ message }}</p>
        </div>

        <template #footer>
            <button @click="handleCancel" class="btn-secondary">
                {{ cancelText }}
            </button>
            <button @click="handleConfirm" :class="confirmBtnClass">
                {{ confirmText }}
            </button>
        </template>
    </MModal>
</template>

<script setup lang="ts">
const { empty } = useStickers();

const props = withDefaults(
    defineProps<{
        modelValue: boolean;
        title?: string;
        message?: string;
        image?: string;
        confirmText?: string;
        cancelText?: string;
        type?: "info" | "warning" | "danger";
    }>(),
    {
        title: "确认操作",
        message: "确定要执行此操作吗？",
        image: undefined,
        confirmText: "确定",
        cancelText: "取消",
        type: "info"
    }
);

const displayImage = computed(() => props.image || empty.look);

const emit = defineEmits<{
    "update:modelValue": [value: boolean];
    confirm: [];
    cancel: [];
}>();

const confirmBtnClass = computed(() => {
    if (props.type === "danger") {
        return "btn-danger";
    }
    return "btn-primary";
});

function handleConfirm() {
    emit("confirm");
    emit("update:modelValue", false);
}

function handleCancel() {
    emit("cancel");
    emit("update:modelValue", false);
}
</script>

<style scoped>
.confirm-icon {
    @apply flex justify-center mb-4;
}

.confirm-message {
    @apply text-base;
    color: var(--text-primary);
}

.btn-danger {
    @apply px-5 py-2.5 font-bold transition-all duration-300 inline-flex items-center justify-center gap-2;
    background: linear-gradient(135deg, #ff6b6b 0%, #ee5a5a 100%);
    border-radius: 20px;
    color: white;
    box-shadow:
        0 4px 0 #d64545,
        0 6px 15px rgba(255, 107, 107, 0.3);
}

.btn-danger:hover {
    transform: translateY(-2px);
    box-shadow:
        0 6px 0 #d64545,
        0 10px 20px rgba(255, 107, 107, 0.4);
}

.btn-danger:active {
    transform: translateY(2px);
    box-shadow: 0 2px 0 #d64545;
}
</style>
