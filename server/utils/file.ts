/**
 * 文件操作工具函数
 */

import { existsSync, unlinkSync } from 'fs'
import { join } from 'path'

/**
 * 删除上传的文件
 * @param url 文件的 URL 路径（如 /uploads/photos/202601/xxx.jpg）
 * @returns 是否删除成功
 */
export function deleteUploadedFile(url: string | null | undefined): boolean {
    if (!url) return false
    
    // 只处理 /uploads/ 开头的路径
    if (!url.startsWith('/uploads/')) {
        return false
    }
    
    try {
        // 构建完整的文件路径
        const filePath = join(process.cwd(), url)
        
        if (existsSync(filePath)) {
            unlinkSync(filePath)
            console.log(`[文件删除] 成功: ${url}`)
            return true
        } else {
            console.log(`[文件删除] 文件不存在: ${url}`)
            return false
        }
    } catch (error) {
        console.error(`[文件删除] 失败: ${url}`, error)
        return false
    }
}

/**
 * 批量删除上传的文件
 * @param urls 文件 URL 数组
 * @returns 删除成功的数量
 */
export function deleteUploadedFiles(urls: (string | null | undefined)[]): number {
    let count = 0
    for (const url of urls) {
        if (deleteUploadedFile(url)) {
            count++
        }
    }
    return count
}
