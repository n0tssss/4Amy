<template>
    <PageLayout
        title="设置"
        subtitle="个性化你的小窝"
        icon="⚙️"
        color="pink"
        tape-color="mint"
    >

        <!-- 设置网格布局 -->
        <div class="settings-grid">
            <!-- 账号信息 -->
            <StickerCard :rotation="0.5" class="settings-card">
            <div class="section-header">
                <WashiTape color="yellow" :rotation="-2">👤 账号信息</WashiTape>
            </div>

            <div class="flex items-center gap-4 mt-4">
                <div class="avatar-wrapper">
                    <img
                        :src="user?.avatar || avatar.golden"
                        :alt="user?.nickname"
                        class="avatar-img"
                    />
                    <button
                        @click="showAvatarPicker = true"
                        class="avatar-edit"
                    >
                        <span>📷</span>
                    </button>
                </div>
                <div class="flex-1">
                    <h3 class="text-lg font-bold">{{ user?.nickname }}</h3>
                    <p class="text-sm opacity-60">@{{ user?.username }}</p>
                </div>
            </div>

            <div class="flex gap-3 mt-4">
                <button
                    @click="showEditProfile = true"
                    class="btn-secondary flex-1"
                >
                    ✏️ 修改资料
                </button>
                <button
                    @click="showPasswordModal = true"
                    class="btn-secondary flex-1"
                >
                    🔒 改密码
                </button>
            </div>
            </StickerCard>

            <!-- 网站信息 -->
            <StickerCard color="blue" :rotation="-0.5" class="settings-card">
            <div class="section-header">
                <WashiTape color="pink" :rotation="1">🏠 网站信息</WashiTape>
            </div>

            <div class="space-y-4 mt-4">
                <div class="form-item">
                    <label class="form-label">网站标题</label>
                    <input
                        v-model="siteTitle"
                        type="text"
                        class="input-sticker"
                        placeholder="小金毛与小白"
                        @blur="saveSetting('site_title', siteTitle)"
                    />
                </div>

                <div class="form-item">
                    <label class="form-label">网站简称</label>
                    <input
                        v-model="siteShortName"
                        type="text"
                        class="input-sticker"
                        placeholder="用于页面标题后缀"
                        @blur="saveSetting('site_short_name', siteShortName)"
                    />
                    <p class="form-hint">💡 子页面标题显示为：页面名 | 网站简称</p>
                </div>

                <div class="form-item">
                    <label class="form-label">网站副标题</label>
                    <input
                        v-model="siteSubtitle"
                        type="text"
                        class="input-sticker"
                        placeholder="记录我们的点点滴滴 ✨"
                        @blur="saveSetting('site_subtitle', siteSubtitle)"
                    />
                </div>

                <div class="form-item">
                    <label class="form-label">进入按钮文案</label>
                    <input
                        v-model="enterButtonText"
                        type="text"
                        class="input-sticker"
                        placeholder="进入小窝 🏠"
                        @blur="
                            saveSetting('enter_button_text', enterButtonText)
                        "
                    />
                </div>
            </div>
            </StickerCard>

            <!-- SEO 设置 -->
            <StickerCard color="mint" :rotation="0.3" class="settings-card">
            <div class="section-header">
                <WashiTape color="orange" :rotation="-1">🔍 SEO 设置</WashiTape>
            </div>

            <div class="space-y-4 mt-4">
                <div class="form-item">
                    <label class="form-label">网站描述</label>
                    <textarea
                        v-model="seoDescription"
                        class="input-sticker"
                        rows="2"
                        placeholder="小金毛与小白的专属小窝，记录我们的甜蜜日常"
                        @blur="saveSetting('seo_description', seoDescription)"
                    ></textarea>
                    <p class="form-hint">💡 搜索引擎展示的网站描述</p>
                </div>

                <div class="form-item">
                    <label class="form-label">关键词</label>
                    <input
                        v-model="seoKeywords"
                        type="text"
                        class="input-sticker"
                        placeholder="4amy,小金毛,小白,情侣,博客"
                        @blur="saveSetting('seo_keywords', seoKeywords)"
                    />
                    <p class="form-hint">💡 多个关键词用英文逗号分隔</p>
                </div>

                <div class="form-item">
                    <label class="form-label">主题色</label>
                    <div class="flex items-center gap-3">
                        <input
                            v-model="seoThemeColor"
                            type="color"
                            class="w-12 h-10 rounded-lg border-2 border-white/50 cursor-pointer"
                            @input="saveSetting('seo_theme_color', seoThemeColor)"
                        />
                        <input
                            v-model="seoThemeColor"
                            type="text"
                            class="input-sticker flex-1"
                            placeholder="#fce7f3"
                            @blur="saveSetting('seo_theme_color', seoThemeColor)"
                        />
                    </div>
                    <p class="form-hint">💡 浏览器地址栏和 PWA 状态栏颜色</p>
                </div>
            </div>
            </StickerCard>

            <!-- 恋爱设置 -->
            <StickerCard color="yellow" :rotation="0.8" class="settings-card">
            <div class="section-header">
                <WashiTape color="purple" :rotation="-1">💕 恋爱设置</WashiTape>
            </div>

            <div class="space-y-4 mt-4">
                <div class="form-item">
                    <label class="form-label">在一起的日期</label>
                    <input
                        v-model="loveStartDate"
                        type="date"
                        class="input-sticker"
                        @input="saveSetting('love_start_date', loveStartDate)"
                    />
                    <p class="form-hint">💡 这是计算"在一起天数"的起始日期</p>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div class="form-item">
                        <label class="form-label">天数前缀</label>
                        <input
                            v-model="togetherPrefix"
                            type="text"
                            class="input-sticker"
                            placeholder="我们已经在一起"
                            @blur="
                                saveSetting('together_prefix', togetherPrefix)
                            "
                        />
                    </div>

                    <div class="form-item">
                        <label class="form-label">天数后缀</label>
                        <input
                            v-model="togetherSuffix"
                            type="text"
                            class="input-sticker"
                            placeholder="天"
                            @blur="
                                saveSetting('together_suffix', togetherSuffix)
                            "
                        />
                    </div>
                </div>
            </div>
            </StickerCard>

            <!-- 问候语设置 -->
            <StickerCard color="green" :rotation="-0.8" class="settings-card">
            <div class="section-header">
                <WashiTape color="yellow" :rotation="2">👋 问候语</WashiTape>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-4">
                <div class="form-item">
                    <label class="form-label">🌙 深夜</label>
                    <input
                        v-model="greetingNight"
                        type="text"
                        class="input-sticker"
                        @blur="saveSetting('greeting_night', greetingNight)"
                    />
                </div>
                <div class="form-item">
                    <label class="form-label">🌅 早上</label>
                    <input
                        v-model="greetingMorning"
                        type="text"
                        class="input-sticker"
                        @blur="saveSetting('greeting_morning', greetingMorning)"
                    />
                </div>
                <div class="form-item">
                    <label class="form-label">☀️ 中午</label>
                    <input
                        v-model="greetingNoon"
                        type="text"
                        class="input-sticker"
                        @blur="saveSetting('greeting_noon', greetingNoon)"
                    />
                </div>
                <div class="form-item">
                    <label class="form-label">🌤️ 下午</label>
                    <input
                        v-model="greetingAfternoon"
                        type="text"
                        class="input-sticker"
                        @blur="
                            saveSetting('greeting_afternoon', greetingAfternoon)
                        "
                    />
                </div>
                <div class="form-item sm:col-span-2">
                    <label class="form-label">🌆 晚上</label>
                    <input
                        v-model="greetingEvening"
                        type="text"
                        class="input-sticker"
                        @blur="saveSetting('greeting_evening', greetingEvening)"
                    />
                </div>
            </div>
            </StickerCard>

            <!-- 甜蜜话语 -->
            <StickerCard color="purple" :rotation="0.5" class="settings-card settings-card-wide">
            <div class="section-header">
                <WashiTape color="mint" :rotation="-1">💬 甜蜜话语</WashiTape>
            </div>
            <p class="text-sm opacity-60 mt-2">
                首页会随机显示这些话语~ (共 {{ sweetWordsList.length }} 句)
            </p>

            <!-- 搜索和操作栏 -->
            <div class="flex flex-col sm:flex-row gap-2 mt-3 mb-3">
                <div class="relative flex-1">
                    <input
                        v-model="sweetWordsSearch"
                        type="text"
                        class="input-sticker w-full pl-8"
                        placeholder="搜索话语..."
                    />
                    <span
                        class="absolute left-2.5 top-1/2 -translate-y-1/2 opacity-50"
                        >🔍</span
                    >
                </div>
                <button @click="addSweetWord" class="btn-secondary w-full sm:w-auto">
                    ➕ 添加
                </button>
            </div>

            <!-- 话语列表 - 可滚动 -->
            <div class="sweet-words-list">
                <div
                    v-for="(word, index) in filteredSweetWords"
                    :key="word.originalIndex"
                    class="sweet-word-item"
                >
                    <span class="word-index">{{ word.originalIndex + 1 }}</span>
                    <input
                        v-model="sweetWordsList[word.originalIndex]"
                        type="text"
                        class="input-sticker flex-1"
                    />
                    <button
                        @click="removeSweetWord(word.originalIndex)"
                        class="btn-icon text-red-400 hover:bg-red-50"
                    >
                        ✕
                    </button>
                </div>

                <div
                    v-if="filteredSweetWords.length === 0"
                    class="text-center py-8 opacity-50"
                >
                    {{
                        sweetWordsSearch
                            ? "没有找到匹配的话语"
                            : "还没有话语，点击添加吧~"
                    }}
                </div>
            </div>

            <!-- 保存按钮 -->
            <div class="flex gap-3 pt-3 border-t mt-3">
                <button @click="saveSweetWords" class="btn-primary flex-1">
                    💾 保存 ({{ sweetWordsList.length }} 句)
                </button>
            </div>
            </StickerCard>

            <!-- GIF 设置 -->
            <StickerCard color="orange" :rotation="-0.5" class="settings-card settings-card-wide">
            <div class="section-header">
                <WashiTape color="blue" :rotation="1">🐕 GIF 贴纸</WashiTape>
            </div>

            <div class="gif-settings-grid">
                <div
                    v-for="gif in gifSettings"
                    :key="gif.key"
                    class="gif-setting-item"
                >
                    <div class="gif-preview-box">
                        <img
                            :src="gif.value"
                            :alt="gif.label"
                            class="gif-preview-img"
                        />
                    </div>
                    <p class="gif-label">{{ gif.label }}</p>
                    <button
                        @click="openGifPicker(gif.key)"
                        class="btn-secondary btn-sm w-full"
                    >
                        选择
                    </button>
                </div>
            </div>

            <div class="mt-4 pt-4 border-t border-dashed border-gray-200">
                <button
                    @click="showGifManager = true"
                    class="btn-secondary w-full"
                >
                    📁 管理全部 GIF
                </button>
            </div>
            </StickerCard>

            <!-- 日记设置 -->
            <StickerCard color="pink" :rotation="0.3" class="settings-card">
                <div class="section-header">
                    <WashiTape color="purple" :rotation="-1">📖 日记设置</WashiTape>
                </div>

                <div class="space-y-4 mt-4">
                    <div class="form-item">
                        <label class="form-label">日记本标题</label>
                        <input
                            v-model="diaryTitle"
                            type="text"
                            class="input-sticker"
                            placeholder="我们的日记"
                            @blur="saveSetting('diary_title', diaryTitle)"
                        />
                        <p class="form-hint">显示在日记本封面上的标题</p>
                    </div>
                </div>
            </StickerCard>

            <!-- 小厨房设置 -->
            <StickerCard color="yellow" :rotation="0.3" class="settings-card settings-card-wide">
                <div class="section-header">
                    <WashiTape color="mint" :rotation="-1">🍳 小厨房设置</WashiTape>
                </div>
                
                <div class="mt-4 space-y-4">
                    <div class="form-item">
                        <label class="form-label">常用食材</label>
                        <p class="form-hint">配置常用的调味料和基础食材，添加菜谱时可以快捷选择</p>
                        <div class="common-ingredients-edit mt-2">
                            <div 
                                v-for="(ing, idx) in commonIngredientsEdit" 
                                :key="idx"
                                class="ingredient-tag-edit"
                            >
                                <span>{{ ing }}</span>
                                <button @click="removeCommonIngredient(idx)" class="remove-btn">✕</button>
                            </div>
                            <div class="add-ingredient-form">
                                <input 
                                    v-model="newIngredient"
                                    type="text" 
                                    class="input-sticker"
                                    placeholder="添加食材..."
                                    @keyup.enter="addCommonIngredient"
                                />
                                <button 
                                    @click="addCommonIngredient"
                                    :disabled="!newIngredient.trim()"
                                    class="btn-primary btn-sm"
                                >
                                    添加
                                </button>
                            </div>
                        </div>
                        <button 
                            @click="resetCommonIngredients"
                            class="btn-secondary btn-sm mt-2"
                        >
                            🔄 恢复默认
                        </button>
                    </div>
                </div>
            </StickerCard>

            <!-- 壁纸管理 -->
            <StickerCard color="mint" :rotation="0.5" class="settings-card">
                <div class="section-header">
                    <WashiTape color="pink" :rotation="-1">🖼️ 壁纸管理</WashiTape>
                </div>
                <p class="text-sm opacity-60 mt-2">管理侧边栏壁纸轮播</p>

                <div class="mt-4">
                    <button
                        @click="showWallpaperManager = true"
                        class="btn-secondary w-full"
                    >
                        📁 管理壁纸
                    </button>
                </div>
            </StickerCard>

            <!-- 节假日同步 -->
            <StickerCard color="yellow" :rotation="-0.3" class="settings-card">
                <div class="section-header">
                    <WashiTape color="mint" :rotation="1">📅 节假日数据</WashiTape>
                </div>
                <p class="text-sm opacity-60 mt-2">
                    同步法定节假日数据用于日历显示
                </p>

                <div class="mt-4 space-y-3">
                    <div class="flex items-center gap-2">
                        <select v-model="holidaySyncYear" class="input-sticker flex-1">
                            <option v-for="y in availableYears" :key="y" :value="y">
                                {{ y }} 年
                            </option>
                        </select>
                        <button
                            @click="syncHolidays"
                            :disabled="syncingHolidays"
                            class="btn-primary"
                        >
                            {{ syncingHolidays ? '同步中...' : '🔄 同步' }}
                        </button>
                    </div>
                    
                    <div v-if="holidaysInfo" class="text-xs opacity-70 p-2 rounded-lg bg-white/50">
                        <p>📊 已同步年份：{{ holidaysInfo.years.join(', ') || '无' }}</p>
                        <p v-if="holidaysInfo.updatedAt">
                            🕐 更新时间：{{ holidaysInfo.updatedAt }}
                        </p>
                    </div>
                </div>
            </StickerCard>
        </div>

        <!-- 退出登录 -->
        <div class="logout-section">
            <button
                @click="handleLogout"
                class="btn-sticker w-full text-red-400"
            >
                👋 退出登录
            </button>
        </div>

        <!-- 弹窗们 -->
        <MModal v-model="showEditProfile" title="✏️ 修改资料">
            <div class="space-y-4">
                <div class="form-item">
                    <label class="form-label">登录用户名</label>
                    <input
                        v-model="profileForm.username"
                        type="text"
                        class="input-sticker"
                    />
                </div>
                <div class="form-item">
                    <label class="form-label">显示昵称</label>
                    <input
                        v-model="profileForm.nickname"
                        type="text"
                        class="input-sticker"
                    />
                </div>
                <p v-if="profileError" class="text-red-400 text-sm">
                    {{ profileError }}
                </p>
            </div>
            <template #footer>
                <button @click="showEditProfile = false" class="btn-secondary">
                    取消
                </button>
                <button @click="saveProfile" class="btn-primary">保存</button>
            </template>
        </MModal>

        <MModal v-model="showPasswordModal" @close="passwordError = ''">
            <div class="space-y-4">
                <div class="form-item">
                    <label class="form-label">旧密码</label>
                    <input
                        v-model="passwordForm.oldPassword"
                        type="password"
                        class="input-sticker"
                    />
                </div>
                <div class="form-item">
                    <label class="form-label">新密码</label>
                    <input
                        v-model="passwordForm.newPassword"
                        type="password"
                        class="input-sticker"
                    />
                </div>
                <div class="form-item">
                    <label class="form-label">确认新密码</label>
                    <input
                        v-model="passwordForm.confirmPassword"
                        type="password"
                        class="input-sticker"
                    />
                </div>
                <p v-if="passwordError" class="text-red-400 text-sm">
                    {{ passwordError }}
                </p>
                <p v-else-if="passwordValidationTip" class="text-amber-500 text-sm">
                    {{ passwordValidationTip }}
                </p>
            </div>
            <template #footer>
                <button
                    @click="showPasswordModal = false"
                    class="btn-secondary"
                >
                    取消
                </button>
                <button
                    @click="changePassword"
                    class="btn-primary"
                    :disabled="!canChangePassword"
                >
                    确认
                </button>
            </template>
        </MModal>

        <MModal v-model="showAvatarPicker" title="🐕 选择头像" size="lg">
            <!-- 搜索 -->
            <div class="mb-4">
                <input
                    v-model="avatarSearch"
                    type="text"
                    class="input-sticker w-full"
                    placeholder="🔍 搜索头像..."
                />
                <p class="text-xs opacity-50 mt-1">
                    {{
                        user?.accountId === "golden"
                            ? "🐕 小金毛专属头像"
                            : "🐕 小白专属头像"
                    }}
                    (共 {{ filteredAvatarOptions.length }} 个)
                </p>
            </div>

            <div
                class="grid grid-cols-4 md:grid-cols-6 gap-3 max-h-80 overflow-y-auto"
            >
                <button
                    v-for="gif in filteredAvatarOptions"
                    :key="gif.path"
                    @click="selectAvatar(gif.path)"
                    class="avatar-option"
                    :class="{ selected: profileForm.avatar === gif.path }"
                    :title="gif.name"
                >
                    <img
                        :src="gif.path"
                        class="w-full aspect-square rounded-full object-cover"
                    />
                </button>
            </div>
            <template #footer>
                <button @click="showAvatarPicker = false" class="btn-secondary">
                    取消
                </button>
                <button @click="saveAvatar" class="btn-primary">确认</button>
            </template>
        </MModal>

        <MModal v-model="showGifPicker" title="🐕 选择 GIF" size="lg">
            <!-- 搜索和筛选 -->
            <div class="flex flex-col sm:flex-row gap-2 mb-4">
                <input
                    v-model="gifPickerSearch"
                    type="text"
                    class="input-sticker flex-1"
                    placeholder="🔍 搜索GIF名称..."
                />
                <select v-model="gifPickerCategory" class="input-sticker w-full sm:w-32">
                    <option value="">全部</option>
                    <option value="together">一起</option>
                    <option value="xiaobai">小白</option>
                    <option value="xiaojinmao">小金毛</option>
                </select>
            </div>

            <div
                class="grid grid-cols-4 md:grid-cols-6 gap-3 max-h-96 overflow-y-auto"
            >
                <button
                    v-for="gif in filteredGifsForPicker"
                    :key="gif.path"
                    @click="selectGif(gif.path)"
                    class="gif-option"
                    :class="{ selected: selectedGif === gif.path }"
                    :title="gif.name"
                >
                    <img
                        :src="gif.path"
                        class="w-full aspect-square object-contain"
                    />
                </button>
            </div>
            <template #footer>
                <button @click="showGifPicker = false" class="btn-secondary">
                    取消
                </button>
                <button @click="saveGif" class="btn-primary">确认</button>
            </template>
        </MModal>

        <!-- GIF 管理弹窗 -->
        <MModal v-model="showGifManager" title="📁 GIF 管理" size="xl">
            <!-- 上传区域 -->
            <div class="upload-section mb-4">
                <div class="flex flex-col sm:flex-row gap-2 mb-3">
                    <input
                        v-model="uploadGifName"
                        type="text"
                        class="input-sticker flex-1"
                        placeholder="GIF名称（必填，如：小白开心）"
                    />
                    <select
                        v-model="uploadGifCategory"
                        class="input-sticker w-full sm:w-32"
                    >
                        <option value="together">一起</option>
                        <option value="xiaobai">小白</option>
                        <option value="xiaojinmao">小金毛</option>
                    </select>
                </div>
                <div
                    class="upload-area"
                    :class="{ 'is-dragover': gifDragover }"
                    @dragover.prevent="gifDragover = true"
                    @dragleave.prevent="gifDragover = false"
                    @drop.prevent="handleGifDrop"
                    @click="triggerGifUpload"
                >
                    <input
                        ref="gifInputRef"
                        type="file"
                        accept="image/gif"
                        class="hidden"
                        @change="handleGifFileChange"
                    />
                    <span v-if="uploadingGif" class="text-sm">上传中...</span>
                    <span v-else class="text-sm opacity-60"
                        >点击、拖拽上传 GIF（最大5MB）</span
                    >
                </div>
            </div>

            <!-- 搜索和筛选 -->
            <div class="flex flex-col sm:flex-row gap-2 mb-4">
                <input
                    v-model="gifManagerSearch"
                    type="text"
                    class="input-sticker flex-1"
                    placeholder="🔍 搜索GIF名称..."
                />
                <select v-model="gifManagerCategory" class="input-sticker w-full sm:w-40">
                    <option value="">全部 ({{ allStickers.length }})</option>
                    <option value="together">
                        一起 ({{
                            allStickers.filter((g) => g.category === "together")
                                .length
                        }})
                    </option>
                    <option value="xiaobai">
                        小白 ({{
                            allStickers.filter((g) => g.category === "xiaobai")
                                .length
                        }})
                    </option>
                    <option value="xiaojinmao">
                        小金毛 ({{
                            allStickers.filter(
                                (g) => g.category === "xiaojinmao"
                            ).length
                        }})
                    </option>
                </select>
            </div>

            <!-- GIF 列表 -->
            <div class="gif-manager-grid">
                <div
                    v-for="gif in filteredStickers"
                    :key="gif.path"
                    class="gif-manager-item"
                >
                    <img :src="gif.path" class="gif-preview" />
                    <div class="gif-info">
                        <span class="gif-name" :title="gif.name">{{
                            gif.name
                        }}</span>
                        <span class="gif-category">
                            {{
                                gif.category === "together"
                                    ? "一起"
                                    : gif.category === "xiaobai"
                                      ? "小白"
                                      : "小金毛"
                            }}
                        </span>
                    </div>
                    <button
                        @click="deleteSticker(gif)"
                        class="gif-delete"
                        title="删除"
                    >
                        🗑️
                    </button>
                </div>

                <div
                    v-if="filteredStickers.length === 0"
                    class="col-span-full text-center py-8 opacity-50"
                >
                    没有找到匹配的 GIF
                </div>
            </div>
        </MModal>

        <!-- 壁纸管理弹窗 -->
        <MModal v-model="showWallpaperManager" title="🖼️ 壁纸管理" size="xl">
            <!-- 上传区域 -->
            <div
                class="upload-area mb-4"
                :class="{ 'is-dragover': wallpaperDragover }"
                @dragover.prevent="wallpaperDragover = true"
                @dragleave.prevent="wallpaperDragover = false"
                @drop.prevent="handleWallpaperDrop"
                @click="triggerWallpaperUpload"
            >
                <input
                    ref="wallpaperInputRef"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    class="hidden"
                    @change="handleWallpaperFileChange"
                />
                <span v-if="uploadingWallpaper" class="text-sm">上传中...</span>
                <span v-else class="text-sm opacity-60"
                    >点击、拖拽上传壁纸（JPG/PNG/WebP，最大10MB）</span
                >
            </div>

            <!-- 壁纸列表 -->
            <div class="wallpaper-grid">
                <div v-for="wp in wallpapers" :key="wp" class="wallpaper-item">
                    <img :src="wp" class="wallpaper-preview" />
                    <button
                        @click="deleteWallpaper(wp)"
                        class="wallpaper-delete"
                        title="删除"
                    >
                        🗑️
                    </button>
                </div>

                <div
                    v-if="wallpapers.length === 0"
                    class="col-span-full text-center py-8 opacity-50"
                >
                    还没有壁纸，快上传一张吧~
                </div>
            </div>
        </MModal>

        <!-- 删除确认 -->
        <MConfirm
            v-model="showDeleteConfirm"
            title="确认删除"
            :message="deleteMessage"
            type="danger"
            confirm-text="删除"
            @confirm="confirmDelete"
        />
    </PageLayout>
</template>

<script setup lang="ts">
interface GifFile {
    name: string;
    path: string;
    category: "together" | "xiaobai" | "xiaojinmao";
    size: number;
}

definePageMeta({
    middleware: ["auth"]
});

// SEO
useSeo({
    title: '设置',
    description: '个人设置与网站配置',
    keywords: ['设置', '配置']
});

const { avatar } = useStickers();
const {
    user,
    logout,
    changePassword: changePasswordApi,
    updateProfile
} = useAuth();
const { settings, updateSetting, getSweetWordsList } = useSettings();
const toast = useToast();

// 状态
const showEditProfile = ref(false);
const showPasswordModal = ref(false);
const showAvatarPicker = ref(false);
const showGifPicker = ref(false);
const showGifManager = ref(false);
const showWallpaperManager = ref(false);
const showDeleteConfirm = ref(false);
const passwordError = ref("");
const profileError = ref("");

// GIF 管理
const allStickers = ref<GifFile[]>([]);
const gifManagerSearch = ref("");
const gifManagerCategory = ref("");
const uploadGifName = ref("");
const uploadGifCategory = ref<"together" | "xiaobai" | "xiaojinmao">(
    "together"
);
const uploadingGif = ref(false);
const gifDragover = ref(false);
const gifInputRef = ref<HTMLInputElement | null>(null);

// GIF 选择器
const gifPickerSearch = ref("");
const gifPickerCategory = ref("");

// 头像选择器
const avatarSearch = ref("");

// 壁纸管理
const wallpapers = ref<string[]>([]);
const uploadingWallpaper = ref(false);
const wallpaperDragover = ref(false);
const wallpaperInputRef = ref<HTMLInputElement | null>(null);

// 节假日同步
const holidaySyncYear = ref(new Date().getFullYear());
const syncingHolidays = ref(false);
const availableYears = computed(() => {
    const currentYear = new Date().getFullYear();
    return [currentYear - 1, currentYear, currentYear + 1];
});

// 节假日信息
const holidaysInfo = computed(() => {
    const data = settings.value.holidays_data;
    if (!data) return null;
    try {
        const parsed = JSON.parse(data);
        const years = Object.keys(parsed).filter(k => k !== 'updatedAt').sort();
        return {
            years,
            updatedAt: parsed.updatedAt ? new Date(parsed.updatedAt).toLocaleString('zh-CN') : null
        };
    } catch {
        return null;
    }
});

// 删除确认
const deleteTarget = ref<{ type: "gif" | "wallpaper"; data: any } | null>(null);
const deleteMessage = computed(() => {
    if (!deleteTarget.value) return "";
    if (deleteTarget.value.type === "gif") {
        return `确定要删除「${deleteTarget.value.data.name}」吗？`;
    }
    return "确定要删除这张壁纸吗？";
});

// 基础设置
const loveStartDate = ref(settings.value.love_start_date);
const siteTitle = ref(settings.value.site_title);
const siteShortName = ref(settings.value.site_short_name);
const siteSubtitle = ref(settings.value.site_subtitle);
const enterButtonText = ref(settings.value.enter_button_text);
const togetherPrefix = ref(settings.value.together_prefix);
const togetherSuffix = ref(settings.value.together_suffix);

// 日记设置
const diaryTitle = ref(settings.value.diary_title);

// SEO 设置
const seoDescription = ref(settings.value.seo_description);
const seoKeywords = ref(settings.value.seo_keywords);
const seoThemeColor = ref(settings.value.seo_theme_color);

// 常用食材配置
const defaultIngredients = ["盐", "糖", "生抽", "老抽", "蚝油", "料酒", "醋", "香油", "淀粉", "鸡精", "葱", "姜", "蒜", "辣椒", "花椒"];
const commonIngredientsEdit = ref<string[]>([...defaultIngredients]);
const newIngredient = ref("");

function addCommonIngredient() {
    const ing = newIngredient.value.trim();
    if (ing && !commonIngredientsEdit.value.includes(ing)) {
        commonIngredientsEdit.value.push(ing);
        newIngredient.value = "";
        saveCommonIngredients();
    }
}

function removeCommonIngredient(idx: number) {
    commonIngredientsEdit.value.splice(idx, 1);
    saveCommonIngredients();
}

function resetCommonIngredients() {
    commonIngredientsEdit.value = [...defaultIngredients];
    saveCommonIngredients();
}

async function saveCommonIngredients() {
    await saveSetting("common_ingredients", JSON.stringify(commonIngredientsEdit.value));
}

// 监听 settings 加载完成后同步常用食材设置
watch(() => settings.value, (newSettings) => {
    // 同步常用食材配置
    if (newSettings.common_ingredients) {
        try {
            commonIngredientsEdit.value = JSON.parse(newSettings.common_ingredients);
        } catch {
            commonIngredientsEdit.value = [...defaultIngredients];
        }
    }
}, { immediate: true, deep: true });

// 问候语
const greetingNight = ref(settings.value.greeting_night);
const greetingMorning = ref(settings.value.greeting_morning);
const greetingNoon = ref(settings.value.greeting_noon);
const greetingAfternoon = ref(settings.value.greeting_afternoon);
const greetingEvening = ref(settings.value.greeting_evening);

// 甜蜜话语
const sweetWordsList = ref<string[]>(getSweetWordsList());
const sweetWordsSearch = ref("");

// 过滤后的甜蜜话语（保留原始索引）
const filteredSweetWords = computed(() => {
    const search = sweetWordsSearch.value.trim().toLowerCase();
    return sweetWordsList.value
        .map((word, index) => ({ word, originalIndex: index }))
        .filter((item) => !search || item.word.toLowerCase().includes(search));
});

// GIF 设置
const gifSettings = computed(() => [
    {
        key: "gif_home_golden",
        value: settings.value.gif_home_golden,
        label: "首页小金毛"
    },
    {
        key: "gif_home_white",
        value: settings.value.gif_home_white,
        label: "首页小白"
    },
    {
        key: "gif_welcome_golden",
        value: settings.value.gif_welcome_golden,
        label: "登录小金毛"
    },
    {
        key: "gif_welcome_white",
        value: settings.value.gif_welcome_white,
        label: "登录小白"
    },
    {
        key: "gif_together",
        value: settings.value.gif_together,
        label: "主页贴贴"
    },
    {
        key: "gif_loading_golden",
        value: settings.value.gif_loading_golden,
        label: "加载小金毛"
    },
    {
        key: "gif_loading_white",
        value: settings.value.gif_loading_white,
        label: "加载小白"
    },
    {
        key: "gif_diary_cover",
        value: settings.value.gif_diary_cover,
        label: "日记封面"
    }
]);

const currentGifKey = ref("");
const selectedGif = ref("");

const profileForm = reactive({
    username: "",
    nickname: "",
    avatar: ""
});

const passwordForm = reactive({
    oldPassword: "",
    newPassword: "",
    confirmPassword: ""
});

const canChangePassword = computed(() => {
    return (
        passwordForm.oldPassword &&
        passwordForm.newPassword &&
        passwordForm.newPassword.length >= 8 &&
        passwordForm.newPassword.length <= 128 &&
        passwordForm.newPassword === passwordForm.confirmPassword
    );
});

// 密码验证提示
const passwordValidationTip = computed(() => {
    if (!passwordForm.oldPassword) return "";
    if (!passwordForm.newPassword) return "";
    if (passwordForm.newPassword.length < 8 || passwordForm.newPassword.length > 128) return "新密码需为 8 至 128 个字符";
    if (!passwordForm.confirmPassword) return "";
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
        return "两次输入的新密码不一致";
    }
    return "";
});

// 防抖保存
const saveTimers = new Map<string, NodeJS.Timeout>();

async function saveSetting(key: string, value: string) {
    if (saveTimers.has(key)) clearTimeout(saveTimers.get(key));

    const timer = setTimeout(async () => {
        saveTimers.delete(key);
        try {
            await updateSetting(key, value);
            toast.success("已保存");
        } catch (e) {
            toast.error("保存失败");
        }
    }, 800);

    saveTimers.set(key, timer);
}

// 初始化表单
watch(showEditProfile, (val) => {
    if (val && user.value) {
        profileForm.username = user.value.username;
        profileForm.nickname = user.value.nickname;
        profileForm.avatar = user.value.avatar || "";
        profileError.value = "";
    }
});

watch(showAvatarPicker, (val) => {
    if (val && user.value) {
        profileForm.avatar = user.value.avatar || "";
        avatarSearch.value = "";
        loadAllStickers(); // 确保 GIF 列表已加载
    }
});

// 保存资料
async function saveProfile() {
    profileError.value = "";
    try {
        await updateProfile({
            username: profileForm.username,
            nickname: profileForm.nickname
        });
        toast.success("资料已更新");
        showEditProfile.value = false;
    } catch (e: any) {
        profileError.value = e.message || "保存失败";
    }
}

function selectAvatar(avatar: string) {
    profileForm.avatar = avatar;
}

async function saveAvatar() {
    try {
        await updateProfile({ avatar: profileForm.avatar });
        toast.success("头像已更新");
        showAvatarPicker.value = false;
    } catch (e: any) {
        toast.error(e.message || "保存失败");
    }
}

async function changePassword() {
    passwordError.value = "";

    // 验证检查并给出具体提示
    if (!passwordForm.oldPassword) {
        passwordError.value = "请输入旧密码";
        return;
    }
    if (!passwordForm.newPassword) {
        passwordError.value = "请输入新密码";
        return;
    }
    if (passwordForm.newPassword.length < 8 || passwordForm.newPassword.length > 128) {
        passwordError.value = "新密码需为 8 至 128 个字符";
        return;
    }
    if (!passwordForm.confirmPassword) {
        passwordError.value = "请确认新密码";
        return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
        passwordError.value = "两次输入的新密码不一致";
        return;
    }

    try {
        await changePasswordApi(
            passwordForm.oldPassword,
            passwordForm.newPassword
        );
        toast.success("密码修改成功");
        showPasswordModal.value = false;
        Object.assign(passwordForm, {
            oldPassword: "",
            newPassword: "",
            confirmPassword: ""
        });
    } catch (e: any) {
        passwordError.value = e.message || "修改失败";
    }
}

async function handleLogout() {
    await logout();
    toast.success("已退出登录~");
}

// 甜蜜话语
function addSweetWord() {
    sweetWordsList.value.push("");
}
function removeSweetWord(index: number) {
    sweetWordsList.value.splice(index, 1);
}

async function saveSweetWords() {
    const filtered = sweetWordsList.value.filter((w) => w.trim());
    if (filtered.length === 0) {
        toast.error("至少保留一句话语~");
        return;
    }
    try {
        await updateSetting("sweet_words", JSON.stringify(filtered));
        sweetWordsList.value = filtered;
        toast.success("已保存");
    } catch {
        toast.error("保存失败");
    }
}

// GIF 选择
function openGifPicker(key: string) {
    currentGifKey.value = key;
    selectedGif.value = settings.value[key] || "";
    gifPickerSearch.value = "";
    gifPickerCategory.value = "";
    loadAllStickers();
    showGifPicker.value = true;
}

function selectGif(gif: string) {
    selectedGif.value = gif;
}

async function saveGif() {
    if (!selectedGif.value || !currentGifKey.value) return;
    try {
        await updateSetting(currentGifKey.value, selectedGif.value);
        toast.success("GIF 已更新");
        showGifPicker.value = false;
    } catch {
        toast.error("保存失败");
    }
}

// 过滤头像（根据用户角色）
const filteredAvatarOptions = computed(() => {
    // 根据用户 accountId 过滤：golden -> xiaojinmao, white -> xiaobai
    const userCategory =
        user.value?.accountId === "golden" ? "xiaojinmao" : "xiaobai";
    let result = allStickers.value.filter((g) => g.category === userCategory);

    // 搜索过滤
    if (avatarSearch.value.trim()) {
        const search = avatarSearch.value.toLowerCase();
        result = result.filter((g) => g.name.toLowerCase().includes(search));
    }
    return result;
});

// 过滤 GIF（选择器）
const filteredGifsForPicker = computed(() => {
    let result = allStickers.value;
    if (gifPickerCategory.value) {
        result = result.filter((g) => g.category === gifPickerCategory.value);
    }
    if (gifPickerSearch.value.trim()) {
        const search = gifPickerSearch.value.toLowerCase();
        result = result.filter((g) => g.name.toLowerCase().includes(search));
    }
    return result;
});

// 过滤 GIF（管理器）
const filteredStickers = computed(() => {
    let result = allStickers.value;
    if (gifManagerCategory.value) {
        result = result.filter((g) => g.category === gifManagerCategory.value);
    }
    if (gifManagerSearch.value.trim()) {
        const search = gifManagerSearch.value.toLowerCase();
        result = result.filter((g) => g.name.toLowerCase().includes(search));
    }
    return result;
});

// 加载所有 GIF
async function loadAllStickers() {
    try {
        const res = await $fetch("/api/stickers");
        if (res?.success) {
            allStickers.value = res.data as GifFile[];
        }
    } catch (e) {
        console.error("加载 GIF 列表失败:", e);
    }
}

// 加载壁纸
async function loadWallpapers() {
    try {
        const res = await $fetch("/api/wallpapers");
        if (res?.success && res.data?.wallpapers) {
            wallpapers.value = res.data.wallpapers as string[];
        }
    } catch (e) {
        console.error("加载壁纸列表失败:", e);
    }
}

// 同步节假日数据
async function syncHolidays() {
    syncingHolidays.value = true;
    try {
        const res = await $fetch("/api/holidays/sync", {
            method: "POST",
            body: { year: holidaySyncYear.value }
        });
        
        if (res?.success) {
            toast.success(res.message || `成功同步 ${holidaySyncYear.value} 年节假日`);
            // 强制重新加载设置以更新 holidays_data
            await useSettings().loadSettings(true);
        } else {
            toast.error(res?.error?.message || "同步失败");
        }
    } catch (e: any) {
        toast.error(e?.data?.error?.message || "同步失败");
    } finally {
        syncingHolidays.value = false;
    }
}

// GIF 上传
function triggerGifUpload() {
    gifInputRef.value?.click();
}

async function handleGifFileChange(e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) await uploadGif(file);
    input.value = "";
}

async function handleGifDrop(e: DragEvent) {
    gifDragover.value = false;
    const file = e.dataTransfer?.files[0];
    if (file && file.type === "image/gif") {
        await uploadGif(file);
    } else {
        toast.error("请上传 GIF 格式文件");
    }
}

async function uploadGif(file: File) {
    if (!uploadGifName.value.trim()) {
        toast.error("请先输入 GIF 名称");
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        toast.error("文件大小不能超过 5MB");
        return;
    }

    uploadingGif.value = true;
    try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("name", uploadGifName.value.trim());
        formData.append("category", uploadGifCategory.value);

        const res = await $fetch("/api/stickers/upload", {
            method: "POST",
            body: formData
        });

        if (res?.success) {
            toast.success("上传成功");
            uploadGifName.value = "";
            await loadAllStickers();
        }
    } catch (e: any) {
        toast.error(e?.data?.error?.message || "上传失败");
    } finally {
        uploadingGif.value = false;
    }
}

// 壁纸上传
function triggerWallpaperUpload() {
    wallpaperInputRef.value?.click();
}

async function handleWallpaperFileChange(e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) await uploadWallpaper(file);
    input.value = "";
}

async function handleWallpaperDrop(e: DragEvent) {
    wallpaperDragover.value = false;
    const file = e.dataTransfer?.files[0];
    if (file && ["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        await uploadWallpaper(file);
    } else {
        toast.error("请上传 JPG/PNG/WebP 格式图片");
    }
}

async function uploadWallpaper(file: File) {
    if (file.size > 10 * 1024 * 1024) {
        toast.error("文件大小不能超过 10MB");
        return;
    }

    uploadingWallpaper.value = true;
    try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await $fetch("/api/wallpapers/upload", {
            method: "POST",
            body: formData
        });

        if (res?.success) {
            toast.success("上传成功");
            await loadWallpapers();
        }
    } catch (e: any) {
        toast.error(e?.data?.error?.message || "上传失败");
    } finally {
        uploadingWallpaper.value = false;
    }
}

// 删除
function deleteSticker(gif: GifFile) {
    deleteTarget.value = { type: "gif", data: gif };
    showDeleteConfirm.value = true;
}

function deleteWallpaper(path: string) {
    deleteTarget.value = { type: "wallpaper", data: path };
    showDeleteConfirm.value = true;
}

async function confirmDelete() {
    if (!deleteTarget.value) return;

    try {
        if (deleteTarget.value.type === "gif") {
            const gif = deleteTarget.value.data as GifFile;
            await $fetch(
                `/api/stickers/${encodeURIComponent(gif.name)}?category=${gif.category}`,
                {
                    method: "DELETE"
                }
            );
            toast.success("删除成功");
            await loadAllStickers();
        } else {
            const filename = deleteTarget.value.data.split("/").pop();
            await $fetch(`/api/wallpapers/${encodeURIComponent(filename)}`, {
                method: "DELETE"
            });
            toast.success("删除成功");
            await loadWallpapers();
        }
    } catch (e: any) {
        toast.error(e?.data?.error?.message || "删除失败");
    }

    deleteTarget.value = null;
}

// 监听弹窗打开
watch(showGifManager, (val) => {
    if (val) {
        loadAllStickers();
    }
});

watch(showWallpaperManager, (val) => {
    if (val) {
        loadWallpapers();
    }
});

// 初始化
onMounted(() => {
    loadAllStickers();
});
</script>

<style scoped>

/* 设置网格布局 */
.settings-grid {
    display: grid;
    gap: 1.5rem;
    grid-template-columns: 1fr;
}

/* 平板端双列 */
@media (min-width: 768px) {
    .settings-grid {
        grid-template-columns: repeat(2, 1fr);
    }
}

/* 电脑端三列 */
@media (min-width: 1200px) {
    .settings-grid {
        grid-template-columns: repeat(3, 1fr);
    }
}

.settings-card {
    height: fit-content;
}

/* 宽卡片（甜蜜话语、GIF设置等）跨越整行或两列 */
.settings-card-wide {
    grid-column: 1 / -1;
}

@media (min-width: 1200px) {
    .settings-card-wide {
        grid-column: span 2;
    }
}

.logout-section {
    margin-top: 1.5rem;
    max-width: 400px;
    margin-left: auto;
    margin-right: auto;
}

.section-header {
    @apply -mt-2 -ml-2;
}

/* 头像 */
.avatar-wrapper {
    @apply relative;
}

.avatar-img {
    @apply w-16 h-16 rounded-full border-pink-200 object-cover;
    border-width: 3px;
}

.avatar-edit {
    @apply absolute -bottom-1 -right-1 w-7 h-7 rounded-full flex items-center justify-center text-sm;
    background: var(--sticker-pink);
    border: 2px solid white;
}

/* 选项 */
.avatar-option,
.gif-option {
    @apply p-2 rounded-xl transition-all duration-200;
    background: var(--sticker-blue);
    border: 2px solid transparent;
}

.avatar-option:hover,
.gif-option:hover {
    transform: scale(1.05);
}

.avatar-option.selected,
.gif-option.selected {
    border-color: var(--tape-pink);
    background: var(--sticker-pink);
}

/* GIF 贴纸设置网格 */
.gif-settings-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
    margin-top: 1rem;
}

@media (min-width: 640px) {
    .gif-settings-grid {
        grid-template-columns: repeat(3, 1fr);
    }
}

.gif-setting-item {
    @apply flex flex-col rounded-xl p-3;
    background: rgba(255, 255, 255, 0.5);
}

.gif-preview-box {
    @apply flex items-center justify-center rounded-lg mb-2;
    height: 80px;
    background: rgba(255, 255, 255, 0.5);
}

.btn-icon {
    padding: 0.5rem;
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.5);
    border: none;
    cursor: pointer;
    transition: all 0.2s;
}

.btn-icon:hover {
    background: rgba(255, 255, 255, 0.8);
}

.gif-preview-img {
    @apply max-w-full max-h-full object-contain;
    height: 70px;
}

.gif-label {
    @apply text-xs text-center mb-2 truncate;
    color: var(--text-secondary);
}

.btn-sm {
    @apply text-sm py-1.5 px-3;
}

/* 甜蜜话语列表 */
.sweet-words-list {
    max-height: 400px;
    overflow-y: auto;
    padding-right: 4px;
    margin-right: -4px;
}

.sweet-words-list::-webkit-scrollbar {
    width: 6px;
}

.sweet-words-list::-webkit-scrollbar-track {
    background: rgba(0, 0, 0, 0.05);
    border-radius: 3px;
}

.sweet-words-list::-webkit-scrollbar-thumb {
    background: var(--sticker-pink);
    border-radius: 3px;
}

.sweet-words-list::-webkit-scrollbar-thumb:hover {
    background: var(--tape-pink);
}

.sweet-word-item {
    @apply flex gap-2 items-center py-1.5;
    border-bottom: 1px dashed rgba(0, 0, 0, 0.05);
}

.sweet-word-item:last-child {
    border-bottom: none;
}

.word-index {
    @apply w-8 h-8 flex items-center justify-center text-xs rounded-full flex-shrink-0;
    background: var(--sticker-mint);
    color: #2d5016;
}

/* 上传区域 */
.upload-section {
    @apply p-3 rounded-lg;
    background: var(--sticker-blue);
}

.upload-area {
    @apply p-6 rounded-lg text-center cursor-pointer transition-all border-2 border-dashed;
    border-color: rgba(0, 0, 0, 0.1);
    background: rgba(255, 255, 255, 0.5);
}

.upload-area:hover {
    border-color: var(--tape-pink);
    background: rgba(255, 255, 255, 0.8);
}

.upload-area.is-dragover {
    border-color: var(--tape-pink);
    background: var(--sticker-pink);
}

/* GIF 管理网格 */
.gif-manager-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: 1rem;
    max-height: 400px;
    overflow-y: auto;
    padding: 0.5rem;
}

.gif-manager-item {
    @apply relative rounded-lg overflow-hidden;
    background: var(--sticker-blue);
}

.gif-preview {
    @apply w-full aspect-square object-contain p-2;
}

.gif-info {
    @apply p-2 text-center;
    background: rgba(255, 255, 255, 0.8);
}

.gif-name {
    @apply block text-xs font-medium truncate;
}

.gif-category {
    @apply block text-xs opacity-50;
}

.gif-delete {
    @apply absolute top-1 right-1 w-6 h-6 rounded-full flex items-center justify-center text-xs opacity-0 transition-opacity;
    background: rgba(255, 255, 255, 0.9);
}

.gif-manager-item:hover .gif-delete {
    @apply opacity-100;
}

.gif-delete:hover {
    background: #ffe5e5;
}

/* 壁纸网格 */
.wallpaper-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 1rem;
    max-height: 400px;
    overflow-y: auto;
    padding: 0.5rem;
}

.wallpaper-item {
    @apply relative rounded-lg overflow-hidden;
}

.wallpaper-preview {
    @apply w-full aspect-square object-cover;
}

.wallpaper-delete {
    @apply absolute top-1 right-1 w-6 h-6 rounded-full flex items-center justify-center text-xs opacity-0 transition-opacity;
    background: rgba(255, 255, 255, 0.9);
}

.wallpaper-item:hover .wallpaper-delete {
    @apply opacity-100;
}

.wallpaper-delete:hover {
    background: #ffe5e5;
}

/* 常用食材编辑 */
.common-ingredients-edit {
    @apply flex flex-wrap gap-2 items-start;
}

.ingredient-tag-edit {
    @apply flex items-center gap-1 px-2 py-1 rounded-full text-sm;
    background: var(--sticker-mint);
}

.ingredient-tag-edit .remove-btn {
    @apply w-4 h-4 rounded-full flex items-center justify-center text-xs cursor-pointer;
    background: rgba(255, 255, 255, 0.6);
}

.ingredient-tag-edit .remove-btn:hover {
    background: #ffe5e5;
    color: #f44;
}

.add-ingredient-form {
    @apply flex gap-2 items-center w-full mt-2;
}

.add-ingredient-form .input-sticker {
    @apply flex-1;
    max-width: 200px;
}

.btn-sm {
    @apply px-3 py-1.5 text-sm;
}
</style>
