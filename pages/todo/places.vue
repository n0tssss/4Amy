<template>
    <PageLayout title="想去哪" subtitle="记录我们想一起去的地方" icon="📍" color="blue" tape-color="mint">
        <template #actions>
            <button @click="showAddModal = true" class="btn-primary">
                ➕ 添加
            </button>
        </template>

        <!-- 筛选 -->
        <div class="filter-area mb-6">
            <MFilterTabs
                v-model="currentStatus"
                :tabs="statusFilterTabs"
                :scrollable="true"
                class="flex-1 min-w-0"
            />
            <MSelect
                v-model="currentCategory"
                :options="categoryOptions"
                placeholder="全部分类"
                class="filter-select"
            />
        </div>

        <!-- 地点列表 -->
        <div
            v-if="filteredPlaces.length"
            class="places-grid"
        >
            <StickerCard
                v-for="(place, i) in filteredPlaces"
                :key="place.id"
                :ref="(el) => setPlaceRef(place.id, el)"
                :color="['pink', 'yellow', 'blue', 'mint'][i % 4]"
                :rotation="rotations[i % rotations.length]"
                class="place-card group"
                :class="{ 'is-highlighted': highlightedId === place.id }"
                @click="viewPlace(place)"
            >
                <div class="place-cover">
                    <img
                        v-if="place.image"
                        :src="place.image"
                        :alt="place.name"
                        class="w-full h-full object-cover"
                    />
                    <div
                        v-else
                        class="w-full h-full flex items-center justify-center text-5xl opacity-30"
                    >
                        {{ getCategoryIcon(place.category) }}
                    </div>
                    <span class="status-badge" :class="place.status">{{
                        getStatusText(place.status)
                    }}</span>
                </div>
                <h3 class="font-bold mb-1">{{ place.name }}</h3>
                <p class="text-sm opacity-70 mb-2 line-clamp-2">
                    {{ place.description || "还没有描述~" }}
                </p>
                <div
                    class="flex items-center justify-between text-xs opacity-60"
                >
                    <span
                        >{{ getCategoryIcon(place.category) }}
                        {{ getCategoryText(place.category) }}</span
                    >
                    <span v-if="place.rating">⭐ {{ place.rating }}</span>
                </div>
            </StickerCard>
        </div>

        <!-- 空状态 -->
        <AppEmpty
            v-else
            icon="📍"
            title="还没有添加地点"
            description="添加一个想去的地方吧~"
            :image="interaction.trip"
            action-text="添加地点"
            @action="showAddModal = true"
        />

        <!-- 添加/编辑弹窗 -->
        <MModal
            v-model="showAddModal"
            :title="editingPlace ? '编辑地点' : '添加地点'"
            size="lg"
        >
            <form @submit.prevent="savePlace" class="space-y-4">
                <div class="form-item">
                    <label class="form-label">地点名称 *</label>
                    <input
                        v-model="form.name"
                        type="text"
                        class="input-sticker"
                        placeholder="想去哪里呢？"
                        required
                    />
                </div>
                <div class="form-item">
                    <label class="form-label">分类 *</label>
                    <div class="flex flex-wrap gap-2">
                        <button
                            v-for="cat in categories"
                            :key="cat.value"
                            type="button"
                            @click="form.category = cat.value"
                            class="tag-btn"
                            :class="{ selected: form.category === cat.value }"
                        >
                            {{ cat.icon }} {{ cat.label }}
                        </button>
                    </div>
                </div>
                <div class="form-item">
                    <label class="form-label">描述</label>
                    <textarea
                        v-model="form.description"
                        class="input-sticker resize-none"
                        placeholder="为什么想去呢？"
                        rows="3"
                    ></textarea>
                </div>
                <div class="form-grid">
                    <div class="form-item">
                        <label class="form-label">位置/地址</label>
                        <input
                            v-model="form.location"
                            type="text"
                            class="input-sticker"
                            placeholder="具体在哪里"
                        />
                    </div>
                    <div class="form-item">
                        <label class="form-label">计划日期</label>
                        <input
                            v-model="form.plannedDate"
                            type="date"
                            class="input-sticker"
                        />
                    </div>
                </div>
                <div class="form-item">
                    <label class="form-label">封面图片</label>
                    <ImageUpload
                        v-model="form.image"
                        category="places"
                        placeholder="点击、拖拽上传图片"
                    />
                </div>
            </form>
            <template #footer>
                <div class="flex items-center justify-between w-full">
                    <div>
                        <button
                            v-if="editingPlace"
                            @click="deleteCurrentPlace"
                            class="btn-secondary text-red-500"
                        >
                            🗑️ 删除
                        </button>
                    </div>
                    <div class="flex gap-2">
                        <button
                            v-if="
                                editingPlace &&
                                editingPlace.status !== 'visited'
                            "
                            @click="checkInCurrent"
                            class="btn-secondary"
                        >
                            🎉 打卡
                        </button>
                        <button
                            @click="showAddModal = false"
                            class="btn-secondary"
                        >
                            取消
                        </button>
                        <button
                            @click="savePlace"
                            class="btn-primary"
                            :disabled="!form.name || !form.category"
                        >
                            {{ editingPlace ? "保存" : "添加" }}
                        </button>
                    </div>
                </div>
            </template>
        </MModal>

        <!-- 打卡弹窗 -->
        <MModal v-model="showCheckInModal" title="🎉 打卡成功！" size="md">
            <div class="text-center mb-6">
                <GifSticker
                    :src="action.success"
                    size="lg"
                    :rotation="0"
                    :ribbon="false"
                />
                <h3 class="text-xl font-bold mt-4">
                    {{ checkingPlace?.name }}
                </h3>
                <p class="opacity-60">我们又一起打卡了一个地方！</p>
            </div>
            <form @submit.prevent="submitCheckIn" class="space-y-4">
                <div class="form-item">
                    <label class="form-label">评分</label>
                    <div class="flex gap-2">
                        <button
                            v-for="n in 5"
                            :key="n"
                            type="button"
                            @click="checkInForm.rating = n"
                            class="text-2xl transition-transform hover:scale-110"
                            :class="{
                                grayscale: n > (checkInForm.rating || 0)
                            }"
                        >
                            ⭐
                        </button>
                    </div>
                </div>
                <div class="form-item">
                    <label class="form-label">感想</label>
                    <textarea
                        v-model="checkInForm.review"
                        class="input-sticker resize-none"
                        placeholder="记录一下这次的感受~"
                        rows="3"
                    ></textarea>
                </div>
            </form>
            <template #footer>
                <button @click="showCheckInModal = false" class="btn-secondary">
                    稍后再说
                </button>
                <button @click="submitCheckIn" class="btn-primary">
                    完成打卡
                </button>
            </template>
        </MModal>

        <MConfirm
            v-model="showDeleteConfirm"
            title="删除地点"
            message="确定要删除这个地点吗？"
            type="danger"
            confirm-text="删除"
            @confirm="confirmDelete"
        />
    </PageLayout>
</template>

<script setup lang="ts">
import type { Place } from "~/types";

definePageMeta({ layout: "default" });

// SEO
useSeo({
    title: '想去哪',
    description: '记录想去的地方，规划美好旅程',
    keywords: ['想去哪', '旅行', '地点', '打卡']
});

const { interaction, action } = useStickers();
const toast = useToast();
const { triggerRefresh } = useDataRefresh();
const route = useRoute();

const showAddModal = ref(false);
const showCheckInModal = ref(false);
const showDeleteConfirm = ref(false);
const editingPlace = ref<Place | null>(null);
const checkingPlace = ref<Place | null>(null);
const deletingPlace = ref<Place | null>(null);
const currentStatus = ref("all");
const currentCategory = ref("");
const rotations = [-1, 0.5, -0.5, 1];
const highlightedId = ref<string | null>(null);
const placeRefs = ref<Record<string, HTMLElement | null>>({});

// 设置地点卡片的 ref
function setPlaceRef(id: string, el: any) {
    if (el?.$el) {
        placeRefs.value[id] = el.$el as HTMLElement;
    }
}

// 滚动到指定地点并高亮
function scrollToPlace(id: string) {
    nextTick(() => {
        const el = placeRefs.value[id];
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            highlightedId.value = id;
            setTimeout(() => {
                highlightedId.value = null;
            }, 3000);
        }
    });
}

const form = reactive({
    name: "",
    description: "",
    category: "",
    image: "",
    location: "",
    plannedDate: ""
});
const checkInForm = reactive({ rating: 5, review: "" });

const statusFilters = [
    { label: "全部", value: "all", icon: "📍" },
    { label: "想去", value: "want", icon: "💭" },
    { label: "计划中", value: "planning", icon: "📅" },
    { label: "已打卡", value: "visited", icon: "✅" }
];

// 转换为 MFilterTabs 格式
const statusFilterTabs = computed(() =>
    statusFilters.map((f) => ({
        label: f.label,
        value: f.value,
        icon: f.icon
    }))
);
const categories = [
    { label: "餐厅", value: "restaurant", icon: "🍽️" },
    { label: "景点", value: "scenic", icon: "🏞️" },
    { label: "城市", value: "city", icon: "🏙️" },
    { label: "国家", value: "country", icon: "🌍" },
    { label: "其他", value: "other", icon: "📍" }
];
const categoryOptions = [
    { label: "全部分类", value: "" },
    ...categories.map((c) => ({
        label: c.icon + " " + c.label,
        value: c.value
    }))
];

const { data, refresh } = await useFetch("/api/places");
const places = computed(() => (data.value?.data || []) as Place[]);

// 监听数据加载完成后，检查是否需要高亮
watch(places, (newPlaces) => {
    if (newPlaces.length > 0 && route.query.highlight) {
        setTimeout(() => {
            scrollToPlace(route.query.highlight as string);
        }, 300);
    }
}, { immediate: true });

const filteredPlaces = computed(() => {
    let result = places.value;
    if (currentStatus.value !== "all")
        result = result.filter((p) => p.status === currentStatus.value);
    if (currentCategory.value)
        result = result.filter((p) => p.category === currentCategory.value);
    return result;
});

function getCategoryIcon(category: string) {
    return categories.find((c) => c.value === category)?.icon || "📍";
}
function getCategoryText(category: string) {
    return categories.find((c) => c.value === category)?.label || "其他";
}
function getStatusText(status: string) {
    return (
        { want: "想去", planning: "计划中", visited: "已打卡" }[status] ||
        status
    );
}
function viewPlace(place: Place) {
    editPlace(place);
}
function editPlace(place: Place) {
    editingPlace.value = place;
    form.name = place.name;
    form.description = place.description || "";
    form.category = place.category;
    form.image = place.image || "";
    form.location = place.location || "";
    form.plannedDate = place.plannedDate ? place.plannedDate.split("T")[0] : "";
    showAddModal.value = true;
}

async function savePlace() {
    if (!form.name.trim() || !form.category) return;
    const body = {
        name: form.name,
        description: form.description || null,
        category: form.category,
        image: form.image || null,
        location: form.location || null,
        plannedDate: form.plannedDate || null
    };
    if (editingPlace.value) {
        await useFetch("/api/places/" + editingPlace.value.id, {
            method: "PUT",
            body
        });
        toast.success("更新成功");
    } else {
        await useFetch("/api/places", { method: "POST", body });
        toast.success("添加成功");
    }
    showAddModal.value = false;
    resetForm();
    refresh();
    triggerRefresh(["places", "showcase"]);
}

function checkIn(place: Place) {
    checkingPlace.value = place;
    checkInForm.rating = 5;
    checkInForm.review = "";
    showCheckInModal.value = true;
}
function checkInCurrent() {
    if (editingPlace.value) {
        showAddModal.value = false;
        checkIn(editingPlace.value);
    }
}
async function submitCheckIn() {
    if (!checkingPlace.value) return;
    await useFetch("/api/places/" + checkingPlace.value.id, {
        method: "PUT",
        body: {
            status: "visited",
            rating: checkInForm.rating,
            review: checkInForm.review
        }
    });
    toast.success("打卡成功！🎉");
    showCheckInModal.value = false;
    checkingPlace.value = null;
    refresh();
    triggerRefresh(["places", "showcase"]);
}
function deletePlace(place: Place) {
    deletingPlace.value = place;
    showDeleteConfirm.value = true;
}
function deleteCurrentPlace() {
    if (editingPlace.value) {
        showAddModal.value = false;
        deletePlace(editingPlace.value);
    }
}
async function confirmDelete() {
    if (!deletingPlace.value) return;
    await useFetch("/api/places/" + deletingPlace.value.id, {
        method: "DELETE"
    });
    toast.success("删除成功");
    deletingPlace.value = null;
    refresh();
    triggerRefresh(["places", "showcase"]);
}
function resetForm() {
    editingPlace.value = null;
    form.name = "";
    form.description = "";
    form.category = "";
    form.image = "";
    form.location = "";
    form.plannedDate = "";
}
watch(showAddModal, (val) => {
    if (!val) resetForm();
});
</script>

<style scoped>
/* 筛选区域 - 移动端优化 */
.filter-area {
    @apply flex flex-col gap-3;
}

@media (min-width: 640px) {
    .filter-area {
        @apply flex-row items-center justify-between gap-4;
    }
}

.filter-select {
    @apply w-full;
}

@media (min-width: 640px) {
    .filter-select {
        @apply w-32;
    }
}

/* 地点网格 - 移动端单列 */
.places-grid {
    @apply grid gap-3;
    grid-template-columns: 1fr;
}

@media (min-width: 480px) {
    .places-grid {
        grid-template-columns: repeat(2, 1fr);
    }
}

@media (min-width: 1024px) {
    .places-grid {
        grid-template-columns: repeat(3, 1fr);
    }
}

.place-card {
    @apply cursor-pointer p-3;
}

.place-cover {
    @apply relative h-28 -mx-3 -mt-3 mb-2 rounded-t overflow-hidden;
    background: rgba(255, 255, 255, 0.3);
}

@media (min-width: 768px) {
    .place-card {
        @apply p-4;
    }
    .place-cover {
        @apply h-32 -mx-4 -mt-4 mb-3;
    }
}

.status-badge {
    @apply absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-bold;
    background: white;
}

.status-badge.want {
    color: var(--tape-pink);
}

.status-badge.planning {
    color: var(--tape-blue);
}

.status-badge.visited {
    color: #2ecc71;
}

.tag-btn {
    @apply px-3 py-1.5 rounded-full text-sm transition-all;
    background: var(--sticker-blue);
}

.tag-btn:hover {
    background: var(--sticker-pink);
}

.tag-btn.selected {
    background: var(--sticker-pink);
    border: 2px solid var(--tape-pink);
}

/* 表单响应式布局 */
.form-grid {
    @apply grid gap-4;
    grid-template-columns: 1fr;
}

@media (min-width: 480px) {
    .form-grid {
        grid-template-columns: repeat(2, 1fr);
    }
}

/* 高亮效果 */
.place-card.is-highlighted {
    animation: highlight-glow 0.8s ease-in-out 3;
    box-shadow: 0 0 0 3px #ffb347, 0 0 20px rgba(255, 179, 71, 0.6) !important;
    z-index: 10;
}

@keyframes highlight-glow {
    0%, 100% {
        box-shadow: 0 0 0 3px #ffb347, 0 0 15px rgba(255, 179, 71, 0.5);
        transform: scale(1);
    }
    50% {
        box-shadow: 0 0 0 5px #ffa500, 0 0 30px rgba(255, 165, 0, 0.7);
        transform: scale(1.02);
    }
}
</style>
