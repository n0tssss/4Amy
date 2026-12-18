<template>
    <div class="relative">
        <!-- 触发按钮 -->
        <button
            @click="showPicker = !showPicker"
            class="p-2 rounded-xl hover:bg-primary-light transition-colors"
            type="button"
        >
            <img
                :src="selectedSticker || '/maltese/xiaojinmao/小金毛爱2.gif'"
                alt="选择表情"
                class="w-8 h-8"
            />
        </button>

        <!-- 表情选择器 -->
        <Transition name="scale">
            <div
                v-if="showPicker"
                class="absolute bottom-full mb-2 left-0 bg-white rounded-xl border-3 border-border shadow-lg p-3 w-72 max-h-64 overflow-y-auto z-50"
            >
                <!-- 分类标签 -->
                <div class="flex gap-2 mb-3 overflow-x-auto scrollbar-hide">
                    <button
                        v-for="cat in categories"
                        :key="cat.id"
                        @click="activeCategory = cat.id"
                        class="px-3 py-1 rounded-full text-sm whitespace-nowrap transition-colors"
                        :class="
                            activeCategory === cat.id
                                ? 'bg-accent text-white'
                                : 'bg-primary-light text-text-secondary hover:bg-primary'
                        "
                    >
                        {{ cat.name }}
                    </button>
                </div>

                <!-- 表情网格 -->
                <div class="grid grid-cols-5 gap-2">
                    <button
                        v-for="sticker in filteredStickers"
                        :key="sticker"
                        @click="selectSticker(sticker)"
                        class="p-1 rounded-lg hover:bg-primary-light transition-colors"
                    >
                        <img
                            :src="getStickerPath(sticker)"
                            :alt="sticker"
                            class="w-10 h-10"
                        />
                    </button>
                </div>
            </div>
        </Transition>
    </div>

    <!-- 遮罩 -->
    <div
        v-if="showPicker"
        @click="showPicker = false"
        class="fixed inset-0 z-40"
    ></div>
</template>

<script setup lang="ts">
const props = defineProps<{
    modelValue?: string;
}>();

const emit = defineEmits<{
    "update:modelValue": [value: string];
    select: [sticker: string];
}>();

const showPicker = ref(false);
const activeCategory = ref("love");

const selectedSticker = computed(() => props.modelValue);

const categories = [
    { id: "love", name: "❤️ 爱心" },
    { id: "happy", name: "😊 开心" },
    { id: "action", name: "🎬 动作" },
    { id: "daily", name: "🌞 日常" },
    { id: "together", name: "💑 一起" }
];

const stickers: Record<string, string[]> = {
    love: [
        "小金毛爱2.gif",
        "小白爱心.gif",
        "丢心心1.gif",
        "丢心心2.gif",
        "小白丢心心.gif",
        "小金毛丢心心.gif",
        "小白接心心.gif",
        "小金毛接住心心.gif",
        "小白举心心.gif",
        "小金毛拿心心.gif",
        "小金毛送花花.gif",
        "融化.gif",
        "心心来了.gif"
    ],
    happy: [
        "小金毛开心.gif",
        "小金毛开心2.gif",
        "小白开心2.gif",
        "小金毛嘿嘿.gif",
        "小金毛好棒.gif",
        "小金毛鼓掌.gif",
        "小白真棒.gif",
        "小白拍手.gif",
        "大笑.gif",
        "大笑2.gif",
        "开心.gif",
        "欢呼.gif"
    ],
    action: [
        "小金毛跳跳.gif",
        "跳舞.gif",
        "跳舞2.gif",
        "蹦迪1.gif",
        "蹦迪2.gif",
        "小白跳舞.gif",
        "小金毛摇头.gif",
        "小白略略略.gif",
        "戳戳.gif",
        "咬你.gif",
        "击掌.gif"
    ],
    daily: [
        "早安.gif",
        "晚安.gif",
        "小金毛干饭.gif",
        "小白干饭.gif",
        "工作1.gif",
        "小金毛刷牙.gif",
        "小白刷牙.gif",
        "小金毛躺下.gif",
        "小白躺下.gif",
        "小金毛困困.gif"
    ],
    together: [
        "贴贴.gif",
        "贴贴2.gif",
        "抱抱.gif",
        "抱抱2.gif",
        "抱抱3.gif",
        "碰头.gif",
        "郊游.gif",
        "散步.gif",
        "看电视贴贴.gif",
        "肩并肩.gif",
        "骑小白.gif",
        "背小金毛.gif"
    ]
};

const filteredStickers = computed(() => {
    return stickers[activeCategory.value] || [];
});

function getStickerPath(sticker: string): string {
    // 根据文件名判断子文件夹
    if (sticker.startsWith("小白")) {
        return "/maltese/xiaobai/" + sticker;
    } else if (sticker.startsWith("小金毛")) {
        return "/maltese/xiaojinmao/" + sticker;
    }
    return "/maltese/" + sticker;
}

function selectSticker(sticker: string) {
    const path = getStickerPath(sticker);
    emit("update:modelValue", path);
    emit("select", path);
    showPicker.value = false;
}
</script>
