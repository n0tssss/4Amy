<template>
    <nav class="dock-nav">
        <div class="dock-container">
            <!-- 和纸胶带装饰 -->
            <div class="dock-tape dock-tape-left"></div>
            <div class="dock-tape dock-tape-right"></div>

            <div class="dock-items">
                <!-- 主要导航项 -->
                <NuxtLink v-for="item in mainNavItems" :key="item.path" :to="item.path" class="dock-item"
                    :class="{ active: isActive(item.path) }">
                    <span class="dock-icon">{{ item.icon }}</span>
                    <span class="dock-label">{{ item.label }}</span>
                </NuxtLink>

                <!-- 电脑/平板：直接展示更多导航项 -->
                <NuxtLink v-for="item in moreNavItems" :key="item.path" :to="item.path"
                    class="dock-item dock-item-extra" :class="{ active: isActive(item.path) }">
                    <span class="dock-icon">{{ item.icon }}</span>
                    <span class="dock-label">{{ item.label }}</span>
                </NuxtLink>

                <!-- 手机：更多菜单 -->
                <div class="more-menu-wrapper more-btn">
                    <button @click.stop="toggleMoreMenu" class="dock-item" :class="{ active: isMoreActive }">
                        <span class="dock-icon">📋</span>
                        <span class="dock-label">更多</span>
                    </button>

                    <Transition name="menu-pop">
                        <div v-if="showMoreMenu" class="more-menu" @click.stop>
                            <NuxtLink v-for="item in moreNavItems" :key="'more-' + item.path" :to="item.path"
                                class="more-menu-item" :class="{ active: isActive(item.path) }"
                                @click="showMoreMenu = false">
                                <span>{{ item.icon }}</span>
                                <span>{{ item.label }}</span>
                            </NuxtLink>
                        </div>
                    </Transition>
                </div>

                <!-- 用户入口 -->
                <template v-if="isLoggedIn">
                    <div class="user-menu-wrapper">
                        <button @click.stop="toggleUserMenu" class="dock-item user-item">
                            <img :src="user?.avatar || defaultAvatar" alt="头像" class="dock-avatar" />
                            <span class="dock-label">{{
                                user?.nickname || "我"
                            }}</span>
                        </button>

                        <!-- 用户菜单 - 悬浮窗样式 -->
                        <Transition name="menu-pop">
                            <div v-if="showUserMenu" class="user-menu" @click.stop>
                                <div class="user-menu-header">
                                    <img :src="user?.avatar || defaultAvatar" alt="头像" class="user-menu-avatar" />
                                    <div>
                                        <p class="font-bold">
                                            {{ user?.nickname }}
                                        </p>
                                        <p class="text-sm opacity-70">
                                            {{ user?.username }}
                                        </p>
                                    </div>
                                </div>
                                <div class="user-menu-divider"></div>
                                <NuxtLink to="/admin" class="user-menu-item" @click="showUserMenu = false">
                                    <span>🏠</span>
                                    <span>后台</span>
                                </NuxtLink>
                                <NuxtLink to="/settings" class="user-menu-item" @click="showUserMenu = false">
                                    <span>⚙️</span>
                                    <span>设置</span>
                                </NuxtLink>
                                <button @click="handleLogout" class="user-menu-item text-red-400">
                                    <span>👋</span>
                                    <span>退出登录</span>
                                </button>
                            </div>
                        </Transition>
                    </div>
                </template>
                <template v-else>
                    <NuxtLink to="/login" class="dock-item">
                        <span class="dock-icon">🔐</span>
                        <span class="dock-label">登录</span>
                    </NuxtLink>
                </template>
            </div>
        </div>
    </nav>
</template>

<script setup lang="ts">
const route = useRoute();
const { isLoggedIn, user, logout } = useAuth();
const { avatar } = useStickers();
const toast = useToast();

const defaultAvatar = avatar.golden;
const showUserMenu = ref(false);
const showMoreMenu = ref(false);

// 主要导航项（始终显示在 dock 栏）
const mainNavItems = [
    { path: "/", icon: "🏠", label: "首页" },
    { path: "/gallery", icon: "📷", label: "相册" },
    { path: "/kitchen", icon: "🍳", label: "厨房" },
    { path: "/messages", icon: "💌", label: "留言" }
];

// 更多菜单中的导航项（全部公开）
const moreNavItems = [
    { path: "/diary", icon: "📖", label: "日记" },
    { path: "/mood", icon: "💭", label: "心情" },
    { path: "/todo/places", icon: "📍", label: "想去哪" },
    { path: "/todo/wishes", icon: "⭐", label: "待办" },
    { path: "/todo/bucket", icon: "✅", label: "小事" },
    { path: "/announcements", icon: "📢", label: "公告" }
];

// 判断"更多"菜单中是否有激活项
const isMoreActive = computed(() => {
    return moreNavItems.some((item) => isActive(item.path));
});

function isActive(path: string) {
    if (path === "/") {
        return route.path === "/";
    }
    return route.path.startsWith(path);
}

// 切换菜单时关闭另一个
function toggleMoreMenu() {
    showUserMenu.value = false;
    showMoreMenu.value = !showMoreMenu.value;
}

function toggleUserMenu() {
    showMoreMenu.value = false;
    showUserMenu.value = !showUserMenu.value;
}

async function handleLogout() {
    await logout();
    showUserMenu.value = false;
    toast.success("已退出登录，下次见~");
}

// 点击外部关闭菜单
onMounted(() => {
    const handleClickOutside = () => {
        showUserMenu.value = false;
        showMoreMenu.value = false;
    };
    document.addEventListener("click", handleClickOutside);
    onUnmounted(() => {
        document.removeEventListener("click", handleClickOutside);
    });
});
</script>

<style scoped>
.dock-nav {
    @apply fixed bottom-4 left-1/2 -translate-x-1/2 z-40;
}

.dock-container {
    @apply relative px-2 py-2;
    background: rgba(255, 255, 255, 0.95);
    border: 3px solid var(--tape-pink);
    border-radius: 25px;
    box-shadow: 0 8px 32px rgba(93, 78, 55, 0.15);
}

@media (min-width: 400px) {
    .dock-container {
        @apply px-3;
    }
}

/* 和纸胶带装饰 */
.dock-tape {
    @apply absolute -top-3 w-12 h-5;
    background: var(--tape-mint);
    z-index: 10;
}

.dock-tape-left {
    left: 20px;
    transform: rotate(-8deg);
}

.dock-tape-right {
    right: 20px;
    transform: rotate(5deg);
}

.dock-tape::before,
.dock-tape::after {
    content: "";
    @apply absolute top-0 bottom-0 w-1;
    background: inherit;
    filter: brightness(0.95);
}

.dock-tape::before {
    left: -2px;
    clip-path: polygon(100% 0, 100% 100%, 0 85%, 0 15%);
}

.dock-tape::after {
    right: -2px;
    clip-path: polygon(0 0, 0 100%, 100% 85%, 100% 15%);
}

.dock-items {
    @apply flex items-center gap-0.5;
}

@media (min-width: 400px) {
    .dock-items {
        @apply gap-1;
    }
}

/* 响应式控制：电脑/平板直接显示，手机隐藏 */
.dock-item.dock-item-extra {
    display: none !important;
}

@media (min-width: 768px) {
    .dock-item.dock-item-extra {
        display: flex !important;
    }
}

/* 响应式控制：手机显示更多按钮，电脑/平板隐藏 */
@media (min-width: 768px) {
    .more-btn {
        display: none !important;
    }
}

.dock-item {
    @apply flex flex-col items-center justify-center px-2 py-2 rounded-xl transition-all duration-300;
    min-width: 48px;
    color: var(--text-secondary);
}

@media (min-width: 400px) {
    .dock-item {
        @apply px-3;
        min-width: 52px;
    }
}

.dock-item:hover {
    background: var(--sticker-pink);
    transform: translateY(-2px);
}

.dock-item.active {
    background: var(--sticker-pink);
    color: var(--text-primary);
}

.dock-item.active .dock-icon {
    transform: scale(1.2);
}

.dock-icon {
    @apply text-xl transition-transform duration-300;
}

.dock-label {
    @apply text-xs mt-0.5 font-medium whitespace-nowrap;
}

.dock-avatar {
    @apply w-7 h-7 rounded-full border-2 border-pink-200 object-cover;
}

/* 更多菜单容器 */
.more-menu-wrapper {
    @apply relative;
}

/* 更多菜单 - 悬浮窗样式 */
.more-menu {
    @apply absolute bottom-full left-1/2 -translate-x-1/2 mb-3 p-2 min-w-[120px];
    background: rgba(255, 255, 255, 0.98);
    border: 3px solid var(--tape-pink);
    border-radius: 16px;
    box-shadow: 0 8px 32px rgba(93, 78, 55, 0.2);
}

/* 小三角指示器 */
.more-menu::after {
    content: "";
    @apply absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4;
    background: rgba(255, 255, 255, 0.98);
    border-right: 3px solid var(--tape-pink);
    border-bottom: 3px solid var(--tape-pink);
    transform: translateX(-50%) rotate(45deg);
}

.more-menu-item {
    @apply flex items-center gap-3 w-full px-3 py-2 rounded-lg transition-all text-sm;
    color: var(--text-primary);
}

.more-menu-item:hover {
    background: var(--sticker-pink);
}

.more-menu-item.active {
    background: var(--sticker-pink);
    font-weight: 600;
}

/* 用户菜单容器 */
.user-menu-wrapper {
    @apply relative;
}

.user-item {
    @apply relative;
}

/* 用户菜单 - 悬浮窗样式 */
.user-menu {
    @apply absolute bottom-full right-0 mb-3 p-4 min-w-[180px];
    background: rgba(255, 255, 255, 0.98);
    border: 3px solid var(--tape-pink);
    border-radius: 16px;
    box-shadow: 0 8px 32px rgba(93, 78, 55, 0.2);
}

/* 小三角指示器 */
.user-menu::after {
    content: "";
    @apply absolute -bottom-2 right-6 w-4 h-4;
    background: rgba(255, 255, 255, 0.98);
    border-right: 3px solid var(--tape-pink);
    border-bottom: 3px solid var(--tape-pink);
    transform: rotate(45deg);
}

.user-menu-header {
    @apply flex items-center gap-3 mb-3;
}

.user-menu-avatar {
    @apply w-10 h-10 rounded-full border-2 border-pink-200;
}

.user-menu-divider {
    @apply h-px my-2;
    background: linear-gradient(90deg,
            transparent,
            var(--tape-pink),
            transparent);
}

.user-menu-item {
    @apply flex items-center gap-3 w-full px-3 py-2 rounded-lg transition-all text-sm;
    color: var(--text-primary);
}

.user-menu-item:hover {
    background: var(--sticker-pink);
}

/* 弹出动画 - 更多菜单（居中） */
.more-menu.menu-pop-enter-active {
    animation: menu-pop-center 0.2s ease-out;
}

/* 弹出动画 - 用户菜单（右对齐） */
.user-menu.menu-pop-enter-active {
    animation: menu-pop-right 0.2s ease-out;
}

.menu-pop-leave-active {
    /* 快速消失，避免导航时错位 */
    transition: opacity 0.05s ease-out;
}

.menu-pop-leave-to {
    opacity: 0;
}

@keyframes menu-pop-center {
    0% {
        opacity: 0;
        transform: translateX(-50%) translateY(8px) scale(0.95);
    }

    100% {
        opacity: 1;
        transform: translateX(-50%) translateY(0) scale(1);
    }
}

@keyframes menu-pop-right {
    0% {
        opacity: 0;
        transform: translateY(8px) scale(0.95);
    }

    100% {
        opacity: 1;
        transform: translateY(0) scale(1);
    }
}
</style>
