#!/usr/bin/env node
/**
 * 4Amy 启动脚本
 * 
 * 在启动 Nitro 服务器之前加载 .env 文件
 * 确保 PORT 等环境变量能正确生效
 */

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { randomBytes } = require('crypto');

// 加载 .env 文件（支持多行值）
function loadEnvFile() {
    const possiblePaths = [
        path.resolve(process.cwd(), '.env'),
        path.resolve(__dirname, '.env'),
    ];

    for (const envPath of possiblePaths) {
        if (fs.existsSync(envPath)) {
            try {
                const content = fs.readFileSync(envPath, 'utf-8');
                const lines = content.split('\n');
                
                let currentKey = null;
                let currentValue = '';
                let inMultiline = false;
                
                for (const line of lines) {
                    // 如果在多行值中
                    if (inMultiline) {
                        currentValue += '\n' + line;
                        // 检查是否结束（以引号结尾）
                        if (line.trimEnd().endsWith('"') || line.trimEnd().endsWith("'")) {
                            // 移除首尾引号
                            currentValue = currentValue.slice(1, -1);
                            // 处理转义的换行符
                            currentValue = currentValue.replace(/\\n/g, '\n');
                            if (!process.env[currentKey]) {
                                process.env[currentKey] = currentValue;
                            }
                            inMultiline = false;
                            currentKey = null;
                            currentValue = '';
                        }
                        continue;
                    }
                    
                    const trimmed = line.trim();
                    if (!trimmed || trimmed.startsWith('#')) continue;
                    
                    const match = trimmed.match(/^([^=]+)=(.*)$/);
                    if (match) {
                        const key = match[1].trim();
                        let value = match[2].trim();
                        
                        // 检查是否是多行值的开始（以引号开头但不以引号结尾）
                        if ((value.startsWith('"') && !value.endsWith('"')) ||
                            (value.startsWith("'") && !value.endsWith("'"))) {
                            currentKey = key;
                            currentValue = value;
                            inMultiline = true;
                            continue;
                        }
                        
                        // 单行值：移除引号
                        if ((value.startsWith('"') && value.endsWith('"')) ||
                            (value.startsWith("'") && value.endsWith("'"))) {
                            value = value.slice(1, -1);
                        }
                        // 处理转义的换行符
                        value = value.replace(/\\n/g, '\n');
                        
                        if (!process.env[key]) {
                            process.env[key] = value;
                        }
                    }
                }
                console.log(`📄 已加载配置文件: ${envPath}`);
                return true;
            } catch (e) {
                // 忽略
            }
        }
    }
    return false;
}

/**
 * 将常用环境变量映射到 Nuxt 期望的 NUXT_ 前缀格式
 * Nuxt runtimeConfig 在运行时使用 NUXT_ 前缀的环境变量覆盖配置
 */
function mapEnvToNuxt() {
    const mappings = {
        'JWT_EXPIRES_IN': 'NUXT_JWT_EXPIRES_IN',
        'UPLOAD_MAX_SIZE': 'NUXT_UPLOAD_MAX_SIZE'
    };

    for (const [from, to] of Object.entries(mappings)) {
        if (process.env[from] && !process.env[to]) {
            process.env[to] = process.env[from];
        }
    }
}

// 主函数
function main() {
    // 加载 .env
    loadEnvFile();

    // 映射环境变量到 Nuxt 格式
    mapEnvToNuxt();

    const serverPath = path.resolve(__dirname, '.output/server/index.mjs');
    
    if (!fs.existsSync(serverPath)) {
        console.error('❌ 找不到服务器文件，请确保已运行 npm run build');
        process.exit(1);
    }

    // 启动后默认只监听本机。NITRO_ 是当前 Nitro 版本的构建产物读取前缀。
    const options = { ...process.env, HOST: process.env.HOST || '127.0.0.1' };
    // SSR renders dates and greetings; keep the server's default timezone aligned
    // with the intended audience (browser in China) unless TZ is set explicitly.
    options.TZ ||= 'Asia/Shanghai';
    options.NITRO_JWT_SECRET ||= options.JWT_SECRET;
    options.NITRO_GOLDEN_PASSWORD ||= options.GOLDEN_PASSWORD;
    options.NITRO_WHITE_PASSWORD ||= options.WHITE_PASSWORD;
    if (!/^[\x21-\x7e]{32,}$/.test(options.NITRO_JWT_SECRET || '') || /your-|replace|change-me|placeholder/i.test(options.NITRO_JWT_SECRET)) {
        console.error('请设置至少 32 字符的随机 JWT_SECRET；可复制 .env.example 为 .env 后运行 npm run config:generate。');
        process.exit(1);
    }
    const initialPath = path.resolve(__dirname, 'data', 'app.db');
    if (!fs.existsSync(initialPath)) {
        for (const name of ['GOLDEN_PASSWORD', 'WHITE_PASSWORD']) {
            if (!/^[\x21-\x7e]{10,128}$/.test(options['NITRO_' + name] || '')) {
                console.error(`首次启动需要设置 ${name}，10–128 字符且不含空格。详见 .env.example。`);
                process.exit(1);
            }
        }
    }
    console.log(`4Amy 将监听 ${options.HOST}:${options.PORT || 3000}`);
    const server = spawn(process.execPath, [serverPath], {
        stdio: 'inherit',
        env: options
    });

    server.on('error', (err) => {
        console.error('启动失败:', err.message);
        process.exit(1);
    });

    server.on('exit', (code) => {
        process.exit(code || 0);
    });
}

main();
