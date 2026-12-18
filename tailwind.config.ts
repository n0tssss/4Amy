import type { Config } from "tailwindcss";

export default {
    content: [
        "./components/**/*.{js,vue,ts}",
        "./layouts/**/*.vue",
        "./pages/**/*.vue",
        "./plugins/**/*.{js,ts}",
        "./composables/**/*.{js,ts}",
        "./app.vue",
        "./error.vue",
        "./nuxt.config.ts"
    ],
    theme: {
        extend: {
            colors: {
                // 主色调 - 奶茶色系（呼应小金毛）
                primary: {
                    DEFAULT: "#E8D4B8",
                    light: "#F5EBE0",
                    dark: "#D4B896"
                },
                // 辅助色 - 白色系（呼应小白）
                secondary: {
                    DEFAULT: "#FFFFFF",
                    soft: "#FFF9F5"
                },
                // 强调色 - 爱心粉
                accent: {
                    DEFAULT: "#FFB5BA",
                    light: "#FFD4D8",
                    coral: "#FF8A8A",
                    dark: "#E87070"
                },
                // 功能色
                success: "#A8D8A8",
                warning: "#FFE4A0",
                error: "#FFB5B5",
                info: "#B5D8FF",
                // 中性色
                text: {
                    primary: "#5D4E37",
                    secondary: "#8B7355",
                    light: "#B8A080"
                },
                // 背景色
                bg: {
                    DEFAULT: "#FFF9F5",
                    card: "rgba(255, 255, 255, 0.9)"
                },
                // 边框色
                border: "#E8D4B8"
            },
            fontFamily: {
                cute: [
                    "ZCOOL KuaiLe",
                    "PingFang SC",
                    "Microsoft YaHei",
                    "sans-serif"
                ],
                sans: [
                    "Quicksand",
                    "PingFang SC",
                    "Microsoft YaHei",
                    "sans-serif"
                ]
            },
            borderRadius: {
                cute: "20px",
                pill: "50px"
            },
            boxShadow: {
                cute: "0 4px 0 #E8D4B8, 0 8px 20px rgba(0,0,0,0.1)",
                "cute-hover": "0 6px 0 #E8D4B8, 0 10px 25px rgba(0,0,0,0.15)",
                "cute-active": "0 2px 0 #E8D4B8, 0 4px 10px rgba(0,0,0,0.1)",
                btn: "0 4px 0 #E87070",
                "btn-hover": "0 6px 0 #E87070",
                "btn-active": "0 2px 0 #E87070",
                note: "2px 2px 8px rgba(0,0,0,0.1)"
            },
            animation: {
                float: "float 3s ease-in-out infinite",
                "bounce-slow": "bounce 2s ease-in-out infinite",
                wiggle: "wiggle 0.5s ease-in-out infinite",
                "fade-in": "fadeIn 0.3s ease-out",
                "slide-up": "slideUp 0.4s ease-out",
                "scale-in": "scaleIn 0.3s ease-out",
                "heart-beat": "heartBeat 1.5s ease-in-out infinite"
            },
            keyframes: {
                float: {
                    "0%, 100%": { transform: "translateY(0)" },
                    "50%": { transform: "translateY(-10px)" }
                },
                wiggle: {
                    "0%, 100%": { transform: "rotate(-3deg)" },
                    "50%": { transform: "rotate(3deg)" }
                },
                fadeIn: {
                    "0%": { opacity: "0" },
                    "100%": { opacity: "1" }
                },
                slideUp: {
                    "0%": { opacity: "0", transform: "translateY(20px)" },
                    "100%": { opacity: "1", transform: "translateY(0)" }
                },
                scaleIn: {
                    "0%": { opacity: "0", transform: "scale(0.9)" },
                    "100%": { opacity: "1", transform: "scale(1)" }
                },
                heartBeat: {
                    "0%, 100%": { transform: "scale(1)" },
                    "25%": { transform: "scale(1.1)" },
                    "50%": { transform: "scale(1)" },
                    "75%": { transform: "scale(1.1)" }
                }
            }
        }
    },
    plugins: []
} satisfies Config;
