import type { AppSettings } from "~/types";
import { siteConfig } from "~/config/site.config";

// 从配置文件生成默认设置（不会被 SSR 请求之间共享）
const DEFAULT_SETTINGS: AppSettings = {
    // 基础设置
    love_start_date: siteConfig.love.startDate,
    site_title: siteConfig.site.title,
    site_short_name: siteConfig.site.shortName,
    site_subtitle: siteConfig.site.subtitle,
    enter_button_text: siteConfig.site.enterButtonText,
    theme: siteConfig.site.theme,
    background: siteConfig.site.background,

    // 问候语
    greeting_night: siteConfig.greetings.night,
    greeting_morning: siteConfig.greetings.morning,
    greeting_noon: siteConfig.greetings.noon,
    greeting_afternoon: siteConfig.greetings.afternoon,
    greeting_evening: siteConfig.greetings.evening,

    // 在一起天数文案
    together_prefix: siteConfig.love.togetherPrefix,
    together_suffix: siteConfig.love.togetherSuffix,

    // 甜蜜话语（转为 JSON 字符串存储）
    sweet_words: JSON.stringify(siteConfig.sweetWords),

    // GIF 配置
    gif_home_golden: siteConfig.gifs.homeGolden,
    gif_home_white: siteConfig.gifs.homeWhite,
    gif_welcome_golden: siteConfig.gifs.welcomeGolden,
    gif_welcome_white: siteConfig.gifs.welcomeWhite,
    gif_together: siteConfig.gifs.together,
    gif_loading_golden: siteConfig.gifs.loadingGolden,
    gif_loading_white: siteConfig.gifs.loadingWhite,
    gif_diary_cover: siteConfig.gifs.diaryCover,
    
    // 日记配置
    diary_title: siteConfig.diary.title,

    // SEO 配置
    seo_description: siteConfig.seo.description,
    seo_keywords: siteConfig.seo.keywords,
    seo_theme_color: siteConfig.seo.themeColor
};

export function useSettings() {
    // Nuxt state is per-request and serialized to the client, so SSR HTML and
    // the first client render always use the same settings.
    const settings = useState<AppSettings>("site-settings", () => ({
        ...DEFAULT_SETTINGS
    }));
    const isLoaded = useState<boolean>("site-settings-loaded", () => false);
    const isLoading = useState<boolean>("site-settings-loading", () => false);

    // 加载设置
    async function loadSettings(forceReload = false) {
        if (!forceReload && (isLoaded.value || isLoading.value)) return settings.value;

        isLoading.value = true;
        try {
            const { data } = await useFetch("/api/settings", {
                key: forceReload ? `settings-${Date.now()}` : 'settings'
            });
            if (data.value?.success && data.value?.data) {
                const result = data.value.data as Record<string, string>;
                Object.entries(result).forEach(([key, value]) => {
                    settings.value[key] = value;
                });
                isLoaded.value = true;
            }
        } catch (e) {
            console.error("加载设置失败:", e);
        } finally {
            isLoading.value = false;
        }

        return settings.value;
    }

    // 自动加载设置（只在客户端执行一次）
    if (import.meta.client && !isLoaded.value && !isLoading.value) {
        loadSettings();
    }

    // 更新设置
    async function updateSetting(key: string, value: string) {
        const { data, error } = await useFetch("/api/settings", {
            method: "PUT",
            body: { [key]: value }
        });

        if (error.value) {
            throw new Error(error.value.data?.error?.message || "保存失败");
        }

        if (data.value?.success) {
            settings.value[key] = value;
        }

        return data.value;
    }

    // 计算在一起的天数
    const daysTogether = computed(() => {
        const startDate = new Date(settings.value.love_start_date);
        const today = new Date();
        const diffTime = today.getTime() - startDate.getTime();
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        return Math.max(0, diffDays);
    });

    // 获取背景类名
    const backgroundClass = computed(() => {
        const bgMap: Record<string, string> = {
            sky: "bg-gradient-sky",
            sunset: "bg-gradient-sunset",
            night: "bg-gradient-night",
            pink: "bg-gradient-pink"
        };
        return bgMap[settings.value.background] || "bg-gradient-sky";
    });

    // 获取当前问候语
    const greeting = computed(() => {
        const hour = new Date().getHours();
        if (hour < 6) return settings.value.greeting_night;
        if (hour < 12) return settings.value.greeting_morning;
        if (hour < 14) return settings.value.greeting_noon;
        if (hour < 18) return settings.value.greeting_afternoon;
        return settings.value.greeting_evening;
    });

    // 获取随机甜蜜话语
    function getRandomSweetWord(): string {
        try {
            const words = JSON.parse(settings.value.sweet_words) as string[];
            if (words.length === 0) return "爱你哦~";
            return words[Math.floor(Math.random() * words.length)];
        } catch {
            return "爱你哦~";
        }
    }

    // 获取甜蜜话语列表
    function getSweetWordsList(): string[] {
        try {
            return JSON.parse(settings.value.sweet_words) as string[];
        } catch {
            return [];
        }
    }

    return {
        settings: computed(() => settings.value),
        isLoaded: readonly(isLoaded),
        loadSettings,
        updateSetting,
        daysTogether,
        backgroundClass,
        greeting,
        getRandomSweetWord,
        getSweetWordsList
    };
}
