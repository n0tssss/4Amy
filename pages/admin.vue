<template>
    <PageLayout :show-back="false">
        <!-- 欢迎区域 -->
        <StickerCard
            color="pink"
            :rotation="-1"
            tape
            tape-color="mint"
            class="mb-6"
        >
            <div class="flex items-center gap-4">
                <GifSticker
                    :src="settings.gif_together || '/maltese/贴贴.gif'"
                    size="lg"
                    :rotation="3"
                />
                <div class="flex-1">
                    <h1 class="text-2xl font-bold font-handwriting mb-1">
                        {{ greeting }}，{{ user?.nickname || "亲爱的" }} 💕
                    </h1>
                    <p class="text-sm opacity-70">
                        {{ settings.together_prefix || "我们已经在一起" }}
                        <ClientOnly>
                            <span
                                class="days-number text-xl font-bold text-pink-500 mx-1"
                                >{{ daysTogether }}</span
                            >
                            <template #fallback>
                                <span
                                    class="days-number text-xl font-bold text-pink-500 mx-1"
                                    >...</span
                                >
                            </template>
                        </ClientOnly>
                        {{ settings.together_suffix || "天" }}
                    </p>
                    <p class="text-sm mt-2 italic opacity-60">
                        「{{ sweetWord }}」
                    </p>
                </div>
            </div>
        </StickerCard>

        <!-- 快捷入口 - 贴纸墙风格 -->
        <div class="quick-links">
            <h2 class="section-title">
                <WashiTape color="yellow" :rotation="-2">📋 快捷入口</WashiTape>
            </h2>

            <div class="quick-links-grid">
                <NuxtLink
                    v-for="(link, index) in quickLinks"
                    :key="link.path"
                    :to="link.path"
                    class="quick-link-card"
                    :class="link.color"
                    :style="{
                        '--rotation': `${rotations[index]}deg`,
                        '--index': index
                    }"
                >
                    <span class="quick-link-icon">{{ link.icon }}</span>
                    <span class="quick-link-label">{{ link.label }}</span>
                    <span class="quick-link-desc">{{ link.desc }}</span>
                </NuxtLink>
            </div>
        </div>

        <!-- 统计数据 -->
        <div class="stats-section mt-8">
            <h2 class="section-title">
                <WashiTape color="purple" :rotation="1"
                    >📊 我们的记录</WashiTape
                >
            </h2>

            <div class="stats-grid">
                <div
                    v-for="(stat, index) in stats"
                    :key="stat.label"
                    class="stat-card sticky-note"
                    :style="{ '--rotation': `${statRotations[index]}deg` }"
                >
                    <span class="stat-icon">{{ stat.icon }}</span>
                    <span class="stat-value">{{ stat.value }}</span>
                    <span class="stat-label">{{ stat.label }}</span>
                </div>
            </div>
        </div>

        <!-- 心情墙 -->
        <div class="mood-section mt-8">
            <h2 class="section-title">
                <WashiTape color="purple" :rotation="-1">💭 心情墙</WashiTape>
            </h2>

            <div v-if="recentMoods.length" class="moods-grid">
                <StickerCard
                    v-for="(mood, index) in recentMoods"
                    :key="mood.id"
                    :color="
                        (['pink', 'blue', 'mint', 'yellow'] as const)[index % 4]
                    "
                    :rotation="moodRotations[index % 4]"
                    class="mood-card"
                >
                    <div class="mood-emoji">{{ getMoodEmoji(mood.type) }}</div>
                    <div class="mood-text">{{ mood.content }}</div>
                    <div class="mood-footer">
                        <img
                            :src="
                                mood.user?.avatar ||
                                '/maltese/xiaojinmao/小金毛开心.gif'
                            "
                            class="mood-avatar"
                        />
                        <span class="mood-time">{{
                            formatTime(mood.createdAt)
                        }}</span>
                    </div>
                </StickerCard>
            </div>

            <div v-else class="empty-card">
                <NuxtLink to="/mood" class="empty-link">
                    <span class="text-3xl">💭</span>
                    <p>还没有心情记录，去写一条吧~</p>
                </NuxtLink>
            </div>
        </div>

        <!-- 想去的地方 -->
        <div class="places-section mt-8">
            <h2 class="section-title">
                <WashiTape color="blue" :rotation="1">📍 想去哪</WashiTape>
            </h2>

            <div v-if="recentPlaces.length" class="places-grid">
                <NuxtLink
                    v-for="(place, index) in recentPlaces"
                    :key="place.id"
                    to="/todo/places"
                    class="place-card"
                    :style="{ '--rotation': `${placeRotations[index % 4]}deg` }"
                >
                    <div
                        class="place-image"
                        :style="{
                            backgroundImage: place.image
                                ? `url(${place.image})`
                                : 'none'
                        }"
                    >
                        <span v-if="!place.image" class="place-placeholder"
                            >🗺️</span
                        >
                        <span
                            v-if="place.status === 'visited'"
                            class="place-badge visited"
                            >✓ 已去过</span
                        >
                    </div>
                    <div class="place-info">
                        <h4 class="place-name">{{ place.name }}</h4>
                        <p class="place-desc">
                            {{ place.description || "等待探索..." }}
                        </p>
                    </div>
                </NuxtLink>
            </div>

            <div v-else class="empty-card">
                <NuxtLink to="/todo/places" class="empty-link">
                    <span class="text-3xl">🗺️</span>
                    <p>还没有想去哪，快来添加吧~</p>
                </NuxtLink>
            </div>
        </div>

        <!-- 小厨房 -->
        <div class="kitchen-section mt-8">
            <h2 class="section-title">
                <WashiTape color="mint" :rotation="-1">🍳 小厨房</WashiTape>
            </h2>

            <div v-if="recentRecipes.length" class="recipes-grid">
                <NuxtLink
                    v-for="(recipe, index) in recentRecipes"
                    :key="recipe.id"
                    to="/kitchen"
                    class="recipe-card"
                    :style="{
                        '--rotation': `${recipeRotations[index % 4]}deg`
                    }"
                >
                    <div
                        class="recipe-image"
                        :style="{
                            backgroundImage: recipe.image
                                ? `url(${recipe.image})`
                                : 'none'
                        }"
                    >
                        <span v-if="!recipe.image" class="recipe-placeholder"
                            >🍜</span
                        >
                    </div>
                    <div class="recipe-info">
                        <h4 class="recipe-name">{{ recipe.name }}</h4>
                        <div class="recipe-meta">
                            <span v-if="recipe.cookTime"
                                >⏱️ {{ recipe.cookTime }}分钟</span
                            >
                            <span>{{
                                getDifficultyLabel(recipe.difficulty)
                            }}</span>
                        </div>
                    </div>
                </NuxtLink>
            </div>

            <div v-else class="empty-card">
                <NuxtLink to="/kitchen" class="empty-link">
                    <span class="text-3xl">🍳</span>
                    <p>还没有菜谱，快来添加吧~</p>
                </NuxtLink>
            </div>
        </div>

        <!-- 往期干饭 -->
        <div v-if="recentOrders.length" class="orders-section mt-8">
            <h2 class="section-title">
                <WashiTape color="yellow" :rotation="1">🍚 往期干饭</WashiTape>
            </h2>

            <div class="orders-grid">
                <StickerCard
                    v-for="(order, index) in recentOrders"
                    :key="order.id"
                    :color="
                        (['yellow', 'pink', 'mint', 'blue'] as const)[index % 4]
                    "
                    :rotation="orderRotations[index % 4]"
                    class="order-card"
                >
                    <!-- 主内容区 -->
                    <div class="order-main">
                        <div class="order-content">
                            <div class="order-header">
                                <span class="order-date">{{
                                    formatOrderDate(order.completedAt)
                                }}</span>
                            </div>
                            <!-- 菜品列表 -->
                            <div class="order-items">
                                <span
                                    v-for="(item, idx) in order.items?.slice(
                                        0,
                                        4
                                    )"
                                    :key="idx"
                                    class="order-item-tag"
                                >
                                    {{ item.recipe?.name || "菜品" }}
                                </span>
                                <span
                                    v-if="order.items?.length > 4"
                                    class="order-more"
                                    >+{{ order.items.length - 4 }}</span
                                >
                            </div>
                            <!-- 评价详情 - 评论风格 -->
                            <div
                                v-if="order.rating || order.review"
                                class="order-review-box"
                            >
                                <div class="review-header">
                                    <img
                                        :src="
                                            order.user?.avatar ||
                                            getOrderUserGif(
                                                order.user?.accountId
                                            )
                                        "
                                        class="review-avatar"
                                    />
                                    <div class="review-meta">
                                        <span class="review-author"
                                            >{{
                                                order.user?.nickname
                                            }}
                                            的评价</span
                                        >
                                    </div>
                                    <span class="review-rating"
                                        >{{ "⭐".repeat(order.rating || 0)
                                        }}{{
                                            "☆".repeat(5 - (order.rating || 0))
                                        }}</span
                                    >
                                </div>
                                <p v-if="order.review" class="review-content">
                                    「{{ order.review }}」
                                </p>
                                <!-- 晒图 -->
                                <div
                                    v-if="order.photos?.length"
                                    class="review-photos"
                                >
                                    <img
                                        v-for="(
                                            photo, idx
                                        ) in order.photos.slice(0, 4)"
                                        :key="idx"
                                        :src="photo"
                                        class="review-photo"
                                        @click="
                                            openOrderPhoto(order.photos, idx)
                                        "
                                    />
                                    <span
                                        v-if="order.photos.length > 4"
                                        class="review-photos-more"
                                        >+{{ order.photos.length - 4 }}</span
                                    >
                                </div>
                            </div>
                            <NuxtLink to="/kitchen" class="view-detail-link"
                                >查看详情 →</NuxtLink
                            >
                        </div>
                        <!-- 右侧大厨 -->
                        <div class="order-chef">
                            <img
                                :src="
                                    getOrderUserGif(
                                        order.user?.accountId,
                                        order.id
                                    )
                                "
                                class="chef-gif"
                            />
                            <span class="chef-badge">🍳 大厨</span>
                            <span class="chef-name">{{
                                order.user?.nickname
                            }}</span>
                        </div>
                    </div>
                </StickerCard>
            </div>
            <div class="text-center mt-4">
                <NuxtLink to="/kitchen" class="see-more-btn"
                    >查看全部 →</NuxtLink
                >
            </div>
        </div>

        <!-- 图片查看器 -->
        <PhotoViewer
            v-if="orderViewerPhotos.length"
            :photos="orderViewerPhotos"
            :initial-index="orderViewerIndex"
            @close="closeOrderPhoto"
        />
    </PageLayout>
</template>

<script setup lang="ts">
definePageMeta({
    layout: "default",
    middleware: ["auth"]
});

// SEO
useSeo({
    title: '管理后台',
    description: '网站管理后台',
    keywords: ['管理', '后台']
});

const { settings, daysTogether, greeting, getRandomSweetWord, loadSettings } =
    useSettings();
const { user } = useAuth();

// 确保设置已加载
await loadSettings();

const sweetWord = ref("");
const stats = ref([
    { icon: "📷", value: 0, label: "张照片" },
    { icon: "💌", value: 0, label: "条留言" },
    { icon: "🎂", value: 0, label: "个纪念日" },
    { icon: "✅", value: 0, label: "个待办" }
]);

const recentMoods = ref<any[]>([]);
const recentPlaces = ref<any[]>([]);
const recentRecipes = ref<any[]>([]);
const recentOrders = ref<any[]>([]);

const moodRotations = [0.5, -0.8, 1, -0.5];
const placeRotations = [-1, 0.8, -0.5, 1.2];
const recipeRotations = [0.8, -1, 1.2, -0.5];
const orderRotations = [-0.8, 1, -0.5, 0.8];

// 用户干饭表情包
const xiaobaiGifs = [
    "/maltese/xiaobai/小白干饭.gif",
    "/maltese/xiaobai/小白干饭2.gif",
    "/maltese/xiaobai/小白吃饱.gif"
];
const xiaojinmaoGifs = [
    "/maltese/xiaojinmao/小金毛干饭.gif",
    "/maltese/xiaojinmao/小金毛干饭2.gif",
    "/maltese/xiaojinmao/小金毛干饭3.gif"
];

function getOrderUserGif(accountId?: string, orderId?: string) {
    const gifs = accountId === "white" ? xiaobaiGifs : xiaojinmaoGifs;
    // 使用 orderId 的哈希值确定性选择，避免 hydration mismatch
    const hash = orderId
        ? orderId.split("").reduce((a, b) => a + b.charCodeAt(0), 0)
        : 0;
    return gifs[hash % gifs.length];
}

function formatOrderDate(date?: string) {
    if (!date) return "";
    const d = new Date(date);
    return (
        d.toLocaleDateString("zh-CN", { month: "short", day: "numeric" }) +
        " " +
        d.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })
    );
}

function getRatingText(rating: number) {
    const texts = ["", "有点差", "一般般", "还不错", "很好吃", "绝绝子"];
    return texts[rating] || "";
}

// 图片查看器
const orderViewerPhotos = ref<{ url: string }[]>([]);
const orderViewerIndex = ref(0);

function openOrderPhoto(photos: string[], index: number) {
    orderViewerPhotos.value = photos.map((url) => ({ url }));
    orderViewerIndex.value = index;
}

function closeOrderPhoto() {
    orderViewerPhotos.value = [];
    orderViewerIndex.value = 0;
}

// 心情表情映射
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

function getMoodEmoji(type: string) {
    return moodEmojis[type] || "😊";
}

function getDifficultyLabel(difficulty: number) {
    const labels = ["", "⭐ 简单", "⭐⭐ 中等", "⭐⭐⭐ 困难"];
    return labels[difficulty] || "⭐ 简单";
}

function formatTime(dateStr: string) {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    if (diff < 60000) return "刚刚";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`;
    if (diff < 604800000) return `${Math.floor(diff / 86400000)}天前`;
    return date.toLocaleDateString("zh-CN");
}

const quickLinks = [
    {
        path: "/gallery",
        icon: "📷",
        label: "相册",
        desc: "记录美好瞬间",
        color: "sticker-pink"
    },
    {
        path: "/messages",
        icon: "💌",
        label: "留言板",
        desc: "传递爱的话语",
        color: "sticker-blue"
    },
    {
        path: "/diary",
        icon: "📖",
        label: "日记本",
        desc: "记录我们的故事",
        color: "sticker-pink"
    },
    {
        path: "/announcements",
        icon: "📢",
        label: "公告",
        desc: "发布站点公告",
        color: "sticker-blue"
    },
    {
        path: "/anniversary",
        icon: "🎂",
        label: "纪念日",
        desc: "重要的日子",
        color: "sticker-yellow"
    },
    {
        path: "/mood",
        icon: "💭",
        label: "心情墙",
        desc: "分享此刻心情",
        color: "sticker-purple"
    },
    {
        path: "/todo/wishes",
        icon: "⭐",
        label: "待办清单",
        desc: "想要实现的事",
        color: "sticker-green"
    },
    {
        path: "/todo/places",
        icon: "📍",
        label: "想去哪",
        desc: "一起去探索",
        color: "sticker-orange"
    },
    {
        path: "/kitchen",
        icon: "🍳",
        label: "小厨房",
        desc: "今天吃什么",
        color: "sticker-pink"
    },
    {
        path: "/fun",
        icon: "🎮",
        label: "娱乐",
        desc: "一起玩耍",
        color: "sticker-blue"
    }
];

// 固定旋转角度（避免 hydration mismatch）
const rotations = [-1, 0.8, -0.5, 1.2, -0.8, 0.6, -1.1, 0.9];
const statRotations = [1, -1.5, 2, -1];

// 加载数据
onMounted(async () => {
    sweetWord.value = getRandomSweetWord();

    // 加载统计数据
    try {
        const res = await $fetch<any>("/api/home/stats", {
            credentials: "include"
        });
        if (res?.data?.stats) {
            const s = res.data.stats;
            stats.value = [
                { icon: "📷", value: s.photosTotal || 0, label: "张照片" },
                { icon: "💌", value: s.messagesTotal || 0, label: "条留言" },
                {
                    icon: "🎂",
                    value: s.anniversariesUpcoming?.length || 0,
                    label: "个纪念日"
                },
                { icon: "✅", value: s.wishesTotal || 0, label: "个待办" }
            ];
        }
        if (res?.data?.recentMoods) {
            recentMoods.value = res.data.recentMoods;
        }
        if (res?.data?.recentPlaces) {
            recentPlaces.value = res.data.recentPlaces;
        }
        if (res?.data?.recentRecipes) {
            recentRecipes.value = res.data.recentRecipes;
        }
        if (res?.data?.recentOrders) {
            recentOrders.value = res.data.recentOrders;
        }
    } catch (e) {
        console.error("加载统计数据失败:", e);
    }
});
</script>

<style scoped>
.section-title {
    margin-bottom: 1rem;
}

/* Grid 布局 */
.quick-links-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 0.75rem;
}

@media (min-width: 480px) {
    .quick-links-grid {
        grid-template-columns: repeat(3, 1fr);
        gap: 1rem;
    }
}

@media (min-width: 768px) {
    .quick-links-grid {
        grid-template-columns: repeat(4, 1fr);
    }
}

@media (min-width: 1024px) {
    .quick-links-grid {
        grid-template-columns: repeat(5, 1fr);
    }
}

.stats-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 0.75rem;
}

@media (min-width: 480px) {
    .stats-grid {
        grid-template-columns: repeat(4, 1fr);
        gap: 1rem;
    }
}

/* 快捷入口卡片 */
.quick-link-card {
    @apply relative p-3 text-center transition-all duration-300;
    background: var(--bg-paper);
    border-radius: 8px;
    box-shadow: var(--shadow-sticker);
    transform: rotate(var(--rotation, 0deg));
    animation: sticker-stick 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) backwards;
    animation-delay: calc(var(--index) * 0.05s);
}

@media (min-width: 480px) {
    .quick-link-card {
        @apply p-4;
    }
}

.quick-link-card:hover {
    transform: rotate(0deg) translateY(-5px) scale(1.03);
    box-shadow: var(--shadow-sticker-hover);
}

.quick-link-icon {
    @apply block text-2xl mb-1;
}

@media (min-width: 480px) {
    .quick-link-icon {
        @apply text-3xl mb-2;
    }
}

.quick-link-label {
    @apply block font-bold text-sm;
    color: var(--text-primary);
}

.quick-link-desc {
    @apply block text-xs mt-1;
    color: var(--text-light);
}

@media (max-width: 479px) {
    .quick-link-desc {
        display: none;
    }
}

/* 统计卡片 */
.stat-card {
    @apply text-center p-3;
}

@media (min-width: 480px) {
    .stat-card {
        @apply p-4;
    }
}

.stat-icon {
    @apply block text-xl mb-1;
}

@media (min-width: 480px) {
    .stat-icon {
        @apply text-2xl;
    }
}

.stat-value {
    @apply block text-2xl font-bold;
    font-family: "Ma Shan Zheng", cursive;
    color: var(--text-accent);
}

@media (min-width: 480px) {
    .stat-value {
        @apply text-3xl;
    }
}

.stat-label {
    @apply block text-xs;
    color: var(--text-secondary);
}

@media (min-width: 480px) {
    .stat-label {
        @apply text-sm;
    }
}

/* 活动项 */
.activity-item {
    @apply flex items-center gap-3 p-2 rounded-lg transition-colors;
}

.activity-item:hover {
    background: rgba(255, 182, 193, 0.2);
}

.activity-icon {
    @apply text-xl;
}

.activity-text {
    @apply flex-1 text-sm;
    color: var(--text-primary);
}

.activity-time {
    @apply text-xs;
    color: var(--text-light);
}

/* 空状态 */
.empty-state {
    @apply text-center py-8;
}

/* 心情墙 */
.moods-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 0.75rem;
}

@media (min-width: 640px) {
    .moods-grid {
        grid-template-columns: repeat(3, 1fr);
    }
}

@media (min-width: 900px) {
    .moods-grid {
        grid-template-columns: repeat(4, 1fr);
    }
}

.mood-card {
    @apply p-3 text-center;
}

.mood-emoji {
    @apply text-3xl mb-2;
}

.mood-text {
    @apply text-sm mb-2 line-clamp-2;
    color: var(--text-primary);
}

.mood-footer {
    @apply flex items-center justify-center gap-2 text-xs;
    color: var(--text-light);
}

.mood-avatar {
    @apply w-5 h-5 rounded-full;
}

/* 想去的地方 */
.places-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 0.75rem;
}

@media (min-width: 640px) {
    .places-grid {
        grid-template-columns: repeat(3, 1fr);
        gap: 1rem;
    }
}

@media (min-width: 900px) {
    .places-grid {
        grid-template-columns: repeat(4, 1fr);
    }
}

.place-card {
    @apply block overflow-hidden transition-all duration-300;
    background: var(--bg-paper);
    border-radius: 12px;
    box-shadow: var(--shadow-sticker);
    transform: rotate(var(--rotation, 0deg));
}

.place-card:hover {
    transform: rotate(0deg) translateY(-4px);
    box-shadow: var(--shadow-sticker-hover);
}

.place-image {
    @apply relative h-24 bg-cover bg-center;
    background-color: var(--sticker-blue);
}

.place-placeholder {
    @apply absolute inset-0 flex items-center justify-center text-4xl;
}

.place-badge {
    @apply absolute top-2 right-2 text-xs px-2 py-0.5 rounded-full;
    background: rgba(255, 255, 255, 0.9);
}

.place-badge.visited {
    background: var(--sticker-green);
    color: #2d5016;
}

.place-info {
    @apply p-3;
}

.place-name {
    @apply font-bold text-sm truncate;
    color: var(--text-primary);
}

.place-desc {
    @apply text-xs mt-1 truncate;
    color: var(--text-light);
}

/* 小厨房 */
.recipes-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 0.75rem;
}

@media (min-width: 640px) {
    .recipes-grid {
        grid-template-columns: repeat(3, 1fr);
        gap: 1rem;
    }
}

@media (min-width: 900px) {
    .recipes-grid {
        grid-template-columns: repeat(4, 1fr);
    }
}

.recipe-card {
    @apply block overflow-hidden transition-all duration-300;
    background: var(--bg-paper);
    border-radius: 12px;
    box-shadow: var(--shadow-sticker);
    transform: rotate(var(--rotation, 0deg));
}

.recipe-card:hover {
    transform: rotate(0deg) translateY(-4px);
    box-shadow: var(--shadow-sticker-hover);
}

.recipe-image {
    @apply relative h-24 bg-cover bg-center;
    background-color: var(--sticker-mint);
}

.recipe-placeholder {
    @apply absolute inset-0 flex items-center justify-center text-4xl;
}

.recipe-info {
    @apply p-3;
}

.recipe-name {
    @apply font-bold text-sm truncate;
    color: var(--text-primary);
}

.recipe-meta {
    @apply flex items-center gap-2 text-xs mt-1;
    color: var(--text-light);
}

/* 往期干饭 */
.orders-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 0.75rem;
}

@media (min-width: 640px) {
    .orders-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 1rem;
    }
}

@media (min-width: 1200px) {
    .orders-grid {
        grid-template-columns: repeat(3, 1fr);
    }
}

.order-card {
    @apply p-3;
}

@media (min-width: 480px) {
    .order-card {
        @apply p-4;
    }
}

.order-main {
    @apply flex gap-2;
}

@media (min-width: 480px) {
    .order-main {
        @apply gap-3;
    }
}

.order-content {
    @apply flex-1 min-w-0;
}

.order-header {
    @apply mb-1;
}

@media (min-width: 480px) {
    .order-header {
        @apply mb-2;
    }
}

.order-date {
    @apply font-bold text-xs;
    color: var(--text-primary);
}

@media (min-width: 480px) {
    .order-date {
        @apply text-sm;
    }
}

.order-items {
    @apply flex flex-wrap gap-1 mb-2;
}

.order-item-tag {
    @apply px-1.5 py-0.5 text-xs rounded-full;
    background: rgba(255, 255, 255, 0.6);
}

@media (min-width: 480px) {
    .order-item-tag {
        @apply px-2 py-1;
    }
}

.order-more {
    @apply px-1.5 py-0.5 text-xs rounded-full;
    background: rgba(255, 255, 255, 0.4);
}

@media (min-width: 480px) {
    .order-more {
        @apply px-2 py-1;
    }
}

/* 右侧大厨 */
.order-chef {
    @apply flex flex-col items-center text-center flex-shrink-0;
    width: 56px;
}

@media (min-width: 480px) {
    .order-chef {
        width: 70px;
    }
}

.chef-gif {
    @apply w-10 h-10 rounded-xl object-cover mb-1;
    background: rgba(255, 255, 255, 0.5);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

@media (min-width: 480px) {
    .chef-gif {
        @apply w-14 h-14;
    }
}

.chef-badge {
    @apply px-1 py-0.5 rounded-full mb-0.5;
    background: var(--sticker-mint);
    color: #2d5016;
    font-size: 9px;
}

@media (min-width: 480px) {
    .chef-badge {
        @apply px-1.5;
        font-size: 10px;
    }
}

.chef-name {
    @apply text-xs font-bold;
    color: var(--text-primary);
    font-size: 10px;
}

@media (min-width: 480px) {
    .chef-name {
        font-size: 12px;
    }
}

/* 评价详情 - 评论风格 */
.order-review-box {
    @apply p-1.5 rounded-lg mt-1;
    background: rgba(255, 255, 255, 0.5);
    border-left: 2px solid var(--sticker-pink);
}

@media (min-width: 480px) {
    .order-review-box {
        @apply p-2 mt-2;
    }
}

.review-header {
    @apply flex items-center gap-1 mb-1;
}

@media (min-width: 480px) {
    .review-header {
        @apply gap-2;
    }
}

.review-avatar {
    @apply w-5 h-5 rounded-full object-cover;
}

@media (min-width: 480px) {
    .review-avatar {
        @apply w-6 h-6;
    }
}

.review-meta {
    @apply flex-1 min-w-0;
}

.review-author {
    @apply text-xs font-medium truncate;
    color: var(--text-primary);
    font-size: 10px;
}

@media (min-width: 480px) {
    .review-author {
        font-size: 12px;
    }
}

.review-rating {
    @apply text-xs flex-shrink-0;
    font-size: 10px;
}

@media (min-width: 480px) {
    .review-rating {
        font-size: 12px;
    }
}

.review-content {
    @apply text-xs italic mb-1 line-clamp-2;
    color: var(--text-secondary);
    font-size: 10px;
}

@media (min-width: 480px) {
    .review-content {
        font-size: 12px;
    }
}

/* 晒图 */
.review-photos {
    @apply flex flex-wrap gap-1 mt-1;
}

.review-photo {
    @apply w-8 h-8 rounded-md object-cover cursor-pointer transition-transform;
}

@media (min-width: 480px) {
    .review-photo {
        @apply w-10 h-10;
    }
}

.review-photo:hover {
    transform: scale(1.1);
    z-index: 1;
}

.review-photos-more {
    @apply w-8 h-8 rounded-md flex items-center justify-center text-xs;
    background: rgba(255, 255, 255, 0.5);
    color: var(--text-light);
}

@media (min-width: 480px) {
    .review-photos-more {
        @apply w-10 h-10;
    }
}

.view-detail-link {
    @apply text-xs mt-1 inline-block;
    color: var(--text-pink);
    font-size: 10px;
}

@media (min-width: 480px) {
    .view-detail-link {
        @apply mt-2;
        font-size: 12px;
    }
}

.view-detail-link:hover {
    text-decoration: underline;
}

.see-more-btn {
    @apply inline-block text-sm px-4 py-1.5 rounded-full transition-all;
    color: var(--text-pink);
    background: var(--sticker-pink);
}

.see-more-btn:hover {
    transform: translateX(4px);
}

/* 空卡片 */
.empty-card {
    @apply rounded-xl p-4 text-center;
    background: var(--bg-paper);
    border: 2px dashed var(--text-light);
}

@media (min-width: 480px) {
    .empty-card {
        @apply p-8;
    }
}

.empty-link {
    @apply flex flex-col items-center gap-2 transition-all;
    color: var(--text-secondary);
}

.empty-link:hover {
    color: var(--text-primary);
    transform: scale(1.02);
}

/* 移动端欢迎区域优化 */
@media (max-width: 479px) {
    .mb-6 {
        margin-bottom: 1rem;
    }
    
    .mt-8 {
        margin-top: 1.5rem;
    }
}

/* Place & Recipe 图片高度移动端适配 */
@media (max-width: 479px) {
    .place-image,
    .recipe-image {
        height: 80px;
    }
}
</style>
