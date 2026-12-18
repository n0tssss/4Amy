<template>
    <PageLayout
        title="日记本"
        subtitle="记录我们的故事"
        icon="📖"
        color="purple"
        tape-color="yellow"
    >
        <template #actions v-if="isLoggedIn">
            <button @click="showCategoryModal = true" class="btn-secondary">
                📂 <span class="btn-text">分类</span>
            </button>
            <button @click="showWriteModal = true" class="btn-primary">
                ✏️ <span class="btn-text">写日记</span>
            </button>
        </template>

        <!-- 书本容器 -->
        <div class="book-container">
            <!-- 书本 -->
            <div class="diary-book">
                <!-- 白色底层 -->
                <div class="book-white-bg"></div>
                <!-- 封面 -->
                <div 
                    class="book-cover" 
                    :class="{ 'book-active': isCoverOpen }"
                    @click="toggleCover"
                    ref="bookCover"
                >
                    <div class="cover-content">
                        <p class="cover-title">{{ settings.diary_title || '日记小本本' }}</p>
                        <img :src="settings.gif_diary_cover" class="cover-gif" alt="" />
                    </div>
                </div>
                <!-- 目录页 -->
                <div 
                    class="book-catalog"
                    :class="{ 'book-active': isCatalogOpen }"
                    ref="bookCatalog"
                    @scroll="handleScroll"
                >
                    <p class="catalog-title">目 录</p>
                    
                    <!-- 分类筛选 -->
                    <div class="category-filter" @click.stop>
                        <MFilterTabs
                            :model-value="selectedCategory || ''"
                            @update:model-value="selectedCategory = $event || null"
                            :tabs="filterTabs"
                            :scrollable="true"
                        />
                    </div>
                    
                    <!-- 日记列表 -->
                    <div class="catalog-list">
                        <div
                            v-for="(diary, index) in diaries"
                            :key="diary.id"
                            class="catalog-item"
                            @click="selectDiary(index)"
                        >
                            <span class="item-dots">·················································</span>
                            <span class="item-title">{{ diary.title }}</span>
                            <span class="item-date">{{ formatDate(diary.createdAt) }}</span>
                        </div>
                        
                        <div class="catalog-status" v-if="loading">加载中...</div>
                        <div class="catalog-status" v-else-if="!hasMore && diaries.length">— 没有更多了 —</div>
                        <div class="catalog-empty" v-else-if="diaries.length === 0">
                            <span>📖</span>
                            <p>还没有日记呢~</p>
                        </div>
                    </div>
                </div>
                <!-- 目录页背部 -->
                <div 
                    class="book-catalog-bg"
                    :class="{ 'book-active': isCatalogOpen, 'book-catalog-bg-active': isCatalogOpen }"
                    @click="toggleCatalog"
                    ref="bookCatalogBg"
                ></div>
                <!-- 内容页 -->
                <div class="book-content" v-if="diaries.length">
                    <div class="content-scroll">
                        <!-- 封面图 -->
                        <div class="content-cover" v-if="currentDiary?.coverImage">
                            <img :src="currentDiary.coverImage" alt="封面" @click="previewImage(currentDiary.coverImage)" />
                        </div>
                        
                        <div class="content-header">
                            <p class="content-title">{{ currentDiary?.title || diaries[currentIndex]?.title }}</p>
                            <div v-if="isLoggedIn && currentDiary?.userId === user?.id" class="diary-actions">
                                <button 
                                    class="action-btn edit"
                                    @click.stop="editDiary(currentDiary)"
                                    title="编辑"
                                >✏️</button>
                                <button 
                                    class="action-btn delete"
                                    @click.stop="confirmDelete"
                                    title="删除"
                                >🗑️</button>
                            </div>
                        </div>
                        <div class="content-author">
                            <img 
                                :src="currentDiary?.user?.avatar || diaries[currentIndex]?.user?.avatar || '/maltese/xiaojinmao/小金毛开心.gif'" 
                                class="author-avatar" 
                            />
                            <div class="author-info">
                                <span class="author-name">{{ currentDiary?.user?.nickname || diaries[currentIndex]?.user?.nickname }}</span>
                                <span class="author-date">{{ formatDate(currentDiary?.createdAt || diaries[currentIndex]?.createdAt) }}</span>
                            </div>
                            <span v-if="currentDiary?.category" class="content-category">{{ currentDiary.category.icon }} {{ currentDiary.category.name }}</span>
                        </div>
                        
                        <div class="content-body" v-html="renderedContent"></div>
                        
                        <!-- 互动区 -->
                        <div class="content-footer" v-if="currentDiary">
                            <div class="content-stats">
                                <span>👁️ {{ currentDiary.viewCount }}</span>
                                <button
                                    class="like-btn"
                                    :class="{ liked: currentDiary.isLiked }"
                                    :disabled="currentDiary.isLiked"
                                    @click.stop="likeDiary"
                                >
                                    {{ currentDiary.isLiked ? '❤️' : '🤍' }} {{ currentDiary.likeCount }}
                                </button>
                            </div>
                            
                            <!-- 评论区 -->
                            <CommentSection
                                target-type="diary"
                                :target-id="currentDiary.id"
                                @refresh="loadDiaryDetail"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- 写日记弹窗 -->
        <MModal v-model="showWriteModal" title="写日记" size="lg">
            <div class="write-form">
                <div class="form-item">
                    <label class="form-label">标题</label>
                    <input
                        v-model="newDiary.title"
                        type="text"
                        class="input-sticker"
                        placeholder="给日记起个标题吧~"
                    />
                </div>
                <div class="form-item">
                    <label class="form-label">分类</label>
                    <MSelect
                        v-model="newDiary.categoryId"
                        :options="categoryOptions"
                        placeholder="选择分类（可选）"
                    />
                </div>
                <div class="form-item">
                    <label class="form-label">封面图</label>
                    <ImageUpload
                        v-model="newDiary.coverImage"
                        folder="diaries"
                        :preview-size="200"
                    />
                </div>
                <div class="form-item">
                    <label class="form-label">内容（支持 Markdown）</label>
                    <textarea
                        v-model="newDiary.content"
                        class="input-sticker markdown-editor"
                        placeholder="开始写日记吧~ 支持 Markdown 格式"
                        rows="12"
                    ></textarea>
                </div>
                <div class="form-actions">
                    <label class="checkbox-label">
                        <input v-model="newDiary.isPublic" type="checkbox" />
                        公开
                    </label>
                    <div class="form-btns">
                        <button class="btn-secondary" @click="showWriteModal = false">取消</button>
                        <button
                            class="btn-primary"
                            :disabled="!newDiary.title.trim() || !newDiary.content.trim()"
                            @click="saveDiary"
                        >
                            {{ editingDiaryId ? "保存" : "发布" }}
                        </button>
                    </div>
                </div>
            </div>
        </MModal>

        <!-- 删除确认 -->
        <MConfirm
            v-model="showDeleteConfirm"
            title="删除日记"
            message="确定要删除这篇日记吗？删除后无法恢复。"
            type="danger"
            confirm-text="删除"
            @confirm="deleteDiary"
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
                    <label class="public-checkbox" title="不公开的分类下的日记只有登录后才能查看">
                        <input type="checkbox" v-model="newCategory.isPublic" />
                        <span>公开</span>
                    </label>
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
                            <label class="public-checkbox" title="不公开的分类下的日记只有登录后才能查看">
                                <input type="checkbox" v-model="editCategory.isPublic" />
                                <span>公开</span>
                            </label>
                            <button class="btn-icon" @click="saveCategory">✓</button>
                            <button class="btn-icon" @click="editingCategoryId = null">✕</button>
                        </template>
                        <template v-else>
                            <span class="category-icon">{{ cat.icon }}</span>
                            <span class="category-name">{{ cat.name }}</span>
                            <span v-if="!cat.isPublic" class="category-private" title="该分类不公开，访客无法查看">🔒</span>
                            <button class="btn-icon" @click="startEditCategory(cat)">✏️</button>
                            <button class="btn-icon danger" @click="removeCategory(cat.id)">🗑️</button>
                        </template>
                    </div>
                    <div v-if="categories.length === 0" class="category-empty">
                        还没有分类，添加一个吧~
                    </div>
                </div>
                
                <p class="category-tip">💡 不公开的分类下的日记只有登录后才能查看</p>
            </div>
        </MModal>

        <!-- 删除分类确认 -->
        <MConfirm
            v-model="showDeleteCategoryConfirm"
            title="删除分类"
            message="确定要删除这个分类吗？该分类下的日记不会被删除。"
            type="danger"
            confirm-text="删除"
            @confirm="confirmDeleteCategory"
        />
        
        <!-- 图片预览 -->
        <PhotoViewer
            v-model="showImagePreview"
            :photo="previewPhoto"
        />
    </PageLayout>
</template>

<script setup lang="ts">
import { marked } from "marked";
import type { Diary, DiaryCategory } from "~/types";

// 配置 marked：链接在新标签页打开
const renderer = new marked.Renderer();
const originalLinkRenderer = renderer.link.bind(renderer);
renderer.link = function(href, title, text) {
    const html = originalLinkRenderer(href, title, text);
    return html.replace(/^<a /, '<a target="_blank" rel="noopener noreferrer" ');
};
marked.setOptions({ renderer });

definePageMeta({ layout: "default" });

// SEO
useSeo({
    title: '日记',
    description: '记录我们的故事，书写甜蜜日常',
    keywords: ['日记', '日记本', '故事']
});

const { isLoggedIn, user } = useAuth();
const toast = useToast();
const { settings } = useSettings();

// 书本状态
const isCoverOpen = ref(false);
const isCatalogOpen = ref(false);
const currentIndex = ref(0);
const bookTitle = computed(() => settings.value?.site_title || "爱我的猪");

// refs
const bookCover = ref<HTMLElement | null>(null);
const bookCatalog = ref<HTMLElement | null>(null);
const bookCatalogBg = ref<HTMLElement | null>(null);

// 日记列表
const diaries = ref<Diary[]>([]);
const loading = ref(false);
const hasMore = ref(true);
const page = ref(1);
const pageSize = 30;
const selectedCategory = ref<string | null>(null);

// 分类列表
const categories = ref<DiaryCategory[]>([]);

// 日记详情
const currentDiary = ref<Diary | null>(null);

// 写日记
const showWriteModal = ref(false);
const editingDiaryId = ref<string | null>(null);
const newDiary = ref({
    title: "",
    content: "",
    coverImage: "",
    categoryId: "",
    isPublic: true
});

// 删除确认
const showDeleteConfirm = ref(false);

// 确认删除
function confirmDelete() {
    showDeleteConfirm.value = true;
}

// 分类管理
const showCategoryModal = ref(false);
const showDeleteCategoryConfirm = ref(false);
const deletingCategoryId = ref<string | null>(null);
const editingCategoryId = ref<string | null>(null);
const newCategory = ref({ icon: "📝", name: "", isPublic: true });
const editCategory = ref({ icon: "", name: "", isPublic: true });

// 添加分类
async function addCategory() {
    if (!newCategory.value.name.trim()) return;
    try {
        await $fetch("/api/diary-categories", {
            method: "POST",
            body: {
                name: newCategory.value.name.trim(),
                icon: newCategory.value.icon || "📝",
                isPublic: newCategory.value.isPublic
            }
        });
        toast.success("分类添加成功");
        newCategory.value = { icon: "📝", name: "", isPublic: true };
        loadCategories();
    } catch (e) {
        toast.error("添加失败");
    }
}

// 开始编辑分类
function startEditCategory(cat: DiaryCategory) {
    editingCategoryId.value = cat.id;
    editCategory.value = { icon: cat.icon, name: cat.name, isPublic: cat.isPublic };
}

// 保存分类
async function saveCategory() {
    if (!editCategory.value.name.trim() || !editingCategoryId.value) return;
    try {
        await $fetch(`/api/diary-categories/${editingCategoryId.value}`, {
            method: "PUT",
            body: {
                name: editCategory.value.name.trim(),
                icon: editCategory.value.icon || "📝",
                isPublic: editCategory.value.isPublic
            }
        });
        toast.success("分类已更新");
        editingCategoryId.value = null;
        loadCategories();
    } catch (e) {
        toast.error("更新失败");
    }
}

// 删除分类
function removeCategory(id: string) {
    deletingCategoryId.value = id;
    showDeleteCategoryConfirm.value = true;
}

async function confirmDeleteCategory() {
    if (!deletingCategoryId.value) return;
    try {
        await $fetch(`/api/diary-categories/${deletingCategoryId.value}`, {
            method: "DELETE"
        });
        toast.success("分类已删除");
        deletingCategoryId.value = null;
        loadCategories();
    } catch (e) {
        toast.error("删除失败");
    }
}

// 图片预览
const showImagePreview = ref(false);
const previewPhoto = ref<{ url: string; caption?: string } | null>(null);

function previewImage(url: string, caption?: string) {
    previewPhoto.value = { url, caption };
    showImagePreview.value = true;
}

// 可见分类（非登录用户只能看到公开的分类）
const visibleCategories = computed(() => {
    if (isLoggedIn.value) {
        return categories.value;
    }
    return categories.value.filter(c => c.isPublic);
});

// 筛选标签（用于 MFilterTabs 组件）
const filterTabs = computed(() => [
    { label: "全部", value: "" },
    ...visibleCategories.value.map((c) => ({
        label: c.name,
        value: c.id,
        icon: c.icon
    }))
]);

// 分类选项
const categoryOptions = computed(() => [
    { label: "无分类", value: "" },
    ...categories.value.map((c) => ({
        label: `${c.icon} ${c.name}${!c.isPublic ? ' 🔒' : ''}`,
        value: c.id
    }))
]);

// 渲染 Markdown 内容
const renderedContent = computed(() => {
    const diary = diaries.value[currentIndex.value];
    if (!diary?.content) return "";
    return marked(diary.content, {
        breaks: true,
        gfm: true
    });
});

// 封面打开/关闭
function toggleCover() {
    // 如果目录页已打开，先关闭目录页
    if (isCatalogOpen.value) {
        isCatalogOpen.value = false;
        return;
    }
    
    // 切换封面状态
    if (isCoverOpen.value) {
        isCoverOpen.value = false;
    } else {
        isCoverOpen.value = true;
        loadDiaries(true);
        loadCategories();
    }
}

// 目录页翻转
function toggleCatalog() {
    isCatalogOpen.value = !isCatalogOpen.value;
}

// 选择日记
async function selectDiary(index: number) {
    currentIndex.value = index;
    
    // 加载详情
    const diary = diaries.value[index];
    if (diary) {
        const { data } = await useFetch(`/api/diaries/${diary.id}`);
        if (data.value?.success) {
            currentDiary.value = data.value.data;
        }
    }
    
    // 翻开目录页
    toggleCatalog();
}

// 加载分类
async function loadCategories() {
    const { data } = await useFetch("/api/diary-categories");
    if (data.value?.success) {
        categories.value = data.value.data;
    }
}

// 加载日记列表
async function loadDiaries(reset = false) {
    if (loading.value) return;
    if (reset) {
        page.value = 1;
        diaries.value = [];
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

        const { data } = await useFetch("/api/diaries", { params });
        if (data.value?.success) {
            const items = data.value.data.items;
            if (reset) {
                diaries.value = items;
            } else {
                diaries.value.push(...items);
            }
            hasMore.value = page.value < data.value.data.pagination.totalPages;
            page.value++;
        }
    } finally {
        loading.value = false;
    }
}

// 监听分类变化
watch(selectedCategory, () => {
    loadDiaries(true);
});

// 滚动加载更多
function handleScroll(e: Event) {
    const el = e.target as HTMLElement;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 100) {
        loadDiaries();
    }
}

// 点赞日记
async function likeDiary() {
    if (!currentDiary.value || currentDiary.value.isLiked) return;

    const { data } = await useFetch(
        `/api/diaries/${currentDiary.value.id}/like`,
        { method: "POST" }
    );
    if (data.value?.success) {
        currentDiary.value.likeCount = data.value.data.likeCount;
        currentDiary.value.isLiked = true;
        toast.success("点赞成功~");
    } else {
        toast.error(data.value?.error?.message || "点赞失败");
    }
}

// 重新加载日记详情
async function loadDiaryDetail() {
    if (!currentDiary.value?.id) return;
    const { data } = await useFetch(`/api/diaries/${currentDiary.value.id}`);
    if (data.value?.success) {
        currentDiary.value = data.value.data;
    }
}

// 删除日记
async function deleteDiary() {
    if (!currentDiary.value) return;

    const { data } = await useFetch(`/api/diaries/${currentDiary.value.id}`, {
        method: "DELETE"
    });

    if (data.value?.success) {
        toast.success("删除成功");
        isCatalogOpen.value = false;
        loadDiaries(true);
    } else {
        toast.error(data.value?.error?.message || "删除失败");
    }
}

// 保存日记
async function saveDiary() {
    if (!newDiary.value.title.trim() || !newDiary.value.content.trim()) return;

    const body = {
        title: newDiary.value.title,
        content: newDiary.value.content,
        coverImage: newDiary.value.coverImage || null,
        categoryId: newDiary.value.categoryId || null,
        isPublic: newDiary.value.isPublic
    };

    let result;
    if (editingDiaryId.value) {
        result = await useFetch(`/api/diaries/${editingDiaryId.value}`, {
            method: "PUT",
            body
        });
    } else {
        result = await useFetch("/api/diaries", {
            method: "POST",
            body
        });
    }

    if (result.data.value?.success) {
        toast.success(editingDiaryId.value ? "保存成功" : "发布成功");
        showWriteModal.value = false;
        resetNewDiary();
        loadDiaries(true);
    } else {
        toast.error(result.data.value?.error?.message || "保存失败");
    }
}

// 编辑日记
function editDiary(diary: Diary | null) {
    if (!diary) return;
    editingDiaryId.value = diary.id;
    newDiary.value = {
        title: diary.title,
        content: diary.content,
        coverImage: diary.coverImage || "",
        categoryId: diary.categoryId || "",
        isPublic: diary.isPublic
    };
    showWriteModal.value = true;
}

// 重置表单
function resetNewDiary() {
    editingDiaryId.value = null;
    newDiary.value = {
        title: "",
        content: "",
        coverImage: "",
        categoryId: "",
        isPublic: true
    };
}

// 格式化日期
function formatDate(date: string) {
    if (!date) return "";
    const d = new Date(date);
    return d.toLocaleDateString("zh-CN");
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
</script>

<style scoped>
/* 移动端按钮文字隐藏 */
@media (max-width: 480px) {
    .btn-text {
        display: none;
    }
}

.book-container {
    @apply flex flex-col items-center justify-center mx-auto;
    width: 100%;
    max-width: 500px;
    min-height: 500px;
}

/* ========== 书本 - 自适应 ========== */
.diary-book {
    position: relative;
    width: min(320px, calc(100vw - 40px));
    height: min(440px, calc(100vh - 200px));
    min-height: 320px;
    background: rgb(232, 164, 184);
    border-radius: 30px 0 0 30px;
    border: 10px solid #d4869a;
    box-shadow: rgba(0, 0, 0, 0.3) 0px 19px 38px, rgba(0, 0, 0, 0.22) 0px 15px 12px;
}

.diary-book > div {
    transition: all 1s cubic-bezier(0.78, -0.56, 0.24, 1.51);
}

/* 白色底层 */
.book-white-bg {
    position: absolute;
    bottom: 2%;
    right: 2%;
    width: 92%;
    height: 8%;
    background: rgb(243, 243, 243);
    border-radius: 40px 0 0 40px;
}

/* 统一大小 */
.book-cover,
.book-catalog,
.book-catalog-bg,
.book-content {
    position: absolute;
    top: 0;
    right: -2%;
    width: 92%;
    height: 90%;
    background: rgb(248, 180, 196);
    transform-origin: left;
    transform-style: preserve-3d;
    border-left: 4px solid rgb(248, 180, 196);
    border-radius: 0 8px 8px 0;
}

/* 封面 */
.book-cover {
    z-index: 3;
    cursor: pointer;
    display: flex;
    justify-content: center;
    align-items: center;
}

.cover-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 20px;
    padding: 30px 20px;
    height: 100%;
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
}

.cover-title {
    font-size: clamp(1.5rem, 6vw, 2.2rem);
    color: white;
    text-shadow: 
        2px 2px 4px rgba(0, 0, 0, 0.25),
        0 0 20px rgba(255, 255, 255, 0.15);
    padding: 12px 20px;
    text-align: center;
    font-weight: 700;
    letter-spacing: 0.15em;
    line-height: 1.4;
    border: 3px double rgba(255, 255, 255, 0.5);
    border-radius: 4px;
    background: rgba(255, 255, 255, 0.08);
}

.cover-gif {
    width: 140px;
    height: 140px;
    object-fit: contain;
    filter: drop-shadow(3px 5px 8px rgba(0, 0, 0, 0.2));
}

/* 目录页 */
.book-catalog,
.book-catalog-bg,
.book-content {
    width: 88%;
    right: 2%;
    background: #fffcf9;
    z-index: 2;
    overflow: hidden;
    display: flex;
    flex-direction: column;
}

/* 狗爪印背景 */
.book-catalog::before,
.book-content::before {
    content: '';
    position: absolute;
    bottom: 15px;
    right: 10px;
    width: 130px;
    height: 130px;
    background: url('/images/paw.png') no-repeat center;
    background-size: contain;
    opacity: 0.08;
    pointer-events: none;
    z-index: 0;
    transform: rotate(-25deg);
}

.book-catalog-bg {
    z-index: 1;
    cursor: pointer;
}

.book-catalog-bg-active {
    z-index: 2;
}

/* 翻开状态 */
.book-active {
    transform: rotateY(-160deg);
    z-index: 1;
}

/* ========== 目录页样式 ========== */
.catalog-title {
    @apply text-xl font-bold text-center py-3;
    color: var(--text-primary);
    letter-spacing: 0.5em;
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
}

.category-filter {
    @apply px-2 pb-3;
    border-bottom: 1px dashed rgba(248, 180, 196, 0.5);
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
}

.category-filter :deep(.filter-tabs) {
    @apply flex-nowrap overflow-x-auto pb-1;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
}

.category-filter :deep(.filter-tabs::-webkit-scrollbar) {
    display: none;
}

.category-filter :deep(.filter-tab) {
    @apply px-2 py-0.5 text-xs;
    font-size: 0.7rem;
    background: rgba(248, 180, 196, 0.15);
}

.category-filter :deep(.filter-tab.active) {
    background: rgb(248, 180, 196);
    border-color: rgb(220, 150, 170);
    color: white;
}

.category-filter :deep(.tab-icon) {
    font-size: 0.8rem;
}

.write-btn {
    @apply w-6 h-6 rounded-full flex items-center justify-center ml-auto;
    background: linear-gradient(135deg, #ffb6c1 0%, #ff91a4 100%);
    font-size: 0.75rem;
}

.write-btn:hover {
    transform: scale(1.1);
}

/* 目录列表 */
.catalog-list {
    @apply flex-1 overflow-y-auto px-3 pt-2;
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
}

.catalog-item {
    @apply relative py-2 cursor-pointer;
    overflow: hidden;
}

.catalog-item .item-dots {
    @apply block;
    color: #ddd;
    letter-spacing: -1px;
    font-size: 0.8rem;
    white-space: nowrap;
    overflow: hidden;
}

.catalog-item .item-title {
    @apply absolute top-2 left-0 text-sm px-1;
    background: #fffcf9;
    color: var(--text-primary);
    max-width: 55%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.catalog-item .item-date {
    @apply absolute top-2 right-0 text-xs px-1;
    background: #fffcf9;
    color: var(--text-light);
}

.catalog-item:hover .item-title,
.catalog-item:hover .item-dots {
    color: rgb(248, 180, 196);
}

.catalog-status {
    @apply text-center py-3 text-xs;
    color: var(--text-light);
}

.catalog-empty {
    @apply text-center py-8;
    color: var(--text-light);
}

.catalog-empty span {
    @apply text-3xl block mb-2;
}

.catalog-empty p {
    @apply text-sm;
}

/* ========== 内容页 ========== */
.book-content {
    z-index: 0;
}

.content-scroll {
    @apply h-full overflow-y-auto p-4;
}

/* 封面图 */
.content-cover {
    @apply mb-4;
}

.content-cover img {
    max-height: 160px;
    border-radius: 8px;
    cursor: pointer;
    transition: transform 0.2s;
}

.content-cover img:hover {
    transform: scale(1.02);
}

.content-header {
    @apply flex items-start justify-between gap-2 mb-3;
}

.content-title {
    @apply text-lg font-bold flex-1;
    color: var(--text-primary);
    line-height: 1.4;
}

.diary-actions {
    @apply flex items-center gap-1 flex-shrink-0;
}

.action-btn {
    @apply w-7 h-7 rounded-full flex items-center justify-center;
    background: rgba(248, 180, 196, 0.2);
    font-size: 0.8rem;
    transition: all 0.2s;
}

.action-btn:hover {
    transform: scale(1.1);
}

.action-btn.edit:hover {
    background: rgba(248, 180, 196, 0.4);
}

.action-btn.delete:hover {
    background: rgba(231, 76, 60, 0.2);
}

.content-author {
    @apply flex items-center gap-2 mb-4 pb-3;
    border-bottom: 1px dashed rgba(0,0,0,0.08);
}

.author-avatar {
    @apply w-8 h-8 rounded-full flex-shrink-0;
    object-fit: cover;
}

.author-info {
    @apply flex-1 min-w-0;
}

.author-name {
    @apply block text-sm font-medium;
    color: var(--text-primary);
}

.author-date {
    @apply block text-xs;
    color: var(--text-light);
}

.content-category {
    @apply px-2 py-0.5 rounded-full ml-auto;
    background: rgba(248, 180, 196, 0.2);
    color: rgb(200, 120, 140);
    font-size: 0.65rem;
    flex-shrink: 0;
}

.content-body {
    @apply text-sm leading-relaxed;
    color: var(--text-primary);
}

.content-body :deep(p) {
    @apply mb-3;
}

.content-body :deep(img) {
    @apply max-w-full rounded-lg my-3;
}

.content-body :deep(blockquote) {
    @apply pl-3 my-3 text-sm italic;
    border-left: 3px solid rgb(248, 180, 196);
    color: var(--text-secondary);
    background: rgba(248, 180, 196, 0.08);
    padding: 8px 12px;
    border-radius: 0 8px 8px 0;
}

/* 标题 */
.content-body :deep(h1) {
    @apply text-xl font-bold mt-5 mb-3 pb-2;
    border-bottom: 2px solid rgba(248, 180, 196, 0.3);
    color: var(--text-primary);
}

.content-body :deep(h2) {
    @apply text-lg font-bold mt-4 mb-2;
    color: var(--text-primary);
}

.content-body :deep(h3) {
    @apply text-base font-bold mt-3 mb-2;
    color: var(--text-primary);
}

.content-body :deep(h4),
.content-body :deep(h5),
.content-body :deep(h6) {
    @apply text-sm font-bold mt-3 mb-2;
    color: var(--text-primary);
}

/* 列表 */
.content-body :deep(ul) {
    @apply pl-5 mb-3;
    list-style-type: disc;
}

.content-body :deep(ol) {
    @apply pl-5 mb-3;
    list-style-type: decimal;
}

.content-body :deep(li) {
    @apply mb-1;
}

.content-body :deep(ul ul),
.content-body :deep(ol ol),
.content-body :deep(ul ol),
.content-body :deep(ol ul) {
    @apply mt-1 mb-0;
}

/* 代码 */
.content-body :deep(code) {
    @apply px-1.5 py-0.5 rounded text-xs;
    background: rgba(248, 180, 196, 0.15);
    color: rgb(180, 100, 120);
    font-family: 'Consolas', 'Monaco', monospace;
}

.content-body :deep(pre) {
    @apply rounded-lg p-3 my-3 overflow-x-auto text-xs;
    background: #2d2d2d;
    color: #f8f8f2;
}

.content-body :deep(pre code) {
    @apply p-0;
    background: transparent;
    color: inherit;
}

/* 链接 */
.content-body :deep(a) {
    color: rgb(200, 120, 140);
    text-decoration: underline;
}

.content-body :deep(a:hover) {
    color: rgb(248, 180, 196);
}

/* 分割线 */
.content-body :deep(hr) {
    @apply my-4;
    border: none;
    border-top: 2px dashed rgba(248, 180, 196, 0.3);
}

/* 表格 */
.content-body :deep(table) {
    @apply w-full my-3 text-xs;
    border-collapse: collapse;
}

.content-body :deep(th),
.content-body :deep(td) {
    @apply px-2 py-1.5 text-left;
    border: 1px solid rgba(248, 180, 196, 0.3);
}

.content-body :deep(th) {
    background: rgba(248, 180, 196, 0.1);
    font-weight: bold;
}

.content-body :deep(tr:nth-child(even)) {
    background: rgba(248, 180, 196, 0.05);
}

/* 强调 */
.content-body :deep(strong) {
    @apply font-bold;
    color: var(--text-primary);
}

.content-body :deep(em) {
    @apply italic;
}

.content-body :deep(del) {
    text-decoration: line-through;
    color: var(--text-light);
}

/* 任务列表 */
.content-body :deep(input[type="checkbox"]) {
    @apply mr-2;
    accent-color: rgb(248, 180, 196);
}

/* 互动区 */
.content-footer {
    @apply mt-4 pt-3;
    border-top: 1px dashed rgba(0,0,0,0.08);
}

.content-stats {
    @apply flex items-center justify-between mb-4;
}

.content-stats > span {
    @apply text-xs;
    color: var(--text-light);
}

.like-btn {
    @apply px-3 py-1.5 rounded-full text-xs transition-all;
    background: rgba(248, 180, 196, 0.15);
    color: var(--text-secondary);
}

.like-btn:hover:not(:disabled) {
    background: rgba(248, 180, 196, 0.3);
}

.like-btn.liked {
    background: linear-gradient(135deg, #ffb6c1 0%, #ff91a4 100%);
    color: white;
}

/* 写日记表单 */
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

.checkbox-label {
    @apply flex items-center gap-2 text-sm cursor-pointer;
    color: var(--text-secondary);
}

.checkbox-label input {
    @apply w-4 h-4;
}

.form-btns {
    @apply flex gap-2;
}

/* ========== 大屏适配 ========== */
@media screen and (min-width: 768px) {
    .diary-book {
        width: min(360px, calc(100vw - 60px));
        height: min(480px, calc(100vh - 180px));
    }
}

@media screen and (min-width: 1024px) {
    .diary-book {
        width: 380px;
        height: min(520px, calc(100vh - 160px));
    }
    
    .cover-title {
        font-size: 2.4rem;
        padding: 15px 25px;
    }
    
    .cover-gif {
        width: 160px;
        height: 160px;
    }
}

/* ========== 小屏适配 ========== */
@media screen and (max-width: 380px) {
    .diary-book {
        width: calc(100vw - 32px);
        max-width: 280px;
        height: calc(100vh - 200px);
        max-height: 380px;
        min-height: 280px;
        border-width: 8px;
        border-radius: 25px 0 0 25px;
    }
    
    .book-white-bg {
        border-radius: 25px 0 0 25px;
    }
    
    .cover-title {
        font-size: 1.2rem;
        padding: 8px 12px;
        letter-spacing: 0.1em;
        border-width: 2px;
    }
    
    .cover-gif {
        width: 100px;
        height: 100px;
    }
    
    .catalog-header {
        @apply p-2;
    }
    
    .category-filter :deep(.filter-tab) {
        @apply px-1.5 py-0.5;
        font-size: 0.6rem;
    }
    
    .write-btn {
        @apply w-7 h-7;
        font-size: 0.8rem;
    }
    
    .content-scroll {
        @apply p-3;
    }
    
    .content-title {
        @apply text-base;
    }
    
    .content-cover {
        max-height: 140px;
    }
}

/* ========== 移动端弹窗优化 ========== */
@media screen and (max-width: 640px) {
    .write-form .form-item {
        @apply mb-3;
    }
    
    .write-form .form-label {
        @apply text-sm mb-1;
    }
    
    .write-form .markdown-editor {
        min-height: 200px;
        font-size: 14px;
    }
    
    .form-actions {
        @apply flex-col gap-3;
    }
    
    .form-btns {
        @apply w-full;
    }
    
    .form-btns button {
        @apply flex-1;
    }
    
    /* 分类管理弹窗移动端优化 */
    .add-category-form {
        @apply flex-wrap;
    }
    
    .add-category-form .icon-input {
        width: 45px;
    }
    
    .add-category-form .flex-1 {
        flex: 1 1 calc(100% - 100px);
        min-width: 120px;
    }
    
    .add-category-form .public-checkbox {
        @apply order-last w-full mt-2;
    }
    
    .add-category-form .btn-primary {
        @apply px-3;
    }
    
    .category-item {
        @apply flex-wrap;
    }
    
    .category-item .flex-1 {
        flex: 1 1 auto;
        min-width: 100px;
    }
}
/* 分类管理弹窗 */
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
    background: rgba(255, 182, 193, 0.1);
}

.category-icon {
    @apply text-lg w-8 text-center;
}

.category-name {
    @apply flex-1 font-medium;
    color: var(--text-primary);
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

.public-checkbox {
    @apply flex items-center gap-1 cursor-pointer whitespace-nowrap;
    font-size: 0.8rem;
    color: var(--text-secondary);
}

.public-checkbox input {
    @apply w-4 h-4;
    accent-color: rgb(248, 180, 196);
}

.category-private {
    @apply text-xs;
    opacity: 0.7;
}

.category-tip {
    @apply text-xs text-center pt-3 mt-3;
    color: var(--text-light);
    border-top: 1px dashed rgba(0,0,0,0.08);
}
</style>
