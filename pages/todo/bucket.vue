<template>
    <PageLayout
        :title="`${items.length}件小事`"
        subtitle="一起完成的约定"
        icon="✅"
        color="mint"
        tape-color="yellow"
    >
        <template #actions>
            <button v-if="isLoggedIn" @click="openAddModal" class="btn-primary">
                ➕ 添加
            </button>
        </template>

        <!-- 进度 -->
        <div v-if="items.length" class="progress-section mb-6">
            <div class="flex items-center justify-between mb-2">
                <span class="text-sm" style="color: var(--text-secondary)">
                    已完成 {{ completedCount }} / {{ items.length }}
                </span>
                <span class="text-sm font-bold" style="color: var(--color-pink)">
                    {{ progressPercent }}%
                </span>
            </div>
            <div class="progress-bar">
                <div
                    class="progress-fill"
                    :style="{ width: progressPercent + '%' }"
                />
            </div>
        </div>

        <!-- 列表 -->
        <div v-if="items.length" class="bucket-list">
            <!-- 未完成 -->
            <div
                v-for="item in pendingItems"
                :key="item.id"
                class="bucket-item group"
            >
                <button class="bucket-checkbox" @click="openCompleteModal(item)" aria-label="标记完成">
                    <span class="checkbox-empty" aria-hidden="true" />
                </button>
                <div class="bucket-content">
                    <span class="bucket-title">{{ item.title }}</span>
                    <span v-if="item.description" class="bucket-desc">
                        {{ item.description }}
                    </span>
                </div>
                <img
                    v-if="item.user?.avatar"
                    :src="item.user.avatar"
                    :alt="item.user.nickname"
                    class="bucket-avatar"
                    :title="item.user.nickname"
                />
                <div v-if="isLoggedIn" class="bucket-actions">
                    <button class="action-btn" title="编辑" @click.stop="openEditModal(item)" aria-label="编辑">
                        <span aria-hidden="true">✏️</span>
                    </button>
                    <button class="action-btn action-btn-danger" title="删除" @click.stop="openDeleteConfirm(item)" aria-label="删除">
                        <span aria-hidden="true">🗑️</span>
                    </button>
                </div>
            </div>

            <!-- 已完成分隔 -->
            <div v-if="completedItems.length" class="completed-divider">
                <span>已完成</span>
            </div>

            <!-- 已完成 -->
            <div
                v-for="item in completedItems"
                :key="item.id"
                class="bucket-item bucket-item-completed group"
            >
                <button class="bucket-checkbox" @click="toggleComplete(item)" aria-label="取消完成">
                    <span class="checkbox-checked" aria-hidden="true">
                        <svg viewBox="0 0 12 12" fill="none">
                            <path d="M2.5 6L5 8.5L9.5 3.5" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </span>
                </button>
                <div class="bucket-content" @click="toggleExpand(item)">
                    <span class="bucket-title bucket-title-done">{{ item.title }}</span>
                    <span v-if="item.completedAt" class="bucket-done-date">
                        {{ formatDate(item.completedAt) }} 完成
                    </span>
                </div>
                <img
                    v-if="item.user?.avatar"
                    :src="item.user.avatar"
                    :alt="item.user.nickname"
                    class="bucket-avatar"
                    :title="item.user.nickname"
                />
                <div v-if="isLoggedIn" class="bucket-actions">
                    <button class="action-btn" title="编辑" @click.stop="openEditModal(item)" aria-label="编辑">
                        <span aria-hidden="true">✏️</span>
                    </button>
                    <button class="action-btn action-btn-danger" title="删除" @click.stop="openDeleteConfirm(item)" aria-label="删除">
                        <span aria-hidden="true">🗑️</span>
                    </button>
                </div>

                <!-- 展开详情 -->
                <div v-if="expandedId === item.id" class="bucket-detail">
                    <p v-if="item.completedNote" class="detail-note">
                        {{ item.completedNote }}
                    </p>
                    <div v-if="item.completedPhotos?.length" class="detail-photos">
                        <img
                            v-for="(photo, pi) in item.completedPhotos"
                            :key="pi"
                            :src="photo"
                            class="detail-photo"
                        />
                    </div>
                </div>
                <span
                    v-if="item.completedNote || item.completedPhotos?.length"
                    class="bucket-expand-icon"
                    :class="{ expanded: expandedId === item.id }"
                    @click.stop="toggleExpand(item)"
                >
                    ▾
                </span>
            </div>
        </div>

        <!-- 空状态 -->
        <AppEmpty v-else :text="isLoggedIn ? '还没有小事呢，添加第一个吧~' : '暂无小事'">
            <button v-if="isLoggedIn" @click="openAddModal" class="btn-primary mt-4">
                ➕ 添加第一件小事
            </button>
        </AppEmpty>

        <!-- 添加/编辑弹窗 -->
        <MModal v-model="showFormModal" :title="editingItem ? '编辑小事' : '添加小事'" size="md">
            <div class="form-item">
                <label class="form-label">内容 <span style="color: var(--color-pink)">*</span></label>
                <input
                    v-model="form.title"
                    type="text"
                    class="input-sticker"
                    placeholder="一起做..."
                    @keyup.enter="saveItem"
                />
            </div>
            <div class="form-item">
                <label class="form-label">描述（可选）</label>
                <textarea
                    v-model="form.description"
                    class="input-sticker"
                    rows="2"
                    placeholder="补充说明..."
                />
            </div>
            <template #footer>
                <MModalActions>
                    <template #left>
                        <button
                            v-if="editingItem"
                            class="btn-primary"
                            style="background: var(--color-error); box-shadow: 0 3px 0 var(--color-error-dark, #e08080)"
                            @click="deleteItem"
                        >
                            删除
                        </button>
                    </template>
                    <button class="btn-secondary" @click="showFormModal = false">取消</button>
                    <button class="btn-primary" @click="saveItem">
                        {{ editingItem ? '保存' : '添加' }}
                    </button>
                </MModalActions>
            </template>
        </MModal>

        <!-- 完成弹窗 -->
        <MModal v-model="showCompleteModal" title="🎉 打卡啦！" size="sm">
            <div class="complete-celebration">
                <GifSticker src="/maltese/抱抱.gif" size="lg" />
            </div>
            <p class="complete-title">{{ completingItem?.title }}</p>
            <div class="form-item">
                <label class="form-label">完成感言（可选）</label>
                <textarea
                    v-model="completeForm.note"
                    class="input-sticker"
                    rows="2"
                    placeholder="记录这一刻..."
                />
            </div>
            <div class="form-item">
                <label class="form-label">照片（可选，最多 3 张）</label>
                <div v-if="completeForm.photos.length" class="bucket-upload-previews">
                    <div v-for="(photo, index) in completeForm.photos" :key="photo" class="bucket-upload-preview">
                        <img :src="photo" alt="完成照片" />
                        <button type="button" class="bucket-remove-photo" aria-label="移除照片" @click="completeForm.photos.splice(index, 1)">✕</button>
                    </div>
                </div>
                <ImageUpload
                    v-if="completeForm.photos.length < 3"
                    v-model="newBucketPhoto"
                    category="bucket"
                    placeholder="📷 上传照片"
                    hint=""
                    @uploaded="onBucketPhotoUploaded"
                />
            </div>
            <template #footer>
                <button class="btn-secondary" @click="showCompleteModal = false">取消</button>
                <button class="btn-primary" @click="confirmComplete">完成！</button>
            </template>
        </MModal>

        <!-- 删除确认 -->
        <MConfirm
            v-model="showDeleteConfirm"
            title="删除小事"
            message="确定要删除这件小事吗？"
            confirm-text="删除"
            type="danger"
            @confirm="deleteItem"
        />
    </PageLayout>
</template>

<script setup lang="ts">
import type { BucketItem } from "~/types";

definePageMeta({ layout: "default" });

useSeo({
    title: "小事清单",
    description: "记录一起要完成的小事",
    keywords: ["小事", "清单", "bucket list", "约定"]
});

const toast = useToast();
const { triggerRefresh } = useDataRefresh();
const { isLoggedIn } = useAuth();

// --- State ---
const showFormModal = ref(false);
const showCompleteModal = ref(false);
const showDeleteConfirm = ref(false);
const editingItem = ref<BucketItem | null>(null);
const completingItem = ref<BucketItem | null>(null);
const deletingItem = ref<BucketItem | null>(null);
const expandedId = ref<string | null>(null);

const form = reactive({ title: "", description: "" });
const completeForm = reactive({ note: "", photos: [] as string[] });
const newBucketPhoto = ref("");

function onBucketPhotoUploaded(data: { url: string }) {
    if (data.url && completeForm.photos.length < 3 && !completeForm.photos.includes(data.url)) {
        completeForm.photos.push(data.url);
    }
    newBucketPhoto.value = "";
}

// --- Data ---
const { data: bucketData, refresh: refreshBucket } = await useFetch<{ success: boolean; data: BucketItem[] }>("/api/bucket");
const items = computed(() => (bucketData.value?.data || []) as BucketItem[]);

// --- Computed ---
const completedCount = computed(() => items.value.filter((i) => i.status === "completed").length);
const progressPercent = computed(() =>
    items.value.length ? Math.round((completedCount.value / items.value.length) * 100) : 0
);
const pendingItems = computed(() => items.value.filter((i) => i.status === "pending"));
const completedItems = computed(() => items.value.filter((i) => i.status === "completed"));

// --- Actions ---
function openAddModal() {
    editingItem.value = null;
    form.title = "";
    form.description = "";
    showFormModal.value = true;
}

function openEditModal(item: BucketItem) {
    editingItem.value = item;
    form.title = item.title;
    form.description = item.description || "";
    showFormModal.value = true;
}

function openCompleteModal(item: BucketItem) {
    completingItem.value = item;
    completeForm.note = "";
    completeForm.photos = [];
    showCompleteModal.value = true;
}

function openDeleteConfirm(item: BucketItem) {
    deletingItem.value = item;
    showDeleteConfirm.value = true;
}

function toggleExpand(item: BucketItem) {
    expandedId.value = expandedId.value === item.id ? null : item.id;
}

async function saveItem() {
    if (!form.title.trim()) {
        toast.warning("请输入内容");
        return;
    }

    try {
        if (editingItem.value) {
            await $fetch(`/api/bucket/${editingItem.value.id}`, {
                method: "PUT",
                credentials: "include",
                body: { title: form.title.trim(), description: form.description.trim() || null }
            });
            toast.success("已更新");
        } else {
            await $fetch("/api/bucket", {
                method: "POST",
                credentials: "include",
                body: { title: form.title.trim(), description: form.description.trim() || null }
            });
            toast.success("已添加");
        }
        showFormModal.value = false;
        await refreshBucket();
        triggerRefresh(["bucket", "showcase"]);
    } catch (e: any) {
        toast.error(e.data?.message || e.message || "操作失败");
    }
}

async function confirmComplete() {
    if (!completingItem.value) return;

    try {
        await $fetch(`/api/bucket/${completingItem.value.id}`, {
            method: "PUT",
            credentials: "include",
            body: {
                status: "completed",
                completedNote: completeForm.note.trim() || null,
                completedPhotos: completeForm.photos
            }
        });
        showCompleteModal.value = false;
        await nextTick();
        toast.success("🎉 完成啦！");
        await refreshBucket();
        triggerRefresh(["bucket", "showcase"]);
    } catch (e: any) {
        toast.error(e.data?.message || e.message || "操作失败");
    }
}

async function toggleComplete(item: BucketItem) {
    try {
        await $fetch(`/api/bucket/${item.id}`, {
            method: "PUT",
            credentials: "include",
            body: { status: "pending", completedNote: null, completedPhotos: [] }
        });
        toast.info("已取消完成");
        await refreshBucket();
        triggerRefresh(["bucket", "showcase"]);
    } catch (e: any) {
        toast.error("操作失败");
    }
}

async function deleteItem() {
    if (!deletingItem.value && !editingItem.value) return;
    const target = deletingItem.value || editingItem.value;
    if (!target) return;

    try {
        await $fetch(`/api/bucket/${target.id}`, {
            method: "DELETE",
            credentials: "include"
        });
        showDeleteConfirm.value = false;
        showFormModal.value = false;
        toast.success("已删除");
        await refreshBucket();
        triggerRefresh(["bucket", "showcase"]);
    } catch (e: any) {
        toast.error("删除失败");
    }
}

function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString("zh-CN", {
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}


</script>

<style scoped>
.progress-section {
    background: var(--bg-paper, #fffef9);
    border-radius: 12px;
    padding: 16px 20px;
    box-shadow: var(--shadow-sticker);
}

.progress-bar {
    height: 8px;
    background: #f0ebe3;
    border-radius: 4px;
    overflow: hidden;
}

.progress-fill {
    height: 100%;
    background: linear-gradient(90deg, var(--color-pink, #FFB5BA), #ff8a93);
    border-radius: 4px;
    transition: width 0.6s ease;
}

.bucket-list {
    display: flex;
    flex-direction: column;
    gap: 2px;
}

.bucket-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    border-radius: 12px;
    background: var(--bg-paper, #fffef9);
    box-shadow: var(--shadow-sticker, 0 2px 8px rgba(0, 0, 0, 0.06));
    transition: all 0.2s ease;
    flex-wrap: wrap;
}

.bucket-item:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.bucket-item-completed {
    opacity: 0.65;
}

/* Checkbox */
.bucket-checkbox {
    flex-shrink: 0;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s ease;
}

.checkbox-empty {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    border: 2.5px solid #d4c8b8;
    transition: all 0.2s ease;
}

.bucket-checkbox:hover .checkbox-empty {
    border-color: var(--color-pink, #FFB5BA);
    background: rgba(255, 181, 186, 0.15);
}

.checkbox-checked {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: var(--color-pink, #FFB5BA);
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 2px 6px rgba(255, 181, 186, 0.4);
}

.checkbox-checked svg {
    width: 14px;
    height: 14px;
}

/* Content */
.bucket-content {
    flex: 1;
    min-width: 0;
    cursor: pointer;
}

.bucket-title {
    font-size: 15px;
    color: var(--text-primary, #5D4E37);
    line-height: 1.4;
    word-break: break-word;
}

.bucket-title-done {
    text-decoration: line-through;
    opacity: 0.6;
}

.bucket-desc {
    display: block;
    font-size: 12px;
    color: var(--text-light, #B8A080);
    margin-top: 2px;
}

/* Avatar */
.bucket-avatar {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    object-fit: cover;
    flex-shrink: 0;
}

/* Actions */
.bucket-actions {
    display: flex;
    gap: 4px;
    opacity: 0;
    transition: opacity 0.2s ease;
    flex-shrink: 0;
}

@media (hover: hover) {
    .bucket-item:hover .bucket-actions {
        opacity: 1;
    }
}

@media (max-width: 768px) {
    .bucket-actions {
        opacity: 1;
    }
}

.action-btn {
    width: 30px;
    height: 30px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    transition: all 0.15s ease;
    background: transparent;
}

.action-btn:hover {
    background: rgba(0, 0, 0, 0.05);
}

.action-btn-danger:hover {
    background: rgba(255, 100, 100, 0.1);
}

/* Divider */
.completed-divider {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 0;
    color: var(--text-light, #B8A080);
    font-size: 13px;
}

.completed-divider::before,
.completed-divider::after {
    content: "";
    flex: 1;
    height: 1px;
    background: #ebe5db;
}

/* Detail */
.bucket-detail {
    width: 100%;
    padding: 12px 0 4px 40px;
    border-top: 1px dashed #ebe5db;
    margin-top: 8px;
}

.detail-note {
    font-size: 13px;
    color: var(--text-secondary, #8B7355);
    margin-bottom: 8px;
    line-height: 1.6;
}

.detail-photos {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 8px;
}

.bucket-upload-previews {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 8px;
}

.bucket-upload-preview {
    position: relative;
}

.bucket-upload-preview img {
    width: 64px;
    height: 64px;
    object-fit: cover;
    border-radius: 8px;
    border: 2px solid white;
}

.bucket-remove-photo {
    position: absolute;
    top: -6px;
    right: -6px;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.2);
    font-size: 11px;
}

.detail-photo {
    width: 80px;
    height: 80px;
    object-fit: cover;
    border-radius: 8px;
    border: 2px solid white;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
}

.bucket-done-date {
    font-size: 12px;
    color: var(--text-light, #B8A080);
    margin-left: 8px;
    white-space: nowrap;
}

.bucket-expand-icon {
    font-size: 12px;
    color: var(--text-light, #B8A080);
    cursor: pointer;
    transition: transform 0.2s ease;
    flex-shrink: 0;
    padding: 4px;
}

.bucket-expand-icon.expanded {
    transform: rotate(180deg);
}

.detail-date {
    font-size: 12px;
    color: var(--text-light, #B8A080);
}

/* Complete modal */
.complete-celebration {
    display: flex;
    justify-content: center;
    margin-bottom: 12px;
}

.complete-title {
    text-align: center;
    font-size: 16px;
    font-weight: 600;
    color: var(--text-primary, #5D4E37);
    margin-bottom: 16px;
}

/* Form */
.form-item {
    margin-bottom: 16px;
}

.form-label {
    display: block;
    font-size: 13px;
    font-weight: 500;
    color: var(--text-secondary, #8B7355);
    margin-bottom: 6px;
}
</style>
