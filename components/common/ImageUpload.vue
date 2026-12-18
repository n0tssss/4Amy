<template>
    <div
        class="image-upload"
        :class="{
            'is-dragging': isDragging,
            'has-image': multiple ? files.length > 0 : !!modelValue
        }"
        @dragenter.prevent="onDragEnter"
        @dragover.prevent
        @dragleave.prevent="onDragLeave"
        @drop.prevent="onDrop"
        @paste="onPaste"
        @click="triggerInput"
        tabindex="0"
    >
        <!-- 单图模式：已上传图片预览 -->
        <div v-if="!multiple && modelValue" class="preview-area">
            <img :src="modelValue" :alt="alt" class="preview-image" />
            <div class="preview-actions">
                <button type="button" @click.stop="triggerInput" class="action-btn">
                    🔄 更换
                </button>
                <button type="button" @click.stop="removeImage" class="action-btn danger">
                    ✕ 删除
                </button>
            </div>
        </div>

        <!-- 多图模式：已选择文件预览 -->
        <div v-else-if="multiple && files.length > 0" class="preview-grid" @click.stop>
            <div v-for="(file, idx) in files" :key="idx" class="preview-item">
                <img :src="file.preview" class="preview-img" />
                <div v-if="file.uploading" class="preview-loading">
                    <div class="loading-spinner"></div>
                </div>
                <div v-else-if="file.uploaded" class="preview-success">✓</div>
                <button
                    v-if="!file.uploading && !disabled"
                    type="button"
                    @click.stop="removeFile(idx)"
                    class="preview-remove"
                >
                    ✕
                </button>
            </div>
            <!-- 添加更多按钮 -->
            <div
                v-if="!disabled && files.length < maxFiles"
                class="add-more-btn"
                @click.stop="triggerInput"
            >
                <span class="add-icon">+</span>
            </div>
        </div>

        <!-- 上传区域（空状态） -->
        <div v-else class="upload-area">
            <div v-if="uploading" class="uploading">
                <span class="loading-icon">⏳</span>
                <span>上传中...</span>
            </div>
            <div v-else class="upload-hint">
                <slot name="icon">
                    <span class="upload-icon">📷</span>
                </slot>
                <span class="upload-text">{{ placeholder }}</span>
                <span class="upload-sub">{{ hint }}</span>
            </div>
        </div>

        <!-- 隐藏的 input -->
        <input
            ref="fileInput"
            type="file"
            :accept="accept"
            :multiple="multiple"
            class="hidden-input"
            @change="onFileSelect"
        />
    </div>
</template>

<script setup lang="ts">
// 多图模式的文件类型
export interface UploadFile {
    file: File;
    preview: string;
    uploading: boolean;
    uploaded: boolean;
}

const props = withDefaults(
    defineProps<{
        // 单图模式：字符串URL
        modelValue?: string;
        // 多图模式：文件数组
        files?: UploadFile[];
        // 是否多图模式
        multiple?: boolean;
        // 上传分类
        category?: string;
        // 提示文字
        placeholder?: string;
        hint?: string;
        alt?: string;
        // 接受的文件类型
        accept?: string;
        // 多图模式：最大文件数
        maxFiles?: number;
        // 最大文件大小(MB)
        maxSize?: number;
        // 是否禁用
        disabled?: boolean;
        // 是否自动上传（单图模式默认true，多图模式默认false）
        autoUpload?: boolean;
    }>(),
    {
        modelValue: "",
        files: () => [],
        multiple: false,
        category: "common",
        placeholder: "点击、拖拽上传图片",
        hint: "支持 JPG、PNG、GIF",
        alt: "图片预览",
        accept: "image/jpeg,image/png,image/gif,image/webp",
        maxFiles: 20,
        maxSize: 50,
        disabled: false,
        autoUpload: undefined
    }
);

const emit = defineEmits<{
    // 单图模式
    (e: "update:modelValue", value: string): void;
    (e: "uploaded", data: { url: string; filename: string }): void;
    // 多图模式
    (e: "update:files", value: UploadFile[]): void;
    (e: "change", files: UploadFile[]): void;
    // 通用
    (e: "error", message: string): void;
}>();

const toast = useToast();
const fileInput = ref<HTMLInputElement | null>(null);
const isDragging = ref(false);
const uploading = ref(false);
let dragCounter = 0;

// 是否自动上传（单图默认true，多图默认false）
const shouldAutoUpload = computed(() => {
    if (props.autoUpload !== undefined) return props.autoUpload;
    return !props.multiple;
});

// 多图模式的文件列表（双向绑定）
const files = computed({
    get: () => props.files,
    set: (val) => {
        emit("update:files", val);
        emit("change", val);
    }
});

function triggerInput() {
    if (!uploading.value && !props.disabled) {
        fileInput.value?.click();
    }
}

function onDragEnter() {
    if (props.disabled) return;
    dragCounter++;
    isDragging.value = true;
}

function onDragLeave() {
    dragCounter--;
    if (dragCounter === 0) {
        isDragging.value = false;
    }
}

function onDrop(e: DragEvent) {
    dragCounter = 0;
    isDragging.value = false;
    if (props.disabled) return;

    const droppedFiles = e.dataTransfer?.files;
    if (droppedFiles && droppedFiles.length > 0) {
        handleFiles(Array.from(droppedFiles));
    }
}

function onPaste(e: ClipboardEvent) {
    if (props.disabled) return;
    const items = e.clipboardData?.items;
    if (!items) return;

    const imageFiles: File[] = [];
    for (const item of items) {
        if (item.type.startsWith("image/")) {
            const file = item.getAsFile();
            if (file) imageFiles.push(file);
        }
    }

    if (imageFiles.length > 0) {
        handleFiles(imageFiles);
        e.preventDefault();
    }
}

function onFileSelect(e: Event) {
    const target = e.target as HTMLInputElement;
    if (target.files && target.files.length > 0) {
        handleFiles(Array.from(target.files));
    }
    target.value = "";
}

// 处理文件（支持单个或多个）
function handleFiles(inputFiles: File[]) {
    const maxSizeBytes = props.maxSize * 1024 * 1024;

    for (const file of inputFiles) {
        // 验证文件类型
        if (!file.type.startsWith("image/")) {
            toast.error(`${file.name} 不是图片文件`);
            emit("error", "不支持的文件类型");
            continue;
        }

        // 验证文件大小
        if (file.size > maxSizeBytes) {
            toast.error(`${file.name} 超过 ${props.maxSize}MB`);
            emit("error", "文件过大");
            continue;
        }

        if (props.multiple) {
            // 多图模式：添加到列表
            if (files.value.length >= props.maxFiles) {
                toast.error(`最多上传 ${props.maxFiles} 张图片`);
                break;
            }
            const newFiles = [...files.value];
            newFiles.push({
                file,
                preview: URL.createObjectURL(file),
                uploading: false,
                uploaded: false
            });
            files.value = newFiles;
        } else {
            // 单图模式：自动上传
            if (shouldAutoUpload.value) {
                uploadFile(file);
            }
            break; // 单图模式只处理第一个文件
        }
    }
}

// 上传单个文件到服务器
async function uploadFile(file: File) {
    uploading.value = true;

    try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("category", props.category);

        const res = await $fetch<{
            success: boolean;
            data?: { url: string; filename: string };
            error?: { message: string };
        }>("/api/upload", {
            method: "POST",
            body: formData
        });

        if (res.success && res.data) {
            emit("update:modelValue", res.data.url);
            emit("uploaded", res.data);
            toast.success("上传成功");
        } else {
            throw new Error(res.error?.message || "上传失败");
        }
    } catch (err: any) {
        const msg = err?.data?.error?.message || err?.message || "上传失败";
        toast.error(msg);
        emit("error", msg);
    } finally {
        uploading.value = false;
    }
}

// 单图模式：删除图片
function removeImage() {
    emit("update:modelValue", "");
}

// 多图模式：删除文件
function removeFile(idx: number) {
    const newFiles = [...files.value];
    URL.revokeObjectURL(newFiles[idx].preview);
    newFiles.splice(idx, 1);
    files.value = newFiles;
}

// 清理预览 URL
onUnmounted(() => {
    if (props.multiple) {
        files.value.forEach((f) => URL.revokeObjectURL(f.preview));
    }
});

// 暴露方法给父组件
defineExpose({
    triggerInput,
    removeFile,
    clear: () => {
        if (props.multiple) {
            files.value.forEach((f) => URL.revokeObjectURL(f.preview));
            files.value = [];
        } else {
            emit("update:modelValue", "");
        }
    }
});
</script>

<style scoped>
.image-upload {
    @apply relative w-full rounded-2xl overflow-hidden cursor-pointer transition-all;
    border: 2px dashed rgba(255, 182, 193, 0.5);
    background: rgba(255, 255, 255, 0.5);
    min-height: 150px;
    outline: none;
}

.image-upload:hover,
.image-upload:focus {
    border-color: var(--primary-pink);
    background: rgba(255, 255, 255, 0.7);
}

.image-upload.is-dragging {
    border-color: var(--primary-pink);
    background: rgba(255, 182, 193, 0.1);
    transform: scale(1.01);
}

.image-upload.has-image {
    border-style: solid;
    border-color: rgba(255, 182, 193, 0.3);
}

/* 上传提示区域 */
.upload-area {
    @apply flex flex-col items-center justify-center p-6;
    min-height: 150px;
}

.upload-hint {
    @apply flex flex-col items-center gap-2 text-center;
}

.upload-icon {
    @apply text-4xl opacity-50;
}

.upload-text {
    @apply font-medium opacity-70;
}

.upload-sub {
    @apply text-xs opacity-50;
}

.uploading {
    @apply flex items-center gap-2 opacity-70;
}

.loading-icon {
    animation: spin 1s linear infinite;
}

@keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
}

/* 单图预览 */
.preview-area {
    @apply relative;
}

.preview-image {
    @apply w-full h-40 object-cover;
}

.preview-actions {
    @apply absolute inset-0 flex items-center justify-center gap-2 opacity-0 transition-opacity;
    background: rgba(0, 0, 0, 0.4);
}

.preview-area:hover .preview-actions {
    opacity: 1;
}

.action-btn {
    @apply px-3 py-1.5 rounded-lg text-sm text-white transition-all;
    background: rgba(255, 255, 255, 0.2);
}

.action-btn:hover {
    background: rgba(255, 255, 255, 0.3);
}

.action-btn.danger:hover {
    background: rgba(255, 100, 100, 0.6);
}

/* 多图预览网格 */
.preview-grid {
    @apply grid gap-3 p-4;
    grid-template-columns: repeat(4, 1fr);
}

@media (max-width: 640px) {
    .preview-grid {
        grid-template-columns: repeat(3, 1fr);
    }
}

.preview-item {
    @apply relative aspect-square rounded-xl overflow-hidden;
}

.preview-img {
    @apply w-full h-full object-cover;
}

.preview-loading {
    @apply absolute inset-0 flex items-center justify-center;
    background: rgba(0, 0, 0, 0.5);
}

.preview-success {
    @apply absolute inset-0 flex items-center justify-center text-white text-2xl;
    background: rgba(46, 204, 113, 0.7);
}

.preview-remove {
    @apply absolute top-1 right-1 w-5 h-5 rounded-full text-white text-xs flex items-center justify-center;
    background: rgba(0, 0, 0, 0.5);
}

.preview-remove:hover {
    background: #e74c3c;
}

.loading-spinner {
    @apply w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin;
}

/* 添加更多按钮 */
.add-more-btn {
    @apply aspect-square rounded-xl flex items-center justify-center cursor-pointer transition-all;
    border: 2px dashed rgba(255, 182, 193, 0.5);
    background: rgba(255, 255, 255, 0.5);
}

.add-more-btn:hover {
    border-color: var(--primary-pink);
    background: rgba(255, 182, 193, 0.2);
}

.add-icon {
    @apply text-2xl opacity-50;
}

.hidden-input {
    @apply absolute opacity-0 w-0 h-0;
    pointer-events: none;
}
</style>
