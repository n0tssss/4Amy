<template>
    <PageLayout
        title="纪念日"
        subtitle="记录重要的日子~"
        icon="🎂"
        color="yellow"
        tape-color="pink"
    >
        <template #actions>
            <button @click="showAddModal = true" class="btn-primary">
                ➕ 添加
            </button>
        </template>

        <!-- 纪念日列表 -->
        <div v-if="anniversaries.length" class="space-y-4">
            <TransitionGroup name="list-stagger">
                <StickerCard
                    v-for="(item, index) in anniversaries"
                    :key="item.id"
                    :color="cardColors[index % cardColors.length]"
                    :rotation="rotations[index % rotations.length]"
                    class="anniversary-card"
                    :style="{ '--index': index }"
                >
                    <div class="anniversary-card-inner">
                        <!-- 移动端顶部：图标+倒计时+操作按钮 -->
                        <div class="anniversary-top-row">
                            <div class="anniversary-icon">
                                <span>{{ item.icon || "🎉" }}</span>
                            </div>

                            <div class="anniversary-countdown">
                                <template v-if="getDaysUntil(item.date) === 0">
                                    <span class="countdown-label today">🎉 今天!</span>
                                </template>
                                <template v-else-if="getDaysUntil(item.date) > 0">
                                    <span class="countdown-number">{{
                                        getDaysUntil(item.date)
                                    }}</span>
                                    <span class="countdown-label">天后</span>
                                </template>
                                <template v-else>
                                    <span class="countdown-number">{{
                                        Math.abs(getDaysUntil(item.date))
                                    }}</span>
                                    <span class="countdown-label">天前</span>
                                </template>
                            </div>

                            <div class="anniversary-actions">
                                <button
                                    @click="editAnniversary(item)"
                                    class="btn-icon text-sm"
                                >
                                    ✏️
                                </button>
                                <button
                                    @click="deleteAnniversary(item.id)"
                                    class="btn-icon text-sm text-red-400"
                                >
                                    🗑️
                                </button>
                            </div>
                        </div>

                        <!-- 内容区域 -->
                        <div class="anniversary-content">
                            <h3 class="anniversary-title">{{ item.title }}</h3>
                            <p class="anniversary-date">
                                {{ formatDate(item.date) }}
                            </p>
                            <p
                                v-if="item.description"
                                class="anniversary-desc"
                            >
                                {{ item.description }}
                            </p>
                        </div>
                    </div>
                </StickerCard>
            </TransitionGroup>
        </div>

        <!-- 空状态 -->
        <div v-else class="empty-state">
            <GifSticker
                src="/maltese/xiaojinmao/小金毛期待.gif"
                size="xl"
                :rotation="0"
            />
            <p class="mt-4 text-lg opacity-60">还没有纪念日~</p>
            <button @click="showAddModal = true" class="btn-primary mt-4">
                添加第一个纪念日
            </button>
        </div>

        <!-- 添加/编辑弹窗 -->
        <MModal
            v-model="showAddModal"
            :title="editingId ? '✏️ 编辑纪念日' : '➕ 添加纪念日'"
        >
            <div class="space-y-4">
                <div class="form-item">
                    <label class="form-label">图标</label>
                    <div class="flex gap-2 flex-wrap">
                        <button
                            v-for="emoji in iconOptions"
                            :key="emoji"
                            @click="form.icon = emoji"
                            class="emoji-btn"
                            :class="{ selected: form.icon === emoji }"
                        >
                            {{ emoji }}
                        </button>
                    </div>
                </div>

                <div class="form-item">
                    <label class="form-label">标题</label>
                    <input
                        v-model="form.title"
                        type="text"
                        class="input-sticker"
                        placeholder="纪念日名称"
                    />
                </div>

                <div class="form-item">
                    <label class="form-label">日期</label>
                    <input
                        v-model="form.date"
                        type="date"
                        class="input-sticker"
                    />
                </div>

                <div class="form-item">
                    <label class="form-label">备注 (可选)</label>
                    <textarea
                        v-model="form.description"
                        class="input-sticker min-h-[80px] resize-none"
                        placeholder="添加一些说明..."
                    ></textarea>
                </div>
            </div>

            <template #footer>
                <button @click="closeModal" class="btn-secondary">取消</button>
                <button
                    @click="saveAnniversary"
                    class="btn-primary"
                    :disabled="!form.title || !form.date"
                >
                    {{ editingId ? "保存" : "添加" }}
                </button>
            </template>
        </MModal>

        <!-- 确认删除 -->
        <MConfirm
            v-model="showDeleteConfirm"
            title="确认删除"
            message="确定要删除这个纪念日吗？"
            type="danger"
            @confirm="confirmDelete"
        />
    </PageLayout>
</template>

<script setup lang="ts">
definePageMeta({
    layout: "default"
});

// SEO
useSeo({
    title: '重要日子',
    description: '记录重要的纪念日，倒数美好时刻',
    keywords: ['纪念日', '重要日子', '倒计时']
});

const toast = useToast();

const showAddModal = ref(false);
const showDeleteConfirm = ref(false);
const editingId = ref<string | null>(null);
const deleteId = ref<string | null>(null);
const anniversaries = ref<any[]>([]);

const form = reactive({
    icon: "🎂",
    title: "",
    date: "",
    description: ""
});

const iconOptions = [
    "🎂",
    "💕",
    "🎉",
    "💍",
    "🏠",
    "✈️",
    "🎓",
    "💼",
    "🐾",
    "🌟",
    "🎄",
    "🌸"
];
const cardColors = [
    "pink",
    "blue",
    "yellow",
    "green",
    "purple",
    "orange"
] as const;
const rotations = [-1, 0.5, -0.5, 1, -1.5, 0.8];

function formatDate(date: string) {
    return new Date(date).toLocaleDateString("zh-CN", {
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}

function getDaysUntil(date: string) {
    const target = new Date(date);
    const today = new Date();

    // 设置为今年的日期
    target.setFullYear(today.getFullYear());

    // 如果今年已过，设置为明年
    if (target < today) {
        target.setFullYear(today.getFullYear() + 1);
    }

    const diff = target.getTime() - today.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

async function loadAnniversaries() {
    try {
        const { data } = await useFetch("/api/anniversaries");
        if (data.value?.data) {
            anniversaries.value = data.value.data;
        }
    } catch (e) {
        console.error("加载纪念日失败:", e);
    }
}

function resetForm() {
    form.icon = "🎂";
    form.title = "";
    form.date = "";
    form.description = "";
    editingId.value = null;
}

function closeModal() {
    showAddModal.value = false;
    resetForm();
}

function editAnniversary(item: any) {
    editingId.value = item.id;
    form.icon = item.icon || "🎂";
    form.title = item.title;
    form.date = item.date;
    form.description = item.description || "";
    showAddModal.value = true;
}

async function saveAnniversary() {
    if (!form.title || !form.date) return;

    try {
        if (editingId.value) {
            await $fetch(`/api/anniversaries/${editingId.value}`, {
                method: "PUT",
                body: form
            });
            toast.success("已更新");
        } else {
            await $fetch("/api/anniversaries", {
                method: "POST",
                body: form
            });
            toast.success("已添加");
        }
        closeModal();
        await loadAnniversaries();
    } catch (e) {
        toast.error("保存失败");
    }
}

function deleteAnniversary(id: string) {
    deleteId.value = id;
    showDeleteConfirm.value = true;
}

async function confirmDelete() {
    if (!deleteId.value) return;

    try {
        await $fetch(`/api/anniversaries/${deleteId.value}`, {
            method: "DELETE"
        });
        toast.success("已删除");
        await loadAnniversaries();
    } catch (e) {
        toast.error("删除失败");
    }
    deleteId.value = null;
}

onMounted(loadAnniversaries);
</script>

<style scoped>

.anniversary-card {
    @apply transition-all duration-300;
}

/* 卡片内部布局 - 桌面端水平排列 */
.anniversary-card-inner {
    @apply flex items-start gap-4;
}

.anniversary-top-row {
    @apply contents;
}

.anniversary-icon {
    @apply w-14 h-14 rounded-xl flex items-center justify-center text-3xl flex-shrink-0;
    background: rgba(255, 255, 255, 0.8);
    box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.05);
}

.anniversary-content {
    @apply flex-1 min-w-0;
}

.anniversary-title {
    @apply text-lg font-bold truncate;
}

.anniversary-date {
    @apply text-sm opacity-70;
}

.anniversary-desc {
    @apply text-sm mt-2 opacity-80;
}

.anniversary-countdown {
    @apply text-center min-w-[60px] flex-shrink-0;
}

.countdown-number {
    @apply block text-2xl font-bold;
    font-family: "Ma Shan Zheng", cursive;
    color: var(--text-accent);
}

.countdown-label {
    @apply text-xs;
    color: var(--text-light);
}

.countdown-label.today {
    @apply text-base font-bold;
    color: var(--text-accent);
}

.anniversary-actions {
    @apply flex gap-1 flex-shrink-0;
}

.emoji-btn {
    @apply w-10 h-10 text-xl rounded-lg transition-all;
    background: var(--sticker-blue);
    border: 2px solid transparent;
}

.emoji-btn:hover {
    transform: scale(1.1);
}

.emoji-btn.selected {
    border-color: var(--tape-pink);
    background: var(--sticker-pink);
}

/* 列表动画 */
.list-stagger-enter-active {
    animation: sticker-stick 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) backwards;
    animation-delay: calc(var(--index) * 0.08s);
}

.list-stagger-leave-active {
    animation: sticker-stick 0.3s ease-in reverse;
}

/* ========== 移动端适配 ========== */
@media (max-width: 640px) {
    /* 卡片内部改为垂直布局 */
    .anniversary-card-inner {
        @apply flex-col gap-3;
    }

    /* 顶部行：图标 + 倒计时 + 操作按钮 */
    .anniversary-top-row {
        @apply flex items-center justify-between w-full gap-3;
        display: flex;
    }

    .anniversary-icon {
        @apply w-11 h-11 text-2xl;
    }

    .anniversary-countdown {
        @apply flex-1 text-left flex items-center gap-2;
        min-width: auto;
    }

    .countdown-number {
        @apply text-xl inline;
    }

    .countdown-label {
        @apply text-xs inline;
    }

    .countdown-label.today {
        @apply text-sm;
    }

    .anniversary-actions {
        @apply gap-1;
    }

    .anniversary-actions .btn-icon {
        @apply w-8 h-8;
    }

    /* 内容区域 */
    .anniversary-content {
        @apply w-full pt-1 border-t border-dashed;
        border-color: rgba(0, 0, 0, 0.08);
    }

    .anniversary-title {
        @apply text-base;
    }

    .anniversary-date {
        @apply text-xs;
    }

    .anniversary-desc {
        @apply text-xs mt-1.5;
    }

    /* 弹窗内 emoji 按钮 */
    .emoji-btn {
        @apply w-9 h-9 text-lg;
    }
}

/* 超小屏幕 */
@media (max-width: 400px) {
    .anniversary-icon {
        @apply w-10 h-10 text-xl;
    }

    .countdown-number {
        @apply text-lg;
    }

    .anniversary-actions .btn-icon {
        @apply w-7 h-7;
    }

    .anniversary-title {
        @apply text-sm;
    }

    .emoji-btn {
        @apply w-8 h-8 text-base;
    }
}
</style>
