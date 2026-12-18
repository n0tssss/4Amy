<template>
    <PageLayout title="照片墙" subtitle="记录美好瞬间" icon="📸" color="pink" tape-color="blue">
        <template #actions>
            <template v-if="isLoggedIn">
                <button
                    @click="showAlbumModal = true"
                    class="btn-secondary"
                >
                    📁 <span class="btn-text">管理</span>
                </button>
                <button @click="openUploadModal" class="btn-primary">
                    📷 <span class="btn-text">上传</span>
                </button>
            </template>
        </template>

        <!-- 相册筛选 -->
        <MFilterTabs
            v-model="currentAlbumId"
            :tabs="albumTabs"
            scrollable
            class="mb-6"
        />

        <!-- 加载状态 -->
        <div v-if="isLoading" class="loading-state">
            <div class="loading-spinner-large"></div>
            <p class="mt-4 text-sm opacity-60">加载中...</p>
        </div>

        <!-- 照片网格 - 按时间分组 -->
        <template v-else-if="photosByDate.length">
            <div
                v-for="group in photosByDate"
                :key="group.date"
                class="photo-group"
            >
                <div class="group-header">
                    <span class="group-icon">📅</span>
                    <span class="group-date">{{ group.dateLabel }}</span>
                    <span class="group-count"
                        >{{ group.photos.length }} 张</span
                    >
                </div>
                <div class="photo-grid">
                    <div
                        v-for="(photo, i) in group.photos"
                        :key="photo.id"
                        class="photo-wrapper"
                    >
                        <PolaroidPhoto
                            :src="photo.thumbnail || photo.url"
                            :caption="photo.caption"
                            :date="photo.createdAt"
                            :exif-params="getPhotoExifBrief(photo)"
                            :rotation="rotations[i % rotations.length]"
                            tape
                            :tape-color="tapeColors[i % tapeColors.length]"
                            :tape-rotation="
                                tapeRotations[i % tapeRotations.length]
                            "
                            @click="() => openPhotoDetail(photo)"
                        />
                    </div>
                </div>
            </div>
        </template>

        <!-- 空状态 -->
        <div v-else class="empty-state">
            <StickerCard color="yellow" :rotation="0" class="inline-block p-8">
                <GifSticker
                    :src="empty.noPhoto"
                    size="xl"
                    :rotation="0"
                    :ribbon="false"
                />
                <h3 class="text-xl font-bold mt-4">还没有照片呢~</h3>
                <p class="text-sm opacity-60 mt-2">
                    上传第一张照片，开始记录美好时光吧！
                </p>
                <button
                    v-if="isLoggedIn"
                    @click="openUploadModal"
                    class="btn-primary mt-4"
                >
                    📷 上传照片
                </button>
                <NuxtLink
                    v-else
                    to="/login"
                    class="btn-secondary mt-4 inline-block"
                >
                    登录上传
                </NuxtLink>
            </StickerCard>
        </div>

        <!-- 上传弹窗 -->
        <MModal v-model="showUploadModal" title="📷 上传照片" size="xl">
            <!-- 选择图片区域（当没有文件时显示） -->
            <div v-if="uploadingFiles.length === 0" class="upload-empty-area">
                <div 
                    class="upload-drop-zone"
                    @click="triggerFileInput"
                    @dragenter.prevent="onDragEnter"
                    @dragover.prevent
                    @dragleave.prevent="onDragLeave"
                    @drop.prevent="onFileDrop"
                    :class="{ 'is-dragging': isDraggingUpload }"
                >
                    <GifSticker
                        :src="action.upload"
                        size="lg"
                        :rotation="0"
                        :ribbon="false"
                        :float="false"
                    />
                    <p class="upload-hint-text">点击或拖拽选择图片</p>
                    <p class="upload-hint-sub">支持多选，最多 20 张</p>
                </div>
                <input
                    ref="fileInputRef"
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    multiple
                    class="hidden"
                    @change="onFileSelect"
                />
            </div>

            <!-- 已选择图片列表 -->
            <div v-else class="upload-file-list">
                <div class="upload-list-header">
                    <span>已选择 {{ uploadingFiles.length }} 张图片</span>
                    <button @click="triggerFileInput" class="btn-link" :disabled="isUploading">
                        + 添加更多
                    </button>
                </div>
                
                <div class="upload-items">
                    <div 
                        v-for="(item, idx) in uploadingFiles" 
                        :key="idx" 
                        class="upload-item"
                        :class="{ 'is-uploading': item.uploading, 'is-uploaded': item.uploaded }"
                    >
                        <!-- 缩略图 -->
                        <div class="upload-item-thumb">
                            <img :src="item.preview" alt="预览" />
                            <div v-if="item.uploading" class="upload-item-loading">
                                <div class="loading-spinner"></div>
                            </div>
                            <div v-else-if="item.uploaded" class="upload-item-success">✓</div>
                        </div>
                        
                        <!-- 信息 -->
                        <div class="upload-item-info">
                            <!-- 相机信息 -->
                            <div v-if="getCameraSummary(item.exif)" class="upload-item-camera">
                                📷 {{ getCameraSummary(item.exif) }}
                            </div>
                            <div v-if="item.exif.lensModel" class="upload-item-lens">
                                {{ item.exif.lensModel }}
                            </div>
                            <!-- 拍摄参数 -->
                            <div v-if="getExposureSummary(item.exif)" class="upload-item-params">
                                {{ getExposureSummary(item.exif) }}
                            </div>
                            <div v-if="!getCameraSummary(item.exif) && !getExposureSummary(item.exif)" class="upload-item-no-exif">
                                无 EXIF 信息
                            </div>
                            <!-- 拍摄时间 -->
                            <div class="upload-item-time">
                                <label>时间：</label>
                                <input
                                    v-model="item.takenAt"
                                    type="datetime-local"
                                    class="input-time"
                                    :disabled="item.uploading || item.uploaded"
                                />
                            </div>
                            <!-- 描述 -->
                            <div class="upload-item-caption">
                                <input
                                    v-model="item.caption"
                                    type="text"
                                    class="input-caption"
                                    placeholder="添加描述..."
                                    :disabled="item.uploading || item.uploaded"
                                />
                            </div>
                        </div>
                        
                        <!-- 删除按钮 -->
                        <button 
                            v-if="!item.uploading && !item.uploaded"
                            @click="removeUploadFile(idx)" 
                            class="upload-item-remove"
                            title="移除"
                        >
                            ✕
                        </button>
                    </div>
                </div>

                <!-- 相册选择 -->
                <div class="form-item mt-4">
                    <label class="form-label">选择相册</label>
                    <div class="flex flex-wrap gap-2">
                        <button
                            type="button"
                            @click="uploadForm.albumId = ''"
                            class="tag-btn"
                            :class="{ selected: !uploadForm.albumId }"
                        >
                            📦 未分类
                        </button>
                        <button
                            v-for="album in albums"
                            :key="album.id"
                            type="button"
                            @click="uploadForm.albumId = album.id"
                            class="tag-btn"
                            :class="{ selected: uploadForm.albumId === album.id }"
                        >
                            {{ album.icon }} {{ album.name }}
                        </button>
                    </div>
                </div>

                <input
                    ref="fileInputRef"
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    multiple
                    class="hidden"
                    @change="onFileSelect"
                />
            </div>

            <template #footer>
                <button @click="closeUploadModal" class="btn-secondary">
                    取消
                </button>
                <button
                    @click="uploadPhotos"
                    class="btn-primary"
                    :disabled="uploadingFiles.length === 0 || isUploading"
                >
                    {{
                        isCompressing
                            ? "压缩中..."
                            : isUploading
                              ? "上传中..."
                              : `上传 ${uploadingFiles.length} 张`
                    }}
                </button>
            </template>
        </MModal>

        <!-- 相册管理弹窗 -->
        <MModal v-model="showAlbumModal" title="📁 管理相册" size="lg">
            <div class="album-list">
                <div v-for="album in albums" :key="album.id" class="album-item">
                    <div class="album-info">
                        <span class="album-icon">{{ album.icon }}</span>
                        <span class="album-name">{{ album.name }}</span>
                        <span class="album-photo-count"
                            >{{ album.photoCount }} 张</span
                        >
                    </div>
                    <div class="album-actions">
                        <button
                            @click="editAlbum(album)"
                            class="text-blue-500 hover:text-blue-600"
                        >
                            编辑
                        </button>
                        <button
                            @click="confirmDeleteAlbum(album)"
                            class="text-red-500 hover:text-red-600"
                        >
                            删除
                        </button>
                    </div>
                </div>
                <div
                    v-if="albums.length === 0"
                    class="text-center py-8 opacity-60"
                >
                    还没有相册，创建一个吧~
                </div>
            </div>

            <div
                class="create-album-form mt-4 pt-4 border-t border-dashed"
                style="border-color: var(--text-light)"
            >
                <h4 class="font-bold mb-3">
                    {{ editingAlbum ? "编辑相册" : "创建新相册" }}
                </h4>
                <div class="icon-select-section">
                    <span class="text-xs text-gray-500 mr-2">快捷选择：</span>
                    <div class="icon-grid-inline">
                        <button
                            v-for="icon in albumIcons"
                            :key="icon"
                            type="button"
                            @click="albumForm.icon = icon"
                            class="icon-btn-small"
                            :class="{ selected: albumForm.icon === icon }"
                        >
                            {{ icon }}
                        </button>
                    </div>
                </div>
                <div class="flex gap-2 mt-3">
                    <input
                        v-model="albumForm.icon"
                        type="text"
                        class="input-sticker icon-input"
                        placeholder="图标"
                        maxlength="2"
                    />
                    <input
                        v-model="albumForm.name"
                        type="text"
                        class="input-sticker flex-1"
                        placeholder="相册名称"
                    />
                    <button
                        @click="saveAlbum"
                        class="btn-primary"
                        :disabled="!albumForm.name.trim()"
                    >
                        {{ editingAlbum ? "保存" : "创建" }}
                    </button>
                    <button
                        v-if="editingAlbum"
                        @click="cancelEditAlbum"
                        class="btn-secondary"
                    >
                        取消
                    </button>
                </div>
            </div>
        </MModal>

        <!-- 照片详情弹窗 -->
        <MModal v-model="showPhotoDetailModal" title="📷 照片详情" size="lg">
            <div v-if="viewingPhoto" class="photo-detail">
                <!-- 照片预览 - 点击可放大 -->
                <div class="detail-photo-wrapper" @click="previewFromDetail">
                    <img
                        :src="viewingPhoto.url"
                        :alt="viewingPhoto.caption"
                        class="detail-photo"
                    />
                    <div class="detail-photo-overlay">
                        <span class="zoom-hint">🔍 点击放大</span>
                    </div>
                </div>

                <!-- 照片信息 -->
                <div class="detail-info">
                    <!-- EXIF 相机信息 -->
                    <div v-if="getCameraSummary(viewingPhoto)" class="detail-exif-camera">
                        <span class="exif-camera-icon">📷</span>
                        <span class="exif-camera-text">{{ getCameraSummary(viewingPhoto) }}</span>
                    </div>
                    <div v-if="viewingPhoto.lensModel" class="detail-exif-lens">
                        <span class="exif-lens-text">{{ viewingPhoto.lensModel }}</span>
                    </div>
                    <!-- EXIF 拍摄参数 -->
                    <div v-if="getExposureSummary(viewingPhoto)" class="detail-exif-params">
                        <span class="exif-params-text">{{ getExposureSummary(viewingPhoto) }}</span>
                    </div>
                    
                    <div v-if="viewingPhoto.caption" class="detail-caption">
                        <span class="detail-label">描述：</span>
                        <span>{{ viewingPhoto.caption }}</span>
                    </div>
                    <div class="detail-meta">
                        <span v-if="getAlbumName(viewingPhoto)">
                            <span class="detail-label">相册：</span
                            >{{ getAlbumName(viewingPhoto) }}
                        </span>
                        <span>
                            <span class="detail-label">时间：</span
                            >{{
                                formatDetailDate(
                                    viewingPhoto.takenAt ||
                                        viewingPhoto.createdAt
                                )
                            }}
                        </span>
                    </div>
                    
                    <!-- 互动区：点赞 -->
                    <div class="detail-actions">
                        <button
                            class="like-btn"
                            :class="{ liked: viewingPhoto.isLiked }"
                            :disabled="viewingPhoto.isLiked"
                            @click="likePhoto"
                        >
                            {{ viewingPhoto.isLiked ? '❤️' : '🤍' }} {{ viewingPhoto.likeCount || 0 }}
                        </button>
                    </div>
                    
                    <!-- 评论区 -->
                    <CommentSection
                        target-type="photo"
                        :target-id="viewingPhoto.id"
                        @refresh="refreshPhotoDetail"
                    />
                </div>
            </div>

            <template #footer>
                <div class="flex items-center justify-between w-full">
                    <div>
                        <button
                            v-if="isLoggedIn"
                            @click="deleteViewingPhoto"
                            class="btn-secondary text-red-500"
                        >
                            🗑️ 删除
                        </button>
                    </div>
                    <div class="flex gap-2">
                        <button
                            v-if="isLoggedIn"
                            @click="editViewingPhoto"
                            class="btn-secondary"
                        >
                            ✏️ 编辑
                        </button>
                        <button
                            @click="showPhotoDetailModal = false"
                            class="btn-secondary"
                        >
                            关闭
                        </button>
                    </div>
                </div>
            </template>
        </MModal>

        <!-- 照片编辑弹窗 -->
        <MModal v-model="showEditModal" title="✏️ 编辑照片" size="md">
            <div v-if="editingPhoto" class="edit-photo-form">
                <div class="edit-photo-preview">
                    <img
                        :src="editingPhoto.thumbnail || editingPhoto.url"
                        class="edit-preview-img"
                    />
                </div>

                <div class="form-item mt-4">
                    <label class="form-label">描述</label>
                    <input
                        v-model="editForm.caption"
                        type="text"
                        class="input-sticker"
                        placeholder="记录这个瞬间~"
                    />
                </div>

                <div class="form-item mt-4">
                    <label class="form-label">拍摄时间</label>
                    <input
                        v-model="editForm.takenAt"
                        type="datetime-local"
                        class="input-sticker"
                    />
                </div>

                <div class="form-item mt-4">
                    <label class="form-label">所属相册</label>
                    <div class="flex flex-wrap gap-2">
                        <button
                            type="button"
                            @click="editForm.albumId = ''"
                            class="tag-btn"
                            :class="{ selected: !editForm.albumId }"
                        >
                            📦 未分类
                        </button>
                        <button
                            v-for="album in albums"
                            :key="album.id"
                            type="button"
                            @click="editForm.albumId = album.id"
                            class="tag-btn"
                            :class="{ selected: editForm.albumId === album.id }"
                        >
                            {{ album.icon }} {{ album.name }}
                        </button>
                    </div>
                </div>
            </div>

            <template #footer>
                <button @click="showEditModal = false" class="btn-secondary">
                    取消
                </button>
                <button
                    @click="savePhotoEdit"
                    class="btn-primary"
                    :disabled="isSaving"
                >
                    {{ isSaving ? "保存中..." : "保存" }}
                </button>
            </template>
        </MModal>

        <!-- 图片预览 -->
        <ClientOnly>
            <PhotoViewer
                v-if="showPhotoViewer"
                :photos="viewerPhotos"
                :initial-index="viewerIndex"
                @close="closePhotoViewer"
            />
        </ClientOnly>

        <!-- 删除确认 -->
        <MConfirm
            v-model="showDeleteConfirm"
            title="删除照片"
            message="确定要删除这张照片吗？"
            type="danger"
            confirm-text="删除"
            @confirm="confirmDelete"
        />
        <MConfirm
            v-model="showDeleteAlbumConfirm"
            :title="`删除相册`"
            :message="`确定要删除「${deletingAlbum?.name}」吗？相册内的照片会移到未分类。`"
            type="danger"
            confirm-text="删除"
            @confirm="confirmDeleteAlbumAction"
        />
    </PageLayout>
</template>

<script setup lang="ts">
import type { Photo, PhotoExif } from "~/types";
import { compressImage } from "~/utils/imageCompress";
import { readExif, getCameraSummary, getExposureSummary } from "~/utils/exif";
import CommentSection from "~/components/common/CommentSection.vue";

definePageMeta({ layout: "default" });

// SEO
useSeo({
    title: '相册',
    description: '记录美好瞬间，珍藏甜蜜回忆',
    keywords: ['相册', '照片', '回忆']
});

const { empty, action } = useStickers();
const { isLoggedIn } = useAuth();
const toast = useToast();
const { triggerRefresh } = useDataRefresh();

// 状态
const showUploadModal = ref(false);
const showAlbumModal = ref(false);
const showEditModal = ref(false);
const showPhotoDetailModal = ref(false);
const showDeleteConfirm = ref(false);
const showDeleteAlbumConfirm = ref(false);
const showPhotoViewer = ref(false);
const viewerIndex = ref(0);
const deletingPhoto = ref<Photo | null>(null);
const deletingAlbum = ref<{ id: string; name: string } | null>(null);
const editingPhoto = ref<Photo | null>(null);
const viewingPhoto = ref<Photo | null>(null);
const editingAlbum = ref<{ id: string; name: string; icon: string } | null>(
    null
);
const currentAlbumId = ref<string>('');
const isUploading = ref(false);
const isCompressing = ref(false);
const isLoading = ref(false);
const isSaving = ref(false);
const isDraggingUpload = ref(false);
const fileInputRef = ref<HTMLInputElement | null>(null);
let dragCounter = 0;

// 文件选择相关函数
function triggerFileInput() {
    fileInputRef.value?.click();
}

function onDragEnter() {
    dragCounter++;
    isDraggingUpload.value = true;
}

function onDragLeave() {
    dragCounter--;
    if (dragCounter === 0) {
        isDraggingUpload.value = false;
    }
}

async function onFileDrop(e: DragEvent) {
    dragCounter = 0;
    isDraggingUpload.value = false;
    const files = e.dataTransfer?.files;
    if (files && files.length > 0) {
        await handleSelectedFiles(Array.from(files));
    }
}

async function onFileSelect(e: Event) {
    const target = e.target as HTMLInputElement;
    if (target.files && target.files.length > 0) {
        await handleSelectedFiles(Array.from(target.files));
    }
    target.value = "";
}

// 处理选择的文件，读取 EXIF 信息
async function handleSelectedFiles(files: File[]) {
    const maxFiles = 20;
    const maxSizeBytes = 50 * 1024 * 1024; // 50MB
    
    for (const file of files) {
        // 检查数量限制
        if (uploadingFiles.value.length >= maxFiles) {
            toast.error(`最多上传 ${maxFiles} 张图片`);
            break;
        }
        
        // 检查文件类型
        if (!file.type.startsWith("image/")) {
            toast.error(`${file.name} 不是图片文件`);
            continue;
        }
        
        // 检查文件大小
        if (file.size > maxSizeBytes) {
            toast.error(`${file.name} 超过 50MB`);
            continue;
        }
        
        // 读取 EXIF 信息
        const exif = await readExif(file);
        
        // 格式化拍摄时间为 datetime-local 格式
        let takenAt = "";
        if (exif.takenAt) {
            const date = new Date(exif.takenAt);
            takenAt = date.toISOString().slice(0, 16);
        } else {
            // 默认使用当前时间
            takenAt = new Date().toISOString().slice(0, 16);
        }
        
        uploadingFiles.value.push({
            file,
            preview: URL.createObjectURL(file),
            uploading: false,
            uploaded: false,
            exif,
            takenAt,
            caption: ''
        });
    }
}

// 移除待上传文件
function removeUploadFile(idx: number) {
    URL.revokeObjectURL(uploadingFiles.value[idx].preview);
    uploadingFiles.value.splice(idx, 1);
}

// 相册图标选项
const albumIcons = [
    "📁",
    "📷",
    "🌞",
    "💑",
    "✈️",
    "🍜",
    "⭐",
    "🎉",
    "🎂",
    "🏠",
    "🌸",
    "🌊",
    "🎄",
    "🎁",
    "🐾",
    "💕"
];

import ImageUpload from "~/components/common/ImageUpload.vue";
import type { UploadFile } from "~/components/common/ImageUpload.vue";
import type { PhotoExif } from "~/types";

// 扩展的上传文件类型，包含 EXIF 信息
interface UploadFileWithExif extends UploadFile {
    exif: PhotoExif;
    takenAt: string; // 可编辑的拍摄时间
    caption: string; // 照片描述
}

const uploadingFiles = ref<UploadFileWithExif[]>([]);
const uploadRef = ref<InstanceType<typeof ImageUpload> | null>(null);
const uploadForm = reactive({ albumId: "" });
const editForm = reactive({ caption: "", albumId: "", takenAt: "" });
const albumForm = reactive({ name: "", icon: "📁" });

interface Album {
    id: string;
    name: string;
    icon: string;
    photoCount: number;
}

// 相册数据
const { data: albumsData, refresh: refreshAlbums } =
    await useFetch("/api/albums");
const albums = computed(() => (albumsData.value?.data || []) as Album[]);

// 相册筛选标签（用于 MFilterTabs）
const albumTabs = computed(() => {
    const tabs = [
        { label: '全部', value: '', icon: '📷' }
    ];
    for (const album of albums.value) {
        tabs.push({
            label: album.name,
            value: album.id,
            icon: album.icon,
            count: album.photoCount
        });
    }
    tabs.push({ label: '未分类', value: 'uncategorized', icon: '📦' });
    return tabs;
});

// 照片数据
const photos = ref<Photo[]>([]);

async function loadPhotos() {
    isLoading.value = true;
    try {
        const params = new URLSearchParams();
        if (currentAlbumId.value && currentAlbumId.value !== '') {
            params.set("albumId", currentAlbumId.value);
        }
        const res = await $fetch(`/api/photos?${params.toString()}`);
        photos.value = (res as any)?.data || [];
    } catch (e) {
        console.error("加载照片失败:", e);
    } finally {
        isLoading.value = false;
    }
}

// 初始加载
await loadPhotos();

// 检查 URL 参数，自动打开照片详情
const route = useRoute();
if (route.query.photo) {
    const photoId = route.query.photo as string;
    const targetPhoto = photos.value.find(p => p.id === photoId);
    if (targetPhoto) {
        openPhotoDetail(targetPhoto);
    }
}

// 按日期分组
const photosByDate = computed(() => {
    const groups: { date: string; dateLabel: string; photos: Photo[] }[] = [];
    const map = new Map<string, Photo[]>();

    for (const photo of photos.value) {
        const date = (photo.takenAt || photo.createdAt).split("T")[0];
        if (!map.has(date)) {
            map.set(date, []);
        }
        map.get(date)!.push(photo);
    }

    // 排序（按日期降序）
    const sortedDates = Array.from(map.keys()).sort((a, b) =>
        b.localeCompare(a)
    );

    for (const date of sortedDates) {
        const d = new Date(date);
        const now = new Date();
        const today = now.toISOString().split("T")[0];
        const yesterday = new Date(now.getTime() - 86400000)
            .toISOString()
            .split("T")[0];

        let dateLabel: string;
        if (date === today) {
            dateLabel = "今天";
        } else if (date === yesterday) {
            dateLabel = "昨天";
        } else if (d.getFullYear() === now.getFullYear()) {
            dateLabel = d.toLocaleDateString("zh-CN", {
                month: "long",
                day: "numeric"
            });
        } else {
            dateLabel = d.toLocaleDateString("zh-CN", {
                year: "numeric",
                month: "long",
                day: "numeric"
            });
        }

        groups.push({
            date,
            dateLabel,
            photos: map.get(date)!
        });
    }

    return groups;
});

// 获取照片的简短 EXIF 信息（三个主要参数）
function getPhotoExifBrief(photo: Photo): string {
    const parts: string[] = [];
    
    if (photo.aperture) {
        parts.push(`f/${photo.aperture}`);
    }
    if (photo.shutterSpeed) {
        parts.push(photo.shutterSpeed);
    }
    if (photo.iso) {
        parts.push(`ISO ${photo.iso}`);
    }
    
    return parts.length > 0 ? parts.join(' · ') : '';
}

const rotations = [-2, 1, -1, 2, -1.5, 1.5, -0.5, 0.5];
const tapeColors = [
    "pink",
    "blue",
    "mint",
    "yellow",
    "pink",
    "blue",
    "mint",
    "yellow"
] as const;
const tapeRotations = [-8, 5, -3, 7, -5, 4, -6, 3];

// 监听相册切换
watch(currentAlbumId, () => {
    loadPhotos();
});

// 上传相关
function openUploadModal() {
    // 默认选中当前相册
    if (currentAlbumId.value && currentAlbumId.value !== "uncategorized") {
        uploadForm.albumId = currentAlbumId.value;
    } else {
        uploadForm.albumId = "";
    }
    showUploadModal.value = true;
}


async function uploadPhotos() {
    if (uploadingFiles.value.length === 0) return;
    isUploading.value = true;

    for (const item of uploadingFiles.value) {
        if (item.uploaded) continue;
        item.uploading = true;
        try {
            // 压缩图片（使用默认参数：1.5MB, 1920px, 80%质量）
            isCompressing.value = true;
            const compressedFile = await compressImage(item.file);
            isCompressing.value = false;

            // 上传压缩后的图片
            const formData = new FormData();
            formData.append("file", compressedFile);
            formData.append("category", "photos");
            const uploadRes = await $fetch<{ data: { url: string } }>(
                "/api/upload",
                { method: "POST", body: formData }
            );
            
            // 保存照片信息（使用已读取的 EXIF 数据和用户编辑的时间）
            await $fetch("/api/photos", {
                method: "POST",
                body: {
                    url: uploadRes.data.url,
                    albumId: uploadForm.albumId || null,
                    caption: item.caption || null,
                    // 使用用户编辑后的拍摄时间
                    takenAt: item.takenAt ? new Date(item.takenAt).toISOString() : new Date().toISOString(),
                    // EXIF 信息（已在选择文件时读取）
                    cameraMake: item.exif.cameraMake,
                    cameraModel: item.exif.cameraModel,
                    lensModel: item.exif.lensModel,
                    aperture: item.exif.aperture,
                    shutterSpeed: item.exif.shutterSpeed,
                    iso: item.exif.iso,
                    focalLength: item.exif.focalLength
                }
            });
            item.uploaded = true;
        } catch (e) {
            console.error("上传失败:", e);
            toast.error("上传失败");
        } finally {
            item.uploading = false;
            isCompressing.value = false;
        }
    }

    isUploading.value = false;
    toast.success("上传完成~");
    closeUploadModal();
    loadPhotos();
    refreshAlbums();
    triggerRefresh(["photos", "showcase"]);
}

function closeUploadModal() {
    showUploadModal.value = false;
    // 清理预览 URL
    uploadingFiles.value.forEach(f => URL.revokeObjectURL(f.preview));
    uploadingFiles.value = [];
    uploadForm.albumId = "";
}

// 相册管理
function editAlbum(album: Album) {
    editingAlbum.value = { id: album.id, name: album.name, icon: album.icon };
    albumForm.name = album.name;
    albumForm.icon = album.icon;
}

function cancelEditAlbum() {
    editingAlbum.value = null;
    albumForm.name = "";
    albumForm.icon = "📁";
}

async function saveAlbum() {
    if (!albumForm.name.trim()) return;

    try {
        if (editingAlbum.value) {
            await $fetch(`/api/albums/${editingAlbum.value.id}`, {
                method: "PUT",
                body: { name: albumForm.name, icon: albumForm.icon }
            });
            toast.success("相册更新成功");
        } else {
            await $fetch("/api/albums", {
                method: "POST",
                body: { name: albumForm.name, icon: albumForm.icon }
            });
            toast.success("相册创建成功");
        }

        cancelEditAlbum();
        refreshAlbums();
    } catch (e) {
        toast.error("操作失败");
    }
}

function confirmDeleteAlbum(album: Album) {
    deletingAlbum.value = { id: album.id, name: album.name };
    showDeleteAlbumConfirm.value = true;
}

async function confirmDeleteAlbumAction() {
    if (!deletingAlbum.value) return;

    try {
        await $fetch(`/api/albums/${deletingAlbum.value.id}`, {
            method: "DELETE"
        });
        toast.success("相册已删除");
        refreshAlbums();

        // 如果当前正在查看被删除的相册，切换到全部
        if (currentAlbumId.value === deletingAlbum.value.id) {
            currentAlbumId.value = '';
        }
    } catch (e) {
        toast.error("删除失败");
    } finally {
        deletingAlbum.value = null;
    }
}

// 照片编辑
function openEditModal(photo: Photo) {
    editingPhoto.value = photo;
    editForm.caption = photo.caption || "";
    editForm.albumId = (photo as any).albumId || "";
    // 格式化时间为 datetime-local 输入框所需格式
    const takenAt = photo.takenAt || photo.createdAt;
    if (takenAt) {
        const date = new Date(takenAt);
        editForm.takenAt = date.toISOString().slice(0, 16);
    } else {
        editForm.takenAt = "";
    }
    showEditModal.value = true;
}

async function savePhotoEdit() {
    if (!editingPhoto.value) return;

    isSaving.value = true;
    try {
        await $fetch(`/api/photos/${editingPhoto.value.id}`, {
            method: "PUT",
            body: {
                caption: editForm.caption,
                albumId: editForm.albumId || null,
                takenAt: editForm.takenAt ? new Date(editForm.takenAt).toISOString() : null
            }
        });
        toast.success("保存成功");
        showEditModal.value = false;
        loadPhotos();
        refreshAlbums();
    } catch (e) {
        toast.error("保存失败");
    } finally {
        isSaving.value = false;
    }
}

// 图片查看器的照片数组（扁平化所有分组）
const viewerPhotos = computed(() => {
    return photos.value.map((p) => ({
        id: p.id,
        url: p.url,
        caption: p.caption || undefined,
        createdAt: p.createdAt
    }));
});

// 照片详情
async function openPhotoDetail(photo: Photo) {
    viewingPhoto.value = photo;
    showPhotoDetailModal.value = true;
    // 加载照片的点赞状态
    await refreshPhotoDetail();
}

// 刷新照片详情（点赞状态等）
async function refreshPhotoDetail() {
    if (!viewingPhoto.value) return;
    try {
        const res = await $fetch(`/api/photos/${viewingPhoto.value.id}`);
        if ((res as any)?.success) {
            // 更新点赞状态
            viewingPhoto.value = {
                ...viewingPhoto.value,
                ...(res as any).data
            };
        }
    } catch (e) {
        // 忽略错误
    }
}

// 点赞照片
async function likePhoto() {
    if (!viewingPhoto.value || viewingPhoto.value.isLiked) return;
    
    try {
        const res = await $fetch(`/api/photos/${viewingPhoto.value.id}/like`, {
            method: "POST"
        });
        if ((res as any)?.success) {
            viewingPhoto.value.likeCount = (res as any).data.likeCount;
            viewingPhoto.value.isLiked = true;
            toast.success("点赞成功~");
        }
    } catch (e: any) {
        toast.error(e.data?.message || "点赞失败");
    }
}

// 从详情页预览大图
function previewFromDetail() {
    if (!viewingPhoto.value) return;
    const index = photos.value.findIndex(
        (p) => p.id === viewingPhoto.value!.id
    );
    viewerIndex.value = index >= 0 ? index : 0;
    showPhotoViewer.value = true;
}

// 从详情页编辑
function editViewingPhoto() {
    if (viewingPhoto.value) {
        showPhotoDetailModal.value = false;
        openEditModal(viewingPhoto.value);
    }
}

// 从详情页删除
function deleteViewingPhoto() {
    if (viewingPhoto.value) {
        deletingPhoto.value = viewingPhoto.value;
        showDeleteConfirm.value = true;
    }
}

// 获取相册名称
function getAlbumName(photo: Photo): string {
    const albumId = (photo as any).albumId;
    if (!albumId) return "未分类";
    const album = albums.value.find((a) => a.id === albumId);
    return album ? `${album.icon} ${album.name}` : "未分类";
}

// 格式化详情日期
function formatDetailDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString("zh-CN", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

function closePhotoViewer() {
    showPhotoViewer.value = false;
}

function deletePhoto(photo: Photo) {
    deletingPhoto.value = photo;
    showDeleteConfirm.value = true;
}

async function confirmDelete() {
    if (!deletingPhoto.value) return;
    await useFetch(`/api/photos/${deletingPhoto.value.id}`, {
        method: "DELETE"
    });
    toast.success("删除成功");
    deletingPhoto.value = null;
    showPhotoDetailModal.value = false;
    viewingPhoto.value = null;
    loadPhotos();
    refreshAlbums();
    triggerRefresh(["photos", "showcase"]);
}
</script>

<style scoped>
/* 移动端按钮文字隐藏 */
@media (max-width: 480px) {
    .btn-text {
        display: none;
    }
}

/* 加载状态 */
.loading-state {
    @apply text-center py-20;
}

.loading-spinner-large {
    @apply w-12 h-12 mx-auto border-4 border-t-transparent rounded-full animate-spin;
    border-color: var(--tape-pink);
    border-top-color: transparent;
}

/* 照片分组 */
.photo-group {
    @apply mb-8;
}

.group-header {
    @apply flex items-center gap-2 mb-4 pb-2 border-b-2 border-dashed;
    border-color: var(--text-light);
}

.group-icon {
    @apply text-lg;
}

.group-date {
    @apply font-bold text-lg;
    color: var(--text-primary);
}

.group-count {
    @apply text-sm px-2 py-0.5 rounded-full;
    background: var(--sticker-yellow);
    color: var(--text-secondary);
}

/* 照片网格 - 瀑布流布局 */
.photo-grid {
    columns: 2;
    column-gap: 12px;
    padding: 8px 10px;
}

@media (min-width: 480px) {
    .photo-grid {
        columns: 3;
        column-gap: 16px;
    }
}

@media (min-width: 640px) {
    .photo-grid {
        columns: 4;
    }
}

@media (min-width: 768px) {
    .photo-grid {
        columns: 5;
    }
}

@media (min-width: 1024px) {
    .photo-grid {
        columns: 6;
    }
}

.photo-wrapper {
    @apply relative;
    break-inside: avoid;
    margin-bottom: 12px;
}

@media (min-width: 640px) {
    .photo-wrapper {
        margin-bottom: 16px;
    }
}

/* 让拍立得照片填满容器宽度 */
.photo-wrapper :deep(.polaroid-photo) {
    display: block;
    width: 100%;
}

.photo-wrapper :deep(.polaroid-frame) {
    width: 100%;
}

/* 照片详情弹窗 */
.photo-detail {
    @apply space-y-4;
}

.detail-photo-wrapper {
    @apply relative cursor-pointer rounded-xl overflow-hidden;
    background: rgba(0, 0, 0, 0.05);
}

.detail-photo {
    @apply w-full max-h-[50vh] object-contain mx-auto;
}

.detail-photo-overlay {
    @apply absolute inset-0 flex items-center justify-center opacity-0 transition-opacity;
    background: rgba(0, 0, 0, 0.3);
}

.detail-photo-wrapper:hover .detail-photo-overlay {
    @apply opacity-100;
}

.zoom-hint {
    @apply px-4 py-2 rounded-full text-white text-sm font-medium;
    background: rgba(0, 0, 0, 0.6);
}

.detail-info {
    @apply p-4 rounded-xl;
    background: rgba(255, 255, 255, 0.6);
}

/* EXIF 信息样式 */
.detail-exif-camera {
    @apply flex items-center gap-2 mb-1;
    color: var(--text-primary);
    font-weight: 500;
}

.exif-camera-icon {
    @apply text-sm;
}

.exif-camera-text {
    @apply text-sm;
}

.detail-exif-lens {
    @apply text-xs mb-1;
    color: var(--text-secondary);
}

.detail-exif-params {
    @apply text-xs mb-3 pb-3 border-b border-dashed;
    border-color: rgba(0, 0, 0, 0.1);
    color: var(--text-secondary);
    font-family: ui-monospace, monospace;
    letter-spacing: 0.5px;
}

.detail-caption {
    @apply text-base mb-2 break-words;
}

.detail-label {
    @apply font-bold;
    color: var(--text-secondary);
}

.detail-meta {
    @apply flex flex-wrap gap-4 text-sm;
    color: var(--text-secondary);
}

/* 互动区 */
.detail-actions {
    @apply flex items-center gap-3 mt-4 pt-3;
    border-top: 1px dashed rgba(0, 0, 0, 0.08);
}

.like-btn {
    @apply px-4 py-2 rounded-full text-sm transition-all;
    background: rgba(255, 182, 193, 0.15);
    color: var(--text-secondary);
}

.like-btn:hover:not(:disabled) {
    background: rgba(255, 182, 193, 0.3);
}

.like-btn.liked {
    background: linear-gradient(135deg, #ffb6c1 0%, #ff91a4 100%);
    color: white;
}

.like-btn:disabled {
    cursor: default;
}


/* 标签按钮 */
.tag-btn {
    @apply px-3 py-1.5 rounded-full text-sm transition-all;
    background: var(--sticker-blue);
    color: var(--text-secondary);
    border: 2px solid transparent;
}

.tag-btn:hover {
    background: var(--sticker-pink);
}

.tag-btn.selected {
    background: var(--sticker-pink);
    border-color: var(--tape-pink);
    color: var(--text-primary);
}

/* 相册管理 */
.album-list {
    @apply space-y-2;
}

.album-item {
    @apply flex items-center justify-between p-3 rounded-xl transition-colors;
    background: var(--sticker-blue);
}

.album-item:hover {
    background: var(--sticker-pink);
}

.album-info {
    @apply flex items-center gap-2 min-w-0;
}

.album-icon {
    @apply text-xl;
}

.album-name {
    @apply font-medium truncate min-w-0;
}

.album-photo-count {
    @apply text-xs px-2 py-0.5 rounded-full;
    background: rgba(0, 0, 0, 0.1);
}

.album-actions {
    @apply flex gap-3 text-sm;
}

.icon-grid {
    @apply flex flex-wrap gap-2;
}

.icon-btn {
    @apply w-10 h-10 rounded-xl text-xl transition-all flex-shrink-0;
    background: var(--sticker-blue);
}

.icon-btn:hover {
    background: var(--sticker-pink);
}

.icon-btn.selected {
    background: var(--sticker-pink);
    box-shadow: 0 0 0 2px var(--tape-pink);
}

/* 新的图标选择样式 */
.icon-select-section {
    @apply flex items-start gap-2 mb-2;
}

.icon-grid-inline {
    @apply flex flex-wrap gap-1;
}

.icon-btn-small {
    @apply w-8 h-8 rounded-lg text-base transition-all flex-shrink-0;
    background: var(--sticker-blue);
}

.icon-btn-small:hover {
    background: var(--sticker-pink);
}

.icon-btn-small.selected {
    background: var(--sticker-pink);
    box-shadow: 0 0 0 2px var(--tape-pink);
}

.icon-input {
    @apply w-16 text-center text-xl;
}

/* 照片编辑 */
.edit-photo-preview {
    @apply flex justify-center;
}

.edit-preview-img {
    @apply max-h-48 rounded-xl object-contain;
}

/* 空状态 */
.empty-state {
    @apply text-center py-12;
}

/* 上传弹窗样式 */
.upload-empty-area {
    @apply p-4;
}

.upload-drop-zone {
    @apply flex flex-col items-center justify-center gap-3 p-8 rounded-2xl cursor-pointer transition-all;
    border: 2px dashed rgba(255, 182, 193, 0.5);
    background: rgba(255, 255, 255, 0.5);
    min-height: 200px;
}

.upload-drop-zone:hover,
.upload-drop-zone.is-dragging {
    border-color: var(--primary-pink);
    background: rgba(255, 182, 193, 0.1);
}

.upload-hint-text {
    @apply font-medium opacity-70;
}

.upload-hint-sub {
    @apply text-xs opacity-50;
}

.upload-file-list {
    @apply space-y-4;
}

.upload-list-header {
    @apply flex items-center justify-between px-1;
}

.upload-list-header span {
    @apply text-sm opacity-70;
}

.btn-link {
    @apply text-sm text-pink-500 hover:text-pink-600;
}

.upload-items {
    @apply space-y-3 max-h-[400px] overflow-y-auto pr-1;
}

.upload-item {
    @apply flex gap-3 p-3 rounded-xl relative;
    background: rgba(255, 255, 255, 0.6);
    border: 1px solid rgba(255, 182, 193, 0.3);
}

.upload-item.is-uploading {
    opacity: 0.7;
}

.upload-item.is-uploaded {
    background: rgba(46, 204, 113, 0.1);
    border-color: rgba(46, 204, 113, 0.3);
}

.upload-item-thumb {
    @apply relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0;
}

.upload-item-thumb img {
    @apply w-full h-full object-cover;
}

.upload-item-loading {
    @apply absolute inset-0 flex items-center justify-center;
    background: rgba(0, 0, 0, 0.5);
}

.upload-item-success {
    @apply absolute inset-0 flex items-center justify-center text-white text-xl;
    background: rgba(46, 204, 113, 0.7);
}

.loading-spinner {
    @apply w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin;
}

.upload-item-info {
    @apply flex-1 min-w-0 text-sm space-y-1;
}

.upload-item-camera {
    @apply font-medium truncate;
    color: var(--text-primary);
}

.upload-item-lens {
    @apply text-xs truncate;
    color: var(--text-secondary);
}

.upload-item-params {
    @apply text-xs font-mono;
    color: var(--text-secondary);
}

.upload-item-no-exif {
    @apply text-xs italic;
    color: var(--text-secondary);
    opacity: 0.6;
}

.upload-item-time {
    @apply flex items-center gap-2 mt-2;
}

.upload-item-time label {
    @apply text-xs flex-shrink-0;
    color: var(--text-secondary);
}

.input-time {
    @apply px-2 py-1 rounded-lg text-xs;
    background: rgba(255, 255, 255, 0.8);
    border: 1px solid rgba(255, 182, 193, 0.3);
    width: 100%;
    max-width: 170px;
}

.input-time:focus {
    outline: none;
    border-color: var(--primary-pink);
}

.upload-item-caption {
    @apply mt-2;
}

.input-caption {
    @apply w-full px-2 py-1.5 rounded-lg text-sm;
    background: rgba(255, 255, 255, 0.8);
    border: 1px solid rgba(255, 182, 193, 0.3);
}

.input-caption:focus {
    outline: none;
    border-color: var(--primary-pink);
}

.input-caption::placeholder {
    color: #ccc;
    font-size: 12px;
}

.upload-item-remove {
    @apply absolute top-2 right-2 w-6 h-6 rounded-full text-xs flex items-center justify-center;
    background: rgba(0, 0, 0, 0.3);
    color: white;
}

.upload-item-remove:hover {
    background: #e74c3c;
}

/* 移动端响应式 */
@media (max-width: 640px) {
    .photo-group {
        @apply mb-6;
    }
    
    .group-header {
        @apply mb-3;
    }
    
    .group-date {
        @apply text-base;
    }
    
    .group-count {
        @apply text-xs;
    }
    
    .detail-photo {
        @apply max-h-[40vh];
    }
    
    .detail-info {
        @apply p-3;
    }
    
    .detail-caption {
        @apply text-sm;
    }
    
    .detail-meta {
        @apply flex-col gap-2 text-xs;
    }
    
    .album-item {
        @apply flex-col gap-2 items-start;
    }
    
    .album-info {
        @apply min-w-0 w-full;
    }
    
    .album-name {
        @apply truncate max-w-[200px];
    }
    
    .album-actions {
        @apply w-full justify-end;
    }
    
    .create-album-form .flex {
        @apply flex-col;
    }
}

@media (max-width: 480px) {
    .upload-item {
        @apply flex-col;
    }
    
    .upload-item-thumb {
        @apply w-full h-32;
    }
    
    .input-time {
        max-width: 100%;
    }
    
    .upload-item-info {
        @apply w-full;
    }
    
    .upload-item-time {
        @apply flex-col items-start gap-1;
    }
    
    .tag-btn {
        @apply text-xs px-2 py-1;
    }
    
    .icon-btn {
        @apply w-8 h-8 text-base;
    }
    
    .icon-grid {
        @apply gap-1.5;
    }
    
    .detail-actions {
        @apply justify-center;
    }
    
    .like-btn {
        @apply px-3 py-1.5 text-xs;
    }
}
</style>
