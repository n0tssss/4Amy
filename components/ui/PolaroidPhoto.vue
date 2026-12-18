<template>
    <div
        class="polaroid-photo"
        :class="{ clickable: clickable, 'with-tape': tape }"
        :style="{
            '--rotation': `${rotation}deg`,
            '--tape-rotation': `${tapeRotation}deg`
        }"
        @click="handleClick"
    >
        <!-- 胶布 -->
        <div
            v-if="tape"
            class="polaroid-tape"
            :class="`tape-${tapeColor}`"
        ></div>

        <div class="polaroid-frame">
            <!-- 照片区域 -->
            <div class="polaroid-image-wrapper">
                <img
                    ref="imageRef"
                    :src="src"
                    :alt="caption || '照片'"
                    class="polaroid-image"
                    @load="onImageLoad"
                    @error="onImageError"
                />
                <div v-if="loading" class="polaroid-loading">
                    <div class="loading-spinner"></div>
                </div>
                <div v-if="error" class="polaroid-error">
                    <span>📷</span>
                    <span class="text-xs">加载失败</span>
                </div>
            </div>
            <!-- 底部信息区 -->
            <div class="polaroid-footer">
                <p v-if="caption" class="polaroid-caption">{{ caption }}</p>
                <p v-if="exifParams" class="polaroid-exif">{{ exifParams }}</p>
                <slot name="footer"></slot>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
interface Props {
    src: string;
    caption?: string;
    date?: string;
    exifParams?: string; // 相机参数，如 "f/2.8 · 1/125s · ISO 400"
    rotation?: number;
    clickable?: boolean;
    tape?: boolean;
    tapeColor?: "pink" | "blue" | "mint" | "yellow";
    tapeRotation?: number;
}

const props = withDefaults(defineProps<Props>(), {
    rotation: 0,
    clickable: true,
    tape: false,
    tapeColor: "pink",
    tapeRotation: -5
});

const emit = defineEmits<{
    click: [event: MouseEvent, rect: DOMRect];
}>();

const imageRef = ref<HTMLImageElement>();
const loading = ref(true);
const error = ref(false);

// 检查图片是否已加载（处理缓存的情况）
onMounted(() => {
    nextTick(() => {
        if (imageRef.value?.complete) {
            // 图片已经加载完成（可能是缓存）
            if (imageRef.value.naturalWidth > 0) {
                loading.value = false;
                error.value = false;
            } else {
                // complete 但 naturalWidth 为 0 说明加载失败
                loading.value = false;
                error.value = true;
            }
        }
    });
});

function onImageLoad() {
    loading.value = false;
    error.value = false;
}

function onImageError() {
    loading.value = false;
    error.value = true;
}

function handleClick(e: MouseEvent) {
    if (!props.clickable) return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    emit("click", e, rect);
}

function formatDate(dateStr: string) {
    const date = new Date(dateStr);
    return date.toLocaleDateString("zh-CN", {
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}
</script>

<style scoped>
.polaroid-photo {
    display: inline-block;
    position: relative;
    transform: rotate(var(--rotation, 0deg));
    transition: transform 0.3s ease;
}

.polaroid-photo.clickable {
    cursor: pointer;
}

.polaroid-photo.clickable:hover {
    transform: rotate(0deg) scale(1.05) translateY(-4px);
    z-index: 10;
}

.polaroid-photo.with-tape {
    padding-top: 6px;
}

@media (min-width: 480px) {
    .polaroid-photo.with-tape {
        padding-top: 8px;
    }
}

@media (min-width: 640px) {
    .polaroid-photo.with-tape {
        padding-top: 10px;
    }
}

/* 胶布样式 */
.polaroid-tape {
    position: absolute;
    top: 0;
    left: 50%;
    transform: translateX(-50%) rotate(var(--tape-rotation, -5deg));
    width: 36px;
    height: 14px;
    z-index: 2;
    opacity: 0.85;
    background: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.3) 0%,
        transparent 20%,
        transparent 80%,
        rgba(0, 0, 0, 0.05) 100%
    );
}

@media (min-width: 480px) {
    .polaroid-tape {
        width: 42px;
        height: 16px;
    }
}

@media (min-width: 640px) {
    .polaroid-tape {
        width: 50px;
        height: 20px;
    }
}

.polaroid-tape::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: 1px;
}

/* 胶布颜色 */
.tape-pink {
    background-color: rgba(255, 182, 193, 0.7);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.tape-blue {
    background-color: rgba(173, 216, 230, 0.7);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.tape-mint {
    background-color: rgba(152, 251, 152, 0.6);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.tape-yellow {
    background-color: rgba(255, 255, 150, 0.7);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.polaroid-frame {
    background: linear-gradient(180deg, #ffffff 0%, #f8f8f8 100%);
    padding: 5px 5px 20px 5px;
    border-radius: 2px;
    box-shadow:
        0 2px 4px rgba(0, 0, 0, 0.1),
        0 4px 8px rgba(0, 0, 0, 0.08),
        0 8px 16px rgba(0, 0, 0, 0.06),
        inset 0 0 0 1px rgba(0, 0, 0, 0.02);
}

@media (min-width: 480px) {
    .polaroid-frame {
        padding: 6px 6px 24px 6px;
    }
}

@media (min-width: 640px) {
    .polaroid-frame {
        padding: 8px 8px 28px 8px;
    }
}

.polaroid-image-wrapper {
    position: relative;
    overflow: hidden;
    background: #f0f0f0;
}

.polaroid-image {
    display: block;
    width: 100%;
    height: auto;
}

.polaroid-loading,
.polaroid-error {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: #f5f5f5;
    gap: 8px;
}

.polaroid-error span:first-child {
    font-size: 24px;
    opacity: 0.5;
}

.polaroid-footer {
    padding-top: 4px;
    text-align: left;
    min-height: 12px;
}

@media (min-width: 480px) {
    .polaroid-footer {
        padding-top: 6px;
        min-height: 14px;
    }
}

@media (min-width: 640px) {
    .polaroid-footer {
        padding-top: 8px;
        min-height: 16px;
    }
}

.polaroid-caption {
    font-family: "Ma Shan Zheng", cursive;
    font-size: 10px;
    color: #5d4e37;
    line-height: 1.3;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

@media (min-width: 480px) {
    .polaroid-caption {
        font-size: 11px;
    }
}

@media (min-width: 640px) {
    .polaroid-caption {
        font-size: 12px;
    }
}

.polaroid-exif {
    font-family: monospace;
    font-size: 7px;
    color: #999;
    margin-top: 2px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

@media (min-width: 480px) {
    .polaroid-exif {
        font-size: 8px;
    }
}

@media (min-width: 640px) {
    .polaroid-exif {
        font-size: 9px;
    }
}

.loading-spinner {
    width: 20px;
    height: 20px;
    border: 2px solid #e0e0e0;
    border-top-color: #ffb6c1;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
}

@keyframes spin {
    to {
        transform: rotate(360deg);
    }
}
</style>
