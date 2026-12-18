/**
 * 访客信息共享 composable
 * 用于跨页面共享访客昵称、QQ等信息
 */

const GUEST_CACHE_KEY = "guest_info";

// 全局状态
const guestNickname = ref("");
const guestQQ = ref("");
const randomGifIndex = ref(0);
const isLoaded = ref(false);

// 随机 GIF 列表（访客用）
const randomGifs = [
    "/maltese/xiaojinmao/小金毛开心.gif",
    "/maltese/xiaojinmao/小金毛开心2.gif",
    "/maltese/xiaobai/小白开心2.gif",
    "/maltese/xiaojinmao/小金毛嘿嘿.gif",
    "/maltese/xiaobai/小白比耶.gif",
    "/maltese/xiaojinmao/小金毛打招呼.gif",
    "/maltese/xiaobai/小白拍手.gif",
    "/maltese/xiaojinmao/小金毛鼓掌.gif"
];

export function useGuestInfo() {
    // 从本地缓存加载访客信息（只执行一次）
    function loadGuestInfo() {
        if (isLoaded.value || !import.meta.client) return;
        
        try {
            const cached = localStorage.getItem(GUEST_CACHE_KEY);
            if (cached) {
                const { nickname, gifIndex } = JSON.parse(cached);
                guestNickname.value = typeof nickname === "string" ? nickname : "";
                guestQQ.value = "";
                randomGifIndex.value = gifIndex ?? Math.floor(Math.random() * randomGifs.length);
            } else {
                randomGifIndex.value = Math.floor(Math.random() * randomGifs.length);
            }
        } catch {
            randomGifIndex.value = Math.floor(Math.random() * randomGifs.length);
        }
        
        isLoaded.value = true;
    }

    // 保存访客信息到本地缓存
    function saveGuestInfo() {
        if (!import.meta.client) return;
        
        try {
            localStorage.setItem(
                GUEST_CACHE_KEY,
                JSON.stringify({
                    nickname: guestNickname.value,
                    gifIndex: randomGifIndex.value
                })
            );
        } catch {
            /* 忽略存储错误 */
        }
    }

    // 自动加载
    if (import.meta.client && !isLoaded.value) {
        loadGuestInfo();
    }

    // 监听变化自动保存
    watch([guestNickname, guestQQ], () => {
        saveGuestInfo();
    });

    // 访客头像（不填 QQ 则不显示头像）
    const guestAvatar = computed(() => {
        if (guestQQ.value.trim()) {
            return `https://q1.qlogo.cn/g?b=qq&nk=${guestQQ.value.trim()}&s=100`;
        }
        return "";
    });

    // 禁止使用的昵称列表（网站主人昵称）
    const forbiddenNicknames = ["小金毛", "小白"];

    // 验证昵称是否有效
    const isNicknameForbidden = computed(() => {
        const nickname = guestNickname.value.trim();
        return forbiddenNicknames.includes(nickname);
    });

    // 昵称错误提示
    const nicknameError = computed(() => {
        if (isNicknameForbidden.value) {
            return "该昵称已被占用，请换一个吧~";
        }
        return "";
    });

    // QQ输入处理（只允许数字）
    function onQQInput(e: Event) {
        const input = e.target as HTMLInputElement;
        input.value = input.value.replace(/\D/g, "");
        guestQQ.value = input.value;
    }

    // 验证访客信息是否有效
    const isGuestInfoValid = computed(() => {
        return guestNickname.value.trim().length > 0 && !isNicknameForbidden.value;
    });

    return {
        guestNickname,
        guestQQ,
        guestAvatar,
        randomGifIndex,
        randomGifs,
        isGuestInfoValid,
        isNicknameForbidden,
        nicknameError,
        forbiddenNicknames,
        loadGuestInfo,
        saveGuestInfo,
        onQQInput
    };
}
