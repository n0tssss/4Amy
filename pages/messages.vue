<template>
    <PageLayout
        title="留言板"
        subtitle="给 TA 留下爱的痕迹"
        icon="💌"
        color="pink"
        tape-color="blue"
    >

        <!-- 发送留言 - 登录用户 -->
        <StickerCard
            v-if="isLoggedIn"
            color="yellow"
            :rotation="0.5"
            class="mb-4 sm:mb-6"
        >
            <div class="logged-in-form">
                <img
                    :src="user?.avatar || avatar.golden"
                    :alt="user?.nickname"
                    class="logged-in-avatar"
                />
                <div class="flex-1 min-w-0">
                    <textarea
                        v-model="newMessage"
                        class="input-sticker w-full resize-none text-sm sm:text-base"
                        placeholder="想对 TA 说点什么呢？💕"
                        rows="3"
                    ></textarea>
                    <div class="flex justify-end mt-2 sm:mt-3">
                        <button
                            @click="sendMessage"
                            class="btn-primary text-sm sm:text-base"
                            :disabled="!newMessage.trim()"
                        >
                            发送 💌
                        </button>
                    </div>
                </div>
            </div>
        </StickerCard>

        <!-- 发送留言 - 访客 -->
        <StickerCard v-else color="blue" :rotation="0.5" class="mb-4 sm:mb-6">
            <div class="guest-form">
                <img v-if="guestAvatar" :src="guestAvatar" class="guest-avatar" />
                <div class="guest-form-content">
                    <div class="guest-info-row">
                        <input
                            v-model="guestNickname"
                            type="text"
                            class="input-sticker flex-1 min-w-0"
                            :class="{ 'input-error': isNicknameForbidden }"
                            placeholder="昵称 *"
                            maxlength="20"
                        />
                        <input
                            v-model="guestQQ"
                            type="text"
                            class="input-sticker guest-qq-input"
                            placeholder="QQ(选填)"
                            maxlength="15"
                            @input="onQQInput"
                        />
                    </div>
                    <div v-if="nicknameError" class="nickname-error">{{ nicknameError }}</div>
                    <textarea
                        v-model="newMessage"
                        class="input-sticker w-full resize-none text-sm sm:text-base"
                        placeholder="想说点什么呢？💕"
                        rows="3"
                    ></textarea>
                    <div class="guest-footer">
                        <span class="guest-hint">💡 填QQ显示头像</span>
                        <button
                            @click="sendGuestMessage"
                            class="btn-primary"
                            :disabled="
                                !newMessage.trim() || !guestNickname.trim() || isNicknameForbidden
                            "
                        >
                            发送 💌
                        </button>
                    </div>
                </div>
            </div>
        </StickerCard>

        <!-- 留言列表 - 瀑布流卡片布局 -->
        <div v-if="messages.length" class="messages-grid">
            <TransitionGroup name="slide-up">
                <div
                    v-for="(msg, i) in messages"
                    :key="msg.id"
                    :ref="(el) => setMessageRef(msg.id, el)"
                    class="message-card"
                    :class="[
                        getCardColor(msg, i),
                        { 'has-sticker': isOwnerMessage(msg) },
                        { 'is-highlighted': highlightedId === msg.id }
                    ]"
                    :style="{ animationDelay: `${i * 0.03}s` }"
                >
                    <!-- 主人专属表情包背景 -->
                    <div v-if="isOwnerMessage(msg)" class="owner-sticker">
                        <img :src="getOwnerSticker(msg)" alt="" />
                        <div
                            class="sticker-gradient"
                            :class="getOwnerType(msg)"
                        ></div>
                    </div>

                    <!-- 置顶标记 -->
                    <div v-if="msg.isPinned" class="pinned-badge">📌 置顶</div>

                    <!-- 卡片头部 -->
                    <div class="card-header">
                        <img
                            v-if="msg.user?.avatar"
                            :src="msg.user.avatar"
                            :alt="msg.user?.nickname"
                            class="card-avatar"
                        />
                        <div class="card-info">
                            <div class="card-author-line">
                                <span class="card-author">{{
                                    msg.user?.nickname
                                }}</span>
                                <span v-if="msg.user?.isGuest" class="guest-tag"
                                    >访客</span
                                >
                                <span v-if="msg.isPrivate" class="private-tag"
                                    >私密</span
                                >
                            </div>
                            <span class="card-time">{{
                                formatTime(msg.createdAt)
                            }}</span>
                        </div>
                    </div>

                    <!-- 卡片内容 -->
                    <p class="card-content">{{ msg.content }}</p>

                    <!-- 卡片操作 -->
                    <div class="card-actions">
                        <button
                            @click="likeMessage(msg)"
                            class="action-btn like-btn"
                            :class="{ 'is-liked': msg.isLiked }"
                            :disabled="msg.isLiked"
                            :title="msg.isLiked ? '你已经点过赞了' : '点赞'"
                        >
                            <span class="action-icon">{{
                                msg.isLiked ? "👍" : "👍"
                            }}</span>
                            <span v-if="msg.likes" class="action-count">{{
                                msg.likes
                            }}</span>
                        </button>
                        <button @click="toggleReply(msg.id)" class="action-btn">
                            <span class="action-icon">💬</span>
                            <span class="action-text">回复</span>
                        </button>
                        <button
                            v-if="msg.userId === user?.id"
                            @click="togglePin(msg)"
                            class="action-btn"
                        >
                            <span class="action-icon">📌</span>
                        </button>
                        <button
                            v-if="msg.userId === user?.id"
                            @click="deleteMessage(msg)"
                            class="action-btn danger"
                        >
                            <span class="action-icon">🗑️</span>
                        </button>
                    </div>

                    <!-- 回复列表 -->
                    <div v-if="msg.replies?.length" class="card-replies">
                        <div
                            v-for="reply in msg.replies"
                            :key="reply.id"
                            class="reply-item"
                        >
                            <img
                                v-if="reply.user?.avatar"
                                :src="reply.user.avatar"
                                :alt="reply.user?.nickname"
                                class="reply-avatar"
                            />
                            <div class="reply-content">
                                <div class="reply-header">
                                    <span class="reply-author">{{ reply.user?.nickname }}</span>
                                    <span v-if="reply.user?.isGuest" class="guest-tag-small">访客</span>
                                    <span v-if="reply.replyToNickname" class="reply-to">
                                        回复 <span class="reply-to-name">@{{ reply.replyToNickname }}</span>
                                    </span>
                                    <span class="reply-time">{{ formatTime(reply.createdAt) }}</span>
                                </div>
                                <p class="reply-text">{{ reply.content }}</p>
                                <div class="reply-actions">
                                    <button
                                        class="reply-action-btn"
                                        :class="{ 'is-liked': reply.isLiked }"
                                        :disabled="reply.isLiked"
                                        @click="likeReply(reply)"
                                    >
                                        👍 {{ reply.likes || '' }}
                                    </button>
                                    <button
                                        class="reply-action-btn"
                                        @click="toggleReplyToReply(msg.id, reply)"
                                    >
                                        💬
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- 回复输入框 -->
                    <Transition name="slide-up">
                        <div
                            v-if="replyingTo === msg.id"
                            class="reply-input-area"
                        >
                            <!-- 访客需要填写昵称 -->
                            <div v-if="!isLoggedIn" class="reply-guest-info">
                                <input
                                    v-model="guestNickname"
                                    type="text"
                                    class="input-sticker text-sm"
                                    :class="{ 'input-error': isNicknameForbidden }"
                                    placeholder="昵称 *"
                                    maxlength="20"
                                />
                                <input
                                    v-model="guestQQ"
                                    type="text"
                                    class="input-sticker text-sm w-24"
                                    placeholder="QQ(选填)"
                                    maxlength="15"
                                    @input="onQQInput"
                                />
                            </div>
                            <div v-if="!isLoggedIn && nicknameError" class="nickname-error text-xs">{{ nicknameError }}</div>
                            <!-- 回复目标提示 -->
                            <div v-if="replyToNickname" class="reply-to-hint">
                                回复 <span>@{{ replyToNickname }}</span>
                                <button class="cancel-reply-to" @click="replyToReplyId = null; replyToNickname = null">✕</button>
                            </div>
                            <div class="reply-input">
                                <input
                                    v-model="replyContent"
                                    type="text"
                                    class="input-sticker text-sm"
                                    :placeholder="replyToNickname ? `回复 @${replyToNickname}` : '回复一下~'"
                                    @keyup.enter="sendReply(msg.id)"
                                />
                                <button
                                    @click="sendReply(msg.id)"
                                    class="btn-primary text-sm"
                                    :disabled="
                                        !replyContent.trim() ||
                                        (!isLoggedIn && !guestNickname.trim()) ||
                                        (!isLoggedIn && isNicknameForbidden)
                                    "
                                >
                                    发送
                                </button>
                            </div>
                        </div>
                    </Transition>
                </div>
            </TransitionGroup>
        </div>

        <!-- 空状态 -->
        <AppEmpty
            v-else
            icon="💌"
            title="还没有留言呢~"
            description="快给 TA 留下第一条悄悄话吧！"
            :image="empty.noMessage"
        />

        <!-- 删除确认 -->
        <MConfirm
            v-model="showDeleteConfirm"
            title="删除留言"
            message="确定要删除这条留言吗？"
            type="danger"
            confirm-text="删除"
            @confirm="confirmDelete"
        />
    </PageLayout>
</template>

<script setup lang="ts">
import type { Message } from "~/types";

definePageMeta({ layout: "default" });

// SEO
useSeo({
    title: '留言板',
    description: '给 TA 留下爱的痕迹，记录甜蜜留言',
    keywords: ['留言', '留言板', '情话']
});

const { avatar, welcome, empty } = useStickers();
const { user, isLoggedIn } = useAuth();
const toast = useToast();
const { triggerRefresh } = useDataRefresh();
const route = useRoute();

const newMessage = ref("");
const highlightedId = ref<string | null>(null);
const messageRefs = ref<Record<string, HTMLElement | null>>({});
let highlightTimer: ReturnType<typeof setTimeout> | null = null;

// 设置消息卡片的 ref
function setMessageRef(id: string, el: any) {
    if (el) {
        messageRefs.value[id] = el as HTMLElement;
    }
}

// 滚动到指定留言并高亮
function scrollToMessage(id: string) {
    nextTick(() => {
        const el = messageRefs.value[id];
        if (el) {
            // 滚动到元素位置，留出一些顶部空间
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            
            // 清除之前的高亮定时器
            if (highlightTimer) {
                clearTimeout(highlightTimer);
                highlightTimer = null;
            }
            
            // 设置高亮
            highlightedId.value = id;
            
            // 3秒后取消高亮
            highlightTimer = setTimeout(() => {
                highlightedId.value = null;
                highlightTimer = null;
            }, 3000);
        }
    });
}
const replyingTo = ref<string | null>(null);
const replyContent = ref("");
const replyToReplyId = ref<string | null>(null);
const replyToNickname = ref<string | null>(null);
const showDeleteConfirm = ref(false);
const deletingMessage = ref<Message | null>(null);

// 访客相关 - 使用共享的 composable
const { guestNickname, guestQQ, guestAvatar, onQQInput, isNicknameForbidden, nicknameError } = useGuestInfo();

// 小白表情包列表
const xiaobaiStickers = [
    "/maltese/xiaobai/小白开心2.gif",
    "/maltese/xiaobai/小白比耶.gif",
    "/maltese/xiaobai/小白拍手.gif",
    "/maltese/xiaobai/小白爱你.gif",
    "/maltese/xiaobai/小白爱心.gif",
    "/maltese/xiaobai/小白跳舞.gif",
    "/maltese/xiaobai/小白举心心.gif",
    "/maltese/xiaobai/小白来了.gif",
    "/maltese/xiaobai/小白真棒.gif"
];

// 小金毛表情包列表
const xiaojinmaoStickers = [
    "/maltese/xiaojinmao/小金毛开心.gif",
    "/maltese/xiaojinmao/小金毛开心2.gif",
    "/maltese/xiaojinmao/小金毛嘿嘿.gif",
    "/maltese/xiaojinmao/小金毛打招呼.gif",
    "/maltese/xiaojinmao/小金毛鼓掌.gif",
    "/maltese/xiaojinmao/小金毛好棒.gif",
    "/maltese/xiaojinmao/小金毛爱你.gif",
    "/maltese/xiaojinmao/小金毛来了.gif",
    "/maltese/xiaojinmao/小金毛跳跳.gif"
];

// 判断是否是主人（小金毛或小白）的留言
function isOwnerMessage(msg: Message): boolean {
    return msg.user?.accountId === "golden" || msg.user?.accountId === "white";
}

// 获取主人类型
function getOwnerType(msg: Message): string {
    if (msg.user?.accountId === "golden") return "xiaojinmao";
    if (msg.user?.accountId === "white") return "xiaobai";
    return "";
}

// 根据消息 ID 生成一致的随机索引
function getRandomIndex(seed: string, max: number): number {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
        hash = (hash << 5) - hash + seed.charCodeAt(i);
        hash = hash & hash;
    }
    return Math.abs(hash) % max;
}

// 获取主人专属表情包
function getOwnerSticker(msg: Message): string {
    if (msg.user?.accountId === "golden") {
        return xiaojinmaoStickers[
            getRandomIndex(msg.id, xiaojinmaoStickers.length)
        ];
    }
    if (msg.user?.accountId === "white") {
        return xiaobaiStickers[getRandomIndex(msg.id, xiaobaiStickers.length)];
    }
    return "";
}

// 获取卡片颜色 - 小金毛用黄色，小白用粉色，访客用白色
function getCardColor(msg: Message, index: number): string {
    if (msg.user?.accountId === "golden") return "card-yellow"; // 小金毛
    if (msg.user?.accountId === "white") return "card-pink"; // 小白
    if (msg.user?.isGuest) return "card-white"; // 访客用白色背景
    return "card-" + ["pink", "yellow", "blue", "mint"][index % 4];
}


const { data, refresh } = await useFetch("/api/messages");
const messages = computed(() => (data.value?.data || []) as Message[]);

// 监听数据加载完成后，检查是否需要高亮
watch(messages, (newMessages) => {
    if (newMessages.length > 0 && route.query.highlight) {
        // 延迟执行，确保 DOM 已渲染
        setTimeout(() => {
            scrollToMessage(route.query.highlight as string);
        }, 300);
    }
}, { immediate: true });

// 监听 highlight 参数变化（用户已在页面时点击侧边栏组件）
watch(() => route.query.highlight, (newHighlight) => {
    if (newHighlight && messages.value.length > 0) {
        setTimeout(() => {
            scrollToMessage(newHighlight as string);
        }, 100);
    }
});

async function sendMessage() {
    if (!newMessage.value.trim()) return;
    await useFetch("/api/messages", {
        method: "POST",
        body: { content: newMessage.value }
    });
    newMessage.value = "";
    toast.success("留言发送成功~ 💌");
    refresh();
    triggerRefresh(["messages", "showcase"]);
}

async function sendGuestMessage() {
    if (!newMessage.value.trim() || !guestNickname.value.trim()) return;
    await useFetch("/api/messages", {
        method: "POST",
        body: {
            content: newMessage.value,
            nickname: guestNickname.value,
            qq: guestQQ.value || null
        }
    });
    newMessage.value = "";
    // 保留昵称和QQ，方便继续留言
    toast.success("留言发送成功~ 💌");
    refresh();
    triggerRefresh(["messages", "showcase"]);
}

async function likeMessage(msg: Message) {
    if (msg.isLiked) {
        toast.info("你已经点过赞了~");
        return;
    }
    await useFetch(`/api/messages/${msg.id}/like`, { method: "POST" });
    toast.success("点赞成功~ 👍");
    refresh();
}

function toggleReply(msgId: string) {
    if (replyingTo.value === msgId && !replyToReplyId.value) {
        replyingTo.value = null;
    } else {
        replyingTo.value = msgId;
        replyContent.value = "";
        replyToReplyId.value = null;
        replyToNickname.value = null;
    }
}

// 回复子回复
function toggleReplyToReply(msgId: string, reply: any) {
    if (replyingTo.value === msgId && replyToReplyId.value === reply.id) {
        replyingTo.value = null;
        replyToReplyId.value = null;
        replyToNickname.value = null;
    } else {
        replyingTo.value = msgId;
        replyToReplyId.value = reply.id;
        replyToNickname.value = reply.user?.nickname || "访客";
        replyContent.value = "";
    }
}

// 回复点赞
async function likeReply(reply: any) {
    if (reply.isLiked) {
        toast.info("你已经点过赞了~");
        return;
    }
    const { data } = await useFetch(`/api/replies/${reply.id}/like`, { method: "POST" });
    if (data.value?.success) {
        toast.success("点赞成功~ 👍");
        refresh();
    } else {
        toast.error((data.value as any)?.error?.message || "点赞失败");
    }
}

async function sendReply(msgId: string) {
    if (!replyContent.value.trim()) return;
    // 访客需要昵称
    if (!isLoggedIn.value && !guestNickname.value.trim()) return;

    const body: any = { content: replyContent.value };
    if (!isLoggedIn.value) {
        body.nickname = guestNickname.value;
        body.qq = guestQQ.value || null;
    }
    // 如果是回复子回复，传递 replyToId
    if (replyToReplyId.value) {
        body.replyToId = replyToReplyId.value;
    }

    await useFetch(`/api/messages/${msgId}/replies`, { method: "POST", body });
    replyContent.value = "";
    replyingTo.value = null;
    replyToReplyId.value = null;
    replyToNickname.value = null;
    toast.success("回复成功~");
    refresh();
}

async function togglePin(msg: Message) {
    await useFetch(`/api/messages/${msg.id}`, {
        method: "PUT",
        body: { isPinned: !msg.isPinned }
    });
    toast.success(msg.isPinned ? "已取消置顶" : "已置顶");
    refresh();
}

function deleteMessage(msg: Message) {
    deletingMessage.value = msg;
    showDeleteConfirm.value = true;
}

async function confirmDelete() {
    if (!deletingMessage.value) return;
    await useFetch(`/api/messages/${deletingMessage.value.id}`, {
        method: "DELETE"
    });
    toast.success("删除成功");
    deletingMessage.value = null;
    refresh();
}

function formatTime(date: string) {
    const d = new Date(date);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    if (diff < 60000) return "刚刚";
    if (diff < 3600000) return Math.floor(diff / 60000) + "分钟前";
    if (diff < 86400000) return Math.floor(diff / 3600000) + "小时前";
    if (diff < 604800000) return Math.floor(diff / 86400000) + "天前";
    return d.toLocaleDateString("zh-CN", { month: "short", day: "numeric" });
}
</script>

<style scoped>
/* 登录用户表单 */
.logged-in-form {
    @apply flex gap-2;
}

@media (min-width: 640px) {
    .logged-in-form {
        @apply gap-4;
    }
}

.logged-in-avatar {
    @apply w-10 h-10 rounded-lg border-2 border-white shadow-sm flex-shrink-0;
}

@media (min-width: 640px) {
    .logged-in-avatar {
        @apply w-12 h-12 rounded-xl;
        border-width: 3px;
    }
}

/* 访客表单 */
.guest-form {
    @apply flex flex-col gap-2;
}

@media (min-width: 480px) {
    .guest-form {
        @apply flex-row gap-3;
    }
}

.guest-avatar {
    @apply w-8 h-8 rounded-lg border-2 border-white shadow-sm flex-shrink-0;
}

@media (min-width: 480px) {
    .guest-avatar {
        @apply w-10 h-10 rounded-xl;
    }
}

.guest-form-content {
    @apply flex-1 min-w-0;
}

.guest-info-row {
    @apply flex flex-col gap-2 mb-2;
}

@media (min-width: 480px) {
    .guest-info-row {
        @apply flex-row mb-3;
    }
}

.guest-qq-input {
    @apply flex-shrink-0;
    width: 100%;
}

@media (min-width: 480px) {
    .guest-qq-input {
        width: 100px;
    }
}

.guest-footer {
    @apply flex items-center justify-between mt-2 gap-2;
}

@media (min-width: 640px) {
    .guest-footer {
        @apply mt-3;
    }
}

.guest-hint {
    @apply text-xs opacity-60 hidden;
}

@media (min-width: 480px) {
    .guest-hint {
        @apply inline;
    }
}

.nickname-error {
    @apply text-xs mt-1 mb-2;
    color: #e74c3c;
}

.input-error {
    border-color: #e74c3c !important;
    background: rgba(231, 76, 60, 0.05) !important;
}

/* 瀑布流网格布局 - 响应式列数 */
.messages-grid {
    columns: 1;
    column-gap: 12px;
}

@media (min-width: 640px) {
    .messages-grid {
        column-gap: 16px;
    }
}

@media (min-width: 768px) {
    .messages-grid {
        columns: 2;
    }
}

@media (min-width: 1200px) {
    .messages-grid {
        columns: 3;
    }
}

@media (min-width: 1600px) {
    .messages-grid {
        columns: 4;
    }
}

/* 留言卡片样式 */
.message-card {
    break-inside: avoid;
    margin-bottom: 12px;
    padding: 12px;
    border-radius: 12px;
    background: var(--bg-paper);
    box-shadow: var(--shadow-sticker);
    transition: all 0.3s ease;
    animation: card-appear 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) backwards;
    /* 响应式 min-width，移动端不限制 */
    min-width: 0;
}

@media (min-width: 640px) {
    .message-card {
        margin-bottom: 16px;
        padding: 16px;
        border-radius: 16px;
    }
}

.message-card:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow-sticker-hover);
}

/* 高亮效果 - 金色边框 + 发光 */
.message-card.is-highlighted {
    animation: highlight-glow 0.8s ease-in-out 3;
    box-shadow: 0 0 0 3px #ffb347, 0 0 20px rgba(255, 179, 71, 0.6), var(--shadow-sticker-hover);
    border-left-color: #ffb347 !important;
}

@keyframes highlight-glow {
    0%, 100% {
        box-shadow: 0 0 0 3px #ffb347, 0 0 15px rgba(255, 179, 71, 0.5), var(--shadow-sticker-hover);
        transform: scale(1);
    }
    50% {
        box-shadow: 0 0 0 5px #ffa500, 0 0 30px rgba(255, 165, 0, 0.7), var(--shadow-sticker-hover);
        transform: scale(1.02);
    }
}

/* 卡片颜色 */
.message-card.card-pink {
    background: linear-gradient(135deg, #fff5f7 0%, #ffe4ec 100%);
    border-left: 4px solid var(--tape-pink);
}

/* 有表情包的粉色卡片用纯色背景 */
.message-card.card-pink.has-sticker {
    background: #ffecf1;
}

.message-card.card-yellow {
    background: linear-gradient(135deg, #fffcf0 0%, #fff8e0 100%);
    border-left: 4px solid var(--tape-yellow);
}

/* 有表情包的黄色卡片用纯色背景 */
.message-card.card-yellow.has-sticker {
    background: #fff8e0;
}

.message-card.card-blue {
    background: linear-gradient(135deg, #f5f9ff 0%, #e4f0ff 100%);
    border-left: 4px solid var(--tape-blue);
}

.message-card.card-mint {
    background: linear-gradient(135deg, #f2fff9 0%, #e0fff0 100%);
    border-left: 4px solid var(--tape-mint);
}

/* 访客用白色背景 */
.message-card.card-white {
    background: linear-gradient(135deg, #ffffff 0%, #fafafa 100%);
    border-left: 4px solid #e0e0e0;
}

/* 主人专属表情包背景 */
.message-card.has-sticker {
    position: relative;
    overflow: hidden;
}

.owner-sticker {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    width: 100px;
    pointer-events: none;
    z-index: 0;
}

.owner-sticker img {
    position: absolute;
    right: -10px;
    top: 50%;
    transform: translateY(-50%);
    width: 80px;
    height: 80px;
    object-fit: contain;
}

@media (min-width: 640px) {
    .owner-sticker {
        width: 180px;
    }
    
    .owner-sticker img {
        right: -15px;
        width: 130px;
        height: 130px;
    }
}

.sticker-gradient {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
}

/* 小金毛渐变 - 配合黄色卡片纯色背景 #fff8e0 */
.sticker-gradient.xiaojinmao {
    background: linear-gradient(
        to right,
        #fff8e0 0%,
        rgba(255, 248, 224, 0.7) 40%,
        rgba(255, 248, 224, 0) 100%
    );
}

/* 小白渐变 - 配合粉色卡片纯色背景 #ffecf1 */
.sticker-gradient.xiaobai {
    background: linear-gradient(
        to right,
        #ffecf1 0%,
        rgba(255, 236, 241, 0.7) 40%,
        rgba(255, 236, 241, 0) 100%
    );
}

/* 确保卡片内容在表情包上层 */
.message-card.has-sticker .pinned-badge,
.message-card.has-sticker .card-header,
.message-card.has-sticker .card-content,
.message-card.has-sticker .card-actions,
.message-card.has-sticker .card-replies,
.message-card.has-sticker .reply-input,
.message-card.has-sticker .reply-input-area {
    position: relative;
    z-index: 1;
}

/* 有表情包时内容区留出右侧空间 */
.message-card.has-sticker .card-content {
    padding-right: 60px;
}

@media (min-width: 640px) {
    .message-card.has-sticker .card-content {
        padding-right: 110px;
    }
}

/* 置顶标记 */
.pinned-badge {
    @apply text-xs mb-2 font-medium;
    color: var(--tape-yellow);
}

/* 卡片头部 */
.card-header {
    @apply flex items-center gap-2 mb-2;
}

@media (min-width: 640px) {
    .card-header {
        @apply gap-3 mb-3;
    }
}

.card-avatar {
    @apply w-8 h-8 rounded-lg flex-shrink-0;
    border: 2px solid rgba(255, 255, 255, 0.8);
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}

@media (min-width: 640px) {
    .card-avatar {
        @apply w-10 h-10 rounded-xl;
    }
}

.card-info {
    @apply flex flex-col flex-1 min-w-0;
}

.card-author {
    @apply font-bold truncate;
    font-size: 0.8rem;
    color: var(--text-primary);
}

@media (min-width: 640px) {
    .card-author {
        @apply text-sm;
    }
}

.card-time {
    font-size: 0.65rem;
    color: var(--text-light);
}

@media (min-width: 640px) {
    .card-time {
        @apply text-xs;
    }
}

.card-author-line {
    @apply flex items-center gap-1.5 flex-wrap;
}

.guest-tag {
    @apply inline-flex px-1.5 py-0.5 rounded text-xs font-medium;
    background: linear-gradient(135deg, #67b26f 0%, #4ca2cd 100%);
    color: white;
    font-size: 0.6rem;
    line-height: 1.2;
}

.private-tag {
    @apply inline-flex px-1.5 py-0.5 rounded text-xs font-medium;
    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
    color: white;
    font-size: 0.6rem;
    line-height: 1.2;
}

/* 卡片内容 */
.card-content {
    @apply leading-relaxed mb-2;
    font-size: 0.8rem;
    color: var(--text-primary);
    word-break: break-word;
    white-space: pre-wrap;
}

@media (min-width: 640px) {
    .card-content {
        @apply text-sm mb-3;
    }
}

/* 卡片操作 */
.card-actions {
    @apply flex items-center gap-1 pt-2 flex-wrap;
}

@media (min-width: 640px) {
    .card-actions {
        @apply gap-2;
    }
}

.action-btn {
    @apply flex items-center gap-0.5 px-1.5 py-1 rounded-lg transition-all;
    background: rgba(255, 255, 255, 0.5);
    font-size: 0.7rem;
    color: var(--text-secondary);
}

@media (min-width: 640px) {
    .action-btn {
        @apply gap-1 px-2;
        font-size: 0.75rem;
    }
}

.action-btn:hover {
    background: rgba(255, 255, 255, 0.8);
    transform: scale(1.05);
}

.action-btn.like-btn:hover:not(.is-liked) {
    background: rgba(255, 215, 0, 0.2);
}

.action-btn.like-btn.is-liked {
    background: linear-gradient(135deg, #ffd700 0%, #ffa500 100%);
    color: white;
    cursor: default;
}

.action-btn.like-btn.is-liked .action-icon {
    filter: grayscale(0);
}

.action-btn.like-btn.is-liked .action-count {
    color: white;
}

.action-btn.danger:hover {
    background: rgba(231, 76, 60, 0.1);
    color: #e74c3c;
}

.action-icon {
    font-size: 0.85rem;
}

@media (min-width: 640px) {
    .action-icon {
        font-size: 1rem;
    }
}

.action-count {
    font-weight: 600;
    color: var(--text-pink);
}

.action-text {
    font-size: 0.6rem;
}

@media (min-width: 640px) {
    .action-text {
        font-size: 0.7rem;
    }
}

/* 回复区域 */
.card-replies {
    @apply mt-2 pt-2 space-y-1.5;
    border-top: 1px dashed rgba(0, 0, 0, 0.08);
}

@media (min-width: 640px) {
    .card-replies {
        @apply mt-3 pt-3 space-y-2;
    }
}

.reply-item {
    @apply flex gap-1.5 p-1.5 rounded-lg;
    background: rgba(255, 255, 255, 0.5);
}

@media (min-width: 640px) {
    .reply-item {
        @apply gap-2 p-2;
    }
}

.reply-avatar {
    @apply w-5 h-5 rounded flex-shrink-0;
    border: 1px solid rgba(255, 255, 255, 0.8);
}

@media (min-width: 640px) {
    .reply-avatar {
        @apply w-6 h-6 rounded-lg;
    }
}

.reply-content {
    @apply flex-1 min-w-0;
}

.reply-header {
    @apply flex items-center flex-wrap gap-0.5;
}

@media (min-width: 640px) {
    .reply-header {
        @apply gap-1;
    }
}

.reply-author {
    @apply font-bold;
    font-size: 0.65rem;
    color: var(--text-secondary);
}

@media (min-width: 640px) {
    .reply-author {
        @apply text-xs;
    }
}

.reply-time {
    font-size: 0.6rem;
    color: var(--text-light);
}

@media (min-width: 640px) {
    .reply-time {
        @apply text-xs;
    }
}

.reply-to {
    font-size: 0.6rem;
    color: var(--text-light);
}

@media (min-width: 640px) {
    .reply-to {
        @apply text-xs;
    }
}

.reply-to-name {
    color: rgb(200, 120, 140);
    font-weight: 500;
}

.reply-text {
    @apply mt-0.5;
    font-size: 0.7rem;
    color: var(--text-primary);
}

@media (min-width: 640px) {
    .reply-text {
        @apply text-xs mt-1;
    }
}

.reply-actions {
    @apply flex items-center gap-1.5 mt-0.5;
}

@media (min-width: 640px) {
    .reply-actions {
        @apply gap-2 mt-1;
    }
}

.reply-action-btn {
    @apply flex items-center gap-0.5 px-1 py-0.5 rounded transition-all;
    background: rgba(255, 255, 255, 0.3);
    color: var(--text-light);
    font-size: 0.6rem;
}

@media (min-width: 640px) {
    .reply-action-btn {
        @apply px-1.5;
        font-size: 0.65rem;
    }
}

.reply-action-btn:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.6);
    color: var(--text-secondary);
}

.reply-action-btn.is-liked {
    background: linear-gradient(135deg, #ffd700 0%, #ffa500 100%);
    color: white;
}

.guest-tag-small {
    @apply px-1 py-0.5 rounded text-white;
    background: linear-gradient(135deg, #67b26f 0%, #4ca2cd 100%);
    font-size: 0.5rem;
    line-height: 1;
}

.reply-to-hint {
    @apply flex items-center gap-1 mb-1.5 px-1.5 py-0.5 rounded-lg;
    font-size: 0.7rem;
    background: rgba(248, 180, 196, 0.15);
    color: var(--text-secondary);
}

@media (min-width: 640px) {
    .reply-to-hint {
        @apply mb-2 px-2 py-1 text-xs;
    }
}

.reply-to-hint span {
    color: rgb(200, 120, 140);
    font-weight: 500;
}

.cancel-reply-to {
    @apply ml-auto px-1 rounded;
    color: var(--text-light);
}

.cancel-reply-to:hover {
    background: rgba(0, 0, 0, 0.05);
}

.reply-input-area {
    @apply mt-2 pt-2;
    border-top: 1px dashed rgba(0, 0, 0, 0.08);
}

@media (min-width: 640px) {
    .reply-input-area {
        @apply mt-3 pt-3;
    }
}

.reply-guest-info {
    @apply flex flex-col gap-2 mb-2;
}

@media (min-width: 480px) {
    .reply-guest-info {
        @apply flex-row;
    }
}

.reply-input {
    @apply flex gap-2;
}

.reply-input .input-sticker {
    @apply flex-1;
    min-width: 0;
    font-size: 0.8rem;
}

@media (min-width: 640px) {
    .reply-input .input-sticker {
        font-size: inherit;
    }
}

.reply-input .btn-primary {
    @apply flex-shrink-0;
    font-size: 0.75rem;
    padding: 0.4rem 0.8rem;
}

@media (min-width: 640px) {
    .reply-input .btn-primary {
        font-size: inherit;
        padding: 0.5rem 1rem;
    }
}

/* 动画 */
@keyframes card-appear {
    from {
        opacity: 0;
        transform: translateY(20px) scale(0.95);
    }
    to {
        opacity: 1;
        transform: translateY(0) scale(1);
    }
}

/* 过渡效果 */
.slide-up-enter-active {
    transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.slide-up-leave-active {
    transition: all 0.2s ease-in;
}

.slide-up-enter-from,
.slide-up-leave-to {
    opacity: 0;
    transform: translateY(10px);
}
</style>
