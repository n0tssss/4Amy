<template>
    <PageLayout
        title="心情墙"
        subtitle="分享此刻的心情~"
        icon="💭"
        color="purple"
        tape-color="pink"
    >
        <template #actions>
            <button @click="showAddModal = true" class="btn-primary">
                ✏️ 写心情
            </button>
        </template>

        <!-- 心情列表 -->
        <div v-if="moods.length" class="mood-list">
            <TransitionGroup name="sticker">
                <div
                    v-for="(mood, index) in moods"
                    :key="mood.id"
                    :ref="(el) => setMoodRef(mood.id, el)"
                    class="mood-item sticky-note"
                    :class="{ 'is-highlighted': highlightedId === mood.id }"
                    :style="{
                        '--rotation': `${rotations[index % rotations.length]}deg`
                    }"
                >
                    <!-- 图钉 -->
                    <div
                        class="push-pin -top-2 left-1/2 -translate-x-1/2"
                        :class="pinColors[index % pinColors.length]"
                    ></div>

                    <div class="mood-header">
                        <img
                            :src="
                                mood.user?.avatar ||
                                '/maltese/xiaojinmao/小金毛开心.gif'
                            "
                            class="mood-avatar"
                        />
                        <div class="flex-1">
                            <span class="font-bold">{{
                                mood.user?.nickname || "匿名"
                            }}</span>
                            <span class="text-xs opacity-50 ml-2">{{
                                formatTime(mood.createdAt)
                            }}</span>
                        </div>
                        <span class="text-2xl">{{
                            moodEmojis[mood.type] || "😊"
                        }}</span>
                    </div>

                    <p class="mood-content">{{ mood.content }}</p>

                    <div v-if="mood.image" class="mood-image">
                        <img :src="mood.image" alt="心情图片" />
                    </div>
                </div>
            </TransitionGroup>
        </div>

        <!-- 空状态 -->
        <div v-else class="empty-state">
            <GifSticker
                src="/maltese/xiaojinmao/小金毛期待.gif"
                size="xl"
                :rotation="0"
            />
            <p class="mt-4 text-lg opacity-60">还没有心情记录~</p>
            <button @click="showAddModal = true" class="btn-primary mt-4">
                写下第一条心情
            </button>
        </div>

        <!-- 添加心情弹窗 -->
        <MModal v-model="showAddModal" title="✏️ 写心情">
            <div class="space-y-4">
                <!-- 心情选择 -->
                <div class="form-item">
                    <label class="form-label">现在的心情</label>
                    <div class="flex gap-2 flex-wrap">
                        <button
                            v-for="(emoji, type) in moodEmojis"
                            :key="type"
                            @click="form.type = type"
                            class="mood-emoji-btn"
                            :class="{ selected: form.type === type }"
                        >
                            {{ emoji }}
                        </button>
                    </div>
                </div>

                <!-- 内容 -->
                <div class="form-item">
                    <label class="form-label">想说的话</label>
                    <textarea
                        v-model="form.content"
                        class="input-sticker min-h-[120px] resize-none"
                        placeholder="此刻的心情..."
                    ></textarea>
                </div>
            </div>

            <template #footer>
                <button @click="showAddModal = false" class="btn-secondary">
                    取消
                </button>
                <button
                    @click="saveMood"
                    class="btn-primary"
                    :disabled="!form.content.trim()"
                >
                    发布
                </button>
            </template>
        </MModal>
    </PageLayout>
</template>

<script setup lang="ts">
definePageMeta({
    layout: "default"
});

// SEO
useSeo({
    title: '心情',
    description: '记录每日心情，分享喜怒哀乐',
    keywords: ['心情', '情绪', '心情日记']
});

const toast = useToast();
const { triggerRefresh } = useDataRefresh();
const route = useRoute();

const showAddModal = ref(false);
const moods = ref<any[]>([]);
const highlightedId = ref<string | null>(null);
const moodRefs = ref<Record<string, HTMLElement | null>>({});

// 设置心情卡片的 ref
function setMoodRef(id: string, el: any) {
    if (el) {
        moodRefs.value[id] = el as HTMLElement;
    }
}

// 滚动到指定心情并高亮
function scrollToMood(id: string) {
    nextTick(() => {
        const el = moodRefs.value[id];
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            highlightedId.value = id;
            setTimeout(() => {
                highlightedId.value = null;
            }, 3000);
        }
    });
}

const form = reactive({
    type: "happy",
    content: ""
});

const moodEmojis: Record<string, string> = {
    happy: "😊",
    love: "🥰",
    excited: "🤩",
    peace: "😌",
    sleepy: "😴",
    sad: "😢",
    angry: "😤",
    sick: "🤒"
};

const rotations = [1, -1.5, 2, -0.5, 1.5, -2];
const pinColors = ["pin-red", "pin-yellow", "pin-blue", "pin-green"];

function formatTime(date: string) {
    const d = new Date(date);
    const now = new Date();
    const diff = now.getTime() - d.getTime();

    if (diff < 60000) return "刚刚";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`;
    return d.toLocaleDateString("zh-CN");
}

async function loadMoods() {
    try {
        const response = await $fetch("/api/moods", {
            credentials: "include"
        });
        if (response?.data) {
            moods.value = response.data;
        }
    } catch (e) {
        console.error("加载心情失败:", e);
    }
}

async function saveMood() {
    if (!form.content.trim()) return;

    try {
        await $fetch("/api/moods", {
            method: "POST",
            body: form,
            credentials: "include"
        });
        toast.success("心情已发布~");
        showAddModal.value = false;
        form.content = "";
        form.type = "happy";
        await loadMoods();
        triggerRefresh(["moods", "showcase"]);
    } catch (e) {
        toast.error("发布失败");
    }
}

onMounted(loadMoods);

// 监听数据加载完成后，检查是否需要高亮
watch(moods, (newMoods) => {
    if (newMoods.length > 0 && route.query.highlight) {
        setTimeout(() => {
            scrollToMood(route.query.highlight as string);
        }, 300);
    }
}, { immediate: true });
</script>

<style scoped>

.mood-list {
    @apply grid gap-4 md:grid-cols-2;
}

.mood-item {
    @apply relative;
}

.mood-header {
    @apply flex items-center gap-2 mb-3;
}

.mood-avatar {
    @apply w-10 h-10 rounded-full border-2 border-pink-200;
}

.mood-content {
    @apply text-base leading-relaxed;
    color: var(--text-primary);
}

.mood-image {
    @apply mt-3 rounded-lg overflow-hidden;
}

.mood-image img {
    @apply w-full;
}

.mood-emoji-btn {
    @apply w-10 h-10 text-xl rounded-xl transition-all;
    background: var(--sticker-blue);
    border: 2px solid transparent;
}

@media (min-width: 480px) {
    .mood-emoji-btn {
        @apply w-12 h-12 text-2xl;
    }
}

.mood-emoji-btn:hover {
    transform: scale(1.1);
}

.mood-emoji-btn.selected {
    border-color: var(--tape-pink);
    background: var(--sticker-pink);
    transform: scale(1.15);
}

/* 贴纸进入动画 */
.sticker-enter-active {
    animation: sticker-stick 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.sticker-leave-active {
    animation: sticker-stick 0.3s ease-in reverse;
}

/* 高亮效果 */
.mood-item.is-highlighted {
    animation: highlight-glow 0.8s ease-in-out 3;
    box-shadow: 0 0 0 3px #ffb347, 0 0 20px rgba(255, 179, 71, 0.6);
    z-index: 10;
}

@keyframes highlight-glow {
    0%, 100% {
        box-shadow: 0 0 0 3px #ffb347, 0 0 15px rgba(255, 179, 71, 0.5);
        transform: rotate(var(--rotation)) scale(1);
    }
    50% {
        box-shadow: 0 0 0 5px #ffa500, 0 0 30px rgba(255, 165, 0, 0.7);
        transform: rotate(var(--rotation)) scale(1.02);
    }
}

/* ========== 移动端适配 ========== */
@media (max-width: 640px) {
    .mood-list {
        @apply gap-3;
    }

    .mood-item {
        @apply p-3;
    }

    .mood-header {
        @apply gap-2 mb-2;
    }

    .mood-avatar {
        @apply w-8 h-8;
    }

    .mood-header .flex-1 {
        @apply min-w-0;
    }

    .mood-header .flex-1 .font-bold {
        @apply text-sm truncate block;
    }

    .mood-header .text-xs {
        @apply text-[10px];
    }

    .mood-header .text-2xl {
        @apply text-xl flex-shrink-0;
    }

    .mood-content {
        @apply text-sm leading-relaxed;
    }

    .mood-image {
        @apply mt-2;
    }

    /* 弹窗内表单优化 */
    .mood-emoji-btn {
        @apply w-9 h-9 text-lg;
    }
}

/* 超小屏幕 */
@media (max-width: 400px) {
    .mood-item {
        @apply p-2.5;
    }

    .mood-avatar {
        @apply w-7 h-7;
    }

    .mood-content {
        @apply text-[13px];
    }

    .mood-emoji-btn {
        @apply w-8 h-8 text-base;
    }
}
</style>
