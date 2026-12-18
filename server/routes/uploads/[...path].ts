import { createReadStream, existsSync, statSync } from 'fs'
import { join, extname } from 'path'
import { sendStream, setHeader, createError } from 'h3'

// MIME 类型映射
const MIME_TYPES: Record<string, string> = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
}

export default defineEventHandler(async (event) => {
    // 获取请求的文件路径
    const path = event.context.params?.path
    if (!path) {
        throw createError({ statusCode: 404, message: 'File not found' })
    }

    // 构建完整的文件路径
    const filePath = join(process.cwd(), 'uploads', path)

    // 安全检查：防止路径遍历攻击
    const uploadsDir = join(process.cwd(), 'uploads')
    if (!filePath.startsWith(uploadsDir)) {
        throw createError({ statusCode: 403, message: 'Forbidden' })
    }

    // 检查文件是否存在
    if (!existsSync(filePath)) {
        throw createError({ statusCode: 404, message: 'File not found' })
    }

    // 获取文件信息
    const stat = statSync(filePath)
    if (!stat.isFile()) {
        throw createError({ statusCode: 404, message: 'File not found' })
    }

    // 设置响应头
    const ext = extname(filePath).toLowerCase()
    const contentType = MIME_TYPES[ext] || 'application/octet-stream'
    
    setHeader(event, 'Content-Type', contentType)
    setHeader(event, 'Content-Length', stat.size)
    setHeader(event, 'Cache-Control', 'public, max-age=2592000') // 30天缓存

    // 发送文件流
    return sendStream(event, createReadStream(filePath))
})
