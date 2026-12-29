// ==================== 用户相关 ====================
export interface User {
    id: string;
    accountId: string; // 'golden' | 'white'
    username: string; // 登录用户名（支持中文）
    nickname: string; // 显示昵称
    avatar: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface LoginRequest {
    username: string; // 支持中文
    password: string;
}

export interface AuthResponse {
    user: User;
    token: string;
}

// ==================== 待办相关 ====================
export interface Todo {
    id: string;
    title: string;
    description: string | null;
    priority: number;
    status: "pending" | "in_progress" | "completed";
    dueDate: string | null;
    completedAt: string | null;
    completedNote: string | null;
    tags: string[];
    assignee: "golden" | "white" | "both" | null;
    userId: string;
    user?: User;
    createdAt: string;
    updatedAt: string;
}

export interface CreateTodoRequest {
    title: string;
    description?: string;
    priority?: number;
    dueDate?: string;
    tags?: string[];
    assignee?: "golden" | "white" | "both";
}

// ==================== 地点相关 ====================
export interface Place {
    id: string;
    name: string;
    description: string | null;
    category: "restaurant" | "scenic" | "city" | "country" | "other";
    image: string | null;
    location: string | null;
    status: "want" | "planning" | "visited";
    plannedDate: string | null;
    visitedAt: string | null;
    review: string | null;
    rating: number | null;
    photos: string[];
    userId: string;
    user?: User;
    createdAt: string;
    updatedAt: string;
}

export interface CreatePlaceRequest {
    name: string;
    description?: string;
    category: Place["category"];
    image?: string;
    location?: string;
    plannedDate?: string;
}

// ==================== 待办相关 ====================
export interface Wish {
    id: string;
    title: string;
    description: string | null;
    category: string | null;
    categoryId: string | null;
    isMilestone: boolean;
    status: "pending" | "in_progress" | "completed";
    completedAt: string | null;
    completedNote: string | null;
    completedPhotos: string[];
    userId: string;
    user?: User;
    createdAt: string;
    updatedAt: string;
}

export interface WishCategory {
    id: string;
    name: string;
    icon: string;
    color: string;
    sortOrder: number;
    isBuiltin: boolean;
    wishCount?: number;
    createdAt: string;
    updatedAt: string;
}

export interface CreateWishRequest {
    title: string;
    description?: string;
    category?: string;
    isMilestone?: boolean;
}

// ==================== 小事清单 ====================
export interface BucketItem {
    id: string;
    title: string;
    description: string | null;
    status: "pending" | "completed";
    completedAt: string | null;
    completedNote: string | null;
    completedPhotos: string[];
    sortOrder: number;
    userId: string;
    user?: User;
    createdAt: string;
    updatedAt: string;
}

export interface CreateBucketItemRequest {
    title: string;
    description?: string;
}

// ==================== 菜谱分类相关 ====================
export interface RecipeCategory {
    id: string;
    name: string;
    icon: string;
    color: string;
    sortOrder: number;
    isBuiltin: boolean;
    recipeCount?: number;
    createdAt: string;
    updatedAt: string;
}

// ==================== 菜谱相关 ====================
export interface Recipe {
    id: string;
    name: string;
    category: string;
    categoryId: string | null;
    categoryInfo?: RecipeCategory | null;
    difficulty: number;
    taste: string[];
    ingredients: string[];
    steps: string[];
    image: string | null; // 兼容旧数据
    images: string[]; // 新增：多图
    isFavorite: boolean;
    cookCount: number;
    userId: string;
    user?: User;
    createdAt: string;
    updatedAt: string;
}

export interface CreateRecipeRequest {
    name: string;
    category?: string;
    categoryId?: string;
    difficulty?: number;
    taste?: string[];
    ingredients: string[];
    steps: string[];
    image?: string;
    images?: string[];
}

// ==================== 订单相关 ====================
export interface OrderItem {
    recipeId: string;
    recipe?: Recipe;
    quantity: number;
    purchased: boolean; // 已采购
    cooking: boolean; // 制作中
    done: boolean; // 已完成
}

export interface Order {
    id: string;
    items: OrderItem[];
    note: string | null;
    status: "pending" | "cooking" | "completed";
    orderedAt: string | null;
    completedAt: string | null;
    rating: number | null;
    review: string | null;
    photos?: string[];
    userId: string;
    user?: User;
    chefId?: string | null;
    chef?: User;
    createdAt: string;
    updatedAt: string;
}

// ==================== 做饭记录 ====================
export interface CookRecord {
    id: string;
    recipeId: string;
    recipe?: Recipe;
    photos: string[];
    note: string | null;
    cookDate: string;
    cookId: string;
    cook?: User;
    createdAt: string;
}

// ==================== 留言相关 ====================
export interface Message {
    id: string;
    content: string;
    images: string[];
    isPrivate: boolean;
    isPinned: boolean;
    isLiked?: boolean;
    likes: number;
    userId: string | null;
    nickname: string | null;
    qq: string | null;
    user?: User & { isGuest?: boolean };
    replies?: Reply[];
    createdAt: string;
    updatedAt: string;
}

export interface Reply {
    id: string;
    content: string;
    messageId: string;
    userId: string | null;
    nickname: string | null;
    qq: string | null;
    likes: number;
    isLiked?: boolean;
    replyToId: string | null;
    replyToNickname: string | null;
    user?: User & { isGuest?: boolean };
    createdAt: string;
}

export interface CreateMessageRequest {
    content: string;
    images?: string[];
    isPrivate?: boolean;
}

// ==================== 照片相关 ====================
export interface Photo {
    id: string;
    url: string;
    thumbnail: string | null;
    caption: string | null;
    album: "daily" | "date" | "travel" | "food" | "special";
    albumId: string | null;
    takenAt: string | null;
    location: string | null;
    // EXIF 信息
    cameraMake: string | null;
    cameraModel: string | null;
    lensModel: string | null;
    aperture: number | null;
    shutterSpeed: string | null;
    iso: number | null;
    focalLength: string | null;
    // 互动信息
    likeCount: number;
    commentCount: number;
    isLiked?: boolean;
    userId: string;
    user?: User;
    createdAt: string;
}

// EXIF 数据接口
export interface PhotoExif {
    cameraMake?: string;
    cameraModel?: string;
    lensModel?: string;
    aperture?: number;
    shutterSpeed?: string;
    iso?: number;
    focalLength?: string;
    takenAt?: string;
}

export interface CreatePhotoRequest {
    url: string;
    thumbnail?: string;
    caption?: string;
    album?: Photo["album"];
    albumId?: string;
    takenAt?: string;
    location?: string;
    // EXIF 信息
    cameraMake?: string;
    cameraModel?: string;
    lensModel?: string;
    aperture?: number;
    shutterSpeed?: string;
    iso?: number;
    focalLength?: string;
}

// ==================== 纪念日相关 ====================
export interface Anniversary {
    id: string;
    title: string;
    date: string;
    type:
        | "together"
        | "birthday_golden"
        | "birthday_white"
        | "wedding"
        | "first_date"
        | "other";
    description: string | null;
    isRecurring: boolean;
    memories: AnniversaryMemory[];
    createdAt: string;
    updatedAt: string;
}

export interface AnniversaryMemory {
    year: number;
    note: string;
    photos: string[];
}

export interface CreateAnniversaryRequest {
    title: string;
    date: string;
    type: Anniversary["type"];
    description?: string;
    isRecurring?: boolean;
}

// ==================== 心情相关 ====================
export interface Mood {
    id: string;
    level: number; // 1-5
    emoji: string;
    note: string | null;
    date: string;
    userId: string;
    user?: User;
    createdAt: string;
}

export interface CreateMoodRequest {
    level: number;
    emoji: string;
    note?: string;
}

// ==================== 设置相关 ====================
export interface Setting {
    key: string;
    value: string;
}

export interface AppSettings {
    // 基础设置
    love_start_date: string;
    site_title: string;
    site_short_name: string;
    site_subtitle: string;
    enter_button_text: string;
    theme: string;
    background: string;

    // 问候语
    greeting_night: string;
    greeting_morning: string;
    greeting_noon: string;
    greeting_afternoon: string;
    greeting_evening: string;

    // 在一起天数文案
    together_prefix: string;
    together_suffix: string;

    // 甜蜜话语（JSON 数组字符串）
    sweet_words: string;

    // GIF 配置
    gif_home_golden: string;
    gif_home_white: string;
    gif_welcome_golden: string;
    gif_welcome_white: string;
    gif_together: string;
    gif_loading_golden: string;
    gif_loading_white: string;
    gif_diary_cover: string;
    
    // 日记配置
    diary_title: string;

    // SEO 配置
    seo_description: string;
    seo_keywords: string;
    seo_theme_color: string;

    [key: string]: string;
}

// ==================== 每日一问 ====================
export interface DailyQuestion {
    id: string;
    question: string;
    date: string;
    answer1: string | null; // 小金毛的回答
    answer2: string | null; // 小白的回答
    createdAt: string;
}

// ==================== 日记相关 ====================
export interface DiaryCategory {
    id: string;
    name: string;
    icon: string;
    color: string;
    sortOrder: number;
    isPublic: boolean;
    diaryCount?: number;
    userId: string;
    user?: User;
    createdAt: string;
    updatedAt: string;
}

export interface Diary {
    id: string;
    title: string;
    content: string;
    summary: string | null;
    coverImage: string | null;
    categoryId: string | null;
    category?: DiaryCategory | null;
    isPublic: boolean;
    isPinned: boolean;
    viewCount: number;
    likeCount: number;
    isLiked?: boolean;
    commentCount?: number;
    userId: string;
    user?: User;
    comments?: DiaryComment[];
    createdAt: string;
    updatedAt: string;
}

export interface DiaryComment {
    id: string;
    diaryId?: string;
    targetType?: string;
    targetId?: string;
    content: string;
    parentId: string | null;
    replyToId: string | null;
    replyToNickname: string | null;
    userId: string | null;
    nickname: string | null;
    qq: string | null;
    likes: number;
    isLiked?: boolean;
    user?: User & { isGuest?: boolean };
    replies?: DiaryComment[];
    createdAt: string;
}

export interface CreateDiaryRequest {
    title: string;
    content: string;
    summary?: string;
    coverImage?: string;
    categoryId?: string;
    isPublic?: boolean;
}

// ==================== API 响应 ====================
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    message?: string;
    error?: {
        code: string;
        message: string;
    };
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
    pagination: {
        page: number;
        pageSize: number;
        total: number;
        totalPages: number;
    };
}

// ==================== 统计相关 ====================
export interface HomeStats {
    daysTogether: number;
    todosCount: number;
    completedTodosCount: number;
    wishesCount: number;
    completedWishesCount: number;
    placesCount: number;
    visitedPlacesCount: number;
    photosCount: number;
    recipesCount: number;
    messagesCount: number;
    upcomingAnniversary: Anniversary | null;
    recentMoods: {
        golden: Mood | null;
        white: Mood | null;
    };
}

// ==================== 趣味功能 ====================
export interface Fortune {
    date: string;
    loveIndex: number; // 1-100
    luckyColor: string;
    luckyNumber: number;
    advice: string;
}

export interface DecideOption {
    id: string;
    text: string;
}

export interface DecideResult {
    question: string;
    options: DecideOption[];
    result: DecideOption;
}

// ==================== 公告相关 ====================
export interface AnnouncementCategory {
    id: string;
    name: string;
    icon: string;
    color: string;
    sortOrder: number;
    isBuiltin: boolean;
    announcementCount?: number;
    createdAt: string;
    updatedAt: string;
}

export interface Announcement {
    id: string;
    title: string;
    content: string;
    summary: string | null;
    categoryId: string | null;
    category?: AnnouncementCategory | null;
    isPublished: boolean;
    isPinned: boolean;
    viewCount: number;
    userId: string;
    user?: User;
    createdAt: string;
    updatedAt: string;
}

export interface CreateAnnouncementRequest {
    title: string;
    content: string;
    summary?: string;
    categoryId?: string;
    isPublished?: boolean;
    isPinned?: boolean;
}
