<template>
    <div class="cart-item">
        <!-- 封面 -->
        <div class="cart-item-cover">
            <img v-if="image" :src="image" :alt="name" />
            <span v-else class="cover-placeholder">{{ placeholder }}</span>
        </div>

        <!-- 信息区 - 移动端垂直排列 -->
        <div class="cart-item-main">
            <div class="cart-item-info">
                <h4 class="cart-item-name">{{ name }}</h4>
                <p v-if="description" class="cart-item-desc">{{ description }}</p>
            </div>

            <!-- 数量控制 -->
            <div v-if="showQuantity" class="cart-item-quantity">
                <button @click="$emit('decrease')" class="qty-btn" type="button">
                    −
                </button>
                <span class="qty-num">{{ quantity }}</span>
                <button @click="$emit('increase')" class="qty-btn" type="button">
                    +
                </button>
            </div>
        </div>

        <!-- 删除按钮 -->
        <button
            v-if="removable"
            @click="$emit('remove')"
            class="remove-btn"
            type="button"
        >
            ✕
        </button>
    </div>
</template>

<script setup lang="ts">
withDefaults(
    defineProps<{
        name: string;
        image?: string | null;
        description?: string;
        placeholder?: string;
        quantity?: number;
        showQuantity?: boolean;
        removable?: boolean;
    }>(),
    {
        placeholder: "🍽️",
        quantity: 1,
        showQuantity: true,
        removable: true
    }
);

defineEmits<{
    increase: [];
    decrease: [];
    remove: [];
}>();
</script>

<style scoped>
.cart-item {
    @apply flex items-start gap-3 p-3 rounded-xl;
    background: rgba(255, 255, 255, 0.5);
}

.cart-item-cover {
    @apply w-10 h-10 sm:w-12 sm:h-12 rounded-lg overflow-hidden flex items-center justify-center flex-shrink-0;
    background: rgba(255, 255, 255, 0.8);
}

.cart-item-cover img {
    @apply w-full h-full object-cover;
}

.cover-placeholder {
    font-size: 1.25rem;
}

.cart-item-main {
    @apply flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center gap-2;
}

.cart-item-info {
    @apply flex-1 min-w-0;
}

.cart-item-name {
    @apply font-bold text-sm truncate;
    color: var(--text-primary);
}

.cart-item-desc {
    @apply text-xs truncate;
    color: var(--text-light);
}

.cart-item-quantity {
    @apply flex items-center gap-1.5 flex-shrink-0;
}

.qty-btn {
    @apply w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all text-sm font-medium;
    background: rgba(255, 255, 255, 0.8);
    color: var(--text-primary);
}

.qty-btn:hover {
    background: var(--sticker-pink);
}

.qty-btn:active {
    transform: scale(0.95);
}

.qty-num {
    @apply w-6 sm:w-8 text-center font-bold text-sm;
}

.remove-btn {
    @apply w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-red-500 transition-all flex-shrink-0 self-center;
    background: rgba(255, 0, 0, 0.1);
    font-size: 0.75rem;
}

.remove-btn:hover {
    background: rgba(255, 0, 0, 0.2);
}
</style>
