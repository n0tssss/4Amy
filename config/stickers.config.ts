/**
 * 小狗贴纸 GIF 配置
 * 统一管理所有 GIF 路径，方便更换
 */

export const stickersConfig = {
    // ========== 默认头像 ==========
    avatar: {
        golden: "/maltese/唱歌2.gif", // 小金毛默认头像
        white: "/maltese/唱歌.gif" // 小白默认头像
    },

    // ========== 首页/欢迎动画 ==========
    welcome: {
        goldenDance: "/maltese/蹦迪1.gif", // 首页小金毛
        whiteDance: "/maltese/蹦迪2.gif", // 首页小白
        goldenHello: "/maltese/丢心心1.gif", // 打招呼
        whiteHello: "/maltese/xiaobai/小白接心心.gif", // 小白来啦
        together: "/maltese/贴贴.gif" // 贴贴/在一起
    },

    // ========== 空状态/提示图 ==========
    empty: {
        default: "/maltese/xiaojinmao/小金毛躺下.gif", // 默认空状态
        look: "/maltese/xiaojinmao/小金毛看看.gif", // 看看/查看
        look2: "/maltese/xiaojinmao/小金毛看看2.gif", // 看看2
        noPhoto: "/maltese/xiaojinmao/小金毛看看2.gif", // 无照片
        noMessage: "/maltese/xiaojinmao/小金毛看看.gif", // 无留言
        noTodo: "/maltese/xiaojinmao/小金毛躺下.gif", // 无待办
        noRecipe: "/maltese/xiaojinmao/小金毛干饭.gif" // 无菜谱
    },

    // ========== 操作反馈 ==========
    action: {
        upload: "/maltese/xiaojinmao/小金毛嘿嘿.gif", // 上传
        confirm: "/maltese/xiaojinmao/小金毛期待.gif", // 确认弹窗
        success: "/maltese/xiaojinmao/小金毛好棒.gif", // 成功/完成
        celebrate: "/maltese/xiaojinmao/小金毛鼓掌.gif", // 庆祝
        eat: "/maltese/xiaojinmao/小金毛干饭.gif", // 吃饭/厨房
        jump: "/maltese/xiaojinmao/小金毛跳跳.gif" // 加载中跳跳
    },

    // ========== 互动贴纸 ==========
    interaction: {
        hug: "/maltese/贴贴.gif", // 贴贴
        hug2: "/maltese/贴贴2.gif", // 贴贴2
        cuddle: "/maltese/抱抱.gif", // 抱抱
        heart1: "/maltese/丢心心1.gif", // 丢心心1
        heart2: "/maltese/丢心心2.gif", // 丢心心2
        trip: "/maltese/郊游.gif", // 郊游
        morning: "/maltese/早安.gif" // 早安
    },

    // ========== 心情表情 ==========
    mood: {
        goldenHappy: "/maltese/xiaojinmao/小金毛开心.gif",
        whiteHappy: "/maltese/xiaobai/小白开心2.gif"
    },

    // ========== 头像选择列表 ==========
    avatarOptions: [
        "/maltese/xiaojinmao/小金毛开心.gif",
        "/maltese/xiaojinmao/小金毛开心2.gif",
        "/maltese/xiaojinmao/小金毛爱2.gif",
        "/maltese/xiaojinmao/小金毛嘿嘿.gif",
        "/maltese/xiaobai/小白开心2.gif",
        "/maltese/xiaobai/小白爱心.gif",
        "/maltese/xiaobai/小白真棒.gif",
        "/maltese/贴贴.gif",
        "/maltese/贴贴2.gif",
        "/maltese/抱抱.gif",
        "/maltese/丢心心1.gif",
        "/maltese/丢心心2.gif"
    ],

    // ========== 每日提示配置 ==========
    dailyTips: [
        { image: "/maltese/贴贴.gif", message: "今天要记得抱抱 TA 哦~" },
        { image: "/maltese/丢心心1.gif", message: "给 TA 发一条爱的消息吧~" },
        {
            image: "/maltese/xiaojinmao/小金毛干饭.gif",
            message: "今天一起做顿好吃的吧~"
        },
        { image: "/maltese/早安.gif", message: "明早给 TA 说早安~" },
        { image: "/maltese/郊游.gif", message: "找个时间一起出去走走~" },
        { image: "/maltese/抱抱.gif", message: "TA 需要一个大大的拥抱！" }
    ]
};

// 导出便捷访问函数
export function getSticker(
    category: keyof typeof stickersConfig,
    key?: string
): string {
    const cat = stickersConfig[category];
    if (typeof cat === "string") return cat;
    if (Array.isArray(cat)) return cat[0];
    if (key && typeof cat === "object" && key in cat) {
        return (cat as Record<string, string>)[key];
    }
    return stickersConfig.avatar.golden;
}

// 获取默认头像
export function getDefaultAvatar(type: "golden" | "white" = "golden"): string {
    return stickersConfig.avatar[type];
}
