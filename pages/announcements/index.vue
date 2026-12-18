<template>
    <PageLayout
        title="公告"
        subtitle="站点公告与更新日志"
        icon="📢"
        color="blue"
        tape-color="mint"
    >
        <template #actions v-if="isLoggedIn">
            <button @click="showCategoryModal = true" class="btn-secondary">
                📂 <span class="btn-text">分类</span>
            </button>
            <button v-if="isLoggedIn" @click="showWriteModal = true" class="btn-primary">
                ✏️ <span class="btn-text">发布</span>
            </button>
        </template>

        <!-- 分类筛选 -->
        <MFilterTabs
            :model-value="selectedCategory || ''"
            @update:model-value="selectedCategory = $event || null"
            :tabs="filterTabs"
            :scrollable="true"
            class="mb-5"
        />

        <!-- 公告列表 -->
        <div class="announcements-list" v-if="announcements.length">
            <div
                v-for="announcement in announcements"
                :key="announcement.id"
                class="announcement-card"
                :class="{ 'is-pinned': announcement.isPinned, 'is-draft': !announcement.isPublished }"
                @click="viewAnnouncement(announcement)"
            >
                <!-- 置顶标签 -->
                <span v-if="announcement.isPinned" class="pin-badge">📌 置顶</span>
                <!-- 草稿标签 -->
                <span v-if="!announcement.isPublished" class="draft-badge">草稿</span>
                
                <div class="announcement-header">
                    <span v-if="announcement.category" class="announcement-category">
                        {{ announcement.category.icon }} {{ announcement.category.name }}
                    </span>
                    <span class="announcement-date">{{ formatDate(announcement.createdAt) }}</span>
                </div>
                
                <h3 class="announcement-title">{{ announcement.title }}</h3>
                <p class="announcement-summary">{{ announcement.summary }}</p>
                
                <div class="announcement-footer">
                    <div class="announcement-author">
                        <img :src="announcement.user?.avatar || '/maltese/xiaojinmao/小金毛开心.gif'" class="author-avatar" />
                        <span class="author-name">{{ announcement.user?.nickname }}</span>
                    </div>
                    <span class="announcement-views">👁️ {{ announcement.viewCount }}</span>
                </div>
            </div>
        </div>

        <!-- 空状态 -->
        <div v-else class="empty-state">
            <span class="text-5xl mb-4 block">📢</span>
            <p class="text-lg mb-2">还没有公告</p>
            <p class="text-sm opacity-60" v-if="isLoggedIn">点击右上角"发布"按钮发布第一条公告吧~</p>
        </div>

        <!-- 加载更多 -->
        <div v-if="hasMore" class="load-more">
            <button @click="loadMore" :disabled="loading" class="btn-secondary">
                {{ loading ? '加载中...' : '加载更多' }}
            </button>
        </div>

        <!-- 公告详情弹窗 -->
        <MModal v-model="showDetailModal" :title="currentAnnouncement?.title || '公告详情'" size="xl">
            <div v-if="currentAnnouncement" class="announcement-detail">
                <div class="detail-meta">
                    <span v-if="currentAnnouncement.category" class="detail-category">
                        {{ currentAnnouncement.category.icon }} {{ currentAnnouncement.category.name }}
                    </span>
                    <span class="detail-date">{{ formatDateTime(currentAnnouncement.createdAt) }}</span>
                    <span class="detail-views">👁️ {{ currentAnnouncement.viewCount }}</span>
                </div>
                
                <div class="detail-author">
                    <img :src="currentAnnouncement.user?.avatar || '/maltese/xiaojinmao/小金毛开心.gif'" class="author-avatar" />
                    <span class="author-name">{{ currentAnnouncement.user?.nickname }}</span>
                </div>
                
                <div class="detail-content markdown-body" v-html="renderedContent"></div>
                
                <!-- 操作按钮 -->
                <div v-if="isLoggedIn && currentAnnouncement.userId === user?.id" class="detail-actions">
                    <button @click="editAnnouncement(currentAnnouncement)" class="btn-secondary">✏️ 编辑</button>
                    <button @click="confirmDelete" class="btn-danger">🗑️ 删除</button>
                </div>
            </div>
        </MModal>

        <!-- 写公告弹窗 -->
        <MModal v-model="showWriteModal" :title="editingId ? '编辑公告' : '发布公告'" size="xl">
            <div class="write-form">
                <div class="form-item">
                    <label class="form-label">标题</label>
                    <input
                        v-model="formData.title"
                        type="text"
                        class="input-sticker"
                        placeholder="公告标题"
                    />
                </div>
                <div class="form-item">
                    <label class="form-label">分类</label>
                    <MSelect
                        v-model="formData.categoryId"
                        :options="categoryOptions"
                        placeholder="选择分类（可选）"
                    />
                </div>
                <div class="form-item">
                    <label class="form-label">内容（支持 Markdown）</label>
                    <textarea
                        v-model="formData.content"
                        class="input-sticker markdown-editor"
                        placeholder="公告内容..."
                        rows="12"
                    ></textarea>
                </div>
                <div class="form-actions">
                    <div class="form-checks">
                        <label class="checkbox-label">
                            <input v-model="formData.isPublished" type="checkbox" />
                            发布
                        </label>
                        <label class="checkbox-label">
                            <input v-model="formData.isPinned" type="checkbox" />
                            置顶
                        </label>
                    </div>
                    <div class="form-btns">
                        <button class="btn-secondary" @click="showWriteModal = false">取消</button>
                        <button
                            class="btn-primary"
                            :disabled="!formData.title.trim() || !formData.content.trim()"
                            @click="saveAnnouncement"
                        >
                            {{ editingId ? '保存' : '发布' }}
                        </button>
                    </div>
                </div>
            </div>
        </MModal>

        <!-- 删除确认 -->
        <MConfirm
            v-model="showDeleteConfirm"
            title="删除公告"
            message="确定要删除这条公告吗？删除后无法恢复。"
            type="danger"
            confirm-text="删除"
            @confirm="deleteAnnouncement"
        />

        <!-- 分类管理弹窗 -->
        <MModal v-model="showCategoryModal" title="📂 管理分类" size="md">
            <div class="category-manager">
                <!-- 添加新分类 -->
                <div class="add-category-form">
                    <input
                        v-model="newCategory.icon"
                        type="text"
                        class="input-sticker icon-input"
                        placeholder="图标"
                        maxlength="2"
                    />
                    <input
                        v-model="newCategory.name"
                        type="text"
                        class="input-sticker flex-1"
                        placeholder="分类名称"
                        @keyup.enter="addCategory"
                    />
                    <button 
                        class="btn-primary" 
                        :disabled="!newCategory.name.trim()"
                        @click="addCategory"
                    >
                        添加
                    </button>
                </div>
                
                <!-- 分类列表 -->
                <div class="category-list">
                    <div
                        v-for="cat in categories"
                        :key="cat.id"
                        class="category-item"
                    >
                        <template v-if="editingCategoryId === cat.id">
                            <input
                                v-model="editCategory.icon"
                                type="text"
                                class="input-sticker icon-input"
                                maxlength="2"
                            />
                            <input
                                v-model="editCategory.name"
                                type="text"
                                class="input-sticker flex-1"
                                @keyup.enter="saveCategory"
                            />
                            <button class="btn-icon" @click="saveCategory">✓</button>
                            <button class="btn-icon" @click="editingCategoryId = null">✕</button>
                        </template>
                        <template v-else>
                            <span class="category-icon">{{ cat.icon }}</span>
                            <span class="category-name">{{ cat.name }}</span>
                            <span v-if="cat.isBuiltin" class="category-builtin">内置</span>
                            <button class="btn-icon" @click="startEditCategory(cat)">✏️</button>
                            <button 
                                v-if="!cat.isBuiltin" 
                                class="btn-icon danger" 
                                @click="removeCategory(cat.id)"
                            >🗑️</button>
                        </template>
                    </div>
                    <div v-if="categories.length === 0" class="category-empty">
                        还没有分类，添加一个吧~
                    </div>
                </div>
            </div>
        </MModal>

        <!-- 删除分类确认 -->
        <MConfirm
            v-model="showDeleteCategoryConfirm"
            title="删除分类"
            message="确定要删除这个分类吗？该分类下的公告不会被删除。"
            type="danger"
            confirm-text="删除"
            @confirm="confirmDeleteCategory"
        />
    </PageLayout>
</template>

<script setup lang="ts">
import { marked } from "marked";

// 配置 marked：链接在新标签页打开
const renderer = new marked.Renderer();
const originalLinkRenderer = renderer.link.bind(renderer);
renderer.link = function(href, title, text) {
    const html = originalLinkRenderer(href, title, text);
    return html.replace(/^<a /, '<a target="_blank" rel="noopener noreferrer" ');
};
marked.setOptions({ renderer });

// 简化的公告类型（用于列表显示）
interface AnnouncementItem {
    id: string;
    title: string;
    content: string;
    summary: string | null;
    categoryId: string | null;
    isPublished: boolean;
    isPinned: boolean;
    viewCount: number;
    userId: string;
    createdAt: string;
    updatedAt: string;
    user?: {
        id: string;
        accountId: string;
        nickname: string;
        avatar: string | null;
    } | null;
    category?: {
        id: string;
        name: string;
        icon: string;
        color: string;
    } | null;
}

interface AnnouncementCategory {
    id: string;
    name: string;
    icon: string;
    color: string;
    sortOrder: number;
    isBuiltin: boolean;
    announcementCount?: number;
    createdAt: string;
    updatedAt: string;
}

definePageMeta({ layout: "default" });

// SEO
useSeo({
    title: '公告',
    description: '站点公告与更新日志',
    keywords: ['公告', '更新日志', '通知']
});

const route = useRoute();
const { isLoggedIn, user } = useAuth();
const toast = useToast();
const { triggerRefresh } = useDataRefresh();

// 公告列表
const announcements = ref<AnnouncementItem[]>([]);
const loading = ref(false);
const hasMore = ref(true);
const page = ref(1);
const pageSize = 20;
const selectedCategory = ref<string | null>(null);

// 分类列表
const categories = ref<AnnouncementCategory[]>([]);

// 当前查看的公告
const currentAnnouncement = ref<AnnouncementItem | null>(null);
const showDetailModal = ref(false);

// 写公告
const showWriteModal = ref(false);
const editingId = ref<string | null>(null);
const formData = ref({
    title: "",
    content: "",
    categoryId: "",
    isPublished: true,
    isPinned: false
});

// 删除确认
const showDeleteConfirm = ref(false);

// 分类管理
const showCategoryModal = ref(false);
const showDeleteCategoryConfirm = ref(false);
const deletingCategoryId = ref<string | null>(null);
const editingCategoryId = ref<string | null>(null);
const newCategory = ref({ icon: "📌", name: "" });
const editCategory = ref({ icon: "", name: "" });

// 分类选项
const categoryOptions = computed(() => [
    { label: "无分类", value: "" },
    ...categories.value.map((c) => ({
        label: `${c.icon} ${c.name}`,
        value: c.id
    }))
]);

// 筛选标签（用于 MFilterTabs 组件）
const filterTabs = computed(() => [
    { label: "全部", value: "" },
    ...categories.value.map((c) => ({
        label: c.name,
        value: c.id,
        icon: c.icon
    }))
]);

// 渲染 Markdown 内容
const renderedContent = computed(() => {
    if (!currentAnnouncement.value?.content) return "";
    return marked(currentAnnouncement.value.content, {
        breaks: true,
        gfm: true
    });
});

// 加载分类
async function loadCategories() {
    const { data } = await useFetch("/api/announcement-categories");
    if (data.value?.success) {
        categories.value = data.value.data;
    }
}

// 加载公告列表
async function loadAnnouncements(reset = false) {
    if (loading.value) return;
    if (reset) {
        page.value = 1;
        announcements.value = [];
        hasMore.value = true;
    }
    if (!hasMore.value) return;

    loading.value = true;
    try {
        const params: Record<string, any> = {
            page: page.value,
            pageSize
        };
        if (selectedCategory.value) {
            params.categoryId = selectedCategory.value;
        }

        const { data } = await useFetch("/api/announcements", { params });
        if (data.value?.success) {
            const items = data.value.data.items;
            if (reset) {
                announcements.value = items;
            } else {
                announcements.value.push(...items);
            }
            hasMore.value = page.value < data.value.data.pagination.totalPages;
            page.value++;
        }
    } finally {
        loading.value = false;
    }
}

// 加载更多
function loadMore() {
    loadAnnouncements();
}

// 监听分类变化
watch(selectedCategory, () => {
    loadAnnouncements(true);
});

// 查看公告详情
async function viewAnnouncement(announcement: AnnouncementItem) {
    const { data } = await useFetch(`/api/announcements/${announcement.id}`);
    if (data.value?.success && data.value?.data) {
        currentAnnouncement.value = data.value.data as AnnouncementItem;
        showDetailModal.value = true;
    }
}

// 编辑公告
function editAnnouncement(announcement: AnnouncementItem) {
    editingId.value = announcement.id;
    formData.value = {
        title: announcement.title,
        content: announcement.content,
        categoryId: announcement.categoryId || "",
        isPublished: announcement.isPublished,
        isPinned: announcement.isPinned
    };
    showDetailModal.value = false;
    showWriteModal.value = true;
}

// 保存公告
async function saveAnnouncement() {
    if (!formData.value.title.trim() || !formData.value.content.trim()) return;

    const body = {
        title: formData.value.title,
        content: formData.value.content,
        categoryId: formData.value.categoryId || null,
        isPublished: formData.value.isPublished,
        isPinned: formData.value.isPinned
    };

    let result;
    if (editingId.value) {
        result = await useFetch(`/api/announcements/${editingId.value}`, {
            method: "PUT",
            body
        });
    } else {
        result = await useFetch("/api/announcements", {
            method: "POST",
            body
        });
    }

    if (result.data.value?.success) {
        toast.success(editingId.value ? "保存成功" : "发布成功");
        showWriteModal.value = false;
        resetForm();
        loadAnnouncements(true);
        // 触发公告数据刷新，同步侧边栏组件
        triggerRefresh("announcements");
    } else {
        toast.error((result.data.value as any)?.error?.message || "保存失败");
    }
}

// 确认删除
function confirmDelete() {
    showDeleteConfirm.value = true;
}

// 删除公告
async function deleteAnnouncement() {
    if (!currentAnnouncement.value) return;

    const { data } = await useFetch(`/api/announcements/${currentAnnouncement.value.id}`, {
        method: "DELETE"
    });

    if (data.value?.success) {
        toast.success("删除成功");
        showDetailModal.value = false;
        currentAnnouncement.value = null;
        loadAnnouncements(true);
        // 触发公告数据刷新，同步侧边栏组件
        triggerRefresh("announcements");
    } else {
        toast.error((data.value as any)?.error?.message || "删除失败");
    }
}

// 重置表单
function resetForm() {
    editingId.value = null;
    formData.value = {
        title: "",
        content: "",
        categoryId: "",
        isPublished: true,
        isPinned: false
    };
}

// 分类管理相关函数
async function addCategory() {
    if (!newCategory.value.name.trim()) return;
    try {
        await $fetch("/api/announcement-categories", {
            method: "POST",
            body: {
                name: newCategory.value.name.trim(),
                icon: newCategory.value.icon || "📌"
            }
        });
        toast.success("分类添加成功");
        newCategory.value = { icon: "📌", name: "" };
        loadCategories();
    } catch (e) {
        toast.error("添加失败");
    }
}

function startEditCategory(cat: AnnouncementCategory) {
    editingCategoryId.value = cat.id;
    editCategory.value = { icon: cat.icon, name: cat.name };
}

async function saveCategory() {
    if (!editCategory.value.name.trim() || !editingCategoryId.value) return;
    try {
        await $fetch(`/api/announcement-categories/${editingCategoryId.value}`, {
            method: "PUT",
            body: {
                name: editCategory.value.name.trim(),
                icon: editCategory.value.icon || "📌"
            }
        });
        toast.success("分类已更新");
        editingCategoryId.value = null;
        loadCategories();
    } catch (e) {
        toast.error("更新失败");
    }
}

function removeCategory(id: string) {
    deletingCategoryId.value = id;
    showDeleteCategoryConfirm.value = true;
}

async function confirmDeleteCategory() {
    if (!deletingCategoryId.value) return;
    try {
        await $fetch(`/api/announcement-categories/${deletingCategoryId.value}`, {
            method: "DELETE"
        });
        toast.success("分类已删除");
        deletingCategoryId.value = null;
        loadCategories();
    } catch (e) {
        toast.error("删除失败");
    }
}

// 格式化日期
function formatDate(date: string) {
    if (!date) return "";
    const d = new Date(date);
    return d.toLocaleDateString("zh-CN");
}

function formatDateTime(date: string) {
    if (!date) return "";
    const d = new Date(date);
    return d.toLocaleDateString("zh-CN") + " " + d.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
}

// 打开指定公告
async function openAnnouncementById(id: string) {
    const { data } = await useFetch(`/api/announcements/${id}`);
    if (data.value?.success && data.value?.data) {
        currentAnnouncement.value = data.value.data as AnnouncementItem;
        showDetailModal.value = true;
    }
}

// 监听 URL 参数 id 变化（用户已在页面时点击侧边栏组件）
watch(() => route.query.id, (newId) => {
    if (newId) {
        openAnnouncementById(newId as string);
    }
});

// 初始化
onMounted(async () => {
    loadCategories();
    await loadAnnouncements(true);
    
    // 检查 URL 参数，自动打开对应公告
    const id = route.query.id as string;
    if (id) {
        openAnnouncementById(id);
    }
});
</script>

<style scoped>
/* 移动端按钮文字隐藏 */
@media (max-width: 480px) {
    .btn-text {
        display: none;
    }
}

/* MFilterTabs 主题色覆盖 */
:deep(.filter-tab.active) {
    background: var(--sticker-blue);
    border-color: var(--tape-blue);
}

/* 公告列表 */
.announcements-list {
    @apply grid gap-4;
    grid-template-columns: repeat(auto-fill, minmax(min(280px, 100%), 1fr));
}

@media screen and (max-width: 640px) {
    .announcements-list {
        grid-template-columns: 1fr;
    }
}

.announcement-card {
    @apply relative p-4 rounded-2xl cursor-pointer transition-all;
    background: var(--bg-paper);
    box-shadow: var(--shadow-sticker);
}

.announcement-card:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-sticker-hover);
}

.announcement-card.is-pinned {
    border: 2px solid var(--tape-pink);
}

.announcement-card.is-draft {
    opacity: 0.7;
}

.pin-badge {
    @apply absolute top-3 right-3 text-xs px-2 py-0.5 rounded-full;
    background: var(--sticker-pink);
    color: var(--text-pink);
}

.draft-badge {
    @apply absolute top-3 right-3 text-xs px-2 py-0.5 rounded-full;
    background: var(--sticker-yellow);
    color: #8b4513;
}

.announcement-header {
    @apply flex items-center justify-between mb-2;
}

.announcement-category {
    @apply text-xs px-2 py-0.5 rounded-full;
    background: var(--sticker-blue);
    color: var(--text-primary);
}

.announcement-date {
    @apply text-xs;
    color: var(--text-light);
}

.announcement-title {
    @apply text-lg font-bold mb-2 line-clamp-2;
    color: var(--text-primary);
}

.announcement-summary {
    @apply text-sm mb-3 line-clamp-2;
    color: var(--text-secondary);
}

.announcement-footer {
    @apply flex items-center justify-between;
}

.announcement-author {
    @apply flex items-center gap-2;
}

.author-avatar {
    @apply w-6 h-6 rounded-full;
    border: 1px solid var(--tape-pink);
}

.author-name {
    @apply text-xs;
    color: var(--text-secondary);
}

.announcement-views {
    @apply text-xs;
    color: var(--text-light);
}

/* 空状态 */
.empty-state {
    @apply text-center py-12;
    color: var(--text-secondary);
}

/* 加载更多 */
.load-more {
    @apply text-center mt-6;
}

/* 公告详情 */
.announcement-detail {
    @apply space-y-4;
}

.detail-meta {
    @apply flex flex-wrap items-center gap-3;
}

.detail-category {
    @apply text-sm px-2 py-0.5 rounded-full;
    background: var(--sticker-blue);
}

.detail-date,
.detail-views {
    @apply text-sm;
    color: var(--text-light);
}

.detail-author {
    @apply flex items-center gap-3 py-3;
    border-bottom: 1px dashed rgba(0, 0, 0, 0.08);
}

.detail-author .author-avatar {
    @apply w-10 h-10;
}

.detail-author .author-name {
    @apply text-base font-medium;
    color: var(--text-primary);
}

.detail-content {
    @apply text-sm leading-relaxed;
    color: var(--text-primary);
}

/* Markdown 样式 */
.detail-content :deep(p) {
    @apply mb-3;
}

.detail-content :deep(h1) {
    @apply text-xl font-bold mt-5 mb-3 pb-2;
    border-bottom: 2px solid rgba(100, 180, 246, 0.3);
}

.detail-content :deep(h2) {
    @apply text-lg font-bold mt-4 mb-2;
}

.detail-content :deep(h3) {
    @apply text-base font-bold mt-3 mb-2;
}

.detail-content :deep(ul) {
    @apply pl-5 mb-3;
    list-style-type: disc;
}

.detail-content :deep(ol) {
    @apply pl-5 mb-3;
    list-style-type: decimal;
}

.detail-content :deep(li) {
    @apply mb-1;
}

.detail-content :deep(code) {
    @apply px-1.5 py-0.5 rounded text-xs;
    background: rgba(100, 180, 246, 0.15);
    color: rgb(50, 120, 180);
    font-family: 'Consolas', 'Monaco', monospace;
}

.detail-content :deep(pre) {
    @apply rounded-lg p-3 my-3 overflow-x-auto text-xs;
    background: #2d2d2d;
    color: #f8f8f2;
}

.detail-content :deep(pre code) {
    @apply p-0;
    background: transparent;
    color: inherit;
}

.detail-content :deep(blockquote) {
    @apply pl-3 my-3 text-sm italic;
    border-left: 3px solid var(--tape-blue);
    color: var(--text-secondary);
    background: rgba(100, 180, 246, 0.08);
    padding: 8px 12px;
    border-radius: 0 8px 8px 0;
}

.detail-content :deep(a) {
    color: rgb(50, 120, 180);
    text-decoration: underline;
}

.detail-content :deep(img) {
    @apply max-w-full rounded-lg my-3;
}

.detail-actions {
    @apply flex gap-2 pt-4;
    border-top: 1px dashed rgba(0, 0, 0, 0.08);
}

/* 写公告表单 */
.write-form {
    @apply space-y-4;
}

.markdown-editor {
    font-family: monospace;
    line-height: 1.6;
}

.form-actions {
    @apply flex items-center justify-between pt-2;
}

.form-checks {
    @apply flex items-center gap-4;
}

.checkbox-label {
    @apply flex items-center gap-2 text-sm cursor-pointer;
    color: var(--text-secondary);
}

.checkbox-label input {
    @apply w-4 h-4;
    accent-color: var(--tape-blue);
}

.form-btns {
    @apply flex gap-2;
}

/* 分类管理 */
.category-manager {
    @apply space-y-4;
}

.add-category-form {
    @apply flex gap-2;
}

.icon-input {
    @apply text-center;
    width: 50px;
    flex-shrink: 0;
}

.category-list {
    @apply space-y-2 max-h-64 overflow-y-auto;
}

.category-item {
    @apply flex items-center gap-2 p-2 rounded-lg;
    background: rgba(100, 180, 246, 0.1);
}

.category-icon {
    @apply text-lg w-8 text-center;
}

.category-name {
    @apply flex-1 font-medium;
    color: var(--text-primary);
}

.category-builtin {
    @apply text-xs px-2 py-0.5 rounded-full;
    background: rgba(100, 180, 246, 0.2);
    color: var(--text-light);
}

.btn-icon {
    @apply w-8 h-8 flex items-center justify-center rounded-lg transition-all;
    background: rgba(255, 255, 255, 0.5);
}

.btn-icon:hover {
    background: rgba(255, 255, 255, 0.8);
    transform: scale(1.1);
}

.btn-icon.danger:hover {
    background: rgba(231, 76, 60, 0.1);
}

.category-empty {
    @apply text-center py-6 text-sm;
    color: var(--text-light);
}

.btn-danger {
    @apply px-4 py-2 text-sm rounded-xl transition-all;
    background: rgba(231, 76, 60, 0.1);
    color: #e74c3c;
}

.btn-danger:hover {
    background: rgba(231, 76, 60, 0.2);
}

/* ========== 移动端适配 ========== */
@media screen and (max-width: 640px) {
    /* 公告卡片移动端优化 */
    .announcement-card {
        @apply p-3;
    }
    
    .announcement-title {
        @apply text-base mb-1.5;
    }
    
    .announcement-summary {
        @apply text-xs mb-2;
    }
    
    .announcement-header {
        @apply mb-1.5;
    }
    
    .announcement-category {
        font-size: 0.65rem;
        @apply px-1.5 py-0.5;
    }
    
    .announcement-date {
        font-size: 0.65rem;
    }
    
    .pin-badge,
    .draft-badge {
        font-size: 0.6rem;
        @apply px-1.5 py-0.5 top-2 right-2;
    }
    
    /* 空状态移动端 */
    .empty-state {
        @apply py-8;
    }
    
    .empty-state .text-5xl {
        @apply text-4xl;
    }
    
    .empty-state .text-lg {
        @apply text-base;
    }
    
    /* 公告详情弹窗移动端 */
    .announcement-detail {
        @apply space-y-3;
    }
    
    .detail-meta {
        @apply gap-2;
    }
    
    .detail-category {
        @apply text-xs px-1.5 py-0.5;
    }
    
    .detail-date,
    .detail-views {
        @apply text-xs;
    }
    
    .detail-author .author-avatar {
        @apply w-8 h-8;
    }
    
    .detail-author .author-name {
        @apply text-sm;
    }
    
    .detail-content {
        @apply text-xs;
    }
    
    .detail-actions {
        @apply flex-col gap-2 pt-3;
    }
    
    .detail-actions button {
        @apply w-full justify-center;
    }
    
    /* 写公告表单移动端 */
    .write-form {
        @apply space-y-3;
    }
    
    .write-form .markdown-editor {
        min-height: 180px;
        font-size: 14px;
    }
    
    .form-actions {
        @apply flex-col gap-3;
    }
    
    .form-checks {
        @apply w-full justify-start;
    }
    
    .form-btns {
        @apply w-full;
    }
    
    .form-btns button {
        @apply flex-1;
    }
    
    /* 分类管理弹窗移动端 */
    .add-category-form {
        @apply flex-wrap gap-1.5;
    }
    
    .add-category-form .icon-input {
        width: 42px;
    }
    
    .add-category-form .flex-1 {
        flex: 1 1 calc(100% - 130px);
        min-width: 100px;
    }
    
    .add-category-form .btn-primary {
        @apply px-3 text-sm;
    }
    
    .category-item {
        @apply p-1.5 gap-1.5;
    }
    
    .category-icon {
        @apply text-base w-6;
    }
    
    .category-name {
        @apply text-sm;
    }
    
    .btn-icon {
        @apply w-7 h-7;
    }
}

/* ========== 超小屏适配 ========== */
@media screen and (max-width: 380px) {
    .announcement-card {
        @apply p-2.5;
    }
    
    .announcement-footer {
        @apply flex-wrap gap-1;
    }
    
    .announcement-author {
        @apply gap-1.5;
    }
    
    .author-avatar {
        @apply w-5 h-5;
    }
    
    .author-name {
        font-size: 0.65rem;
    }
    
    .announcement-views {
        font-size: 0.65rem;
    }
}
</style>
