<template>
    <PageLayout
        title="小厨房"
        subtitle="今天想吃什么呢？"
        icon="🍳"
        color="mint"
        tape-color="yellow"
    >
        <template #actions>
            <button
                v-if="isLoggedIn"
                @click="showCategoryModal = true"
                class="btn-secondary"
            >
                📂 <span class="btn-text">管理</span>
            </button>
            <button
                v-if="isLoggedIn"
                @click="showAddModal = true"
                class="btn-secondary"
            >
                ➕ <span class="btn-text">添加</span>
            </button>
        </template>

        <!-- 主标签页 -->
        <div class="main-tabs mb-6">
            <button
                v-for="tab in mainTabs"
                :key="tab.value"
                @click="currentTab = tab.value"
                class="main-tab"
                :class="{ active: currentTab === tab.value }"
            >
                <span class="tab-icon">{{ tab.icon }}</span>
                <span class="tab-label-text">{{ tab.label }}</span>
                <span v-if="tab.badge && tab.badge > 0" class="tab-badge">{{
                    tab.badge
                }}</span>
            </button>
        </div>

        <!-- 菜单标签页 -->
        <div v-show="currentTab === 'menu'" class="tab-content">
            <!-- 分类筛选 -->
            <MFilterTabs
                v-model="currentCategory"
                :tabs="categoryTabs"
                class="mb-4 sm:mb-6"
            />

            <!-- 菜单卡片网格 -->
            <div v-if="filteredRecipes.length" class="menu-grid">
                <div
                    v-for="recipe in filteredRecipes"
                    :key="recipe.id"
                    class="menu-card"
                    :class="{ 'in-cart': isInCart(recipe.id) }"
                    @click="viewRecipe(recipe)"
                >
                    <!-- 封面 -->
                    <div class="card-cover">
                        <img
                            v-if="recipe.images?.length || recipe.image"
                            :src="recipe.images?.[0] || recipe.image"
                            :alt="recipe.name"
                        />
                        <span v-else class="cover-placeholder">{{
                            getCategoryIcon(recipe.category)
                        }}</span>
                        <!-- 多图标识 -->
                        <span v-if="recipe.images?.length > 1" class="multi-photo-badge">
                            📷 {{ recipe.images.length }}
                        </span>
                        <!-- 加入购物车按钮 -->
                        <button
                            v-if="isLoggedIn"
                            @click.stop="toggleCart(recipe)"
                            class="card-cart-btn"
                            :class="{ 'in-cart': isInCart(recipe.id) }"
                        >
                            {{ isInCart(recipe.id) ? "✓" : "+" }}
                        </button>
                    </div>
                    <!-- 信息 -->
                    <div class="card-info">
                        <h3 class="card-name">{{ recipe.name }}</h3>
                        <div class="card-meta">
                            <span class="card-category">{{
                                getCategoryIcon(recipe.category)
                            }}</span>
                            <span class="card-stars">{{
                                "⭐".repeat(recipe.difficulty)
                            }}</span>
                        </div>
                        <div v-if="recipe.taste?.length" class="card-tastes">
                            <span
                                v-for="t in recipe.taste.slice(0, 3)"
                                :key="t"
                                class="taste-mini"
                                >{{ t }}</span
                            >
                        </div>
                    </div>
                </div>
            </div>

            <!-- 空状态 -->
            <AppEmpty
                v-else
                icon="🍳"
                title="还没有菜谱"
                description="添加第一道菜谱吧~"
                action-text="➕ 添加菜谱"
                @action="showAddModal = true"
            />
        </div>

        <!-- 后厨标签页 -->
        <div v-show="currentTab === 'cooking'" class="tab-content">
            <div v-if="activeOrders.length" class="cooking-orders">
                <div
                    v-for="order in activeOrders"
                    :key="order.id"
                    class="cooking-order-card"
                >
                    <div class="order-header">
                        <div class="order-info">
                            <span class="order-time"
                                >{{
                                    formatTime(
                                        order.orderedAt || order.createdAt
                                    )
                                }}
                                下单</span
                            >
                            <span class="order-user"
                                >👤 {{ order.user?.nickname }}</span
                            >
                        </div>
                        <div class="order-header-actions">
                            <span class="order-status" :class="order.status">{{
                                getStatusText(order.status)
                            }}</span>
                            <button
                                v-if="isLoggedIn"
                                @click="confirmDeleteOrder(order)"
                                class="order-delete-btn"
                                title="删除订单"
                            >
                                🗑️
                            </button>
                        </div>
                    </div>

                    <div class="order-items">
                        <div
                            v-for="(item, idx) in order.items"
                            :key="idx"
                            class="order-item"
                            :class="{ 'is-done': item.done }"
                        >
                            <div
                                class="item-main"
                                @click="viewOrderItemRecipe(item)"
                            >
                                <div class="item-cover">
                                    <img
                                        v-if="item.recipe?.image"
                                        :src="item.recipe.image"
                                        :alt="item.recipe?.name"
                                    />
                                    <span v-else class="cover-placeholder"
                                        >🍽️</span
                                    >
                                </div>
                                <div class="item-info">
                                    <h4 class="item-name">
                                        {{ item.recipe?.name || "未知菜品" }}
                                    </h4>
                                    <div class="item-quantity">
                                        × {{ item.quantity }}
                                    </div>
                                </div>
                            </div>
                            <div class="item-checkboxes">
                                <label
                                    class="checkbox-item"
                                    :class="{ checked: item.purchased }"
                                >
                                    <input
                                        type="checkbox"
                                        :checked="item.purchased"
                                        @change="
                                            updateItemStatus(
                                                order,
                                                idx,
                                                'purchased',
                                                (
                                                    $event.target as HTMLInputElement
                                                ).checked
                                            )
                                        "
                                    />
                                    <span class="checkbox-label">🛒 采购</span>
                                </label>
                                <label
                                    class="checkbox-item"
                                    :class="{ checked: item.cooking }"
                                >
                                    <input
                                        type="checkbox"
                                        :checked="item.cooking"
                                        @change="
                                            updateItemStatus(
                                                order,
                                                idx,
                                                'cooking',
                                                (
                                                    $event.target as HTMLInputElement
                                                ).checked
                                            )
                                        "
                                    />
                                    <span class="checkbox-label">🔥 制作</span>
                                </label>
                                <label
                                    class="checkbox-item"
                                    :class="{ checked: item.done }"
                                >
                                    <input
                                        type="checkbox"
                                        :checked="item.done"
                                        @change="
                                            updateItemStatus(
                                                order,
                                                idx,
                                                'done',
                                                (
                                                    $event.target as HTMLInputElement
                                                ).checked
                                            )
                                        "
                                    />
                                    <span class="checkbox-label">✅ 完成</span>
                                </label>
                            </div>
                        </div>
                    </div>

                    <div v-if="order.note" class="order-note">
                        💬 {{ order.note }}
                    </div>

                    <div class="order-footer">
                        <div class="order-progress">
                            <div class="progress-bar">
                                <div
                                    class="progress-fill"
                                    :style="{
                                        width: getOrderProgress(order) + '%'
                                    }"
                                ></div>
                            </div>
                            <span class="progress-text"
                                >{{ getOrderProgress(order) }}%</span
                            >
                        </div>
                        <div class="order-actions">
                            <button
                                v-if="isLoggedIn"
                                @click="openAddDishModal(order)"
                                class="btn-secondary btn-sm"
                            >
                                ➕ 加菜
                            </button>
                            <button
                                v-if="isAllDone(order)"
                                @click="completeOrder(order)"
                                class="btn-primary btn-sm"
                            >
                                🎉 开饭！
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <AppEmpty
                v-else
                icon="👨‍🍳"
                title="后厨空闲中"
                description="去菜单点几道菜吧~"
                action-text="📖 看菜单"
                @action="currentTab = 'menu'"
            />
        </div>

        <!-- 历史记录标签页 -->
        <div v-show="currentTab === 'history'" class="tab-content">
            <div v-if="completedOrders.length" class="history-list">
                <div
                    v-for="order in completedOrders"
                    :key="order.id"
                    class="history-card"
                >
                    <!-- 大厨信息和菜品 -->
                    <div class="history-main">
                        <div class="history-content">
                            <div class="history-header">
                                <span class="history-date">{{
                                    formatDate(
                                        order.completedAt || order.createdAt
                                    )
                                }}</span>
                            </div>
                            <div class="history-items">
                                <span
                                    v-for="(item, idx) in order.items"
                                    :key="idx"
                                    class="history-item"
                                >
                                    {{ item.recipe?.name || "未知菜品"
                                    }}{{
                                        item.quantity > 1
                                            ? ` ×${item.quantity}`
                                            : ""
                                    }}
                                </span>
                            </div>
                            <!-- 评价区域 - 评论风格 -->
                            <div v-if="order.rating" class="history-review-box">
                                <div class="review-header">
                                    <img
                                        :src="
                                            (order.reviewer || order.user)?.avatar ||
                                            getUserGif(
                                                (order.reviewer || order.user)?.accountId,
                                                order.id
                                            )
                                        "
                                        class="review-avatar"
                                    />
                                    <div class="review-meta">
                                        <span class="review-author"
                                            >{{
                                                (order.reviewer || order.user)?.nickname
                                            }}
                                            的评价</span
                                        >
                                        <span class="review-time">{{
                                            formatReviewTime(
                                                order.updatedAt ||
                                                    order.completedAt
                                            )
                                        }}</span>
                                    </div>
                                    <span class="review-rating"
                                        >{{ "⭐".repeat(order.rating)
                                        }}{{
                                            "☆".repeat(5 - order.rating)
                                        }}</span
                                    >
                                </div>
                                <p v-if="order.review" class="review-content">
                                    「{{ order.review }}」
                                </p>
                                <div
                                    v-if="order.photos?.length"
                                    class="review-photos"
                                >
                                    <img
                                        v-for="(photo, idx) in order.photos"
                                        :key="idx"
                                        :src="photo"
                                        class="review-photo"
                                        @click="
                                            openHistoryPhoto(order.photos, idx)
                                        "
                                    />
                                </div>
                            </div>
                            <div class="history-actions mt-2">
                                <button
                                    v-if="!order.rating && isLoggedIn"
                                    @click="rateOrder(order)"
                                    class="btn-secondary btn-sm"
                                >
                                    ⭐ 写评价
                                </button>
                                <button
                                    v-if="isLoggedIn"
                                    @click="confirmDeleteOrder(order)"
                                    class="btn-danger btn-sm"
                                >
                                    🗑️ 删除
                                </button>
                            </div>
                        </div>
                        <!-- 右侧大厨展示 -->
                        <div class="history-chef">
                            <img
                                :src="
                                    getUserGif(
                                        (order.chef || order.user)?.accountId,
                                        order.id
                                    )
                                "
                                class="chef-gif"
                            />
                            <div class="chef-meta">
                                <span class="chef-label">🍳 大厨</span>
                                <span class="chef-name">{{
                                    (order.chef || order.user)?.nickname
                                }}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <AppEmpty
                v-else
                icon="📚"
                title="还没有干饭记录"
                description="开始你的第一顿吧~"
                action-text="📖 看菜单"
                @action="currentTab = 'menu'"
            />
        </div>

        <!-- 往期干饭图片查看器 -->
        <PhotoViewer
            v-if="historyViewerPhotos.length"
            :photos="historyViewerPhotos"
            :initial-index="historyViewerIndex"
            @close="closeHistoryPhoto"
        />

        <!-- 菜谱图片查看器 -->
        <PhotoViewer
            v-if="recipeViewerPhotos.length"
            :photos="recipeViewerPhotos"
            :initial-index="recipeViewerIndex"
            @close="closeRecipePhoto"
        />

        <!-- 菜筐悬浮按钮 -->
        <Transition name="bounce">
            <div
                v-if="cart.length > 0 && currentTab === 'menu'"
                class="cart-float"
                @click="showCartModal = true"
            >
                <div class="cart-float-inner">
                    <span class="basket-icon">🧺</span>
                    <div class="cart-info">
                        <span class="cart-label">菜筐</span>
                        <span class="cart-count">{{ cartTotal }} 道</span>
                    </div>
                </div>
                <div class="cart-pulse"></div>
            </div>
        </Transition>

        <!-- 菜筐弹窗 -->
        <MModal v-model="showCartModal" title="🧺 菜筐" size="md">
            <div v-if="cart.length" class="cart-list">
                <MCartItem
                    v-for="item in cart"
                    :key="item.recipeId"
                    :name="item.recipe?.name || '未知菜品'"
                    :image="item.recipe?.image"
                    :quantity="item.quantity"
                    @increase="updateQuantity(item.recipeId, 1)"
                    @decrease="updateQuantity(item.recipeId, -1)"
                    @remove="removeFromCart(item.recipeId)"
                />
            </div>
            <AppEmpty
                v-else
                icon="🧺"
                title="菜筐是空的"
                description="去菜单选几道菜吧~"
            />
            <div class="cart-note">
                <MFormField label="备注">
                    <input
                        v-model="orderNote"
                        type="text"
                        class="input-sticker"
                        placeholder="有什么特殊要求吗？"
                    />
                </MFormField>
            </div>
            <template #footer>
                <button
                    @click="clearCart"
                    class="btn-secondary"
                    :disabled="!cart.length"
                >
                    清空
                </button>
                <button
                    @click="submitOrder"
                    class="btn-primary"
                    :disabled="!cart.length"
                >
                    确认下单 ({{ cartTotal }}道菜)
                </button>
            </template>
        </MModal>

        <!-- 查看菜谱弹窗 -->
        <MModal v-model="showViewModal" :title="viewingRecipe?.name" size="lg">
            <div v-if="viewingRecipe" class="recipe-detail">
                <!-- 多图展示 -->
                <div v-if="(viewingRecipe.images?.length || viewingRecipe.image)" class="detail-images">
                    <img
                        v-for="(img, idx) in (viewingRecipe.images?.length ? viewingRecipe.images : [viewingRecipe.image])"
                        :key="idx"
                        :src="img"
                        :alt="viewingRecipe.name"
                        class="detail-cover"
                        @click="openRecipePhoto(viewingRecipe.images?.length ? viewingRecipe.images : [viewingRecipe.image!], idx)"
                    />
                </div>
                <div class="detail-meta">
                    <span
                        >{{ getCategoryIcon(viewingRecipe.category) }}
                        {{ getCategoryText(viewingRecipe.category) }}</span
                    >
                    <span>⭐ 难度 {{ viewingRecipe.difficulty }}/5</span>
                    <span v-if="viewingRecipe.cookCount"
                        >已做 {{ viewingRecipe.cookCount }} 次</span
                    >
                </div>
                <div v-if="viewingRecipe.taste?.length" class="detail-tastes">
                    <span
                        v-for="t in viewingRecipe.taste"
                        :key="t"
                        class="taste-tag"
                        >{{ t }}</span
                    >
                </div>
                <div class="detail-section">
                    <h4>🥗 食材</h4>
                    <div class="ingredients-list">
                        <span
                            v-for="ing in viewingRecipe.ingredients"
                            :key="ing"
                            class="ingredient-tag"
                            >{{ ing }}</span
                        >
                    </div>
                </div>
                <div class="detail-section">
                    <h4>📝 步骤</h4>
                    <ol class="steps-list">
                        <li
                            v-for="(step, idx) in viewingRecipe.steps"
                            :key="idx"
                        >
                            <span class="step-num">{{ idx + 1 }}</span>
                            <span class="step-text">{{ step }}</span>
                        </li>
                    </ol>
                </div>
            </div>
            <template #footer>
                <MModalActions>
                    <template #left>
                        <button
                            v-if="isLoggedIn"
                            @click="confirmDeleteRecipe"
                            class="btn-secondary text-red-500"
                        >
                            🗑️ 删除
                        </button>
                    </template>
                    <button
                        v-if="isLoggedIn"
                        @click="editViewingRecipe"
                        class="btn-secondary"
                    >
                        ✏️ 编辑
                    </button>
                    <button
                        @click="showViewModal = false"
                        class="btn-secondary"
                    >
                        关闭
                    </button>
                    <button
                        v-if="isLoggedIn"
                        @click="
                            toggleCart(viewingRecipe!);
                            showViewModal = false;
                        "
                        class="btn-primary"
                    >
                        {{
                            isInCart(viewingRecipe?.id || "")
                                ? "✓ 已加入"
                                : "🛒 加入购物车"
                        }}
                    </button>
                </MModalActions>
            </template>
        </MModal>

        <!-- 删除确认弹窗 -->
        <MConfirm
            v-model="showDeleteConfirm"
            title="删除菜谱"
            message="确定要删除这道菜谱吗？删除后无法恢复。"
            type="danger"
            confirm-text="删除"
            @confirm="deleteRecipe"
        />

        <!-- 添加/编辑菜谱弹窗 -->
        <MModal
            v-model="showAddModal"
            :title="editingRecipe ? '编辑菜谱' : '添加菜谱'"
            size="lg"
        >
            <form @submit.prevent="saveRecipe" class="space-y-4">
                <div class="grid grid-cols-2 gap-4">
                    <div class="form-item">
                        <label class="form-label">菜名 *</label>
                        <input
                            v-model="form.name"
                            type="text"
                            class="input-sticker"
                            placeholder="今天做什么？"
                            required
                        />
                    </div>
                    <div class="form-item">
                        <label class="form-label">分类 *</label>
                        <select v-model="form.category" class="input-sticker">
                            <option value="">选择分类</option>
                            <option
                                v-for="cat in categories.slice(1)"
                                :key="cat.value"
                                :value="cat.value"
                            >
                                {{ cat.icon }} {{ cat.label }}
                            </option>
                        </select>
                    </div>
                </div>
                <div class="form-item">
                    <label class="form-label">难度</label>
                    <div class="flex gap-2">
                        <button
                            v-for="n in 5"
                            :key="n"
                            type="button"
                            @click="form.difficulty = n"
                            class="text-2xl hover:scale-110 transition-transform"
                        >
                            {{ n <= form.difficulty ? "⭐" : "☆" }}
                        </button>
                    </div>
                </div>
                <div class="form-item">
                    <label class="form-label">口味</label>
                    <div class="flex flex-wrap gap-2">
                        <button
                            v-for="t in tasteOptions"
                            :key="t"
                            type="button"
                            @click="toggleTaste(t)"
                            class="taste-select-btn"
                            :class="{ selected: form.taste.includes(t) }"
                        >
                            {{ t }}
                        </button>
                    </div>
                </div>
                <div class="form-item">
                    <label class="form-label">食材 *</label>
                    <!-- 常用食材快捷选择 -->
                    <div class="common-ingredients mb-3">
                        <span class="text-xs text-gray-500 mr-2">常用：</span>
                        <div class="flex flex-wrap gap-1">
                            <button
                                v-for="ing in commonIngredients"
                                :key="ing"
                                type="button"
                                @click="toggleCommonIngredient(ing)"
                                class="common-ing-btn"
                                :class="{ selected: isCommonIngredientSelected(ing) }"
                            >
                                {{ ing }}
                            </button>
                        </div>
                    </div>
                    <div class="space-y-2">
                        <div
                            v-for="(ing, idx) in form.ingredients"
                            :key="idx"
                            class="flex gap-2"
                        >
                            <input
                                v-model="form.ingredients[idx]"
                                type="text"
                                class="input-sticker flex-1"
                                placeholder="食材名称"
                            />
                            <button
                                type="button"
                                @click="form.ingredients.splice(idx, 1)"
                                class="btn-danger-sm"
                            >
                                ✕
                            </button>
                        </div>
                        <button
                            type="button"
                            @click="form.ingredients.push('')"
                            class="btn-add"
                        >
                            ➕ 添加食材
                        </button>
                    </div>
                </div>
                <div class="form-item">
                    <label class="form-label">步骤 *</label>
                    <div class="space-y-2">
                        <div
                            v-for="(step, idx) in form.steps"
                            :key="idx"
                            class="flex gap-2"
                        >
                            <span class="step-num-input">{{ idx + 1 }}</span>
                            <textarea
                                v-model="form.steps[idx]"
                                class="input-sticker flex-1 resize-none"
                                rows="2"
                                placeholder="描述步骤..."
                            ></textarea>
                            <button
                                type="button"
                                @click="form.steps.splice(idx, 1)"
                                class="btn-danger-sm self-start"
                            >
                                ✕
                            </button>
                        </div>
                        <button
                            type="button"
                            @click="form.steps.push('')"
                            class="btn-add"
                        >
                            ➕ 添加步骤
                        </button>
                    </div>
                </div>
                <div class="form-item">
                    <label class="form-label">图片（最多10张）</label>
                    <div class="recipe-images-grid">
                        <div
                            v-for="(img, idx) in form.images"
                            :key="idx"
                            class="recipe-image-item"
                        >
                            <img :src="img" />
                            <button
                                type="button"
                                @click="form.images.splice(idx, 1)"
                                class="remove-image"
                            >
                                ✕
                            </button>
                        </div>
                        <ImageUpload
                            v-if="form.images.length < 10"
                            model-value=""
                            category="recipes"
                            placeholder="+"
                            hint=""
                            @uploaded="onRecipeImageUploaded"
                        />
                    </div>
                </div>
            </form>
            <template #footer>
                <button @click="showAddModal = false" class="btn-secondary">
                    取消
                </button>
                <button
                    @click="saveRecipe"
                    class="btn-primary"
                    :disabled="!canSave"
                >
                    {{ editingRecipe ? "保存" : "添加" }}
                </button>
            </template>
        </MModal>

        <!-- 评价弹窗 -->
        <MModal v-model="showRateModal" title="⭐ 评价这顿饭">
            <div class="rate-content">
                <div class="rate-stars">
                    <button
                        v-for="n in 5"
                        :key="n"
                        @click="rateForm.rating = n"
                        class="text-3xl transition-transform hover:scale-110"
                    >
                        {{ n <= rateForm.rating ? "⭐" : "☆" }}
                    </button>
                </div>
                <div class="form-item">
                    <label class="form-label">评价</label>
                    <textarea
                        v-model="rateForm.review"
                        class="input-sticker resize-none"
                        placeholder="今天的味道怎么样？"
                        rows="3"
                    ></textarea>
                </div>
                <div class="form-item">
                    <label class="form-label">晒图（可选）</label>
                    <div class="rate-photos">
                        <div
                            v-for="(photo, idx) in rateForm.photos"
                            :key="idx"
                            class="rate-photo"
                        >
                            <img :src="photo" />
                            <button
                                type="button"
                                @click="rateForm.photos.splice(idx, 1)"
                                class="remove-photo"
                            >
                                ✕
                            </button>
                        </div>
                        <ImageUpload
                            v-if="rateForm.photos.length < 4"
                            v-model="newRatePhoto"
                            category="orders"
                            placeholder="📷"
                            @uploaded="onRatePhotoUploaded"
                        />
                    </div>
                </div>
            </div>
            <template #footer>
                <button @click="showRateModal = false" class="btn-secondary">
                    取消
                </button>
                <button @click="submitRate" class="btn-primary">提交</button>
            </template>
        </MModal>

        <!-- 删除订单确认弹窗 -->
        <MConfirm
            v-model="showDeleteOrderConfirm"
            title="删除订单"
            message="确定要删除这个订单吗？删除后无法恢复。"
            type="danger"
            confirm-text="删除"
            @confirm="deleteOrder"
        />

        <!-- 添加菜品到订单弹窗 -->
        <MModal
            v-model="showAddDishModal"
            title="➕ 加菜"
            size="lg"
        >
            <div class="add-dish-content">
                <!-- 分类筛选 -->
                <MFilterTabs
                    v-model="currentCategory"
                    :tabs="categoryTabs"
                    scrollable
                    class="mb-4"
                />

                <!-- 菜品列表 -->
                <div v-if="filteredRecipes.length" class="add-dish-grid">
                    <div
                        v-for="recipe in filteredRecipes"
                        :key="recipe.id"
                        class="add-dish-item"
                        :class="{
                            'in-order':
                                addingDishOrder &&
                                isInOrder(addingDishOrder, recipe.id)
                        }"
                        @click="addDishToOrder(recipe)"
                    >
                        <div class="add-dish-cover">
                            <img
                                v-if="recipe.image"
                                :src="recipe.image"
                                :alt="recipe.name"
                            />
                            <span v-else class="cover-placeholder">{{
                                getCategoryIcon(recipe.category)
                            }}</span>
                        </div>
                        <div class="add-dish-info">
                            <span class="add-dish-name">{{ recipe.name }}</span>
                            <span
                                v-if="
                                    addingDishOrder &&
                                    isInOrder(addingDishOrder, recipe.id)
                                "
                                class="add-dish-badge"
                                >已点</span
                            >
                        </div>
                    </div>
                </div>
                <AppEmpty
                    v-else
                    icon="🍳"
                    title="还没有菜谱"
                    description="先去菜单添加一些菜谱吧~"
                />
            </div>
            <template #footer>
                <button @click="showAddDishModal = false" class="btn-secondary">
                    完成
                </button>
            </template>
        </MModal>

        <!-- 分类管理弹窗 -->
        <MModal v-model="showCategoryModal" title="📂 管理分类" size="md">
            <div class="category-manager">
                <!-- 添加新分类 -->
                <div class="add-category-form">
                    <input
                        v-model="newCategory.icon"
                        type="text"
                        class="input-sticker icon-input"
                        placeholder="🍽️"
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
                        v-for="cat in categories.slice(1)"
                        :key="cat.id"
                        class="category-item"
                    >
                        <template v-if="editingCategoryId === cat.id">
                            <!-- 编辑模式 -->
                            <input v-model="editCategory.icon" type="text" class="input-sticker icon-input" maxlength="2" />
                            <input v-model="editCategory.name" type="text" class="input-sticker flex-1" />
                            <button class="btn-icon" @click="saveCategory">✓</button>
                            <button class="btn-icon" @click="editingCategoryId = null">✕</button>
                        </template>
                        <template v-else>
                            <!-- 显示模式 -->
                            <span class="category-icon">{{ cat.icon }}</span>
                            <span class="category-name">{{ cat.label }}</span>
                            <span class="category-builtin" v-if="(categoriesData?.data as RecipeCategory[] || []).find(c => c.id === cat.id)?.isBuiltin">内置</span>
                            <button class="btn-icon" @click="startEditCategory(cat)">✏️</button>
                            <button 
                                v-if="!(categoriesData?.data as RecipeCategory[] || []).find(c => c.id === cat.id)?.isBuiltin" 
                                class="btn-icon danger" 
                                @click="removeCategory(cat.id)"
                            >🗑️</button>
                        </template>
                    </div>
                </div>
            </div>
            <template #footer>
                <button @click="showCategoryModal = false" class="btn-secondary">
                    关闭
                </button>
            </template>
        </MModal>
    </PageLayout>
</template>

<script setup lang="ts">
import type { Recipe, Order, OrderItem, RecipeCategory } from "~/types";

definePageMeta({ layout: "default" });

// SEO
useSeo({
    title: '干饭',
    description: '管理菜谱，记录每日美食',
    keywords: ['菜谱', '美食', '干饭', '点餐']
});

const { isLoggedIn } = useAuth();
const toast = useToast();
const { triggerRefresh } = useDataRefresh();

// 状态
const currentTab = ref<"menu" | "cooking" | "history">("menu");
const currentCategory = ref("");
const showAddModal = ref(false);
const showViewModal = ref(false);
const showCartModal = ref(false);
const showRateModal = ref(false);
const editingRecipe = ref<Recipe | null>(null);
const viewingRecipe = ref<Recipe | null>(null);
const ratingOrder = ref<Order | null>(null);
const orderNote = ref("");
const showDeleteConfirm = ref(false);
const deletingRecipe = ref<Recipe | null>(null);

// 订单相关
const showAddDishModal = ref(false);
const addingDishOrder = ref<Order | null>(null);
const showDeleteOrderConfirm = ref(false);
const deletingOrder = ref<Order | null>(null);

// 购物车
const cart = ref<OrderItem[]>([]);
const cartTotal = computed(() =>
    cart.value.reduce((sum, item) => sum + item.quantity, 0)
);

// 表单
const form = reactive({
    name: "",
    category: "",
    difficulty: 1,
    taste: [] as string[],
    ingredients: [""],
    steps: [""],
    images: [] as string[]
});

// 上传图片回调
function onRecipeImageUploaded(data: { url: string }) {
    if (data.url && form.images.length < 10) {
        form.images.push(data.url);
    }
}

// 常用食材快捷添加
function toggleCommonIngredient(ing: string) {
    const idx = form.ingredients.findIndex((i) => i === ing);
    if (idx >= 0) {
        form.ingredients.splice(idx, 1);
        if (form.ingredients.length === 0) form.ingredients.push("");
    } else {
        // 如果第一项是空的，替换它
        if (form.ingredients.length === 1 && !form.ingredients[0].trim()) {
            form.ingredients[0] = ing;
        } else {
            form.ingredients.push(ing);
        }
    }
}

function isCommonIngredientSelected(ing: string) {
    return form.ingredients.includes(ing);
}
const rateForm = reactive({ rating: 5, review: "", photos: [] as string[] });
const newRatePhoto = ref("");

function onRatePhotoUploaded(data: { url: string }) {
    if (data.url && rateForm.photos.length < 4) {
        rateForm.photos.push(data.url);
        newRatePhoto.value = "";
    }
}

// 分类数据（从 API 加载）
const { data: categoriesData, refresh: refreshCategories } =
    await useFetch("/api/recipe-categories");
const categories = computed(() => {
    const cats = (categoriesData.value?.data || []) as RecipeCategory[];
    return [
        { label: "全部", value: "", icon: "🍽️", id: "" },
        ...cats.map((c) => ({ label: c.name, value: c.id, icon: c.icon, id: c.id }))
    ];
});
// 转换为 MFilterTabs 格式
const categoryTabs = computed(() =>
    categories.value.map((c) => ({
        label: c.label,
        value: c.value,
        icon: c.icon
    }))
);
const tasteOptions = ["辣", "甜", "咸", "酸", "清淡", "重口", "麻", "鲜"];

// 常用食材配置
const { data: settingsData } = await useFetch("/api/settings");
const commonIngredients = computed(() => {
    const settings = settingsData.value?.data as Record<string, string> | undefined;
    const defaultIngredients = ["盐", "糖", "生抽", "老抽", "蚝油", "料酒", "醋", "香油", "淀粉", "鸡精", "葱", "姜", "蒜", "辣椒", "花椒"];
    if (!settings?.common_ingredients) return defaultIngredients;
    try {
        return JSON.parse(settings.common_ingredients);
    } catch {
        return defaultIngredients;
    }
});

// 分类管理相关
const showCategoryModal = ref(false);
const newCategory = ref({ icon: "🍽️", name: "" });
const editingCategoryId = ref<string | null>(null);
const editCategory = ref({ icon: "", name: "" });

async function addCategory() {
    if (!newCategory.value.name.trim()) return;
    try {
        await $fetch("/api/recipe-categories", {
            method: "POST",
            body: {
                name: newCategory.value.name.trim(),
                icon: newCategory.value.icon || "🍽️"
            }
        });
        toast.success("分类添加成功");
        newCategory.value = { icon: "🍽️", name: "" };
        refreshCategories();
    } catch (e) {
        toast.error("添加失败");
    }
}

function startEditCategory(cat: { id: string; icon: string; label: string }) {
    editingCategoryId.value = cat.id;
    editCategory.value = { icon: cat.icon, name: cat.label };
}

async function saveCategory() {
    if (!editCategory.value.name.trim() || !editingCategoryId.value) return;
    try {
        await $fetch(`/api/recipe-categories/${editingCategoryId.value}`, {
            method: "PUT",
            body: {
                name: editCategory.value.name.trim(),
                icon: editCategory.value.icon || "🍽️"
            }
        });
        toast.success("分类已更新");
        editingCategoryId.value = null;
        refreshCategories();
    } catch (e) {
        toast.error("更新失败");
    }
}

async function removeCategory(id: string) {
    if (!confirm("确定要删除这个分类吗？")) return;
    try {
        await $fetch(`/api/recipe-categories/${id}`, {
            method: "DELETE"
        });
        toast.success("分类已删除");
        refreshCategories();
    } catch (e: any) {
        toast.error(e?.data?.error?.message || "删除失败");
    }
}

// 数据
const { data: recipesData, refresh: refreshRecipes } =
    await useFetch("/api/recipes");
const { data: ordersData, refresh: refreshOrders } =
    await useFetch("/api/orders");

const recipes = computed(() => (recipesData.value?.data || []) as Recipe[]);
const orders = computed(() => (ordersData.value?.data || []) as Order[]);
const filteredRecipes = computed(() =>
    currentCategory.value
        ? recipes.value.filter((r) => r.category === currentCategory.value)
        : recipes.value
);
const activeOrders = computed(() =>
    orders.value.filter((o) => o.status !== "completed")
);
const completedOrders = computed(() =>
    orders.value.filter((o) => o.status === "completed")
);

const mainTabs = computed(() => {
    const tabs = [{ label: "菜单", value: "menu", icon: "📖", badge: 0 }];
    // 后厨需要登录才能看到
    if (isLoggedIn.value) {
        tabs.push({
            label: "后厨",
            value: "cooking",
            icon: "👨‍🍳",
            badge: activeOrders.value.length
        });
    }
    // 往期干饭对所有人开放
    tabs.push({ label: "往期干饭", value: "history", icon: "🍚", badge: 0 });
    return tabs;
});

const canSave = computed(
    () =>
        form.name.trim() &&
        form.category &&
        form.ingredients.some((i) => i.trim()) &&
        form.steps.some((s) => s.trim())
);

// 工具函数
function getCategoryIcon(category: string) {
    return categories.value.find((c) => c.value === category)?.icon || "🍽️";
}
function getCategoryText(category: string) {
    return categories.value.find((c) => c.value === category)?.label || "其他";
}
function getStatusText(status: string) {
    return (
        { pending: "待做", cooking: "制作中", completed: "已完成" }[status] ||
        status
    );
}

function formatTime(date: string) {
    const d = new Date(date);
    return d.toLocaleTimeString("zh-CN", {
        hour: "2-digit",
        minute: "2-digit"
    });
}

function formatDate(date: string) {
    const d = new Date(date);
    return (
        d.toLocaleDateString("zh-CN", {
            month: "short",
            day: "numeric",
            weekday: "short"
        }) +
        " " +
        d.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })
    );
}

function formatReviewTime(date?: string) {
    if (!date) return "";
    const d = new Date(date);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) return "今天";
    if (days === 1) return "昨天";
    if (days < 7) return `${days}天前`;
    return d.toLocaleDateString("zh-CN", { month: "short", day: "numeric" });
}

// 往期干饭图片查看器
const historyViewerPhotos = ref<{ url: string }[]>([]);
const historyViewerIndex = ref(0);

function openHistoryPhoto(photos: string[], index: number) {
    historyViewerPhotos.value = photos.map((url) => ({ url }));
    historyViewerIndex.value = index;
}

function closeHistoryPhoto() {
    historyViewerPhotos.value = [];
    historyViewerIndex.value = 0;
}

// 菜谱图片查看器
const recipeViewerPhotos = ref<{ url: string }[]>([]);
const recipeViewerIndex = ref(0);

function openRecipePhoto(photos: string[], index: number) {
    recipeViewerPhotos.value = photos.map((url) => ({ url }));
    recipeViewerIndex.value = index;
}

function closeRecipePhoto() {
    recipeViewerPhotos.value = [];
    recipeViewerIndex.value = 0;
}

// 用户表情包
const xiaobaiGifs = [
    "/maltese/xiaobai/小白干饭.gif",
    "/maltese/xiaobai/小白干饭2.gif",
    "/maltese/xiaobai/小白吃饱.gif",
    "/maltese/xiaobai/小白大厨.gif",
    "/maltese/xiaobai/小白开心2.gif",
    "/maltese/xiaobai/小白真棒.gif"
];
const xiaojinmaoGifs = [
    "/maltese/xiaojinmao/小金毛干饭.gif",
    "/maltese/xiaojinmao/小金毛干饭2.gif",
    "/maltese/xiaojinmao/小金毛干饭3.gif",
    "/maltese/xiaojinmao/小金毛开心.gif",
    "/maltese/xiaojinmao/小金毛开心2.gif",
    "/maltese/xiaojinmao/小金毛好棒.gif"
];

function getUserGif(accountId?: string, orderId?: string) {
    const gifs = accountId === "white" ? xiaobaiGifs : xiaojinmaoGifs;
    // 使用 orderId 的哈希值确定性选择，避免 hydration mismatch
    const hash = orderId
        ? orderId.split("").reduce((a, b) => a + b.charCodeAt(0), 0)
        : 0;
    return gifs[hash % gifs.length];
}

// 购物车操作
function isInCart(recipeId: string) {
    return cart.value.some((item) => item.recipeId === recipeId);
}

function toggleCart(recipe: Recipe) {
    const idx = cart.value.findIndex((item) => item.recipeId === recipe.id);
    if (idx >= 0) {
        cart.value.splice(idx, 1);
    } else {
        cart.value.push({
            recipeId: recipe.id,
            recipe,
            quantity: 1,
            purchased: false,
            cooking: false,
            done: false
        });
    }
}

function updateQuantity(recipeId: string, delta: number) {
    const item = cart.value.find((i) => i.recipeId === recipeId);
    if (item) {
        item.quantity = Math.max(1, item.quantity + delta);
    }
}

function removeFromCart(recipeId: string) {
    const idx = cart.value.findIndex((i) => i.recipeId === recipeId);
    if (idx >= 0) cart.value.splice(idx, 1);
}

function clearCart() {
    cart.value = [];
    orderNote.value = "";
}

// 下单
async function submitOrder() {
    if (!cart.value.length) return;

    const items = cart.value.map((item) => ({
        recipeId: item.recipeId,
        quantity: item.quantity,
        purchased: false,
        cooking: false,
        done: false
    }));

    await $fetch("/api/orders", {
        method: "POST",
        body: { items, note: orderNote.value }
    });

    toast.success("下单成功！等待大厨开工~ 👨‍🍳");
    clearCart();
    showCartModal.value = false;
    currentTab.value = "cooking";
    refreshOrders();
    triggerRefresh(["orders", "showcase"]);
}

// 订单操作
function getOrderProgress(order: Order) {
    if (!order.items?.length) return 0;
    const doneCount = order.items.filter((item) => item.done).length;
    return Math.round((doneCount / order.items.length) * 100);
}

function isAllDone(order: Order) {
    return order.items?.every((item) => item.done);
}

async function updateItemStatus(
    order: Order,
    itemIdx: number,
    field: "purchased" | "cooking" | "done",
    value: boolean
) {
    const items = [...order.items];
    items[itemIdx] = { ...items[itemIdx], [field]: value };

    // 自动更新订单状态
    let status = order.status;
    if (items.some((item) => item.cooking || item.done)) {
        status = "cooking";
    }

    await $fetch(`/api/orders/${order.id}`, {
        method: "PUT",
        body: { items, status }
    });

    refreshOrders();
}

async function completeOrder(order: Order) {
    await $fetch(`/api/orders/${order.id}`, {
        method: "PUT",
        body: { status: "completed" }
    });

    toast.success("开饭啦！🎉");
    refreshOrders();
    triggerRefresh(["orders", "showcase"]);
}

// 给订单添加菜品
function openAddDishModal(order: Order) {
    addingDishOrder.value = order;
    showAddDishModal.value = true;
}

function isInOrder(order: Order, recipeId: string) {
    return order.items?.some((item) => item.recipeId === recipeId);
}

async function addDishToOrder(recipe: Recipe) {
    if (!addingDishOrder.value) return;

    const order = addingDishOrder.value;
    const existingItem = order.items.find((item) => item.recipeId === recipe.id);

    let newItems;
    if (existingItem) {
        // 已有这道菜，增加数量
        newItems = order.items.map((item) =>
            item.recipeId === recipe.id
                ? { ...item, quantity: item.quantity + 1 }
                : item
        );
    } else {
        // 添加新菜
        newItems = [
            ...order.items,
            {
                recipeId: recipe.id,
                quantity: 1,
                purchased: false,
                cooking: false,
                done: false
            }
        ];
    }

    await $fetch(`/api/orders/${order.id}`, {
        method: "PUT",
        body: { items: newItems }
    });

    toast.success("添加成功~");
    refreshOrders();
}

// 订单内点击菜品查看详情
function viewOrderItemRecipe(item: OrderItem) {
    if (item.recipe) {
        viewingRecipe.value = item.recipe as Recipe;
        showViewModal.value = true;
    }
}

// 删除订单
function confirmDeleteOrder(order: Order) {
    deletingOrder.value = order;
    showDeleteOrderConfirm.value = true;
}

async function deleteOrder() {
    if (!deletingOrder.value) return;

    await $fetch(`/api/orders/${deletingOrder.value.id}`, {
        method: "DELETE"
    });

    toast.success("订单已删除");
    deletingOrder.value = null;
    refreshOrders();
    triggerRefresh(["orders", "showcase"]);
}

// 菜谱操作
function viewRecipe(recipe: Recipe) {
    viewingRecipe.value = recipe;
    showViewModal.value = true;
}

function editRecipe(recipe: Recipe) {
    editingRecipe.value = recipe;
    form.name = recipe.name;
    form.category = recipe.categoryId || recipe.category;
    form.difficulty = recipe.difficulty;
    form.taste = Array.isArray(recipe.taste) ? [...recipe.taste] : [];
    form.ingredients = Array.isArray(recipe.ingredients)
        ? [...recipe.ingredients]
        : [""];
    form.steps = Array.isArray(recipe.steps) ? [...recipe.steps] : [""];
    // 兼容旧数据：优先使用 images，如果为空则使用 image
    const imgs = Array.isArray(recipe.images) && recipe.images.length > 0
        ? recipe.images
        : (recipe.image ? [recipe.image] : []);
    form.images = [...imgs];
    showAddModal.value = true;
}

// 从详情页编辑
function editViewingRecipe() {
    if (viewingRecipe.value) {
        showViewModal.value = false;
        editRecipe(viewingRecipe.value);
    }
}

// 删除菜谱
function confirmDeleteRecipe() {
    if (viewingRecipe.value) {
        deletingRecipe.value = viewingRecipe.value;
        showDeleteConfirm.value = true;
    }
}

async function deleteRecipe() {
    if (!deletingRecipe.value) return;
    await $fetch(`/api/recipes/${deletingRecipe.value.id}`, {
        method: "DELETE"
    });
    toast.success("删除成功");
    deletingRecipe.value = null;
    showViewModal.value = false;
    viewingRecipe.value = null;
    refreshRecipes();
}

function toggleTaste(taste: string) {
    const idx = form.taste.indexOf(taste);
    if (idx >= 0) form.taste.splice(idx, 1);
    else form.taste.push(taste);
}

async function saveRecipe() {
    if (!canSave.value) return;

    const body = {
        name: form.name,
        categoryId: form.category,
        difficulty: form.difficulty,
        taste: form.taste,
        ingredients: form.ingredients.filter((i) => i.trim()),
        steps: form.steps.filter((s) => s.trim()),
        images: form.images
    };

    if (editingRecipe.value) {
        await $fetch(`/api/recipes/${editingRecipe.value.id}`, {
            method: "PUT",
            body
        });
        toast.success("更新成功");
    } else {
        await $fetch("/api/recipes", { method: "POST", body });
        toast.success("添加成功");
    }

    showAddModal.value = false;
    resetForm();
    refreshRecipes();
}

function resetForm() {
    editingRecipe.value = null;
    form.name = "";
    form.category = "";
    form.difficulty = 1;
    form.taste = [];
    form.ingredients = [""];
    form.steps = [""];
    form.images = [];
}

// 评价
function rateOrder(order: Order) {
    ratingOrder.value = order;
    rateForm.rating = 5;
    rateForm.review = "";
    rateForm.photos = [];
    newRatePhoto.value = "";
    showRateModal.value = true;
}

async function submitRate() {
    if (!ratingOrder.value) return;

    await $fetch(`/api/orders/${ratingOrder.value.id}`, {
        method: "PUT",
        body: {
            rating: rateForm.rating,
            review: rateForm.review,
            photos: rateForm.photos
        }
    });

    toast.success("评价成功~");
    showRateModal.value = false;
    ratingOrder.value = null;
    refreshOrders();
}

watch(showAddModal, (val) => {
    if (!val) resetForm();
});
</script>

<style scoped>
/* 移动端按钮文字隐藏 */
@media (max-width: 480px) {
    .btn-text {
        display: none;
    }
}

/* 主标签页 */
.main-tabs {
    @apply flex gap-2 overflow-x-auto pb-2;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
}

.main-tabs::-webkit-scrollbar {
    display: none;
}

.main-tab {
    @apply flex items-center gap-1.5 px-4 py-2.5 rounded-2xl transition-all relative flex-shrink-0;
    background: rgba(255, 255, 255, 0.7);
    font-weight: 500;
}

.tab-label-text {
    @apply hidden sm:inline;
}

.main-tab:hover {
    background: white;
    transform: translateY(-2px);
}

.main-tab.active {
    background: var(--sticker-mint);
    border: 2px solid var(--tape-mint);
}

.tab-icon {
    font-size: 1.2rem;
}

.tab-badge {
    @apply absolute -top-1 -right-1 w-5 h-5 rounded-full text-xs text-white flex items-center justify-center;
    background: var(--primary-pink);
}

/* 菜单卡片网格 */
.menu-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: 1rem;
}

@media (min-width: 640px) {
    .menu-grid {
        grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    }
}

.menu-card {
    @apply relative rounded-2xl overflow-hidden cursor-pointer transition-all;
    background: rgba(255, 255, 255, 0.8);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.menu-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
}

.menu-card.in-cart {
    border: 2px solid #90ee90;
    background: rgba(144, 238, 144, 0.15);
}

.card-cover {
    @apply relative aspect-square overflow-hidden;
    background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
}

.card-cover img {
    @apply w-full h-full object-cover;
}

.card-cover .cover-placeholder {
    @apply w-full h-full flex items-center justify-center;
    font-size: 3rem;
    opacity: 0.4;
}

.card-cart-btn {
    @apply absolute bottom-2 right-2 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all;
    background: rgba(255, 255, 255, 0.9);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.card-cart-btn:hover {
    transform: scale(1.1);
}

.card-cart-btn.in-cart {
    background: #90ee90;
    color: white;
}

.card-info {
    @apply p-3;
}

.card-name {
    @apply font-bold text-sm truncate mb-1;
}

.card-meta {
    @apply flex items-center gap-2 text-xs opacity-60 mb-1;
}

.card-category {
    font-size: 0.9rem;
}

.card-stars {
    font-size: 0.65rem;
}

.card-tastes {
    @apply flex flex-wrap gap-1;
}

.taste-mini {
    @apply px-1.5 py-0.5 text-xs rounded-full;
    font-size: 0.65rem;
    background: var(--sticker-yellow);
}

.card-edit-btn {
    @apply absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center text-xs opacity-0 transition-all;
    background: rgba(255, 255, 255, 0.9);
}

.menu-card:hover .card-edit-btn {
    opacity: 1;
}

.taste-tag {
    @apply px-2 py-0.5 text-xs rounded-full;
    background: var(--sticker-yellow);
}

/* 购物车悬浮按钮 */
.cart-float {
    @apply fixed bottom-28 right-6 cursor-pointer transition-all z-40;
}

.cart-float:hover {
    transform: scale(1.05);
}

.cart-float:hover .cart-pulse {
    animation: none;
}

.cart-float-inner {
    @apply relative flex items-center gap-3 px-5 py-3 rounded-2xl;
    background: linear-gradient(135deg, #ff6b81 0%, #ff8e9e 100%);
    color: white;
    box-shadow: 0 6px 24px rgba(255, 107, 129, 0.5);
}

.basket-icon {
    font-size: 1.8rem;
    filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
}

.cart-info {
    @apply flex flex-col;
}

.cart-label {
    @apply text-sm font-bold;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.cart-count {
    @apply font-bold text-lg;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.cart-pulse {
    @apply absolute inset-0 rounded-2xl;
    background: linear-gradient(135deg, #ff6b81 0%, #ff8e9e 100%);
    animation: cart-pulse 2s ease-in-out infinite;
    z-index: -1;
}

@keyframes cart-pulse {
    0%,
    100% {
        transform: scale(1);
        opacity: 0;
    }
    50% {
        transform: scale(1.15);
        opacity: 0.4;
    }
}

/* 购物车列表 */
.cart-list {
    @apply space-y-2 mb-4;
}

.cart-note {
    @apply mt-4;
}

/* 后厨订单 */
.cooking-orders {
    @apply space-y-4;
}

.cooking-order-card {
    @apply p-4 rounded-2xl;
    background: rgba(255, 255, 255, 0.8);
    border: 2px solid var(--tape-mint);
}

.order-header {
    @apply flex items-center justify-between mb-4 gap-2;
}

.order-info {
    @apply flex items-center gap-2 text-sm opacity-60 flex-wrap;
}

.order-header-actions {
    @apply flex items-center gap-2 flex-shrink-0;
}

.order-delete-btn {
    @apply w-8 h-8 rounded-full flex items-center justify-center transition-all opacity-60;
    background: rgba(255, 0, 0, 0.1);
}

.order-delete-btn:hover {
    background: rgba(255, 0, 0, 0.2);
    opacity: 1;
}

.order-status {
    @apply px-3 py-1 rounded-full text-xs font-bold;
}

.order-status.pending {
    background: #fff3cd;
    color: #856404;
}

.order-status.cooking {
    background: #d1ecf1;
    color: #0c5460;
}

.order-items {
    @apply space-y-3;
}

.order-item {
    @apply flex flex-col sm:flex-row sm:items-center gap-3 p-3 rounded-xl transition-all;
    background: rgba(255, 255, 255, 0.5);
}

.order-item.is-done {
    opacity: 0.6;
}

.order-item.is-done .item-name {
    text-decoration: line-through;
}

.item-main {
    @apply flex items-center gap-3 flex-1 min-w-0 cursor-pointer;
}

.item-main:hover .item-name {
    color: var(--primary-pink);
}

.item-cover {
    @apply w-12 h-12 sm:w-14 sm:h-14 rounded-lg overflow-hidden flex items-center justify-center flex-shrink-0;
    background: rgba(255, 255, 255, 0.8);
}

.item-cover img {
    @apply w-full h-full object-cover;
}

.item-info {
    @apply flex-1 min-w-0;
}

.item-name {
    @apply font-bold text-sm sm:text-base transition-colors;
}

.item-quantity {
    @apply text-xs sm:text-sm opacity-60;
}

.item-checkboxes {
    @apply flex gap-1.5 sm:gap-2 flex-shrink-0 flex-wrap justify-end sm:justify-start;
}

.checkbox-item {
    @apply flex items-center gap-1 px-2 py-1 rounded-lg cursor-pointer transition-all;
    background: rgba(255, 255, 255, 0.5);
    font-size: 0.7rem;
}

@media (min-width: 640px) {
    .checkbox-item {
        font-size: 0.75rem;
    }
}

.checkbox-item:hover {
    background: white;
}

.checkbox-item.checked {
    background: #90ee90;
}

.checkbox-item input {
    @apply hidden;
}

.checkbox-label {
    white-space: nowrap;
}

.order-note {
    @apply mt-3 p-2 rounded-lg text-sm opacity-70;
    background: rgba(255, 255, 255, 0.5);
}

.order-footer {
    @apply flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mt-4 pt-4 border-t border-dashed;
    border-color: rgba(0, 0, 0, 0.1);
}

.order-progress {
    @apply flex items-center gap-3;
}

.order-actions {
    @apply flex items-center gap-2;
}

.progress-bar {
    @apply w-24 sm:w-32 h-2 rounded-full overflow-hidden;
    background: rgba(0, 0, 0, 0.1);
}

.progress-fill {
    @apply h-full rounded-full transition-all;
    background: linear-gradient(90deg, var(--primary-pink), #2ecc71);
}

.progress-text {
    @apply text-sm font-bold;
}

/* 历史记录 */
.history-list {
    @apply space-y-4;
}

.history-card {
    @apply p-3 sm:p-4 rounded-2xl;
    background: rgba(255, 255, 255, 0.8);
}

.history-main {
    @apply flex flex-col sm:flex-row gap-3 sm:gap-4;
}

.history-content {
    @apply flex-1 min-w-0 order-2 sm:order-1;
}

.history-header {
    @apply mb-2;
}

.history-date {
    @apply font-bold text-base sm:text-lg;
    color: var(--text-primary);
}

.history-items {
    @apply flex flex-wrap gap-1.5 sm:gap-2 mb-3;
}

.history-item {
    @apply px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm;
    background: var(--sticker-yellow);
}

/* 右侧大厨展示 */
.history-chef {
    @apply flex sm:flex-col items-center gap-2 sm:gap-0 sm:text-center order-1 sm:order-2;
    flex-shrink: 0;
}

@media (min-width: 640px) {
    .history-chef {
        width: 100px;
    }
}

.chef-gif {
    @apply w-12 h-12 sm:w-20 sm:h-20 rounded-xl sm:rounded-2xl object-cover sm:mb-2;
    background: rgba(255, 255, 255, 0.5);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.chef-meta {
    @apply flex sm:flex-col items-center sm:items-center gap-1 sm:gap-0;
}

.chef-label {
    @apply text-xs px-2 py-0.5 rounded-full sm:mb-1;
    background: var(--sticker-mint);
    color: #2d5016;
}

.chef-name {
    @apply text-sm font-bold;
    color: var(--text-primary);
}

/* 评价区域 - 评论风格 */
.history-review-box {
    @apply p-3 rounded-xl mt-3;
    background: rgba(255, 255, 255, 0.6);
    border-left: 3px solid var(--sticker-pink);
}

.review-header {
    @apply flex items-center gap-2 mb-2;
}

.review-avatar {
    @apply w-8 h-8 rounded-full object-cover;
}

.review-meta {
    @apply flex-1;
}

.review-author {
    @apply block text-sm font-medium;
    color: var(--text-primary);
}

.review-time {
    @apply text-xs;
    color: var(--text-light);
}

.review-rating {
    @apply text-sm;
}

.review-content {
    @apply text-sm italic mb-2;
    color: var(--text-secondary);
}

.review-photos {
    @apply flex gap-2 flex-wrap mt-2;
}

.review-photo {
    @apply w-14 h-14 rounded-lg object-cover cursor-pointer transition-transform;
}

.review-photo:hover {
    transform: scale(1.08);
    z-index: 1;
}

/* 菜谱详情 */
.recipe-detail {
    @apply space-y-4;
}

.detail-cover {
    @apply w-full h-48 object-cover rounded-xl;
}

.detail-meta {
    @apply flex items-center gap-4 text-sm opacity-60;
}

.detail-tastes {
    @apply flex flex-wrap gap-2;
}

.detail-section {
    @apply pt-4 border-t;
    border-color: rgba(0, 0, 0, 0.1);
}

.detail-section h4 {
    @apply font-bold mb-3;
}

.ingredients-list {
    @apply flex flex-wrap gap-2;
}

.ingredient-tag {
    @apply px-3 py-1 rounded-full text-sm;
    background: rgba(255, 255, 255, 0.5);
}

.steps-list {
    @apply space-y-3;
}

.steps-list li {
    @apply flex gap-3;
}

.step-num {
    @apply w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs text-white;
    background: #2ecc71;
}

.step-text {
    @apply opacity-80;
}

/* 表单样式 */
.taste-select-btn {
    @apply px-3 py-1 rounded-full text-sm transition-all;
    background: rgba(255, 255, 255, 0.5);
}

.taste-select-btn.selected {
    background: #2ecc71;
    color: white;
}

.btn-danger-sm {
    @apply w-10 h-10 rounded-xl text-red-500 transition-all;
    background: #ffe5e5;
}

.btn-danger-sm:hover {
    background: #ffd0d0;
}

.btn-danger {
    @apply text-red-500 transition-all;
    background: #ffe5e5;
}

.btn-danger:hover {
    background: #ffd0d0;
}

.history-actions {
    @apply flex gap-2 flex-wrap;
}

.btn-add {
    @apply w-full py-2 text-sm rounded-xl transition-all;
    background: rgba(255, 255, 255, 0.5);
}

.btn-add:hover {
    background: white;
}

.step-num-input {
    @apply w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-sm text-white;
    background: #2ecc71;
}

/* 评价 */
.rate-content {
    @apply space-y-4;
}

.rate-stars {
    @apply flex justify-center gap-2 mb-4;
}

.rate-photos {
    @apply flex gap-2 flex-wrap;
}

.rate-photo {
    @apply relative w-20 h-20 rounded-xl overflow-hidden;
}

.rate-photo img {
    @apply w-full h-full object-cover;
}

.rate-photo .remove-photo {
    @apply absolute top-1 right-1 w-5 h-5 rounded-full flex items-center justify-center text-xs text-white;
    background: rgba(255, 0, 0, 0.7);
}

.rate-photos :deep(.image-upload) {
    @apply w-20 h-20;
    min-height: 80px;
}

/* 添加菜品弹窗 */
.add-dish-content {
    @apply space-y-4;
}

.add-dish-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
    gap: 0.75rem;
    max-height: 400px;
    overflow-y: auto;
}

@media (min-width: 640px) {
    .add-dish-grid {
        grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
    }
}

.add-dish-item {
    @apply rounded-xl overflow-hidden cursor-pointer transition-all;
    background: rgba(255, 255, 255, 0.7);
}

.add-dish-item:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.add-dish-item.in-order {
    border: 2px solid #90ee90;
    background: rgba(144, 238, 144, 0.15);
}

.add-dish-cover {
    @apply aspect-square overflow-hidden;
    background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
}

.add-dish-cover img {
    @apply w-full h-full object-cover;
}

.add-dish-cover .cover-placeholder {
    @apply w-full h-full flex items-center justify-center;
    font-size: 2rem;
    opacity: 0.4;
}

.add-dish-info {
    @apply p-2 flex items-center justify-between gap-1;
}

.add-dish-name {
    @apply text-xs font-medium truncate;
}

.add-dish-badge {
    @apply px-1.5 py-0.5 text-xs rounded-full flex-shrink-0;
    background: #90ee90;
    font-size: 0.6rem;
}

/* 动画 */
.bounce-enter-active {
    animation: bounce-in 0.3s;
}

.bounce-leave-active {
    animation: bounce-in 0.2s reverse;
}

@keyframes bounce-in {
    0% {
        transform: scale(0);
    }
    50% {
        transform: scale(1.1);
    }
    100% {
        transform: scale(1);
    }
}

/* 常用食材快捷按钮 */
.common-ingredients {
    @apply flex items-start gap-2;
}

.common-ing-btn {
    @apply px-2 py-1 text-xs rounded-full transition-all;
    background: rgba(255, 255, 255, 0.7);
    border: 1px dashed #ccc;
}

.common-ing-btn:hover {
    background: white;
    border-color: #999;
}

.common-ing-btn.selected {
    background: var(--sticker-mint);
    border: 1px solid var(--tape-mint);
    border-style: solid;
}

/* 多图上传网格 */
.recipe-images-grid {
    @apply flex gap-2 flex-wrap;
}

.recipe-image-item {
    @apply relative w-24 h-24 rounded-xl overflow-hidden;
}

.recipe-image-item img {
    @apply w-full h-full object-cover;
}

.recipe-image-item .remove-image {
    @apply absolute top-1 right-1 w-6 h-6 rounded-full flex items-center justify-center text-xs text-white cursor-pointer;
    background: rgba(255, 0, 0, 0.7);
}

.recipe-images-grid :deep(.image-upload) {
    width: 96px !important;
    height: 96px !important;
    min-height: 96px !important;
}

.recipe-images-grid :deep(.image-upload .upload-area) {
    min-height: 96px !important;
    padding: 0 !important;
}

.recipe-images-grid :deep(.image-upload .upload-hint) {
    gap: 0;
}

.recipe-images-grid :deep(.image-upload .upload-icon) {
    display: none;
}

.recipe-images-grid :deep(.image-upload .upload-text) {
    font-size: 2rem;
    opacity: 0.4;
}

.recipe-images-grid :deep(.image-upload .upload-sub) {
    display: none;
}

/* 多图标识 */
.multi-photo-badge {
    @apply absolute bottom-2 right-2 px-1.5 py-0.5 rounded text-xs text-white;
    background: rgba(0, 0, 0, 0.5);
    font-size: 0.65rem;
}

/* 详情页多图 */
.detail-images {
    @apply flex gap-2 overflow-x-auto pb-2 mb-4;
    -webkit-overflow-scrolling: touch;
}

.detail-images .detail-cover {
    @apply flex-shrink-0 w-48 h-48 sm:w-64 sm:h-64 rounded-2xl object-cover cursor-pointer transition-transform;
}

.detail-images .detail-cover:hover {
    transform: scale(1.02);
}

/* 分类管理 */
.category-manager {
    @apply space-y-4;
}

.add-category-form {
    @apply flex gap-2 items-center;
}

.add-category-form .icon-input {
    @apply text-center;
    width: 50px;
    flex-shrink: 0;
}

.category-list {
    @apply space-y-2 max-h-80 overflow-y-auto;
}

.category-item {
    @apply flex items-center gap-2 p-2 rounded-xl;
    background: rgba(255, 255, 255, 0.7);
}

.category-item .icon-input {
    @apply text-center;
    width: 50px;
    flex-shrink: 0;
}

.category-icon {
    @apply text-xl;
}

.category-name {
    @apply flex-1;
}

.category-builtin {
    @apply px-2 py-0.5 text-xs rounded-full;
    background: var(--sticker-blue);
    color: #666;
}

.btn-icon {
    @apply w-8 h-8 rounded-lg flex items-center justify-center transition-all;
    background: rgba(255, 255, 255, 0.5);
}

.btn-icon:hover {
    background: white;
}

.btn-icon.danger:hover {
    background: #ffe0e0;
}
</style>
