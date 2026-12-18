<template>
    <div class="todo-page max-w-3xl mx-auto">
        <!-- 页头 -->
        <PageHeader
            title="待办事项"
            subtitle="一起完成我们的小目标"
            icon="📝"
            color="pink"
            tape-color="blue"
        >
            <template #actions>
                <button @click="showAddModal = true" class="btn-primary">
                    ➕ 添加
                </button>
            </template>
        </PageHeader>

        <!-- 筛选标签 -->
        <MFilterTabs
            v-model="currentFilter"
            :tabs="filterTabs"
            :scrollable="true"
            class="mb-6"
        />

        <!-- 待办列表 -->
        <div v-if="filteredTodos.length" class="space-y-3">
            <StickerCard
                v-for="(todo, i) in filteredTodos"
                :key="todo.id"
                :ref="(el) => setTodoRef(todo.id, el)"
                :color="['pink', 'yellow', 'blue', 'mint'][i % 4]"
                :rotation="rotations[i % rotations.length]"
                class="todo-item group"
                :class="{ completed: todo.status === 'completed', 'is-highlighted': highlightedId === todo.id }"
            >
                <div class="flex items-start gap-4">
                    <button
                        @click="toggleTodo(todo)"
                        class="todo-check"
                        :class="{ checked: todo.status === 'completed' }"
                    >
                        <svg
                            v-if="todo.status === 'completed'"
                            class="w-4 h-4 text-white"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                stroke-width="3"
                                d="M5 13l4 4L19 7"
                            />
                        </svg>
                    </button>
                    <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-2 mb-1 flex-wrap">
                            <h3
                                class="font-bold"
                                :class="{
                                    'line-through opacity-60':
                                        todo.status === 'completed'
                                }"
                            >
                                {{ todo.title }}
                            </h3>
                            <span
                                v-if="todo.priority === 2"
                                class="priority-tag urgent"
                                >紧急</span
                            >
                            <span
                                v-else-if="todo.priority === 1"
                                class="priority-tag important"
                                >重要</span
                            >
                        </div>
                        <p
                            v-if="todo.description"
                            class="text-sm opacity-70 mb-2 line-clamp-2"
                        >
                            {{ todo.description }}
                        </p>
                        <div
                            class="flex flex-wrap items-center gap-3 text-xs opacity-60"
                        >
                            <span
                                v-if="todo.dueDate"
                                :class="{
                                    'text-red-500':
                                        isOverdue(todo.dueDate) &&
                                        todo.status !== 'completed'
                                }"
                                >📅 {{ formatDate(todo.dueDate) }}</span
                            >
                            <span v-if="todo.assignee"
                                >👤 {{ getAssigneeName(todo.assignee) }}</span
                            >
                        </div>
                    </div>
                    <div
                        class="todo-actions flex items-center gap-1"
                    >
                        <button @click="editTodo(todo)" class="action-btn">
                            ✏️
                        </button>
                        <button
                            @click="deleteTodo(todo)"
                            class="action-btn danger"
                        >
                            🗑️
                        </button>
                    </div>
                </div>
            </StickerCard>
        </div>

        <!-- 空状态 -->
        <AppEmpty
            v-else
            icon="📝"
            title="暂无待办"
            description="添加一个待办事项吧~"
            :image="empty.noTodo"
            action-text="➕ 添加待办"
            @action="showAddModal = true"
        />

        <!-- 快捷跳转 -->
        <div class="mt-6 grid grid-cols-2 gap-3">
            <NuxtLink to="/todo/places">
                <StickerCard color="blue" :rotation="-0.5" class="link-card">
                    <span class="text-2xl">📍</span>
                    <div>
                        <p class="font-bold">想去哪</p>
                        <p class="text-xs opacity-60">一起探索世界</p>
                    </div>
                </StickerCard>
            </NuxtLink>
            <NuxtLink to="/todo/wishes">
                <StickerCard color="yellow" :rotation="0.5" class="link-card">
                    <span class="text-2xl">🌟</span>
                    <div>
                        <p class="font-bold">待办清单</p>
                        <p class="text-xs opacity-60">想要实现的事</p>
                    </div>
                </StickerCard>
            </NuxtLink>
        </div>

        <!-- 添加/编辑弹窗 -->
        <MModal
            v-model="showAddModal"
            :title="editingTodo ? '编辑待办' : '添加待办'"
        >
            <form @submit.prevent="saveTodo" class="space-y-4">
                <div class="form-item">
                    <label class="form-label">标题 *</label>
                    <input
                        v-model="form.title"
                        type="text"
                        class="input-sticker"
                        placeholder="要做什么呢？"
                        required
                    />
                </div>
                <div class="form-item">
                    <label class="form-label">描述</label>
                    <textarea
                        v-model="form.description"
                        class="input-sticker resize-none"
                        placeholder="详细描述..."
                        rows="3"
                    ></textarea>
                </div>
                <div class="form-grid">
                    <div class="form-item">
                        <label class="form-label">优先级</label>
                        <select v-model="form.priority" class="input-sticker">
                            <option :value="0">🟢 低</option>
                            <option :value="1">🟡 中</option>
                            <option :value="2">🔴 高</option>
                        </select>
                    </div>
                    <div class="form-item">
                        <label class="form-label">截止日期</label>
                        <input
                            v-model="form.dueDate"
                            type="date"
                            class="input-sticker"
                        />
                    </div>
                </div>
                <div class="form-item">
                    <label class="form-label">指派给</label>
                    <select v-model="form.assignee" class="input-sticker">
                        <option value="">不指定</option>
                        <option value="golden">🐕 小金毛</option>
                        <option value="white">🐕 小白</option>
                        <option value="both">💑 一起</option>
                    </select>
                </div>
            </form>
            <template #footer>
                <button @click="showAddModal = false" class="btn-secondary">
                    取消
                </button>
                <button
                    @click="saveTodo"
                    class="btn-primary"
                    :disabled="!form.title"
                >
                    {{ editingTodo ? "保存" : "添加" }}
                </button>
            </template>
        </MModal>

        <!-- 删除确认 -->
        <MConfirm
            v-model="showDeleteConfirm"
            title="删除待办"
            message="确定要删除这个待办吗？"
            type="danger"
            confirm-text="删除"
            @confirm="confirmDelete"
        />
    </div>
</template>

<script setup lang="ts">
import type { Todo } from "~/types";

definePageMeta({ layout: "default" });

// SEO
useSeo({
    title: '待办列表',
    description: '日常待办事项管理',
    keywords: ['待办', '列表', '任务']
});

const { empty } = useStickers();
const toast = useToast();
const route = useRoute();

const showAddModal = ref(false);
const showDeleteConfirm = ref(false);
const editingTodo = ref<Todo | null>(null);
const deletingTodo = ref<Todo | null>(null);
const currentFilter = ref("all");
const highlightedId = ref<string | null>(null);
const todoRefs = ref<Record<string, HTMLElement | null>>({});

// 设置待办卡片的 ref
function setTodoRef(id: string, el: any) {
    if (el?.$el) {
        todoRefs.value[id] = el.$el as HTMLElement;
    }
}

// 滚动到指定待办并高亮
function scrollToTodo(id: string) {
    nextTick(() => {
        const el = todoRefs.value[id];
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            highlightedId.value = id;
            setTimeout(() => {
                highlightedId.value = null;
            }, 3000);
        }
    });
}

const rotations = [-1, 0.5, -0.5, 1];

const form = reactive({
    title: "",
    description: "",
    priority: 0,
    dueDate: "",
    assignee: "" as string
});
const filters = [
    { label: "全部", value: "all" },
    { label: "待完成", value: "pending" },
    { label: "进行中", value: "in_progress" },
    { label: "已完成", value: "completed" }
];

// 计算带数量的筛选标签
const filterTabs = computed(() =>
    filters.map((f) => ({
        label: f.label,
        value: f.value,
        count: getFilterCount(f.value)
    }))
);

const { data, refresh } = await useFetch("/api/todos");
const todos = computed(() => (data.value?.data || []) as Todo[]);

// 监听数据加载完成后，检查是否需要高亮
watch(todos, (newTodos) => {
    if (newTodos.length > 0 && route.query.highlight) {
        setTimeout(() => {
            scrollToTodo(route.query.highlight as string);
        }, 300);
    }
}, { immediate: true });
const filteredTodos = computed(() =>
    currentFilter.value === "all"
        ? todos.value
        : todos.value.filter((t) => t.status === currentFilter.value)
);

function getFilterCount(filter: string) {
    return filter === "all"
        ? todos.value.length
        : todos.value.filter((t) => t.status === filter).length;
}

async function toggleTodo(todo: Todo) {
    const newStatus = todo.status === "completed" ? "pending" : "completed";
    await useFetch("/api/todos/" + todo.id, {
        method: "PUT",
        body: { status: newStatus }
    });
    if (newStatus === "completed") toast.success("太棒了！完成了一个待办~ 🎉");
    refresh();
}

function editTodo(todo: Todo) {
    editingTodo.value = todo;
    form.title = todo.title;
    form.description = todo.description || "";
    form.priority = todo.priority;
    form.dueDate = todo.dueDate ? todo.dueDate.split("T")[0] : "";
    form.assignee = todo.assignee || "";
    showAddModal.value = true;
}

async function saveTodo() {
    if (!form.title.trim()) return;
    const body = {
        title: form.title,
        description: form.description || null,
        priority: form.priority,
        dueDate: form.dueDate || null,
        assignee: form.assignee || null
    };
    if (editingTodo.value) {
        await useFetch("/api/todos/" + editingTodo.value.id, {
            method: "PUT",
            body
        });
        toast.success("更新成功");
    } else {
        await useFetch("/api/todos", { method: "POST", body });
        toast.success("添加成功");
    }
    showAddModal.value = false;
    resetForm();
    refresh();
}

function deleteTodo(todo: Todo) {
    deletingTodo.value = todo;
    showDeleteConfirm.value = true;
}
async function confirmDelete() {
    if (!deletingTodo.value) return;
    await useFetch("/api/todos/" + deletingTodo.value.id, { method: "DELETE" });
    toast.success("删除成功");
    deletingTodo.value = null;
    refresh();
}
function resetForm() {
    editingTodo.value = null;
    form.title = "";
    form.description = "";
    form.priority = 0;
    form.dueDate = "";
    form.assignee = "";
}
watch(showAddModal, (val) => {
    if (!val) resetForm();
});
function formatDate(date: string) {
    return new Date(date).toLocaleDateString("zh-CN", {
        month: "short",
        day: "numeric"
    });
}
function isOverdue(date: string) {
    return new Date(date) < new Date();
}
function getAssigneeName(assignee: string) {
    const map: Record<string, string> = {
        golden: "小金毛",
        white: "小白",
        both: "一起"
    };
    return map[assignee] || assignee;
}
</script>

<style scoped>
.todo-page {
    padding: 0;
}

.todo-item.completed {
    @apply opacity-60;
}

.todo-check {
    @apply flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-all mt-0.5;
    border: 3px solid var(--tape-yellow);
}

.todo-check:hover {
    border-color: var(--tape-pink);
}

.todo-check.checked {
    background: #2ecc71;
    border-color: #2ecc71;
}

.priority-tag {
    @apply px-2 py-0.5 text-xs rounded-full;
}

.priority-tag.urgent {
    background: #ffe5e5;
    color: #d64545;
}

.priority-tag.important {
    background: #fff3cd;
    color: #856404;
}

/* 操作按钮 - 移动端始终显示 */
.todo-actions {
    @apply opacity-100;
}

@media (min-width: 768px) {
    .todo-actions {
        @apply opacity-0 transition-opacity;
    }
    .group:hover .todo-actions {
        @apply opacity-100;
    }
}

.action-btn {
    @apply w-8 h-8 rounded-lg flex items-center justify-center transition-all text-sm;
    background: rgba(255, 255, 255, 0.5);
}

.action-btn:hover {
    background: white;
}

.action-btn.danger:hover {
    background: #ffe5e5;
}

.link-card {
    @apply flex items-center gap-3 cursor-pointer transition-transform;
}

.link-card:hover {
    transform: translateY(-2px);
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
.todo-item.is-highlighted {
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
