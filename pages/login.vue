<template>
    <div class="login-page">
        <!-- 背景 -->
        <div class="page-bg"></div>
        <div class="page-bg-image">
            <img :src="currentWallpaper" alt="背景" />
        </div>

        <!-- 浮动装饰 -->
        <FloatingDecos />

        <!-- 返回按钮 -->
        <button @click="goBack" class="login-back-btn">
            <div class="login-back-btn-inner">←</div>
        </button>

        <!-- 登录卡片 - 居中 -->
        <div class="login-content">
            <StickerCard
                color="pink"
                :rotation="0"
                tape
                tape-color="mint"
                class="login-card"
            >
                <!-- 网站标题 -->
                <div class="text-center mb-5 sm:mb-8">
                    <h1 class="site-title">
                        {{ settings.site_title || "小金毛与小白" }}
                    </h1>
                    <p class="site-subtitle">
                        {{ settings.site_description || "我们的专属小窝" }} 🏠
                    </p>
                </div>

                <!-- 登录表单 -->
                <form @submit.prevent="handleLogin" class="space-y-3 sm:space-y-4 mb-4 sm:mb-6">
                    <div class="form-item">
                        <input
                            v-model="username"
                            type="text"
                            placeholder="用户名"
                            class="input-sticker"
                            required
                        />
                    </div>

                    <div class="form-item">
                        <input
                            ref="passwordInput"
                            v-model="password"
                            type="password"
                            placeholder="密码"
                            class="input-sticker"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        :disabled="isLoading"
                        class="btn-primary w-full"
                    >
                        <span v-if="isLoading" class="loading-spinner"></span>
                        <span>{{
                            isLoading ? "登录中..." : "进入小窝 🐾"
                        }}</span>
                    </button>
                </form>

                <!-- 分隔线 -->
                <div class="divider">
                    <span>快捷登录</span>
                </div>

                <!-- 快速登录头像 -->
                <div class="quick-login-area">
                    <button
                        type="button"
                        @click="quickLogin('小金毛')"
                        class="quick-login-btn"
                        :class="{ selected: username === '小金毛' }"
                    >
                        <GifSticker
                            :src="settings.gif_welcome_golden"
                            size="sm"
                            :rotation="0"
                            :ribbon="false"
                            :float="false"
                        />
                        <span class="quick-login-name">小金毛</span>
                    </button>
                    <button
                        type="button"
                        @click="quickLogin('小白')"
                        class="quick-login-btn"
                        :class="{ selected: username === '小白' }"
                    >
                        <GifSticker
                            :src="settings.gif_welcome_white"
                            size="sm"
                            :rotation="0"
                            :ribbon="false"
                            :float="false"
                        />
                        <span class="quick-login-name">小白</span>
                    </button>
                </div>

                <!-- 错误提示 -->
                <Transition name="fade">
                    <div v-if="errorMsg" class="error-msg">
                        {{ errorMsg }}
                    </div>
                </Transition>
            </StickerCard>
        </div>

        <!-- Dock 导航栏 -->
        <ClientOnly>
            <DockNav />
        </ClientOnly>
        <ClientOnly>
            <AppToast />
        </ClientOnly>
    </div>
</template>

<script setup lang="ts">
definePageMeta({
    layout: false,
    middleware: ["guest"]
});

// SEO
useSeo({
    title: '登录',
    description: '登录小金毛与小白的专属小窝',
    keywords: ['登录']
});

const router = useRouter();
const { settings } = useSettings();
const { login } = useAuth();
const toast = useToast();

const username = ref("");
const password = ref("");
const isLoading = ref(false);
const errorMsg = ref("");
const passwordInput = ref<HTMLInputElement | null>(null);

// 返回上一页
function goBack() {
    if (window.history.length > 1) {
        router.back();
    } else {
        router.push("/");
    }
}

function quickLogin(name: string) {
    username.value = name;
    nextTick(() => {
        passwordInput.value?.focus();
    });
}

// 根据月份选择壁纸
const month = new Date().getMonth() + 1;
const seasonMap: Record<number, string> = {
    1: "冬天",
    2: "冬天",
    3: "春天",
    4: "春天",
    5: "春天",
    6: "夏天",
    7: "夏天",
    8: "夏天",
    9: "秋天",
    10: "秋天",
    11: "秋天",
    12: "冬天"
};
const currentWallpaper = `/wallpaper/四季/${seasonMap[month]}.jpg`;

async function handleLogin() {
    if (!username.value || !password.value) {
        errorMsg.value = "请输入用户名和密码";
        return;
    }

    isLoading.value = true;
    errorMsg.value = "";

    try {
        await login(username.value, password.value);
        toast.success("欢迎回来！");
    } catch (e: any) {
        errorMsg.value = e.message || "登录失败，请检查用户名和密码";
    } finally {
        isLoading.value = false;
    }
}
</script>

<style scoped>
.login-page {
    @apply relative min-h-screen w-screen overflow-hidden;
    background: var(--bg-kraft);
}

.page-bg {
    @apply absolute inset-0;
    background: linear-gradient(
        135deg,
        var(--bg-kraft) 0%,
        var(--bg-cream) 100%
    );
    opacity: 0.5;
}

.page-bg-image {
    @apply absolute inset-0;
}

.page-bg-image img {
    @apply w-full h-full object-cover;
    filter: saturate(0.9) brightness(1.05);
}

.page-bg-image::after {
    content: "";
    @apply absolute inset-0;
    background: linear-gradient(
        180deg,
        rgba(255, 248, 240, 0.2) 0%,
        rgba(255, 248, 240, 0.1) 50%,
        rgba(255, 248, 240, 0.3) 100%
    );
}

.login-content {
    @apply relative z-10 min-h-screen flex items-center justify-center p-4 sm:p-6;
}

.login-card {
    @apply w-full max-w-sm p-5 sm:p-8;
}

.site-title {
    @apply text-2xl sm:text-3xl font-bold mb-1.5 sm:mb-2;
    font-family: var(--font-handwriting);
    color: var(--text-primary);
}

.site-subtitle {
    @apply text-sm;
    color: var(--text-secondary);
}

.divider {
    @apply flex items-center gap-3 sm:gap-4 my-4 sm:my-6;
}

.divider::before,
.divider::after {
    content: "";
    @apply flex-1 h-px;
    background: linear-gradient(
        90deg,
        transparent,
        var(--tape-pink),
        transparent
    );
}

.divider span {
    @apply text-sm px-2;
    color: var(--text-secondary);
    font-family: var(--font-handwriting);
}

.quick-login-area {
    @apply flex justify-center gap-4 sm:gap-8;
}

.quick-login-btn {
    @apply flex flex-col items-center gap-1.5 sm:gap-2 p-2 sm:p-3 rounded-xl sm:rounded-2xl transition-all duration-300 cursor-pointer;
    background: rgba(255, 255, 255, 0.5);
    border: 2px solid transparent;
}

@media (min-width: 640px) {
    .quick-login-btn {
        border-width: 3px;
    }
}

.quick-login-btn:hover {
    transform: scale(1.08) rotate(-2deg);
    background: rgba(255, 255, 255, 0.8);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
}

.quick-login-btn.selected {
    border-color: var(--tape-pink);
    background: var(--sticker-pink);
    transform: scale(1.05);
}

.quick-login-name {
    @apply text-sm font-medium;
    font-family: var(--font-handwriting);
    color: var(--text-primary);
}

.loading-spinner {
    @apply w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2;
}

.error-msg {
    @apply mt-3 sm:mt-4 text-center text-xs sm:text-sm p-2.5 sm:p-3 rounded-lg sm:rounded-xl;
    background: #fff0f0;
    border: 2px solid #ffb4b4;
    color: #d64545;
}
</style>
