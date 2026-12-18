<template>
    <PageLayout
        title="趣味功能"
        subtitle="一起玩点有趣的~"
        icon="🎮"
        color="yellow"
        tape-color="pink"
    >

        <!-- 功能卡片 -->
        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            <StickerCard
                v-for="(item, i) in funItems"
                :key="item.title"
                :color="
                    ['pink', 'yellow', 'blue', 'mint', 'pink', 'yellow'][i % 6]
                "
                :rotation="rotations[i % rotations.length]"
                class="fun-card text-center cursor-pointer"
                @click="item.action"
            >
                <div class="text-5xl mb-4">{{ item.icon }}</div>
                <h3 class="font-bold mb-2">{{ item.title }}</h3>
                <p class="text-sm opacity-70">{{ item.desc }}</p>
            </StickerCard>
        </div>

        <!-- 今日运势弹窗 -->
        <MModal v-model="showFortune" title="🔮 今日运势">
            <div class="text-center py-4">
                <div class="text-6xl mb-4">{{ fortune.emoji }}</div>
                <div class="mb-6">
                    <p class="text-sm opacity-70 mb-2">恋爱指数</p>
                    <div class="flex justify-center gap-1">
                        <span v-for="n in 5" :key="n" class="text-2xl">{{
                            n <= fortune.loveIndex ? "💕" : "🤍"
                        }}</span>
                    </div>
                </div>
                <div class="grid grid-cols-2 gap-4 mb-6">
                    <StickerCard
                        color="pink"
                        :rotation="-1"
                        class="p-3 text-center"
                    >
                        <p class="text-xs opacity-60">幸运颜色</p>
                        <p class="font-bold">{{ fortune.luckyColor }}</p>
                    </StickerCard>
                    <StickerCard
                        color="blue"
                        :rotation="1"
                        class="p-3 text-center"
                    >
                        <p class="text-xs opacity-60">幸运数字</p>
                        <p class="font-bold">{{ fortune.luckyNumber }}</p>
                    </StickerCard>
                </div>
                <StickerCard color="yellow" :rotation="0" class="p-4">
                    <p>{{ fortune.advice }}</p>
                </StickerCard>
            </div>
        </MModal>

        <!-- 帮我决定弹窗 -->
        <MModal v-model="showDecide" title="🎲 帮我决定">
            <div class="space-y-4">
                <div class="form-item">
                    <label class="form-label">问题</label>
                    <input
                        v-model="decideQuestion"
                        type="text"
                        class="input-sticker"
                        placeholder="今天吃什么？"
                    />
                </div>
                <div class="form-item">
                    <label class="form-label">选项（每行一个）</label>
                    <textarea
                        v-model="decideOptions"
                        class="input-sticker resize-none"
                        placeholder="火锅&#10;烤肉&#10;寿司"
                        rows="5"
                    ></textarea>
                </div>
                <StickerCard
                    v-if="decideResult"
                    color="pink"
                    :rotation="0"
                    class="text-center py-6"
                >
                    <p class="text-sm opacity-60 mb-2">命运的选择是...</p>
                    <p class="text-2xl font-bold animate-bounce">
                        {{ decideResult }}
                    </p>
                </StickerCard>
                <button
                    @click="decide"
                    class="btn-primary w-full"
                    :disabled="!canDecide"
                >
                    🎲 开始决定！
                </button>
            </div>
        </MModal>

        <!-- 每日一问弹窗 -->
        <MModal v-model="showQuestion" title="❓ 每日一问">
            <div class="text-center py-4">
                <div class="text-5xl mb-4">🤔</div>
                <p class="text-xl font-bold mb-6">{{ dailyQuestion }}</p>
                <div class="space-y-4">
                    <div class="form-item">
                        <label class="form-label">你的回答</label>
                        <textarea
                            v-model="myAnswer"
                            class="input-sticker resize-none"
                            placeholder="写下你的答案~"
                            rows="3"
                        ></textarea>
                    </div>
                    <button
                        @click="submitAnswer"
                        class="btn-primary w-full"
                        :disabled="!myAnswer.trim()"
                    >
                        提交回答
                    </button>
                    <button
                        @click="refreshQuestion"
                        class="btn-secondary w-full"
                    >
                        🔄 换一个问题
                    </button>
                </div>
            </div>
        </MModal>

        <!-- 摇一摇结果 -->
        <MModal v-model="showShakeResult" title="✨ 惊喜来啦">
            <div class="text-center py-4">
                <GifSticker
                    :src="shakeResult.image"
                    size="xl"
                    :rotation="0"
                    :ribbon="false"
                />
                <p class="text-xl font-bold mt-4">{{ shakeResult.message }}</p>
            </div>
        </MModal>

        <!-- 倒计时弹窗 -->
        <MModal v-model="showCountdown" title="⏰ 倒计时" size="lg">
            <div class="space-y-4">
                <StickerCard
                    v-for="(countdown, i) in countdowns"
                    :key="countdown.title"
                    :color="['pink', 'yellow', 'blue'][i % 3]"
                    :rotation="rotations[i % rotations.length]"
                    class="p-4"
                >
                    <div class="flex items-center justify-between">
                        <div>
                            <h4 class="font-bold">{{ countdown.title }}</h4>
                            <p class="text-sm opacity-60">
                                {{ countdown.date }}
                            </p>
                        </div>
                        <div class="text-right">
                            <div class="text-2xl font-bold">
                                {{ countdown.days }}
                            </div>
                            <div class="text-sm opacity-60">天</div>
                        </div>
                    </div>
                </StickerCard>
            </div>
        </MModal>

        <!-- 恋爱签弹窗 -->
        <MModal v-model="showLot" title="🎐 恋爱签">
            <div class="text-center py-4">
                <div class="text-6xl mb-4">{{ lotResult.emoji }}</div>
                <h3 class="text-xl font-bold mb-2">{{ lotResult.type }}</h3>
                <p class="opacity-70">{{ lotResult.message }}</p>
            </div>
        </MModal>
    </PageLayout>
</template>

<script setup lang="ts">
definePageMeta({ layout: "default" });

// SEO
useSeo({
    title: '趣味功能',
    description: '有趣的小功能，增添生活乐趣',
    keywords: ['趣味', '小功能', '娱乐']
});

const { dailyTips } = useStickers();
const toast = useToast();

const rotations = [-1, 0.5, -0.5, 1, -1.5, 1.5];

const funItems = computed(() => [
    {
        icon: "🔮",
        title: "今日运势",
        desc: "看看今天的恋爱运势~",
        action: () => (showFortune.value = true)
    },
    {
        icon: "🎲",
        title: "帮我决定",
        desc: "选择困难？让命运来决定！",
        action: () => (showDecide.value = true)
    },
    {
        icon: "❓",
        title: "每日一问",
        desc: "每天一个小问题，增进了解~",
        action: () => (showQuestion.value = true)
    },
    { icon: "🫨", title: "摇一摇", desc: "随机获得一个小惊喜~", action: shake },
    {
        icon: "⏰",
        title: "倒计时",
        desc: "期待特别的日子~",
        action: () => (showCountdown.value = true)
    },
    { icon: "🎐", title: "恋爱签", desc: "抽一支恋爱签~", action: drawLot }
]);

const showFortune = ref(false);
const showDecide = ref(false);
const showQuestion = ref(false);
const showShakeResult = ref(false);
const showCountdown = ref(false);
const showLot = ref(false);

const fortune = reactive({
    emoji: "✨",
    loveIndex: 4,
    luckyColor: "粉色",
    luckyNumber: 7,
    advice: "今天适合和 TA 来一场浪漫的约会~"
});
const decideQuestion = ref("");
const decideOptions = ref("");
const decideResult = ref("");
const canDecide = computed(
    () => decideOptions.value.split("\n").filter((o) => o.trim()).length >= 2
);

const dailyQuestion = ref("如果可以拥有一种超能力，你会选择什么？");
const myAnswer = ref("");
const questions = [
    "如果可以拥有一种超能力，你会选择什么？",
    "最想和对方一起去的地方是哪里？",
    "第一次见面时，对方给你的印象是什么？",
    "最喜欢对方的哪个特点？",
    "如果用一种动物形容对方，会是什么？",
    "最想对对方说却还没说出口的话是什么？",
    "最难忘的一次约会是哪一次？",
    "希望老了以后一起做什么？",
    "用三个词形容你们的关系？",
    "最想一起尝试的事情是什么？"
];

const shakeResult = reactive({
    image: dailyTips[0].image,
    message: dailyTips[0].message
});

const countdowns = computed(() => {
    const today = new Date();
    const items = [
        { title: "周末", date: getNextWeekend(), days: 0 },
        { title: "情人节", date: "2月14日", days: 0 },
        { title: "圣诞节", date: "12月25日", days: 0 }
    ];
    items.forEach((item) => {
        const targetDate = getTargetDate(item.title);
        item.days = Math.ceil(
            (targetDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
        );
        if (item.days < 0) item.days += 365;
    });
    return items.sort((a, b) => a.days - b.days);
});

const lotResult = reactive({
    emoji: "💕",
    type: "大吉",
    message: "今日爱情运势极佳，适合表白或约会！"
});
const lots = [
    {
        emoji: "💕",
        type: "大吉",
        message: "今日爱情运势极佳，适合表白或约会！"
    },
    { emoji: "❤️", type: "中吉", message: "感情稳定发展，记得多关心对方~" },
    { emoji: "💗", type: "小吉", message: "会有小惊喜发生，保持好心情！" },
    { emoji: "💓", type: "吉", message: "平平淡淡也是幸福，珍惜每一天~" },
    { emoji: "💞", type: "末吉", message: "小摩擦难免，多沟通就好啦~" }
];

function generateFortune() {
    const colors = ["粉色", "红色", "白色", "蓝色", "紫色", "黄色", "绿色"];
    const advices = [
        "今天适合和 TA 来一场浪漫的约会~",
        "记得给 TA 发一条暖心的消息哦~",
        "今天适合一起做顿好吃的！",
        "找个时间和 TA 散散步吧~",
        "今天适合看一部浪漫的电影~",
        "记得夸夸 TA 哦，TA 会很开心的！",
        "今天适合送 TA 一个小礼物~"
    ];
    const seed = new Date().toDateString();
    const hash = seed.split("").reduce((a, b) => a + b.charCodeAt(0), 0);
    fortune.loveIndex = (hash % 5) + 1;
    fortune.luckyColor = colors[hash % colors.length];
    fortune.luckyNumber = (hash % 9) + 1;
    fortune.advice = advices[hash % advices.length];

    fortune.emoji = ["😢", "😔", "😊", "😄", "🥰"][fortune.loveIndex - 1];
}

function decide() {
    const options = decideOptions.value.split("\n").filter((o) => o.trim());
    if (options.length < 2) return;
    decideResult.value = options[Math.floor(Math.random() * options.length)];
}
function refreshQuestion() {
    dailyQuestion.value =
        questions[Math.floor(Math.random() * questions.length)];
    myAnswer.value = "";
}
function submitAnswer() {
    toast.success("回答已保存~ 去看看 TA 的回答吧！");
    myAnswer.value = "";
}
function shake() {
    setTimeout(() => {
        const result = dailyTips[Math.floor(Math.random() * dailyTips.length)];
        shakeResult.image = result.image;
        shakeResult.message = result.message;
        showShakeResult.value = true;
    }, 500);
}
function drawLot() {
    const result = lots[Math.floor(Math.random() * lots.length)];
    lotResult.emoji = result.emoji;
    lotResult.type = result.type;
    lotResult.message = result.message;
    showLot.value = true;
}
function getNextWeekend() {
    const today = new Date();
    const day = today.getDay();
    const daysUntilSaturday = day === 0 ? 6 : 6 - day;
    const saturday = new Date(today);
    saturday.setDate(today.getDate() + daysUntilSaturday);
    return saturday.toLocaleDateString("zh-CN", {
        month: "long",
        day: "numeric"
    });
}
function getTargetDate(title: string) {
    const today = new Date();
    const year = today.getFullYear();
    switch (title) {
        case "周末":
            const day = today.getDay();
            const daysUntilSaturday = day === 0 ? 6 : 6 - day;
            const saturday = new Date(today);
            saturday.setDate(today.getDate() + daysUntilSaturday);
            return saturday;
        case "情人节":
            return new Date(year, 1, 14) > today
                ? new Date(year, 1, 14)
                : new Date(year + 1, 1, 14);
        case "圣诞节":
            return new Date(year, 11, 25) > today
                ? new Date(year, 11, 25)
                : new Date(year + 1, 11, 25);
        default:
            return today;
    }
}

onMounted(() => {
    generateFortune();
});
</script>

<style scoped>
.fun-card {
    @apply transition-transform;
}
.fun-card:hover {
    transform: translateY(-4px) scale(1.02);
}
</style>
