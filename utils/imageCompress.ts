/**
 * 图片压缩工具 - 使用 Compressor.js
 */
import Compressor from "compressorjs";

export interface CompressOptions {
    maxWidth?: number;
    maxHeight?: number;
    quality?: number;
}

const defaultOptions: CompressOptions = {
    maxWidth: 1920,
    maxHeight: 1920,
    quality: 0.8
};

/**
 * 压缩单张图片
 */
export function compressImage(
    file: File,
    options: CompressOptions = {}
): Promise<File> {
    const opts = { ...defaultOptions, ...options };

    // GIF 不压缩
    if (file.type === "image/gif") {
        console.log(`[压缩] ${file.name} 是 GIF，跳过`);
        return Promise.resolve(file);
    }

    // 小于 500KB 不压缩
    if (file.size < 500 * 1024) {
        console.log(`[压缩] ${file.name} 小于 500KB，跳过`);
        return Promise.resolve(file);
    }

    const originalSize = file.size;
    const startTime = Date.now();
    console.log(`[压缩] 开始 ${file.name}，大小: ${formatSize(originalSize)}`);

    return new Promise((resolve) => {
        new Compressor(file, {
            maxWidth: opts.maxWidth,
            maxHeight: opts.maxHeight,
            quality: opts.quality,
            mimeType: "image/jpeg",
            convertSize: 0, // 始终转为 JPEG
            success(result) {
                const duration = ((Date.now() - startTime) / 1000).toFixed(1);
                const ratio = ((1 - result.size / originalSize) * 100).toFixed(
                    1
                );
                console.log(
                    `[压缩] ${file.name} 完成: ${formatSize(originalSize)} → ${formatSize(result.size)} (减少 ${ratio}%, ${duration}s)`
                );

                // 压缩后更大则返回原文件
                if (result.size >= originalSize) {
                    resolve(file);
                    return;
                }

                const newName = file.name.replace(/\.[^.]+$/, ".jpg");
                resolve(new File([result], newName, { type: "image/jpeg" }));
            },
            error() {
                console.log(`[压缩] ${file.name} 失败，使用原文件`);
                resolve(file);
            }
        });
    });
}

/**
 * 批量压缩（并行）
 */
export function compressImages(
    files: File[],
    options: CompressOptions = {}
): Promise<File[]> {
    return Promise.all(files.map((f) => compressImage(f, options)));
}

function formatSize(bytes: number): string {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}
