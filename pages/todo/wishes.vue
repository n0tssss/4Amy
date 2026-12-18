<template>
    <PageLayout
        title="待办清单"
        subtitle="想和你一起完成的事"
        icon="⭐"
        color="yellow"
        tape-color="pink"
    >
        <template #actions>
            <button
                @click="showCategoryModal = true"
                class="btn-secondary mr-2"
            >
                📁 分类
            </button>
            <button @click="openAddModal" class="btn-primary">
                ➕ 添加
            </button>
        </template>

        <!-- 统计 -->
        <div class="stats-grid mb-6">
            <StickerCard color="pink" :rotation="-0.5" class="stat-card">
                <div class="stat-value">{{ totalCount }}</div>
                <div class="stat-label">全部待办</div>
            </StickerCard>
            <StickerCard color="mint" :rotation="0.5" class="stat-card">
                <div class="stat-value" style="color: #2ecc71">
                    {{ completedCount }}
                </div>
                <div class="stat-label">已完成</div>
            </StickerCard>
            <StickerCard color="yellow" :rotation="-0.3" class="stat-card">
                <div class="stat-value" style="color: var(--tape-pink)">
                    {{ milestoneCount }}
                </div>
                <div class="stat-label">里程碑</div>
            </StickerCard>
        </div>

        <!-- 分类筛选 -->
        <MFilterTabs
            v-model="currentCategoryIdStr"
            :tabs="categoryTabs"
            :scrollable="true"
            class="mb-4"
        />

        <!-- 状态筛选 -->
        <MFilterTabs
            v-model="currentFilter"
            :tabs="filterTabs"
            :scrollable="true"
            class="mb-6"
        />

        <!-- 待办列表 -->
        <div v-if="filteredWishes.length" class="space-y-4">
            <!-- 里程碑待办 -->
            <div
                v-if="milestoneWishes.length && currentFilter !== 'completed'"
                class="space-y-3"
            >
                <h3 class="text-lg font-bold flex items-center gap-2">
                    ⭐ 重要里程碑
                </h3>
                <StickerCard
                    v-for="wish in milestoneWishes"
                    :key="wish.id"
                    color="yellow"
                    :rotation="0"
                    class="milestone-card"
                    :class="{ completed: wish.status === 'completed' }"
                >
                    <WishItem
                        :wish="wish"
                        :category="getCategoryById(wish.categoryId)"
                        @toggle="toggleWish(wish)"
                        @edit="editWish(wish)"
                        @delete="deleteWish(wish)"
                        @complete="completeWish(wish)"
                    />
                </StickerCard>
            </div>

            <!-- 普通待办 -->
            <div class="space-y-3">
                <h3
                    v-if="
                        milestoneWishes.length &&
                        normalWishes.length &&
                        currentFilter !== 'completed'
                    "
                    class="text-lg font-bold"
                >
                    📝 待办事项
                </h3>
                <StickerCard
                    v-for="(wish, i) in normalWishes"
                    :key="wish.id"
                    :color="['pink', 'blue', 'mint'][i % 3]"
                    :rotation="rotations[i % rotations.length]"
                    :class="{ completed: wish.status === 'completed' }"
                >
                    <WishItem
                        :wish="wish"
                        :category="getCategoryById(wish.categoryId)"
                        @toggle="toggleWish(wish)"
                        @edit="editWish(wish)"
                        @delete="deleteWish(wish)"
                        @complete="completeWish(wish)"
                    />
                </StickerCard>
            </div>
        </div>

        <!-- 空状态 -->
        <AppEmpty
            v-else
            icon="💫"
            title="还没有待办"
            description="添加一个想一起完成的待办吧~"
            :image="action.confirm"
            action-text="添加待办"
            @action="openAddModal"
        />

        <!-- 添加/编辑待办弹窗 -->
        <MModal
            v-model="showAddModal"
            :title="editingWish ? '编辑待办' : '添加待办'"
        >
            <form @submit.prevent="saveWish" class="space-y-4">
                <div class="form-item">
                    <label class="form-label">待办标题 *</label>
                    <input
                        v-model="form.title"
                        type="text"
                        class="input-sticker"
                        placeholder="想一起做什么呢？"
                        required
                    />
                </div>
                <div class="form-item">
                    <label class="form-label">描述</label>
                    <textarea
                        v-model="form.description"
                        class="input-sticker resize-none"
                        placeholder="描述一下这个待办..."
                        rows="3"
                    ></textarea>
                </div>
                <div class="form-item">
                    <label class="form-label">分类</label>
                    <div class="category-select">
                        <button
                            v-for="cat in categories"
                            :key="cat.id"
                            type="button"
                            @click="form.categoryId = cat.id"
                            class="category-option"
                            :class="{ selected: form.categoryId === cat.id }"
                        >
                            <span class="cat-icon">{{ cat.icon }}</span>
                            <span class="cat-name">{{ cat.name }}</span>
                        </button>
                    </div>
                </div>
                <div class="flex items-center gap-3">
                    <input
                        v-model="form.isMilestone"
                        type="checkbox"
                        id="milestone"
                        class="w-5 h-5 rounded"
                    />
                    <label for="milestone">⭐ 标记为重要里程碑</label>
                </div>
            </form>
            <template #footer>
                <button @click="showAddModal = false" class="btn-secondary">
                    取消
                </button>
                <button
                    @click="saveWish"
                    class="btn-primary"
                    :disabled="!form.title"
                >
                    {{ editingWish ? "保存" : "添加" }}
                </button>
            </template>
        </MModal>

        <!-- 分类管理弹窗 -->
        <MModal v-model="showCategoryModal" title="📁 分类管理" size="md">
            <div class="category-manager">
                <!-- 添加新分类 -->
                <div class="add-category-form mb-4">
                    <div class="flex gap-2">
                        <button
                            type="button"
                            @click="showIconPicker = !showIconPicker"
                            class="icon-picker-btn"
                        >
                            {{ newCategory.icon }}
                        </button>
                        <input
                            v-model="newCategory.name"
                            type="text"
                            class="input-sticker flex-1"
                            placeholder="新分类名称"
                            @keyup.enter="addCategory"
                        />
                        <button
                            @click="addCategory"
                            class="btn-primary"
                            :disabled="!newCategory.name.trim()"
                        >
                            添加
                        </button>
                    </div>
                    <!-- 图标选择器 -->
                    <Transition name="slide-up">
                        <div v-if="showIconPicker" class="icon-picker">
                            <button
                                v-for="icon in categoryIcons"
                                :key="icon"
                                type="button"
                                @click="
                                    newCategory.icon = icon;
                                    showIconPicker = false;
                                "
                                class="icon-option"
                            >
                                {{ icon }}
                            </button>
                        </div>
                    </Transition>
                </div>

                <!-- 分类列表 -->
                <div class="category-list">
                    <div
                        v-for="cat in categories"
                        :key="cat.id"
                        class="category-item"
                    >
                        <span class="cat-icon">{{ cat.icon }}</span>
                        <span class="cat-name flex-1">{{ cat.name }}</span>
                        <span class="cat-count"
                            >{{ cat.wishCount || 0 }} 个待办</span
                        >
                        <button
                            v-if="!cat.isBuiltin"
                            @click="deleteCategory(cat)"
                            class="btn-icon text-red-400"
                            title="删除"
                        >
                            🗑️
                        </button>
                        <span v-else class="text-xs opacity-50">内置</span>
                    </div>
                </div>
            </div>
        </MModal>

        <!-- 完成待办弹窗 -->
        <MModal v-model="showCompleteModal" title="🎉 完成待办！" size="md">
            <div class="text-center mb-6">
                <GifSticker
                    :src="action.celebrate"
                    size="lg"
                    :rotation="0"
                    :ribbon="false"
                />
                <h3 class="text-xl font-bold mt-4">
                    {{ completingWish?.title }}
                </h3>
                <p class="opacity-60">我们又完成了一个待办！太棒啦~</p>
            </div>
            <form @submit.prevent="submitComplete" class="space-y-4">
                <div class="form-item">
                    <label class="form-label">完成感想</label>
                    <textarea
                        v-model="completeForm.note"
                        class="input-sticker resize-none"
                        placeholder="记录一下完成的感受~"
                        rows="3"
                    ></textarea>
                </div>
            </form>
            <template #footer>
                <button
                    @click="showCompleteModal = false"
                    class="btn-secondary"
                >
                    稍后再说
                </button>
                <button @click="submitComplete" class="btn-primary">
                    完成 🎉
                </button>
            </template>
        </MModal>

        <MConfirm
            v-model="showDeleteConfirm"
            title="删除待办"
            message="确定要删除这个待办吗？"
            type="danger"
            confirm-text="删除"
            @confirm="confirmDelete"
        />
        <MConfirm
            v-model="showDeleteCategoryConfirm"
            title="删除分类"
            :message="`确定要删除「${deletingCategory?.name}」分类吗？该分类下的待办将移至「其他」分类。`"
            type="danger"
            confirm-text="删除"
            @confirm="confirmDeleteCategory"
        />
    </PageLayout>
</template>

<script setup lang="ts">
import type { Wish } from "~/types";

interface WishCategory {
    id: string;
    name: string;
    icon: string;
    color: string;
    sortOrder: number;
    isBuiltin: boolean;
    wishCount: number;
}

definePageMeta({ layout: "default" });

// SEO
useSeo({
    title: '待办',
    description: '管理待办事项，共享任务清单',
    keywords: ['待办', '任务', '清单']
});

const { action } = useStickers();
const toast = useToast();
const { triggerRefresh } = useDataRefresh();

const showAddModal = ref(false);
const showCompleteModal = ref(false);
const showDeleteConfirm = ref(false);
const showCategoryModal = ref(false);
const showDeleteCategoryConfirm = ref(false);
const showIconPicker = ref(false);
const editingWish = ref<Wish | null>(null);
const completingWish = ref<Wish | null>(null);
const deletingWish = ref<Wish | null>(null);
const deletingCategory = ref<WishCategory | null>(null);
const currentFilter = ref("all");
const currentCategoryId = ref<string | null>(null);
const rotations = [-1, 0.5, -0.5, 1];

// 用于 MFilterTabs 的字符串版本 categoryId
const currentCategoryIdStr = computed({
    get: () => currentCategoryId.value || "all",
    set: (val) => {
        currentCategoryId.value = val === "all" ? null : val;
    }
});

// 分类标签
const categoryTabs = computed(() => [
    { label: "全部", value: "all" },
    ...categories.value.map((cat) => ({
        label: cat.name,
        value: cat.id,
        icon: cat.icon,
        count: cat.wishCount || undefined
    }))
]);

// 状态筛选标签
const filterTabs = computed(() =>
    filters.map((f) => ({
        label: f.label,
        value: f.value
    }))
);

const form = reactive({
    title: "",
    description: "",
    categoryId: "",
    isMilestone: false
});
const completeForm = reactive({ note: "" });
const newCategory = reactive({ name: "", icon: "📌" });
const filters = [
    { label: "全部", value: "all" },
    { label: "待完成", value: "pending" },
    { label: "进行中", value: "in_progress" },
    { label: "已完成", value: "completed" }
];

const categoryIcons = [
    "📌",
    "✈️",
    "🍜",
    "🎬",
    "🏃",
    "🏠",
    "📚",
    "💕",
    "🎮",
    "🎵",
    "🎨",
    "📷",
    "🛍️",
    "💼",
    "🎁",
    "⭐",
    "🌟",
    "💫",
    "🔥",
    "💪"
];

// 获取分类
const { data: categoriesData, refresh: refreshCategories } = await useFetch(
    "/api/wish-categories"
);
const categories = computed(
    () => (categoriesData.value?.data || []) as WishCategory[]
);

// 获取待办
const { data, refresh } = await useFetch("/api/wishes");
const wishes = computed(() => (data.value?.data || []) as Wish[]);
const totalCount = computed(() => wishes.value.length);
const completedCount = computed(
    () => wishes.value.filter((w) => w.status === "completed").length
);
const milestoneCount = computed(
    () => wishes.value.filter((w) => w.isMilestone).length
);

// 根据分类和状态筛选
const filteredWishes = computed(() => {
    let result = wishes.value;

    // 分类筛选
    if (currentCategoryId.value) {
        result = result.filter((w) => w.categoryId === currentCategoryId.value);
    }

    // 状态筛选
    if (currentFilter.value !== "all") {
        result = result.filter((w) => w.status === currentFilter.value);
    }

    return result;
});

const milestoneWishes = computed(() =>
    filteredWishes.value.filter(
        (w) => w.isMilestone && w.status !== "completed"
    )
);
const normalWishes = computed(() =>
    filteredWishes.value.filter(
        (w) => !w.isMilestone || w.status === "completed"
    )
);

function getCategoryById(id: string | null) {
    if (!id) return null;
    return categories.value.find((c) => c.id === id) || null;
}

function openAddModal() {
    resetForm();
    // 如果当前有选中分类，则默认选中该分类
    if (currentCategoryId.value) {
        form.categoryId = currentCategoryId.value;
    }
    showAddModal.value = true;
}

async function toggleWish(wish: Wish) {
    if (wish.status === "completed") {
        await useFetch("/api/wishes/" + wish.id, {
            method: "PUT",
            body: { status: "pending" }
        });
        refresh();
        return;
    }
    completeWish(wish);
}

function editWish(wish: Wish) {
    editingWish.value = wish;
    form.title = wish.title;
    form.description = wish.description || "";
    form.categoryId = wish.categoryId || "";
    form.isMilestone = wish.isMilestone;
    showAddModal.value = true;
}

async function saveWish() {
    if (!form.title.trim()) return;
    const body = {
        title: form.title,
        description: form.description || null,
        categoryId: form.categoryId || null,
        isMilestone: form.isMilestone
    };
    if (editingWish.value) {
        await useFetch("/api/wishes/" + editingWish.value.id, {
            method: "PUT",
            body
        });
        toast.success("更新成功");
    } else {
        await useFetch("/api/wishes", { method: "POST", body });
        toast.success("添加成功");
    }
    showAddModal.value = false;
    resetForm();
    refresh();
    refreshCategories();
    triggerRefresh(["wishes", "showcase"]);
}

function completeWish(wish: Wish) {
    completingWish.value = wish;
    completeForm.note = "";
    showCompleteModal.value = true;
}

async function submitComplete() {
    if (!completingWish.value) return;
    await useFetch("/api/wishes/" + completingWish.value.id, {
        method: "PUT",
        body: { status: "completed", completedNote: completeForm.note }
    });
    toast.success("太棒了！又完成了一个待办~ 🎉");
    showCompleteModal.value = false;
    completingWish.value = null;
    refresh();
    refreshCategories();
    triggerRefresh(["wishes", "showcase"]);
}

function deleteWish(wish: Wish) {
    deletingWish.value = wish;
    showDeleteConfirm.value = true;
}

async function confirmDelete() {
    if (!deletingWish.value) return;
    await useFetch("/api/wishes/" + deletingWish.value.id, {
        method: "DELETE"
    });
    toast.success("删除成功");
    deletingWish.value = null;
    refresh();
    refreshCategories();
    triggerRefresh(["wishes", "showcase"]);
}

// 分类管理
async function addCategory() {
    if (!newCategory.name.trim()) return;
    try {
        await $fetch("/api/wish-categories", {
            method: "POST",
            body: { name: newCategory.name, icon: newCategory.icon }
        });
        toast.success("添加成功");
        newCategory.name = "";
        newCategory.icon = "📌";
        refreshCategories();
    } catch (e) {
        toast.error("添加失败");
    }
}

function deleteCategory(cat: WishCategory) {
    deletingCategory.value = cat;
    showDeleteCategoryConfirm.value = true;
}

async function confirmDeleteCategory() {
    if (!deletingCategory.value) return;
    try {
        await $fetch(`/api/wish-categories/${deletingCategory.value.id}`, {
            method: "DELETE"
        });
        toast.success("删除成功");
        deletingCategory.value = null;
        refreshCategories();
        refresh();
    } catch (e: any) {
        toast.error(e?.data?.error?.message || "删除失败");
    }
}

function resetForm() {
    editingWish.value = null;
    form.title = "";
    form.description = "";
    form.categoryId = "";
    form.isMilestone = false;
}

watch(showAddModal, (val) => {
    if (!val) resetForm();
});
</script>

<style scoped>
/* 统计卡片网格 - 移动端优化 */
.stats-grid {
    @apply grid gap-3;
    grid-template-columns: repeat(3, 1fr);
}

@media (max-width: 479px) {
    .stats-grid {
        grid-template-columns: 1fr;
    }
}

.stat-card {
    @apply text-center p-3;
}

@media (min-width: 480px) {
    .stat-card {
        @apply p-4;
    }
}

.stat-value {
    @apply text-2xl font-bold;
}

@media (min-width: 480px) {
    .stat-value {
        @apply text-3xl;
    }
}

.stat-label {
    @apply text-xs opacity-60;
}

@media (min-width: 480px) {
    .stat-label {
        @apply text-sm;
    }
}

.milestone-card {
    background: linear-gradient(
        135deg,
        var(--sticker-yellow) 0%,
        var(--sticker-pink) 100%
    );
}

.completed {
    @apply opacity-60;
}

/* 分类选择 - 移动端优化 */
.category-select {
    @apply grid gap-2;
    grid-template-columns: repeat(2, 1fr);
}

@media (min-width: 480px) {
    .category-select {
        @apply flex flex-wrap;
        display: flex;
    }
}

.category-option {
    @apply px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all text-sm;
    background: var(--sticker-blue);
    border: 2px solid transparent;
}

.category-option:hover {
    transform: translateY(-1px);
}

.category-option.selected {
    background: var(--sticker-pink);
    border-color: var(--tape-pink);
}

.cat-icon {
    font-size: 1.1em;
}

/* 分类管理 */
.add-category-form {
    @apply p-3 rounded-lg;
    background: var(--sticker-blue);
}

.icon-picker-btn {
    @apply w-10 h-10 rounded-lg text-xl flex items-center justify-center flex-shrink-0;
    background: white;
    border: 2px dashed var(--tape-mint);
}

.icon-picker {
    @apply mt-2 p-2 rounded-lg flex flex-wrap gap-1;
    background: white;
}

.icon-option {
    @apply w-8 h-8 rounded flex items-center justify-center text-lg transition-all;
}

.icon-option:hover {
    background: var(--sticker-pink);
    transform: scale(1.1);
}

.category-list {
    @apply space-y-2;
}

.category-item {
    @apply flex items-center gap-2 p-3 rounded-lg flex-wrap;
    background: var(--sticker-yellow);
}

@media (min-width: 480px) {
    .category-item {
        @apply gap-3 flex-nowrap;
    }
}

.category-item .cat-icon {
    @apply text-xl;
}

.category-item .cat-name {
    @apply flex-1 min-w-0;
}

.category-item .cat-count {
    @apply text-xs opacity-60;
}
</style>
