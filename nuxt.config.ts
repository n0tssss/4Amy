// https://nuxt.com/docs/api/configuration/nuxt-config

export default defineNuxtConfig({
    devtools: { enabled: process.env.NODE_ENV === 'development' },

    // 运行时配置 - 从 .env 文件读取，打包后仍可修改
    runtimeConfig: {
        // 仅服务端可用的配置
        jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
        jwtSecret: process.env.NUXT_JWT_SECRET || '',
        // 内置账号
        goldenUsername: process.env.GOLDEN_USERNAME || '小金毛',
        goldenNickname: process.env.GOLDEN_NICKNAME || '小金毛',
        goldenPassword: '',
        goldenAvatar: process.env.GOLDEN_AVATAR || '/maltese/xiaojinmao/小金毛开心.gif',
        whiteUsername: process.env.WHITE_USERNAME || '小白',
        whiteNickname: process.env.WHITE_NICKNAME || '小白',
        whitePassword: '',
        whiteAvatar: process.env.WHITE_AVATAR || '/maltese/xiaobai/小白开心2.gif',
        // 上传配置
        uploadMaxSize: parseInt(process.env.UPLOAD_MAX_SIZE || '10485760'),
        public: {}
    },

    app: {
        // 页面转场动画 - 先离开再进入，避免布局跳动
        pageTransition: { name: "page-fade", mode: "out-in" },
        layoutTransition: false,
        head: {
            title: "小金毛与小白 | 4Amy",
            meta: [
                { charset: "utf-8" },
                {
                    name: "viewport",
                    content: "width=device-width, initial-scale=1"
                },
                {
                    name: "description",
                    content: "小金毛与小白的专属小窝，记录我们的甜蜜日常"
                },
                {
                    name: "keywords",
                    content: "4amy,小金毛,小白,线条小狗,情侣,博客,小本本,恋爱"
                },
                { name: "color-scheme", content: "light only" },
                // 主题色（浏览器地址栏、PWA 状态栏）
                { name: "theme-color", content: "#fce7f3" },
                // 全屏模式（PWA）
                { name: "mobile-web-app-capable", content: "yes" },
                // iOS Safari 全屏模式（兼容旧版）
                { name: "apple-mobile-web-app-capable", content: "yes" },
                { name: "apple-mobile-web-app-status-bar-style", content: "default" },
                { name: "apple-mobile-web-app-title", content: "4Amy" },
                // 社交分享（Open Graph）
                { property: "og:type", content: "website" },
                { property: "og:site_name", content: "小金毛与小白 | 4Amy" },
                { property: "og:image", content: "/images/favicon.png" }
            ],
            link: [
                // Favicon
                { rel: "icon", type: "image/x-icon", href: "/images/favicon.ico" },
                { rel: "icon", type: "image/png", href: "/images/favicon.png" },
                // Apple Touch Icon（iOS 添加到主屏幕时显示）
                { rel: "apple-touch-icon", sizes: "180x180", href: "/images/favicon.png" }
            ]
        }
    },

    modules: ["@nuxtjs/tailwindcss", "@vueuse/nuxt", "@vite-pwa/nuxt"],

    // PWA 配置
    pwa: {
        registerType: 'autoUpdate',
        manifest: {
            name: '4Amy - 情侣小站',
            short_name: '4Amy',
            description: '属于我们的专属小窝，记录甜蜜日常',
            theme_color: '#fce7f3',
            background_color: '#fff1f2',
            display: 'standalone',
            orientation: 'portrait',
            start_url: '/',
            scope: '/',
            icons: [
                {
                    src: '/images/favicon.png',
                    sizes: '180x180',
                    type: 'image/png'
                },
                {
                    src: '/images/favicon.png',
                    sizes: '192x192',
                    type: 'image/png'
                },
                {
                    src: '/images/favicon.png',
                    sizes: '512x512',
                    type: 'image/png'
                },
                {
                    src: '/images/favicon.png',
                    sizes: '512x512',
                    type: 'image/png',
                    purpose: 'maskable'
                }
            ]
        },
        workbox: {
            // SSR 模式不使用 navigateFallback（页面是动态生成的）
            // navigateFallback: '/',
            // 缓存静态资源（排除大文件目录和动态页面）
            globPatterns: ['**/*.{js,css,png,gif,svg,ico,webp,woff,woff2}'],
            // 排除壁纸目录（文件太大，不适合预缓存）
            globIgnores: ['**/wallpaper/**', '**/server/**', '**/*.html'],
            // 增加单文件大小限制到 5MB
            maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
            // 运行时缓存策略
            runtimeCaching: [
                {
                    // 页面导航 - 网络优先（SSR 页面）
                    urlPattern: ({ request }) => request.mode === 'navigate',
                    handler: 'NetworkFirst',
                    options: {
                        cacheName: 'pages-cache',
                        expiration: {
                            maxEntries: 50,
                            maxAgeSeconds: 60 * 60 * 24 // 1天
                        },
                        networkTimeoutSeconds: 3
                    }
                },
                {
                    // API 请求 - 网络优先
                    urlPattern: /^https?:\/\/.*\/api\/.*/i,
                    handler: 'NetworkFirst',
                    options: {
                        cacheName: 'api-cache',
                        expiration: {
                            maxEntries: 100,
                            maxAgeSeconds: 60 * 60 // 1小时
                        }
                    }
                },
                {
                    // 图片 - 缓存优先
                    urlPattern: /\.(?:png|jpg|jpeg|gif|svg|webp)$/i,
                    handler: 'CacheFirst',
                    options: {
                        cacheName: 'image-cache',
                        expiration: {
                            maxEntries: 200,
                            maxAgeSeconds: 60 * 60 * 24 * 30 // 30天
                        }
                    }
                }
            ]
        },
        // 开发环境也启用（方便测试）
        devOptions: {
            enabled: true,
            type: 'module'
        }
    },

    // Tailwind CSS 配置
    tailwindcss: {
        configPath: "tailwind.config.ts"
    },

    // 组件配置：取消子目录前缀
    components: [
        {
            path: "~/components",
            pathPrefix: false
        }
    ],

    css: ["~/assets/css/main.css"],

    // Nitro 配置
    nitro: {
        preset: 'node-server',
        // 串联服务端插件与初始化逻辑，保持既有构建方式
        inlineDynamicImports: true
    },

    // 开发服务器配置
    devServer: {
        port: parseInt(process.env.PORT || '3011'),
        host: process.env.HOST || '127.0.0.1'
    },

    compatibilityDate: "2024-01-01"
});
