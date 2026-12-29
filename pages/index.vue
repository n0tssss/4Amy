<template>
    <PageLayout :show-back="false">
        <!-- 欢迎区域 - 整合统计数据 -->
        <StickerCard
            color="pink"
            :rotation="-1"
            tape
            tape-color="mint"
            class="mb-6"
        >
            <div class="welcome-content">
                <div class="welcome-gif-wrapper">
                    <GifSticker
                        :src="settings.gif_together || '/maltese/贴贴.gif'"
                        size="md"
                        :rotation="3"
                        :float="false"
                    />
                </div>
                <div class="welcome-info">
                    <h1 class="welcome-title">
                        {{ settings.site_title || "小金毛与小白" }} 💕
                    </h1>
                    <p class="welcome-days">
                        {{ settings.together_prefix || "我们已经在一起" }}
                        <ClientOnly>
                            <span class="days-number">{{ daysTogether }}</span>
                            <template #fallback>
                                <span class="days-number">...</span>
                            </template>
                        </ClientOnly>
                        {{ settings.together_suffix || "天" }}
                    </p>
                    <p class="welcome-subtitle">
                        {{ settings.site_subtitle || "记录我们的点点滴滴" }} ✨
                    </p>
                </div>
            </div>
            <!-- 统计数据 - 底部一行 -->
            <div v-if="stats.length" class="stats-row">
                <template v-for="(stat, index) in stats" :key="stat.label">
                    <span class="stat-item">
                        {{ stat.icon }} <b>{{ stat.value }}</b> {{ stat.label }}
                    </span>
                    <span v-if="index < stats.length - 1" class="stat-dot">·</span>
                </template>
            </div>
        </StickerCard>

        <!-- 最新照片 - 拍立得风格 -->
        <section v-if="showcase.photos?.length" class="content-section mb-8">
            <div class="section-header">
                <h2 class="section-title">
                    <WashiTape color="pink" :rotation="-1"
                        >📷 我们的相册</WashiTape
                    >
                </h2>
                <NuxtLink to="/gallery" class="see-more-btn"
                    >查看全部 →</NuxtLink
                >
            </div>
            <div class="polaroid-scroll-wrapper">
                <!-- PC端左箭头 -->
                <button
                    class="scroll-arrow scroll-arrow-left"
                    @click="scrollPhotos(-1)"
                    aria-label="上一张"
                >
                    ‹
                </button>

                <div ref="photoScrollRef" class="polaroid-scroll">
                    <div class="polaroid-scroll-inner">
                        <PolaroidPhoto
                            v-for="(photo, index) in showcase.photos"
                            :key="photo.id"
                            :src="photo.url"
                            :caption="photo.caption"
                            :date="photo.createdAt"
                            :rotation="
                                photoRotations[index % photoRotations.length]
                            "
                            tape
                            :tape-color="tapeColors[index % tapeColors.length]"
                            :tape-rotation="
                                tapeRotations[index % tapeRotations.length]
                            "
                            @click="(e, rect) => openPhotoViewer(photo, rect)"
                            class="polaroid-item"
                        />
                    </div>
                </div>

                <!-- PC端右箭头 -->
                <button
                    class="scroll-arrow scroll-arrow-right"
                    @click="scrollPhotos(1)"
                    aria-label="下一张"
                >
                    ›
                </button>

                <!-- 移动端提示 -->
                <div class="scroll-hint">← 左滑查看更多</div>
            </div>
        </section>

        <!-- 首页照片查看器 -->
        <ClientOnly>
            <PhotoViewer
                v-if="showHomePhotoViewer"
                :photos="homeViewerPhotos"
                :initial-index="homeViewerIndex"
                @close="closeHomePhotoViewer"
            />
        </ClientOnly>

        <!-- 想去的地方 -->
        <section v-if="showcase.places?.length" class="content-section mb-8">
            <div class="section-header">
                <h2 class="section-title">
                    <WashiTape color="blue" :rotation="-1">📍 想去哪</WashiTape>
                </h2>
                <NuxtLink to="/todo/places" class="see-more-btn"
                    >查看全部 →</NuxtLink
                >
            </div>
            <div class="places-grid">
                <NuxtLink
                    v-for="(place, index) in showcase.places"
                    :key="place.id"
                    to="/todo/places"
                    class="place-card"
                    :style="{
                        '--rotation': `${placeRotations[index % placeRotations.length]}deg`
                    }"
                >
                    <div
                        class="place-cover"
                        :style="{
                            backgroundImage: place.image
                                ? `url(${place.image})`
                                : 'none'
                        }"
                    >
                        <span v-if="!place.image" class="place-placeholder">{{
                            getPlaceIcon(place.category)
                        }}</span>
                        <span
                            v-if="place.status === 'visited'"
                            class="place-badge visited"
                            >✓ 已打卡</span
                        >
                        <span
                            v-else-if="place.status === 'planning'"
                            class="place-badge planning"
                            >📅 计划中</span
                        >
                    </div>
                    <div class="place-info">
                        <h4 class="place-name">{{ place.name }}</h4>
                        <p class="place-desc">
                            {{
                                place.description ||
                                place.location ||
                                "等待探索..."
                            }}
                        </p>
                    </div>
                </NuxtLink>
            </div>
        </section>

        <!-- 最近心情 -->
        <section
            v-if="showcase.recentMoods?.length"
            class="content-section mb-8"
        >
            <div class="section-header">
                <h2 class="section-title">
                    <WashiTape color="mint" :rotation="1">💭 心情墙</WashiTape>
                </h2>
                <NuxtLink to="/mood" class="see-more-btn">查看全部 →</NuxtLink>
            </div>
            <div class="moods-grid">
                <StickerCard
                    v-for="(mood, index) in showcase.recentMoods?.slice(0, 4)"
                    :key="mood.id"
                    :color="
                        (['pink', 'blue', 'mint', 'yellow'] as const)[index % 4]
                    "
                    :rotation="moodRotations[index % moodRotations.length]"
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
        </section>

        <!-- 待办清单 - 双纸张风格 -->
        <section v-if="showcase.wishes?.length" class="wishes-section mb-8">
            <div class="section-header">
                <h2 class="section-title">
                    <WashiTape color="yellow" :rotation="-1"
                        >⭐ 待办清单</WashiTape
                    >
                </h2>
                <NuxtLink to="/todo/wishes" class="see-more-btn"
                    >查看全部 →</NuxtLink
                >
            </div>

            <div class="papers-container">
                <!-- 左边 - 待办清单 -->
                <div class="paper-wrapper">
                    <div class="pushpin pushpin-left"></div>
                    <div class="paper paper-left">
                        <div class="paper-fold"></div>
                        <div class="paper-header">
                            <span class="paper-title">待完成 ♡</span>
                        </div>
                        <div
                            class="paper-body"
                            :class="{ 'has-scroll': pendingWishes.length > 6 }"
                        >
                            <div
                                v-for="(wish, i) in pendingWishes"
                                :key="'pending-' + wish.id"
                                class="paper-line-row"
                            >
                                <div
                                    class="paper-wish"
                                    :style="{ '--delay': `${i * 0.05}s` }"
                                >
                                    <span class="wish-checkbox"></span>
                                    <span class="wish-text">{{
                                        wish.title
                                    }}</span>
                                    <span
                                        v-if="wish.isMilestone"
                                        class="wish-star"
                                        >⭐</span
                                    >
                                </div>
                            </div>
                            <!-- 额外空行装饰 -->
                            <div
                                v-if="pendingWishes.length < 3"
                                class="paper-line-row"
                            ></div>
                        </div>
                    </div>
                </div>

                <!-- 右边 - 已完成清单 -->
                <div class="paper-wrapper">
                    <div class="pushpin pushpin-right"></div>
                    <div class="paper paper-right">
                        <div class="paper-fold"></div>
                        <div class="paper-header">
                            <span class="paper-title">已完成 ✓</span>
                        </div>
                        <div
                            class="paper-body"
                            :class="{
                                'has-scroll': completedWishes.length > 6
                            }"
                        >
                            <div
                                v-for="(wish, i) in completedWishes"
                                :key="'done-' + wish.id"
                                class="paper-line-row"
                            >
                                <div
                                    class="paper-wish completed"
                                    :style="{ '--delay': `${i * 0.05}s` }"
                                >
                                    <span class="wish-checkbox"
                                        ><span class="wish-check">✓</span></span
                                    >
                                    <span class="wish-text">{{
                                        wish.title
                                    }}</span>
                                </div>
                            </div>
                            <!-- 额外空行装饰 -->
                            <div
                                v-if="completedWishes.length < 3"
                                class="paper-line-row"
                            ></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 铅笔 - 横放在下方 -->
            <div class="pencil-horizontal">
                <div class="pencil-eraser"></div>
                <div class="pencil-band"></div>
                <div class="pencil-main">
                    <div class="pencil-body-h"></div>
                    <div class="pencil-stripe-h"></div>
                </div>
                <div class="pencil-tip-h"></div>
                <div class="pencil-point-h"></div>
            </div>
        </section>

        <!-- 往期干饭 -->
        <section
            v-if="showcase.recentOrders?.length"
            class="content-section mb-8"
        >
            <div class="section-header">
                <h2 class="section-title">
                    <WashiTape color="yellow" :rotation="-1"
                        >🍚 往期干饭</WashiTape
                    >
                </h2>
                <NuxtLink to="/kitchen" class="see-more-btn"
                    >查看全部 →</NuxtLink
                >
            </div>
            <div class="orders-grid">
                <StickerCard
                    v-for="(order, index) in showcase.recentOrders"
                    :key="order.id"
                    :color="
                        (['yellow', 'pink', 'mint', 'blue'] as const)[index % 4]
                    "
                    :rotation="orderRotations[index % orderRotations.length]"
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
                                    <div class="review-info">
                                        <img
                                            :src="
                                                order.user?.avatar ||
                                                getOrderUserGif(
                                                    order.user?.accountId
                                                )
                                            "
                                            class="review-avatar"
                                        />
                                        <span class="review-author"
                                            >{{
                                                order.user?.nickname || "未知"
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
                                        @click.stop="
                                            openOrderPhotoViewer(
                                                order.photos,
                                                Number(idx)
                                            )
                                        "
                                    />
                                    <span
                                        v-if="order.photos.length > 4"
                                        class="review-photos-more"
                                        >+{{ order.photos.length - 4 }}</span
                                    >
                                </div>
                            </div>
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
                                order.user?.nickname || "未知"
                            }}</span>
                        </div>
                    </div>
                </StickerCard>
            </div>
        </section>

        <!-- 最新日记 -->
        <section v-if="showcase.recentDiaries?.length" class="content-section mb-8">
            <div class="section-header">
                <h2 class="section-title">
                    <WashiTape color="purple" :rotation="-1">📖 日记本</WashiTape>
                </h2>
                <NuxtLink to="/diary" class="see-more-btn">查看全部 →</NuxtLink>
            </div>
            <StickerCard color="yellow" :rotation="0.5" class="diary-catalog-card">
                <div class="diary-catalog">
                    <div class="catalog-header">
                        <span class="catalog-icon">📚</span>
                        <span class="catalog-title">目 录</span>
                    </div>
                    <div class="catalog-list">
                        <NuxtLink
                            v-for="(diary, index) in showcase.recentDiaries"
                            :key="diary.id"
                            :to="`/diary?id=${diary.id}`"
                            class="catalog-item"
                        >
                            <span class="item-index">{{ String(index + 1).padStart(2, '0') }}</span>
                            <span class="item-dots">·······</span>
                            <span class="item-title">{{ diary.title }}</span>
                            <span class="item-category" v-if="diary.category">{{ diary.category.icon }}</span>
                            <span class="item-date">{{ formatDiaryDate(diary.createdAt) }}</span>
                        </NuxtLink>
                    </div>
                </div>
            </StickerCard>
        </section>

        <!-- 纪念日 -->
        <section
            v-if="showcase.anniversaries?.length"
            class="content-section mb-8"
        >
            <div class="section-header">
                <h2 class="section-title">
                    <WashiTape color="pink" :rotation="1"
                        >🎂 重要日子</WashiTape
                    >
                </h2>
                <NuxtLink to="/anniversary" class="see-more-btn"
                    >查看全部 →</NuxtLink
                >
            </div>
            <div class="anniversary-grid">
                <StickerCard
                    v-for="(item, index) in showcase.anniversaries?.slice(0, 4)"
                    :key="item.id"
                    :color="
                        (['pink', 'yellow', 'mint', 'blue'] as const)[index % 4]
                    "
                    :rotation="
                        anniversaryRotations[
                            index % anniversaryRotations.length
                        ]
                    "
                    class="anniversary-card"
                >
                    <div class="anniversary-icon">
                        {{ item.icon || getAnniversaryIcon(item.type) }}
                    </div>
                    <div class="anniversary-name">{{ item.title }}</div>
                    <div class="anniversary-date">
                        {{ formatAnniversaryDate(item.date) }}
                    </div>
                    <div
                        class="anniversary-countdown"
                        :class="{ 'is-today': getDaysUntil(item.date) === 0 }"
                    >
                        {{
                            getDaysUntil(item.date) === 0
                                ? "🎉 今天"
                                : `${getDaysUntil(item.date)} 天后`
                        }}
                    </div>
                </StickerCard>
            </div>
        </section>

        <!-- 图片查看器 -->
        <PhotoViewer
            v-if="viewerPhotos.length"
            :photos="viewerPhotos"
            :initial-index="viewerIndex"
            @close="closePhotoViewer"
        />

        <!-- 空状态 -->
        <section v-if="isEmpty" class="empty-section">
            <p class="empty-text">还没有内容呢，快来创造美好回忆吧！</p>
            <NuxtLink v-if="!isLoggedIn" to="/login" class="btn-primary">登录开始 ✨</NuxtLink>
            <NuxtLink v-else to="/admin" class="btn-primary">去添加内容 ✨</NuxtLink>
        </section>
    </PageLayout>
</template>

<script setup lang="ts">
definePageMeta({
    layout: "default"
});

// SEO - 首页使用默认配置
useSeo();

const { settings, daysTogether, loadSettings } = useSettings();
const { isLoggedIn, initAuth } = useAuth();
await initAuth();

// 确保设置已加载
await loadSettings();

// 定义展示数据类型
interface ShowcaseData {
    photos?: any[];
    messages?: any[];
    wishes?: any[];
    anniversaries?: any[];
    recentMoods?: any[];
    recentOrders?: any[];
    places?: any[];
    recentDiaries?: any[];
    diaryCount?: number;
}

// 使用 useFetch 获取公开展示数据，确保 SSR 和 CSR 一致
const { data: showcaseData, refresh: refreshShowcase } =
    await useFetch("/api/public/showcase");

// 监听数据刷新
const { onRefresh } = useDataRefresh();
onRefresh("showcase", refreshShowcase);

// 计算展示数据
const showcase = computed<ShowcaseData>(
    () => (showcaseData.value?.data as ShowcaseData) || {}
);

// 公开统计只展示公开内容；受保护的汇总需要登录。
const stats = computed(() => {
    const s = showcase.value as ShowcaseData;
    const publicStats = [
        { icon: "📷", value: s.photos?.length || 0, label: "张照片" },
        { icon: "💌", value: s.messages?.length || 0, label: "条留言" },
        { icon: "🎂", value: s.anniversaries?.length || 0, label: "个纪念日" },
        { icon: "🍳", value: s.recentOrders?.length || 0, label: "次干饭" },
        { icon: "💭", value: s.recentMoods?.length || 0, label: "条心情" }
    ];
    if (s.wishes?.length) {
        publicStats.push({ icon: "⭐", value: s.wishes.length, label: "个心愿" });
    }
    if (s.places?.length) {
        publicStats.push({ icon: "📍", value: s.places.length, label: "个想去" });
    }
    if (s.diaryCount !== undefined) {
        publicStats.push({ icon: "📖", value: s.diaryCount, label: "篇日记" });
    }
    return publicStats;
});

// 固定旋转角度
const photoRotations = [-3, 2, -1.5, 3, -2, 1.5];

// 照片横向滚动
const photoScrollRef = ref<HTMLElement | null>(null);
function scrollPhotos(direction: number) {
    if (!photoScrollRef.value) return;
    const scrollAmount = 200;
    photoScrollRef.value.scrollBy({
        left: direction * scrollAmount,
        behavior: "smooth"
    });
}
const tapeColors = ["pink", "blue", "mint", "yellow", "pink", "blue"] as const;
const tapeRotations = [-8, 5, -3, 7, -5, 4];
const moodRotations = [0.5, -0.8, 1, -0.5];
const orderRotations = [-0.8, 1, -0.5, 0.8];
const placeRotations = [-1, 0.8, -0.5, 1.2];
const anniversaryRotations = [0.5, -0.8, 1, -0.5];

// 地点分类图标
const placeIcons: Record<string, string> = {
    restaurant: "🍽️",
    scenic: "🏞️",
    city: "🏙️",
    country: "🌍",
    other: "📍"
};
function getPlaceIcon(category: string) {
    return placeIcons[category] || "📍";
}

// 纪念日类型图标
const anniversaryIcons: Record<string, string> = {
    anniversary: "💕",
    birthday: "🎂",
    memorial: "🌟",
    holiday: "🎉",
    other: "📅"
};
function getAnniversaryIcon(type: string) {
    return anniversaryIcons[type] || "📅";
}

function formatAnniversaryDate(date: string) {
    const d = new Date(date);
    return d.toLocaleDateString("zh-CN", { month: "long", day: "numeric" });
}

function getDaysUntil(dateStr: string) {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const target = new Date(dateStr);
    // 如果是今年之前的日期，计算到今年这一天
    const thisYear = now.getFullYear();
    target.setFullYear(thisYear);
    if (target < now) {
        target.setFullYear(thisYear + 1);
    }
    target.setHours(0, 0, 0, 0);
    return Math.ceil(
        (target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );
}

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

// 首页照片查看器状态
const showHomePhotoViewer = ref(false);
const homeViewerIndex = ref(0);

// 首页照片数组
const homeViewerPhotos = computed(() => {
    return (showcase.value.photos || []).map((p: any) => ({
        id: p.id,
        url: p.url,
        caption: p.caption || undefined,
        createdAt: p.createdAt
    }));
});

function openPhotoViewer(photo: any, rect: DOMRect) {
    const index = (showcase.value.photos || []).findIndex(
        (p: any) => p.id === photo.id
    );
    homeViewerIndex.value = index >= 0 ? index : 0;
    showHomePhotoViewer.value = true;
}

function closeHomePhotoViewer() {
    showHomePhotoViewer.value = false;
}

// 往期干饭图片查看器
const viewerPhotos = ref<{ url: string }[]>([]);
const viewerIndex = ref(0);

function openOrderPhotoViewer(photos: string[], index: number) {
    viewerPhotos.value = photos.map((url) => ({ url }));
    viewerIndex.value = index;
}

function closePhotoViewer() {
    viewerPhotos.value = [];
    viewerIndex.value = 0;
}

const isEmpty = computed(() => {
    return (
        !showcase.value.photos?.length &&
        !showcase.value.messages?.length &&
        !showcase.value.wishes?.length &&
        !showcase.value.recentMoods?.length &&
        !showcase.value.places?.length &&
        !showcase.value.anniversaries?.length &&
        !showcase.value.recentOrders?.length
    );
});

// 分离未完成和已完成的愿望（最多10个）
const pendingWishes = computed(() =>
    (showcase.value.wishes || [])
        .filter((w: any) => w.status !== "completed")
        .slice(0, 10)
);
const completedWishes = computed(() =>
    (showcase.value.wishes || [])
        .filter((w: any) => w.status === "completed")
        .slice(0, 10)
);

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

function formatDiaryDate(dateStr: string) {
    const date = new Date(dateStr);
    return date.toLocaleDateString("zh-CN", { month: "numeric", day: "numeric" });
}
</script>

<style scoped>
.section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 1rem;
    gap: 0.5rem;
}

@media (min-width: 400px) {
    .section-header {
        gap: 1rem;
    }
}

.section-title {
    margin: 0;
    min-width: 0;
    flex-shrink: 1;
}

/* 欢迎区域样式 */
.welcome-content {
    display: flex;
    align-items: flex-start;
    gap: 12px;
}

.welcome-gif-wrapper {
    flex-shrink: 0;
}

/* 移动端缩小 GIF */
@media (max-width: 480px) {
    .welcome-gif-wrapper :deep(.gif-inner) {
        width: 60px !important;
        height: 60px !important;
    }
}

/* 超小屏幕进一步缩小 GIF */
@media (max-width: 360px) {
    .welcome-gif-wrapper :deep(.gif-inner) {
        width: 50px !important;
        height: 50px !important;
    }
}

.welcome-info {
    flex: 1;
    min-width: 0;
    overflow: hidden;
}

.welcome-title {
    @apply text-lg font-bold mb-1;
    font-family: "Ma Shan Zheng", cursive;
    word-break: break-word;
}

@media (min-width: 400px) {
    .welcome-title {
        @apply text-xl;
    }
}

@media (min-width: 480px) {
    .welcome-title {
        @apply text-2xl;
    }
}

.welcome-days {
    @apply text-sm opacity-70;
}

.welcome-days .days-number {
    @apply text-lg font-bold mx-1;
    color: var(--text-pink);
}

@media (min-width: 480px) {
    .welcome-days .days-number {
        @apply text-xl;
    }
}

.welcome-subtitle {
    @apply text-sm mt-1 italic opacity-60;
}

/* 统计数据 - 底部一行 */
.stats-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 4px 6px;
    margin-top: 12px;
    padding-top: 12px;
    border-top: 2px dashed rgba(0, 0, 0, 0.08);
    font-size: 11px;
    color: var(--text-secondary);
}

@media (min-width: 400px) {
    .stats-row {
        font-size: 12px;
        gap: 6px;
    }
}

.stat-dot {
    color: var(--tape-pink);
    font-weight: bold;
}

.stat-item {
    white-space: nowrap;
}

.stat-item b {
    color: var(--text-pink);
    font-weight: 600;
}

/* 拍立得照片 - 横向滚动 */
.polaroid-scroll-wrapper {
    position: relative;
    margin: 0 -16px;
}

/* 两侧渐变遮罩 */
.polaroid-scroll-wrapper::before,
.polaroid-scroll-wrapper::after {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    width: 30px;
    z-index: 5;
    pointer-events: none;
}

.polaroid-scroll-wrapper::before {
    left: 0;
    background: linear-gradient(to right, #f5ede3 0%, transparent 100%);
}

.polaroid-scroll-wrapper::after {
    right: 0;
    background: linear-gradient(to left, #f5ede3 0%, transparent 100%);
}

.polaroid-scroll {
    overflow-x: auto;
    overflow-y: visible;
    padding: 16px 0 24px;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: thin;
    scrollbar-color: rgba(255, 182, 193, 0.5) transparent;
}

.polaroid-scroll::-webkit-scrollbar {
    height: 6px;
}

.polaroid-scroll::-webkit-scrollbar-track {
    background: rgba(255, 182, 193, 0.15);
    border-radius: 3px;
    margin: 0 24px;
}

.polaroid-scroll::-webkit-scrollbar-thumb {
    background: rgba(255, 182, 193, 0.5);
    border-radius: 3px;
}

.polaroid-scroll::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 182, 193, 0.8);
}

.polaroid-scroll-inner {
    display: flex;
    gap: 12px;
    padding: 0 16px;
    padding-right: 32px;
}

@media (min-width: 400px) {
    .polaroid-scroll-inner {
        gap: 16px;
        padding: 0 20px;
        padding-right: 36px;
    }
}

@media (min-width: 480px) {
    .polaroid-scroll-inner {
        gap: 20px;
        padding: 0 24px;
        padding-right: 40px;
    }
}

.polaroid-item {
    flex-shrink: 0;
    width: 110px;
}

/* 固定 3:4 宽高比 */
.polaroid-item :deep(.polaroid-frame) {
    width: 100%;
}

.polaroid-item :deep(.polaroid-image-wrapper) {
    aspect-ratio: 3 / 4;
    overflow: hidden;
}

.polaroid-item :deep(.polaroid-image) {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

@media (min-width: 400px) {
    .polaroid-item {
        width: 130px;
    }
}

@media (min-width: 480px) {
    .polaroid-item {
        width: 150px;
    }
}

@media (min-width: 768px) {
    .polaroid-item {
        width: 180px;
    }
    .polaroid-scroll-inner {
        gap: 24px;
    }
}

/* 滚动箭头 - 仅PC显示 */
.scroll-arrow {
    display: none;
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.95);
    border: 2px solid var(--tape-pink);
    color: var(--text-pink);
    font-size: 24px;
    font-weight: bold;
    cursor: pointer;
    z-index: 10;
    transition: all 0.2s;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.scroll-arrow:hover {
    background: var(--sticker-pink);
    transform: translateY(-50%) scale(1.1);
}

.scroll-arrow-left {
    left: 4px;
}

.scroll-arrow-right {
    right: 4px;
}

@media (min-width: 768px) {
    .scroll-arrow {
        display: flex;
        align-items: center;
        justify-content: center;
    }
}

/* 移动端滑动提示 */
.scroll-hint {
    text-align: center;
    font-size: 12px;
    color: var(--text-secondary);
    opacity: 0.6;
    margin-top: 4px;
}

@media (min-width: 768px) {
    .scroll-hint {
        display: none;
    }
}

/* 愿望清单 - 双纸张风格 */
.wishes-section {
    @apply relative;
    padding: 20px 0 30px;
}

.papers-container {
    @apply flex flex-col md:flex-row items-stretch justify-center gap-4 md:gap-6;
}

.paper-wrapper {
    @apply relative flex-1;
    max-width: 100%;
}

@media (min-width: 768px) {
    .paper-wrapper {
        max-width: 50%;
    }
}

.pushpin {
    @apply absolute z-20;
    width: 18px;
    height: 18px;
    top: -5px;
    left: 50%;
    transform: translateX(-50%);
    border-radius: 50%;
    background: radial-gradient(
        circle at 30% 30%,
        #ff6b6b 0%,
        #ee5a5a 40%,
        #cc4444 100%
    );
    box-shadow:
        0 2px 4px rgba(0, 0, 0, 0.3),
        inset 0 -2px 4px rgba(0, 0, 0, 0.2),
        inset 0 2px 4px rgba(255, 255, 255, 0.3);
}

.pushpin::after {
    content: "";
    @apply absolute;
    width: 5px;
    height: 5px;
    top: 4px;
    left: 5px;
    border-radius: 50%;
    background: radial-gradient(
        circle at 50% 50%,
        rgba(255, 255, 255, 0.8) 0%,
        transparent 70%
    );
}

.paper {
    @apply relative overflow-hidden;
    background: linear-gradient(180deg, #fffef8 0%, #fff9e8 100%);
    border-radius: 2px;
    box-shadow:
        0 2px 4px rgba(0, 0, 0, 0.08),
        0 4px 8px rgba(0, 0, 0, 0.06),
        0 8px 16px rgba(0, 0, 0, 0.04);
    padding: 16px 20px;
}

.paper-left {
    transform: rotate(-1.5deg);
}

.paper-right {
    transform: rotate(1deg);
}

.paper-fold {
    @apply absolute;
    top: 0;
    right: 0;
    width: 20px;
    height: 20px;
    background: linear-gradient(135deg, transparent 50%, #f0e4d0 50%);
    box-shadow: -1px 1px 2px rgba(0, 0, 0, 0.08);
}

.paper-fold::before {
    content: "";
    @apply absolute;
    top: 0;
    right: 0;
    width: 20px;
    height: 20px;
    background: linear-gradient(135deg, var(--bg-kraft) 50%, transparent 50%);
}

.paper-header {
    @apply mb-2 pb-2;
    border-bottom: 1px dashed rgba(180, 150, 120, 0.3);
}

.paper-title {
    font-family: "Ma Shan Zheng", cursive;
    font-size: 18px;
    color: #8b7355;
}

.paper-body {
    @apply relative;
    padding-right: 4px;
}

/* 超过 6 条才显示滚动条 */
.paper-body.has-scroll {
    max-height: 200px;
    overflow-y: auto;
}

.paper-body::-webkit-scrollbar {
    width: 3px;
}

.paper-body::-webkit-scrollbar-track {
    background: rgba(180, 160, 140, 0.1);
    border-radius: 3px;
}

.paper-body::-webkit-scrollbar-thumb {
    background: rgba(180, 160, 140, 0.4);
    border-radius: 3px;
}

.paper-body::-webkit-scrollbar-thumb:hover {
    background: rgba(180, 160, 140, 0.6);
}

.paper-line-row {
    height: 28px;
    border-bottom: 1px solid rgba(180, 160, 140, 0.2);
    display: flex;
    align-items: center;
}

.paper-wish {
    @apply flex items-center gap-2 w-full;
    animation: write-in 0.4s ease-out backwards;
    animation-delay: var(--delay);
}

.wish-checkbox {
    @apply flex-shrink-0 w-4 h-4 rounded-sm border-2 flex items-center justify-center;
    border-color: rgba(139, 115, 85, 0.4);
    background: rgba(255, 255, 255, 0.5);
}

.wish-check {
    color: #4caf50;
    font-weight: bold;
    font-size: 11px;
}

.wish-text {
    @apply flex-1 truncate;
    font-family: "Ma Shan Zheng", cursive;
    font-size: 15px;
    color: #5d4e37;
}

.paper-wish.completed .wish-text {
    text-decoration: line-through;
    color: #a0a0a0;
}

.wish-star {
    @apply flex-shrink-0;
    font-size: 11px;
}

.pencil-horizontal {
    @apply flex items-center justify-center mt-3;
    transform: rotate(-3deg) scale(0.8);
}

@media (min-width: 400px) {
    .pencil-horizontal {
        @apply mt-4;
        transform: rotate(-3deg) scale(1);
    }
}

.pencil-eraser {
    width: 12px;
    height: 10px;
    background: linear-gradient(180deg, #e8a0a0 0%, #d08080 100%);
    border-radius: 2px 0 0 2px;
}

.pencil-band {
    width: 6px;
    height: 10px;
    background: linear-gradient(180deg, #c0c0c0 0%, #888888 50%, #c0c0c0 100%);
}

.pencil-main {
    @apply relative;
    width: 100px;
    height: 10px;
}

.pencil-body-h {
    width: 100%;
    height: 100%;
    background: linear-gradient(180deg, #ffe066 0%, #ffd93d 50%, #ffcc00 100%);
}

.pencil-stripe-h {
    @apply absolute;
    top: 2px;
    left: 0;
    width: 100%;
    height: 2px;
    background: linear-gradient(90deg, #2d5016 0%, #4a7c23 50%, #2d5016 100%);
}

.pencil-tip-h {
    width: 16px;
    height: 10px;
    background: linear-gradient(180deg, #e8c097 0%, #d4a574 50%, #c09060 100%);
    clip-path: polygon(0 0, 0 100%, 100% 50%);
}

.pencil-point-h {
    width: 5px;
    height: 4px;
    background: #2a2a2a;
    clip-path: polygon(0 0, 0 100%, 100% 50%);
    margin-left: -6px;
    align-self: center;
}

@keyframes write-in {
    from {
        opacity: 0;
        transform: translateX(-10px);
    }
    to {
        opacity: 1;
        transform: translateX(0);
    }
}

@media (max-width: 767px) {
    .papers-container {
        @apply flex-col items-stretch gap-3;
    }

    .paper-wrapper {
        max-width: 100%;
    }

    .paper {
        min-height: 150px;
        padding: 12px 16px;
    }

    .paper-body {
        max-height: 140px;
    }

    .paper-left,
    .paper-right {
        transform: rotate(0deg);
    }

    .paper-line-row {
        height: 24px;
    }

    .wish-text {
        font-size: 13px;
    }
}

@media (max-width: 400px) {
    .papers-container {
        @apply gap-2;
    }

    .paper {
        min-height: 130px;
        padding: 10px 12px;
    }

    .paper-body {
        max-height: 120px;
    }

    .paper-title {
        font-size: 16px;
    }

    .paper-line-row {
        height: 22px;
    }

    .wish-text {
        font-size: 12px;
    }
}

/* 日记目录样式 */
.diary-catalog-card {
    @apply p-0 overflow-hidden;
}

.diary-catalog {
    @apply p-4;
}

.catalog-header {
    @apply flex items-center justify-center gap-2 mb-4 pb-3;
    border-bottom: 2px dashed var(--tape-yellow);
}

.catalog-icon {
    @apply text-2xl;
}

.catalog-title {
    font-family: "Ma Shan Zheng", cursive;
    font-size: 1.3rem;
    color: var(--text-primary);
    letter-spacing: 0.5em;
}

.diary-catalog .catalog-list {
    @apply flex flex-col;
}

.diary-catalog .catalog-item {
    @apply flex items-center py-2 px-2 rounded-lg transition-all;
    font-size: 0.9rem;
}

.diary-catalog .catalog-item:hover {
    background: rgba(255, 200, 100, 0.2);
}

.diary-catalog .item-index {
    @apply flex-shrink-0 w-6 text-center font-mono;
    color: var(--text-light);
    font-size: 0.75rem;
}

.diary-catalog .item-dots {
    @apply flex-shrink-0 mx-2 overflow-hidden;
    color: var(--text-light);
    opacity: 0.4;
    letter-spacing: 2px;
    max-width: 60px;
}

.diary-catalog .item-title {
    @apply flex-1 truncate font-medium;
    color: var(--text-primary);
}

.diary-catalog .item-category {
    @apply flex-shrink-0 mx-2;
    font-size: 0.85rem;
}

.diary-catalog .item-date {
    @apply flex-shrink-0 text-xs;
    color: var(--text-light);
}

@media (max-width: 640px) {
    .diary-catalog .item-dots {
        display: none;
    }
    
    .diary-catalog .catalog-item {
        font-size: 0.85rem;
        @apply py-1.5 px-1;
    }
}

@media (max-width: 400px) {
    .diary-catalog {
        @apply p-3;
    }
    
    .catalog-header {
        @apply mb-3 pb-2;
    }
    
    .catalog-icon {
        @apply text-xl;
    }
    
    .catalog-title {
        font-size: 1.1rem;
        letter-spacing: 0.3em;
    }
    
    .diary-catalog .catalog-item {
        font-size: 0.8rem;
        @apply py-1.5 px-1;
    }
    
    .diary-catalog .item-index {
        @apply w-5;
        font-size: 0.65rem;
    }
    
    .diary-catalog .item-date {
        font-size: 0.65rem;
    }
}

/* 心情网格 */
.moods-grid {
    display: grid;
    gap: 0.5rem;
    /* 超小屏幕双列 */
    grid-template-columns: repeat(2, 1fr);
}

@media (min-width: 400px) {
    .moods-grid {
        gap: 0.75rem;
    }
}

/* 中等屏幕自适应 */
@media (min-width: 480px) {
    .moods-grid {
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    }
}

.mood-card {
    @apply p-2 text-center;
    width: 100%;
    max-width: none;
}

@media (min-width: 400px) {
    .mood-card {
        @apply p-3;
    }
}

.mood-emoji {
    @apply text-2xl mb-1;
}

@media (min-width: 400px) {
    .mood-emoji {
        @apply text-3xl mb-2;
    }
}

.mood-text {
    @apply mb-2 line-clamp-2;
    font-size: 12px;
    color: var(--text-primary);
}

@media (min-width: 400px) {
    .mood-text {
        @apply text-sm;
    }
}

.mood-footer {
    @apply flex items-center justify-center gap-1.5;
    font-size: 10px;
    color: var(--text-light);
}

@media (min-width: 400px) {
    .mood-footer {
        @apply gap-2 text-xs;
    }
}

.mood-avatar {
    @apply w-4 h-4 rounded-full;
}

@media (min-width: 400px) {
    .mood-avatar {
        @apply w-5 h-5;
    }
}

/* 往期干饭 */
.orders-grid {
    display: grid;
    gap: 1rem;
    /* 移动端单列 */
    grid-template-columns: 1fr;
}

/* 中等屏幕双列 */
@media (min-width: 640px) {
    .orders-grid {
        grid-template-columns: repeat(2, 1fr);
    }
}

/* 大屏幕自适应 */
@media (min-width: 1024px) {
    .orders-grid {
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    }
}

.order-card {
    @apply p-3;
    width: 100%;
    min-width: 0; /* 防止内容溢出 */
}

@media (min-width: 480px) {
    .order-card {
        @apply p-4;
    }
}

.order-main {
    @apply flex flex-col gap-3;
}

/* 大屏幕三列时使用水平布局 */
@media (min-width: 1200px) {
    .order-main {
        @apply flex-row;
    }
}

.order-content {
    @apply flex-1 min-w-0;
}

.order-header {
    @apply mb-2;
}

.order-date {
    @apply font-bold text-sm;
    color: var(--text-primary);
}

.order-items {
    @apply flex flex-wrap gap-1 mb-2;
}

.order-item-tag {
    @apply px-1.5 py-0.5 rounded-full;
    font-size: 10px;
    background: rgba(255, 255, 255, 0.6);
}

@media (min-width: 400px) {
    .order-item-tag {
        @apply px-2 py-1 text-xs;
    }
}

.order-more {
    @apply px-1.5 py-0.5 rounded-full;
    font-size: 10px;
    background: rgba(255, 255, 255, 0.4);
}

@media (min-width: 400px) {
    .order-more {
        @apply px-2 py-1 text-xs;
    }
}

/* 大厨信息 */
.order-chef {
    @apply flex items-center gap-2 flex-shrink-0 flex-wrap;
    padding-top: 8px;
    border-top: 1px dashed rgba(0, 0, 0, 0.1);
}

/* 只在大屏幕3列布局时，大厨信息竖向显示在右侧 */
@media (min-width: 1200px) {
    .order-chef {
        @apply flex-col items-center text-center flex-nowrap;
        width: 70px;
        padding-top: 0;
        border-top: none;
    }
}

.chef-gif {
    @apply w-8 h-8 rounded-lg object-cover;
    background: rgba(255, 255, 255, 0.5);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    flex-shrink: 0;
}

@media (min-width: 400px) {
    .chef-gif {
        @apply w-10 h-10;
    }
}

@media (min-width: 1200px) {
    .chef-gif {
        @apply w-14 h-14 rounded-xl mb-1;
    }
}

.chef-badge {
    @apply px-1.5 py-0.5 rounded-full flex-shrink-0;
    background: var(--sticker-mint);
    color: #2d5016;
    font-size: 9px;
}

@media (min-width: 400px) {
    .chef-badge {
        font-size: 10px;
    }
}

@media (min-width: 1200px) {
    .chef-badge {
        @apply mb-0.5;
    }
}

.chef-name {
    @apply text-xs font-bold truncate;
    color: var(--text-primary);
    max-width: 80px;
}

@media (min-width: 400px) {
    .chef-name {
        max-width: 100px;
    }
}

@media (min-width: 1200px) {
    .chef-name {
        max-width: none;
    }
}

/* 评价详情 - 评论风格 */
.order-review-box {
    @apply p-2 rounded-lg mt-2;
    background: rgba(255, 255, 255, 0.5);
    border-left: 2px solid var(--sticker-pink);
}

.review-header {
    @apply flex items-start justify-between gap-x-2 gap-y-1 mb-1 flex-wrap;
}

@media (min-width: 400px) {
    .review-header {
        @apply items-center;
    }
}

.review-info {
    @apply flex items-center gap-1.5 flex-shrink-0;
}

@media (min-width: 400px) {
    .review-info {
        @apply gap-2;
    }
}

.review-avatar {
    @apply w-5 h-5 rounded-full object-cover flex-shrink-0;
}

@media (min-width: 400px) {
    .review-avatar {
        @apply w-6 h-6;
    }
}

.review-author {
    @apply font-medium;
    font-size: 10px;
    color: var(--text-primary);
    white-space: nowrap;
}

@media (min-width: 400px) {
    .review-author {
        @apply text-xs;
    }
}

.review-rating {
    @apply flex-shrink-0;
    font-size: 10px;
    white-space: nowrap;
}

@media (min-width: 400px) {
    .review-rating {
        @apply text-xs;
    }
}

.review-content {
    @apply italic mb-1;
    font-size: 10px;
    color: var(--text-secondary);
}

@media (min-width: 400px) {
    .review-content {
        @apply text-xs;
    }
}

/* 晒图 */
.review-photos {
    @apply flex flex-wrap gap-1 mt-1;
}

.review-photo {
    @apply w-10 h-10 rounded-md object-cover cursor-pointer transition-transform;
}

.review-photo:hover {
    transform: scale(1.1);
    z-index: 1;
}

.review-photos-more {
    @apply w-10 h-10 rounded-md flex items-center justify-center text-xs;
    background: rgba(255, 255, 255, 0.5);
    color: var(--text-light);
}

.see-more-btn {
    @apply inline-block px-3 py-1 rounded-full transition-all flex-shrink-0;
    font-size: 12px;
    color: var(--text-pink);
    background: var(--sticker-pink);
    white-space: nowrap;
}

@media (min-width: 400px) {
    .see-more-btn {
        @apply text-sm px-4 py-1.5;
    }
}

.see-more-btn:hover {
    transform: translateX(4px);
}

.empty-section {
    @apply text-center py-10;
}

.empty-text {
    @apply text-lg my-6;
    color: var(--text-secondary);
}

/* 想去的地方 */
.places-grid {
    display: grid;
    gap: 0.5rem;
    /* 超小屏幕双列 */
    grid-template-columns: repeat(2, 1fr);
}

@media (min-width: 400px) {
    .places-grid {
        gap: 0.75rem;
    }
}

/* 中等屏幕自适应 */
@media (min-width: 480px) {
    .places-grid {
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    }
}

.place-card {
    @apply block overflow-hidden transition-all duration-300;
    width: 100%;
    max-width: none;
    background: var(--bg-paper);
    border-radius: 4px;
    box-shadow: var(--shadow-sticker);
    transform: rotate(var(--rotation, 0deg));
}

.place-card:hover {
    transform: rotate(0deg) translateY(-4px) scale(1.02);
    box-shadow: var(--shadow-sticker-hover);
}

.place-cover {
    @apply relative bg-cover bg-center;
    height: 70px;
    background-color: var(--sticker-blue);
}

@media (min-width: 400px) {
    .place-cover {
        height: 80px;
    }
}

.place-placeholder {
    @apply absolute inset-0 flex items-center justify-center text-3xl;
}

@media (min-width: 400px) {
    .place-placeholder {
        @apply text-4xl;
    }
}

.place-badge {
    @apply absolute top-1 right-1 px-1.5 py-0.5 rounded-full;
    font-size: 9px;
    background: rgba(255, 255, 255, 0.9);
}

@media (min-width: 400px) {
    .place-badge {
        @apply top-2 right-2 text-xs px-2;
    }
}

.place-badge.visited {
    background: var(--sticker-green);
    color: #2d5016;
}

.place-badge.planning {
    background: var(--sticker-yellow);
    color: #8b4513;
}

.place-info {
    @apply p-2;
}

@media (min-width: 400px) {
    .place-info {
        @apply p-3;
    }
}

.place-name {
    @apply font-bold truncate;
    font-size: 12px;
    color: var(--text-primary);
}

@media (min-width: 400px) {
    .place-name {
        @apply text-sm;
    }
}

.place-desc {
    @apply mt-1 truncate;
    font-size: 10px;
    color: var(--text-light);
}

@media (min-width: 400px) {
    .place-desc {
        @apply text-xs;
    }
}

/* 纪念日 */
.anniversary-grid {
    display: grid;
    gap: 0.5rem;
    /* 超小屏幕双列 */
    grid-template-columns: repeat(2, 1fr);
}

@media (min-width: 400px) {
    .anniversary-grid {
        gap: 0.75rem;
    }
}

/* 中等屏幕自适应 */
@media (min-width: 480px) {
    .anniversary-grid {
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    }
}

.anniversary-card {
    @apply p-2 text-center;
    width: 100%;
    max-width: none;
}

@media (min-width: 400px) {
    .anniversary-card {
        @apply p-3;
    }
}

.anniversary-icon {
    @apply text-2xl mb-1;
}

@media (min-width: 400px) {
    .anniversary-icon {
        @apply text-3xl mb-2;
    }
}

.anniversary-name {
    @apply font-bold mb-1 truncate;
    font-size: 12px;
    color: var(--text-primary);
}

@media (min-width: 400px) {
    .anniversary-name {
        @apply text-sm;
    }
}

.anniversary-date {
    @apply mb-2;
    font-size: 10px;
    color: var(--text-light);
}

@media (min-width: 400px) {
    .anniversary-date {
        @apply text-xs;
    }
}

.anniversary-countdown {
    @apply px-1.5 py-0.5 rounded-full inline-block;
    font-size: 10px;
    background: rgba(255, 255, 255, 0.6);
    color: var(--text-secondary);
}

@media (min-width: 400px) {
    .anniversary-countdown {
        @apply text-xs px-2 py-1;
    }
}

.anniversary-countdown.is-today {
    background: var(--sticker-pink);
    color: var(--text-pink);
    animation: pulse 2s infinite;
}

@keyframes pulse {
    0%,
    100% {
        transform: scale(1);
    }
    50% {
        transform: scale(1.05);
    }
}
</style>
