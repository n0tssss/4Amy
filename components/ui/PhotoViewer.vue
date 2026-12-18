<template>
    <Teleport to="body">
        <Transition name="viewer">
            <div
                v-if="isOpen"
                class="photo-viewer-overlay"
                @click="handleOverlayClick"
            >
                <!-- 背景模糊层（点击关闭） -->
                <div class="viewer-backdrop" @click="close"></div>

                <!-- 主容器 -->
                <div
                    ref="containerRef"
                    class="viewer-main"
                    @touchstart="onTouchStart"
                    @touchmove="onTouchMove"
                    @touchend="onTouchEnd"
                    @wheel.prevent="handleWheel"
                >
                    <!-- 图片滑动容器 -->
                    <div class="viewer-slides" :style="slidesStyle">
                        <div
                            v-for="(photo, index) in photos"
                            :key="photo.id || index"
                            class="viewer-slide"
                        >
                            <div
                                class="viewer-polaroid"
                                :class="{
                                    'is-current': index === currentIndex
                                }"
                                :style="
                                    index === currentIndex
                                        ? currentPhotoStyle
                                        : {}
                                "
                            >
                                <div class="polaroid-frame-large">
                                    <div class="polaroid-image-wrapper">
                                        <img
                                            :src="photo.url"
                                            :alt="photo.caption || '照片'"
                                            class="polaroid-image"
                                            draggable="false"
                                            @load="onImageLoad"
                                        />
                                    </div>
                                    <div class="polaroid-footer-large">
                                        <span
                                            v-if="photo.caption"
                                            class="polaroid-caption"
                                            >{{ photo.caption }}</span
                                        >
                                        <span
                                            v-if="photo.createdAt"
                                            class="polaroid-date"
                                            >{{
                                                formatDate(photo.createdAt)
                                            }}</span
                                        >
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 左右切换按钮 (PC) -->
                <button
                    v-if="photos.length > 1 && currentIndex > 0"
                    class="viewer-nav viewer-nav-prev"
                    @click.stop="prevPhoto"
                >
                    <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                    >
                        <path d="m15 18-6-6 6-6" />
                    </svg>
                </button>
                <button
                    v-if="photos.length > 1 && currentIndex < photos.length - 1"
                    class="viewer-nav viewer-nav-next"
                    @click.stop="nextPhoto"
                >
                    <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                    >
                        <path d="m9 18 6-6-6-6" />
                    </svg>
                </button>

                <!-- 控制按钮 -->
                <div class="viewer-controls">
                    <button
                        @click.stop="zoomIn"
                        class="control-btn"
                        title="放大"
                    >
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2"
                        >
                            <circle cx="11" cy="11" r="8" />
                            <path d="m21 21-4.35-4.35M11 8v6M8 11h6" />
                        </svg>
                    </button>
                    <button
                        @click.stop="zoomOut"
                        class="control-btn"
                        title="缩小"
                    >
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2"
                        >
                            <circle cx="11" cy="11" r="8" />
                            <path d="m21 21-4.35-4.35M8 11h6" />
                        </svg>
                    </button>
                    <button
                        @click.stop="resetTransform"
                        class="control-btn"
                        title="重置"
                    >
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2"
                        >
                            <path
                                d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"
                            />
                            <path d="M3 3v5h5" />
                        </svg>
                    </button>
                </div>

                <!-- 图片计数器 -->
                <div v-if="photos.length > 1" class="viewer-counter">
                    {{ currentIndex + 1 }} / {{ photos.length }}
                </div>

                <!-- 关闭按钮 -->
                <button class="viewer-close" @click.stop="close">
                    <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                    >
                        <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                </button>
            </div>
        </Transition>
    </Teleport>
</template>

<script setup lang="ts">
interface Photo {
    id?: string;
    url: string;
    caption?: string;
    createdAt?: string;
}

interface Props {
    // 支持新的数组模式
    photos?: Photo[];
    initialIndex?: number;
    // 兼容旧的单图模式
    modelValue?: boolean;
    photo?: Photo | null;
    sourceRect?: DOMRect | null;
}

const props = withDefaults(defineProps<Props>(), {
    photos: () => [],
    initialIndex: 0,
    modelValue: false,
    photo: null
});

const emit = defineEmits<{
    "update:modelValue": [value: boolean];
    close: [];
    change: [index: number];
}>();

// 计算实际的图片数组（兼容两种模式）
const actualPhotos = computed(() => {
    if (props.photos.length > 0) {
        return props.photos;
    }
    if (props.photo) {
        return [props.photo];
    }
    return [];
});

// 是否打开
const isOpen = computed(() => {
    if (props.photos.length > 0) {
        return actualPhotos.value.length > 0;
    }
    return props.modelValue;
});

// 当前索引
const currentIndex = ref(props.initialIndex);

// 容器引用
const containerRef = ref<HTMLElement>();

// 变换状态
const scale = ref(1);
const translateX = ref(0);
const translateY = ref(0);
const slideOffset = ref(0); // 滑动偏移

// 触摸状态
const touchState = reactive({
    isActive: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    startScale: 1,
    startDistance: 0,
    startTranslateX: 0,
    startTranslateY: 0,
    isPinching: false,
    isDragging: false,
    isSliding: false,
    slideStartX: 0
});

// 双击检测
let lastTapTime = 0;
let lastTapX = 0;
let lastTapY = 0;

// 动画状态
const isAnimating = ref(false);

// 当前照片样式
const currentPhotoStyle = computed(() => ({
    transform: `scale(${scale.value}) translate(${translateX.value}px, ${translateY.value}px)`,
    transition: isAnimating.value ? "transform 0.3s ease" : "none"
}));

// 滑动容器样式
const slidesStyle = computed(() => ({
    transform: `translateX(calc(-${currentIndex.value * 100}% + ${slideOffset.value}px))`,
    transition: touchState.isSliding ? "none" : "transform 0.3s ease"
}));

// 计算的图片数组
const photos = computed(() => actualPhotos.value);

// 监听打开状态，重置变换
watch(isOpen, (val) => {
    if (val) {
        currentIndex.value = props.initialIndex;
        resetTransform();
    }
});

// 监听索引变化
watch(currentIndex, (val) => {
    emit("change", val);
    resetTransform();
});

// 关闭
function close() {
    emit("update:modelValue", false);
    emit("close");
}

// 点击背景关闭
function handleOverlayClick(e: MouseEvent) {
    const target = e.target as HTMLElement;
    // 点击背景层或空白区域才关闭
    if (
        target.classList.contains("viewer-backdrop") ||
        target.classList.contains("viewer-slide") ||
        target.classList.contains("photo-viewer-overlay")
    ) {
        close();
    }
}

// 双击切换放大/还原
function handleDoubleTap(x: number, y: number) {
    isAnimating.value = true;
    if (scale.value > 1) {
        // 已放大，还原
        scale.value = 1;
        translateX.value = 0;
        translateY.value = 0;
    } else {
        // 未放大，放大到2倍
        scale.value = 2;
    }
    setTimeout(() => (isAnimating.value = false), 300);
}

// 检测双击
function checkDoubleTap(x: number, y: number): boolean {
    const now = Date.now();
    const timeDiff = now - lastTapTime;
    const distX = Math.abs(x - lastTapX);
    const distY = Math.abs(y - lastTapY);

    lastTapTime = now;
    lastTapX = x;
    lastTapY = y;

    // 300ms内，距离50px内视为双击
    return timeDiff < 300 && distX < 50 && distY < 50;
}

// 缩放
function zoomIn() {
    isAnimating.value = true;
    scale.value = Math.min(scale.value + 0.5, 4);
    setTimeout(() => (isAnimating.value = false), 300);
}

function zoomOut() {
    isAnimating.value = true;
    scale.value = Math.max(scale.value - 0.5, 1);
    if (scale.value === 1) {
        translateX.value = 0;
        translateY.value = 0;
    }
    setTimeout(() => (isAnimating.value = false), 300);
}

function resetTransform() {
    isAnimating.value = true;
    scale.value = 1;
    translateX.value = 0;
    translateY.value = 0;
    slideOffset.value = 0;
    setTimeout(() => (isAnimating.value = false), 300);
}

// 鼠标滚轮缩放
function handleWheel(e: WheelEvent) {
    if (e.deltaY < 0) {
        zoomIn();
    } else {
        zoomOut();
    }
}

// 切换图片
function prevPhoto() {
    if (currentIndex.value > 0) {
        currentIndex.value--;
    }
}

function nextPhoto() {
    if (currentIndex.value < photos.value.length - 1) {
        currentIndex.value++;
    }
}

// 获取两点距离
function getDistance(touches: TouchList): number {
    if (touches.length < 2) return 0;
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
}

// 触摸开始
function onTouchStart(e: TouchEvent) {
    touchState.isActive = true;

    if (e.touches.length === 2) {
        // 双指捏合开始
        touchState.isPinching = true;
        touchState.isDragging = false;
        touchState.isSliding = false;
        touchState.startDistance = getDistance(e.touches);
        touchState.startScale = scale.value;
    } else if (e.touches.length === 1) {
        const touch = e.touches[0];
        touchState.startX = touch.clientX;
        touchState.startY = touch.clientY;
        touchState.lastX = touch.clientX;
        touchState.lastY = touch.clientY;
        touchState.startTranslateX = translateX.value;
        touchState.startTranslateY = translateY.value;
        touchState.slideStartX = touch.clientX;

        if (scale.value > 1) {
            // 缩放状态下拖动图片
            touchState.isDragging = true;
            touchState.isSliding = false;
        } else {
            // 正常状态下滑动切换
            touchState.isDragging = false;
            touchState.isSliding = photos.value.length > 1;
        }
    }
}

// 触摸移动
function onTouchMove(e: TouchEvent) {
    if (!touchState.isActive) return;

    if (touchState.isPinching && e.touches.length === 2) {
        // 双指缩放
        const distance = getDistance(e.touches);
        const newScale =
            touchState.startScale * (distance / touchState.startDistance);
        scale.value = Math.max(1, Math.min(4, newScale));

        // 如果缩小到1，重置位移
        if (scale.value === 1) {
            translateX.value = 0;
            translateY.value = 0;
        }
        e.preventDefault();
    } else if (e.touches.length === 1) {
        const touch = e.touches[0];
        const deltaX = touch.clientX - touchState.lastX;
        const deltaY = touch.clientY - touchState.lastY;

        if (touchState.isDragging && scale.value > 1) {
            // 拖动查看放大的图片
            translateX.value += deltaX / scale.value;
            translateY.value += deltaY / scale.value;
            e.preventDefault();
        } else if (touchState.isSliding) {
            // 滑动切换图片
            const totalDeltaX = touch.clientX - touchState.slideStartX;
            slideOffset.value = totalDeltaX;

            // 阻止默认行为，避免页面滚动
            if (Math.abs(totalDeltaX) > 10) {
                e.preventDefault();
            }
        }

        touchState.lastX = touch.clientX;
        touchState.lastY = touch.clientY;
    }
}

// 触摸结束
function onTouchEnd(e: TouchEvent) {
    if (touchState.isPinching && e.touches.length < 2) {
        touchState.isPinching = false;

        // 如果还有一根手指，准备拖动
        if (e.touches.length === 1 && scale.value > 1) {
            const touch = e.touches[0];
            touchState.startX = touch.clientX;
            touchState.startY = touch.clientY;
            touchState.lastX = touch.clientX;
            touchState.lastY = touch.clientY;
            touchState.isDragging = true;
        }
        return;
    }

    // 检测双击（只在单指且没有明显滑动时）
    if (e.touches.length === 0 && !touchState.isPinching) {
        const movedX = Math.abs(touchState.lastX - touchState.startX);
        const movedY = Math.abs(touchState.lastY - touchState.startY);

        // 移动距离小于10px视为点击
        if (movedX < 10 && movedY < 10) {
            if (checkDoubleTap(touchState.startX, touchState.startY)) {
                handleDoubleTap(touchState.startX, touchState.startY);
                touchState.isActive = false;
                touchState.isDragging = false;
                touchState.isSliding = false;
                return;
            }
        }
    }

    if (touchState.isSliding) {
        // 判断滑动方向
        const threshold = 80;
        if (slideOffset.value > threshold && currentIndex.value > 0) {
            currentIndex.value--;
        } else if (
            slideOffset.value < -threshold &&
            currentIndex.value < photos.value.length - 1
        ) {
            currentIndex.value++;
        }
        slideOffset.value = 0;
    }

    touchState.isActive = false;
    touchState.isDragging = false;
    touchState.isSliding = false;
    touchState.isPinching = false;
}

// 图片加载完成
function onImageLoad() {
    // 可以在这里处理图片加载后的逻辑
}

// 格式化日期
function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString("zh-CN", {
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}

// 键盘事件
onMounted(() => {
    const handleKeydown = (e: KeyboardEvent) => {
        if (!isOpen.value) return;

        switch (e.key) {
            case "Escape":
                close();
                break;
            case "ArrowLeft":
                prevPhoto();
                break;
            case "ArrowRight":
                nextPhoto();
                break;
            case "+":
            case "=":
                zoomIn();
                break;
            case "-":
                zoomOut();
                break;
        }
    };

    window.addEventListener("keydown", handleKeydown);
    onUnmounted(() => window.removeEventListener("keydown", handleKeydown));
});
</script>

<style scoped>
.photo-viewer-overlay {
    position: fixed;
    inset: 0;
    z-index: 9999;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
}

.viewer-backdrop {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.85);
    backdrop-filter: blur(10px);
}

.viewer-main {
    position: relative;
    z-index: 1;
    width: 100%;
    height: 100%;
    overflow: hidden;
    touch-action: none;
}

/* 滑动容器 */
.viewer-slides {
    display: flex;
    height: 100%;
    will-change: transform;
}

.viewer-slide {
    flex: 0 0 100%;
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 60px 20px 100px;
    box-sizing: border-box;
}

/* 拍立得样式 */
.viewer-polaroid {
    will-change: transform;
    transform-origin: center center;
}

.polaroid-frame-large {
    position: relative;
    background: linear-gradient(180deg, #ffffff 0%, #fafafa 100%);
    padding: 12px;
    padding-bottom: 50px;
    border-radius: 3px;
    box-shadow:
        0 4px 8px rgba(0, 0, 0, 0.15),
        0 8px 16px rgba(0, 0, 0, 0.1),
        0 16px 32px rgba(0, 0, 0, 0.08),
        inset 0 0 0 1px rgba(255, 255, 255, 0.5);
    display: inline-block;
    max-width: calc(100vw - 40px);
}

@media (min-width: 640px) {
    .polaroid-frame-large {
        padding: 16px;
        padding-bottom: 55px;
    }
}

.polaroid-image-wrapper {
    position: relative;
    overflow: hidden;
    background: #f0f0f0;
    display: flex;
    align-items: center;
    justify-content: center;
}

.polaroid-image {
    display: block;
    max-width: calc(100vw - 70px);
    max-height: calc(100vh - 200px);
    width: auto;
    height: auto;
    user-select: none;
    -webkit-user-drag: none;
}

@media (min-width: 640px) {
    .polaroid-image {
        max-width: 70vw;
        max-height: 65vh;
    }
}

.polaroid-footer-large {
    position: absolute;
    left: 12px;
    right: 12px;
    bottom: 12px;
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
}

@media (min-width: 640px) {
    .polaroid-footer-large {
        left: 16px;
        right: 16px;
        bottom: 16px;
    }
}

.polaroid-caption {
    font-family: "Ma Shan Zheng", cursive;
    font-size: 16px;
    color: #5d4e37;
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

@media (min-width: 640px) {
    .polaroid-caption {
        font-size: 18px;
    }
}

.polaroid-date {
    font-size: 11px;
    color: #a0a0a0;
    flex-shrink: 0;
    margin-left: 8px;
}

@media (min-width: 640px) {
    .polaroid-date {
        font-size: 12px;
    }
}

/* 左右切换按钮 */
.viewer-nav {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.9);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #5d4e37;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
    transition: all 0.2s;
    z-index: 10;
    /* 默认隐藏，PC显示 */
    display: none;
}

@media (min-width: 768px) {
    .viewer-nav {
        display: flex;
    }
}

.viewer-nav:hover {
    background: white;
    transform: translateY(-50%) scale(1.1);
}

.viewer-nav-prev {
    left: 20px;
}

.viewer-nav-next {
    right: 20px;
}

/* 控制按钮 */
.viewer-controls {
    position: absolute;
    bottom: 30px;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    gap: 8px;
    padding: 8px 12px;
    background: rgba(255, 255, 255, 0.95);
    border-radius: 30px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
    z-index: 10;
}

@media (min-width: 640px) {
    .viewer-controls {
        gap: 12px;
        padding: 8px 16px;
    }
}

.control-btn {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #5d4e37;
    transition: all 0.2s;
}

@media (min-width: 640px) {
    .control-btn {
        width: 40px;
        height: 40px;
    }
}

.control-btn:hover {
    background: var(--sticker-pink);
    color: var(--text-pink);
}

/* 图片计数器 */
.viewer-counter {
    position: absolute;
    top: 20px;
    left: 50%;
    transform: translateX(-50%);
    padding: 6px 16px;
    background: rgba(255, 255, 255, 0.9);
    border-radius: 20px;
    font-size: 14px;
    color: #5d4e37;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    z-index: 10;
}

/* 关闭按钮 */
.viewer-close {
    position: absolute;
    top: 20px;
    right: 20px;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.95);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #5d4e37;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
    transition: all 0.2s;
    z-index: 10;
}

@media (min-width: 640px) {
    .viewer-close {
        width: 48px;
        height: 48px;
    }
}

.viewer-close:hover {
    background: #ffe5e5;
    color: #d64545;
    transform: rotate(90deg);
}

/* 进入/离开动画 */
.viewer-enter-active {
    animation: viewer-in 0.3s ease-out;
}

.viewer-leave-active {
    animation: viewer-out 0.2s ease-in;
}

.viewer-enter-active .viewer-backdrop {
    animation: fade-in 0.3s ease;
}

.viewer-leave-active .viewer-backdrop {
    animation: fade-out 0.2s ease;
}

.viewer-enter-active .viewer-polaroid {
    animation: polaroid-pick-up 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.viewer-leave-active .viewer-polaroid {
    animation: polaroid-put-down 0.2s ease-in;
}

@keyframes fade-in {
    from {
        opacity: 0;
    }
    to {
        opacity: 1;
    }
}

@keyframes fade-out {
    from {
        opacity: 1;
    }
    to {
        opacity: 0;
    }
}

@keyframes polaroid-pick-up {
    0% {
        opacity: 0;
        transform: scale(0.5) translateY(50px);
    }
    100% {
        opacity: 1;
        transform: scale(1) translateY(0);
    }
}

@keyframes polaroid-put-down {
    0% {
        opacity: 1;
        transform: scale(1);
    }
    100% {
        opacity: 0;
        transform: scale(0.8) translateY(30px);
    }
}

@keyframes viewer-in {
    from {
        opacity: 0;
    }
    to {
        opacity: 1;
    }
}

@keyframes viewer-out {
    from {
        opacity: 1;
    }
    to {
        opacity: 0;
    }
}
</style>
