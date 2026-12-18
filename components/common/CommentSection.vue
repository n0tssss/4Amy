<template>
    <div class="comment-section">
        <h3 class="section-title">💬 评论 {{ comments.length }}</h3>
        
        <!-- 评论输入 -->
        <div class="comment-form">
            <!-- 访客信息 -->
            <div v-if="!isLoggedIn" class="guest-info">
                <img v-if="guestAvatar" :src="guestAvatar" class="guest-avatar" />
                <div class="guest-inputs">
                    <input
                        v-model="guestNickname"
                        type="text"
                        class="input-field"
                        :class="{ 'input-error': isNicknameForbidden }"
                        placeholder="昵称 *"
                        maxlength="20"
                    />
                    <input
                        v-model="guestQQ"
                        type="text"
                        class="input-field qq-input"
                        placeholder="QQ(选填，显示头像)"
                        maxlength="15"
                        @input="onQQInput"
                    />
                </div>
            </div>
            <div v-if="!isLoggedIn && nicknameError" class="nickname-error">{{ nicknameError }}</div>
            
            <!-- 输入框 -->
            <div class="input-row">
                <img v-if="isLoggedIn" :src="user?.avatar" class="user-avatar" />
                <input
                    v-model="newComment"
                    type="text"
                    class="input-field flex-1"
                    placeholder="说点什么..."
                    @keyup.enter="submitComment"
                />
                <button
                    class="btn-send"
                    :disabled="!canSubmit"
                    @click="submitComment"
                >
                    发送
                </button>
            </div>
        </div>
        
        <!-- 评论列表 -->
        <div class="comments-list">
            <div v-for="comment in comments" :key="comment.id" class="comment-item">
                <img v-if="comment.user?.avatar" :src="comment.user.avatar" class="comment-avatar" />
                <div class="comment-body">
                    <div class="comment-header">
                        <span class="comment-author">{{ comment.user?.nickname }}</span>
                        <span v-if="comment.user?.isGuest" class="guest-tag">访客</span>
                        <span class="comment-time">{{ formatTime(comment.createdAt) }}</span>
                    </div>
                    <p class="comment-content">{{ comment.content }}</p>
                    
                    <!-- 操作按钮 -->
                    <div class="comment-actions">
                        <button
                            class="action-btn"
                            :class="{ liked: comment.isLiked }"
                            :disabled="comment.isLiked"
                            @click="likeComment(comment)"
                        >
                            {{ comment.isLiked ? '👍' : '👍' }} {{ comment.likes || '' }}
                        </button>
                        <button class="action-btn" @click="toggleReply(comment.id)">
                            💬 回复
                        </button>
                        <button
                            v-if="comment.user?.id === user?.id"
                            class="action-btn danger"
                            @click="deleteComment(comment)"
                        >
                            🗑️
                        </button>
                    </div>
                    
                    <!-- 回复列表 -->
                    <div v-if="comment.replies?.length" class="replies-list">
                        <div v-for="reply in comment.replies" :key="reply.id" class="reply-item">
                            <img v-if="reply.user?.avatar" :src="reply.user.avatar" class="reply-avatar" />
                            <div class="reply-body">
                                <div class="reply-header">
                                    <span class="reply-author">{{ reply.user?.nickname }}</span>
                                    <span v-if="reply.user?.isGuest" class="guest-tag">访客</span>
                                    <span v-if="reply.replyToNickname" class="reply-to">
                                        回复 <span class="reply-to-name">@{{ reply.replyToNickname }}</span>
                                    </span>
                                </div>
                                <p class="reply-content">{{ reply.content }}</p>
                                <div class="reply-footer">
                                    <span class="reply-time">{{ formatTime(reply.createdAt) }}</span>
                                    <button
                                        class="action-btn small"
                                        :class="{ liked: reply.isLiked }"
                                        :disabled="reply.isLiked"
                                        @click="likeComment(reply)"
                                    >
                                        👍 {{ reply.likes || '' }}
                                    </button>
                                    <button
                                        class="action-btn small"
                                        @click="toggleReplyToReply(comment.id, reply)"
                                    >
                                        💬
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- 回复输入框 -->
                    <Transition name="slide">
                        <div v-if="replyingTo === comment.id" class="reply-form">
                            <div v-if="!isLoggedIn" class="reply-guest-info">
                                <input
                                    v-model="guestNickname"
                                    type="text"
                                    class="input-field small"
                                    :class="{ 'input-error': isNicknameForbidden }"
                                    placeholder="昵称 *"
                                />
                                <input
                                    v-model="guestQQ"
                                    type="text"
                                    class="input-field small"
                                    placeholder="QQ"
                                    @input="onQQInput"
                                />
                            </div>
                            <div v-if="!isLoggedIn && nicknameError" class="nickname-error text-xs">{{ nicknameError }}</div>
                            <!-- 回复目标提示 -->
                            <div v-if="replyToNickname" class="reply-to-hint">
                                回复 <span>@{{ replyToNickname }}</span>
                                <button class="cancel-reply-to" @click="clearReplyTo">✕</button>
                            </div>
                            <div class="reply-input-row">
                                <input
                                    v-model="replyContent"
                                    type="text"
                                    class="input-field small flex-1"
                                    :placeholder="replyToNickname ? `回复 @${replyToNickname}` : '回复...'"
                                    @keyup.enter="submitReply(comment.id)"
                                />
                                <button
                                    class="btn-send small"
                                    :disabled="!canSubmitReply"
                                    @click="submitReply(comment.id)"
                                >
                                    发送
                                </button>
                            </div>
                        </div>
                    </Transition>
                </div>
            </div>
            
            <div v-if="comments.length === 0" class="no-comments">
                还没有评论，快来抢沙发~
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
interface Comment {
    id: string;
    content: string;
    likes: number;
    isLiked: boolean;
    replyToId?: string | null;
    replyToNickname?: string | null;
    createdAt: string;
    user?: {
        id?: string;
        nickname: string;
        avatar: string;
        isGuest?: boolean;
    };
    replies?: Comment[];
}

const props = defineProps<{
    targetType: "diary" | "message";
    targetId: string;
}>();

const emit = defineEmits<{
    refresh: [];
}>();

const { user, isLoggedIn } = useAuth();
const { guestNickname, guestQQ, guestAvatar, onQQInput, isGuestInfoValid, isNicknameForbidden, nicknameError } = useGuestInfo();
const toast = useToast();

const comments = ref<Comment[]>([]);
const newComment = ref("");
const replyingTo = ref<string | null>(null);
const replyContent = ref("");
const replyToId = ref<string | null>(null);
const replyToNickname = ref<string | null>(null);
const loading = ref(false);

// 是否可以提交评论
const canSubmit = computed(() => {
    if (!newComment.value.trim()) return false;
    if (!isLoggedIn.value && !isGuestInfoValid.value) return false;
    return true;
});

// 是否可以提交回复
const canSubmitReply = computed(() => {
    if (!replyContent.value.trim()) return false;
    if (!isLoggedIn.value && !isGuestInfoValid.value) return false;
    return true;
});

// 加载评论
async function loadComments() {
    loading.value = true;
    try {
        const { data } = await useFetch("/api/comments", {
            query: {
                targetType: props.targetType,
                targetId: props.targetId
            }
        });
        if (data.value?.success) {
            comments.value = data.value.data;
        }
    } finally {
        loading.value = false;
    }
}

// 提交评论
async function submitComment() {
    if (!canSubmit.value) return;
    
    try {
        const body: any = {
            targetType: props.targetType,
            targetId: props.targetId,
            content: newComment.value.trim()
        };
        
        if (!isLoggedIn.value) {
            body.nickname = guestNickname.value.trim();
            body.qq = guestQQ.value || null;
        }
        
        await useFetch("/api/comments", {
            method: "POST",
            body
        });
        
        newComment.value = "";
        toast.success("评论成功~");
        await loadComments();
        emit("refresh");
    } catch (e: any) {
        toast.error(e.message || "评论失败");
    }
}

// 切换回复
function toggleReply(commentId: string) {
    if (replyingTo.value === commentId && !replyToId.value) {
        replyingTo.value = null;
    } else {
        replyingTo.value = commentId;
        replyContent.value = "";
        replyToId.value = null;
        replyToNickname.value = null;
    }
}

// 回复子评论
function toggleReplyToReply(parentCommentId: string, reply: Comment) {
    if (replyingTo.value === parentCommentId && replyToId.value === reply.id) {
        replyingTo.value = null;
        replyToId.value = null;
        replyToNickname.value = null;
    } else {
        replyingTo.value = parentCommentId;
        replyToId.value = reply.id;
        replyToNickname.value = reply.user?.nickname || "访客";
        replyContent.value = "";
    }
}

// 清除回复目标
function clearReplyTo() {
    replyToId.value = null;
    replyToNickname.value = null;
}

// 提交回复
async function submitReply(parentId: string) {
    if (!canSubmitReply.value) return;
    
    try {
        const body: any = {
            targetType: props.targetType,
            targetId: props.targetId,
            parentId,
            content: replyContent.value.trim()
        };
        
        // 如果是回复子评论，传递 replyToId
        if (replyToId.value) {
            body.replyToId = replyToId.value;
        }
        
        if (!isLoggedIn.value) {
            body.nickname = guestNickname.value.trim();
            body.qq = guestQQ.value || null;
        }
        
        await useFetch("/api/comments", {
            method: "POST",
            body
        });
        
        replyContent.value = "";
        replyingTo.value = null;
        replyToId.value = null;
        replyToNickname.value = null;
        toast.success("回复成功~");
        await loadComments();
        emit("refresh");
    } catch (e: any) {
        toast.error(e.message || "回复失败");
    }
}

// 点赞评论
async function likeComment(comment: Comment) {
    if (comment.isLiked) {
        toast.info("你已经点过赞了~");
        return;
    }
    
    try {
        await useFetch(`/api/comments/${comment.id}/like`, {
            method: "POST"
        });
        
        comment.likes++;
        comment.isLiked = true;
        toast.success("点赞成功~");
    } catch (e: any) {
        toast.error(e.message || "点赞失败");
    }
}

// 删除评论
async function deleteComment(comment: Comment) {
    if (!confirm("确定要删除这条评论吗？")) return;
    
    try {
        await useFetch(`/api/comments/${comment.id}`, {
            method: "DELETE"
        });
        
        toast.success("删除成功");
        await loadComments();
        emit("refresh");
    } catch (e: any) {
        toast.error(e.message || "删除失败");
    }
}

// 格式化时间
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

// 监听 targetId 变化重新加载
watch(() => props.targetId, () => {
    if (props.targetId) {
        loadComments();
    }
}, { immediate: true });
</script>

<style scoped>
.comment-section {
    @apply mt-4 pt-4;
    border-top: 1px dashed rgba(0, 0, 0, 0.08);
    overflow: hidden;
    max-width: 100%;
}

.section-title {
    @apply text-sm font-bold mb-3;
    color: var(--text-primary);
}

/* 评论表单 */
.comment-form {
    @apply mb-4;
}

.guest-info {
    @apply flex items-start gap-2 mb-2;
}

.guest-avatar {
    @apply w-8 h-8 rounded-full flex-shrink-0;
}

.guest-inputs {
    @apply flex gap-2 flex-1 flex-wrap;
}

.input-row {
    @apply flex items-center gap-2;
    max-width: 100%;
    flex-wrap: nowrap;
}

.user-avatar {
    @apply w-8 h-8 rounded-full flex-shrink-0;
}

.input-field {
    @apply px-3 py-2 rounded-full text-sm;
    background: rgba(0, 0, 0, 0.03);
    border: none;
    outline: none;
    min-width: 0;
}

.input-field:focus {
    background: rgba(248, 180, 196, 0.1);
}

.input-field.small {
    @apply px-2 py-1.5 text-xs;
}

.qq-input {
    width: 140px;
}

.nickname-error {
    @apply text-xs mt-1 ml-10;
    color: #e74c3c;
}

.input-error {
    border-color: #e74c3c !important;
    background: rgba(231, 76, 60, 0.05) !important;
}

.btn-send {
    @apply px-3 py-2 rounded-full text-xs font-medium flex-shrink-0;
    background: linear-gradient(135deg, #ffb6c1 0%, #ff91a4 100%);
    color: white;
    white-space: nowrap;
}

.btn-send:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.btn-send.small {
    @apply px-3 py-1.5;
}

/* 评论列表 */
.comments-list {
    @apply space-y-3;
}

.comment-item {
    @apply flex gap-2;
}

.comment-avatar {
    @apply w-8 h-8 rounded-full flex-shrink-0;
}

.comment-body {
    @apply flex-1 min-w-0;
}

.comment-header {
    @apply flex items-center gap-1.5 flex-wrap;
}

.comment-author {
    @apply font-bold text-xs;
    color: rgb(200, 120, 140);
}

.guest-tag {
    @apply px-1 py-0.5 rounded text-white;
    background: linear-gradient(135deg, #67b26f 0%, #4ca2cd 100%);
    font-size: 0.55rem;
}

.comment-time {
    @apply text-xs;
    color: var(--text-light);
}

.comment-content {
    @apply text-sm mt-1 p-2 rounded-lg;
    color: var(--text-primary);
    background: rgba(0, 0, 0, 0.02);
}

/* 操作按钮 */
.comment-actions {
    @apply flex items-center gap-2 mt-1.5;
}

.action-btn {
    @apply flex items-center gap-0.5 px-2 py-1 rounded-lg text-xs;
    color: var(--text-light);
    transition: all 0.2s;
}

.action-btn:hover:not(:disabled) {
    background: rgba(248, 180, 196, 0.1);
    color: rgb(200, 120, 140);
}

.action-btn.liked {
    color: rgb(200, 120, 140);
}

.action-btn.danger:hover {
    background: rgba(231, 76, 60, 0.1);
    color: #e74c3c;
}

.action-btn.small {
    @apply px-1.5 py-0.5;
    font-size: 0.65rem;
}

/* 回复列表 */
.replies-list {
    @apply mt-2 ml-2 pl-2 space-y-2;
    border-left: 2px solid rgba(248, 180, 196, 0.3);
}

.reply-item {
    @apply flex gap-2;
}

.reply-avatar {
    @apply w-6 h-6 rounded-full flex-shrink-0;
}

.reply-body {
    @apply flex-1 min-w-0;
}

.reply-header {
    @apply flex items-center flex-wrap gap-1;
}

.reply-author {
    @apply font-bold text-xs;
    color: rgb(200, 120, 140);
}

.reply-to {
    @apply text-xs;
    color: var(--text-light);
}

.reply-to-name {
    color: rgb(200, 120, 140);
    font-weight: 500;
}

.reply-content {
    @apply text-xs mt-0.5;
    color: var(--text-primary);
}

.reply-footer {
    @apply flex items-center gap-2 mt-1;
}

.reply-time {
    @apply text-xs;
    color: var(--text-light);
    font-size: 0.6rem;
}

.reply-to-hint {
    @apply flex items-center gap-1 mb-2 px-2 py-1 rounded-lg text-xs;
    background: rgba(248, 180, 196, 0.15);
    color: var(--text-secondary);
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

/* 回复表单 */
.reply-form {
    @apply mt-2 pt-2;
    border-top: 1px dashed rgba(0, 0, 0, 0.05);
}

.reply-guest-info {
    @apply flex gap-2 mb-2;
}

.reply-input-row {
    @apply flex gap-2;
}

/* 空状态 */
.no-comments {
    @apply text-center py-4 text-sm;
    color: var(--text-light);
}

/* 动画 */
.slide-enter-active,
.slide-leave-active {
    transition: all 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
    opacity: 0;
    transform: translateY(-10px);
}

/* 响应式 */
@media (max-width: 400px) {
    .guest-inputs {
        @apply flex-col;
    }
    
    .qq-input {
        width: 100%;
    }
    
    .btn-send {
        @apply px-2;
    }
}

/* 窄容器适配 */
@media (max-width: 320px) {
    .input-row {
        gap: 4px;
    }
    
    .input-field {
        @apply px-2 py-1.5 text-xs;
    }
    
    .btn-send {
        @apply px-2 py-1.5;
        font-size: 0.65rem;
    }
    
    .user-avatar {
        @apply w-6 h-6;
    }
}
</style>
