/**
 * EXIF 数据读取工具
 * 使用 exifr 库读取照片的 EXIF 信息
 */

import exifr from 'exifr'
import type { PhotoExif } from '~/types'

/**
 * 从图片文件读取 EXIF 数据
 * @param file 图片文件 (File 或 Blob)
 * @returns EXIF 数据
 */
export async function readExif(file: File | Blob): Promise<PhotoExif> {
  try {
    const tags = await exifr.parse(file, {
      pick: [
        'Make',           // 相机品牌
        'Model',          // 相机型号
        'LensModel',      // 镜头型号
        'FNumber',        // 光圈
        'ExposureTime',   // 快门速度
        'ISO',            // ISO
        'ISOSpeedRatings',// ISO (备用字段)
        'FocalLength',    // 焦距
        'FocalLengthIn35mmFormat', // 35mm 等效焦距
        'DateTimeOriginal', // 拍摄时间
        'CreateDate',     // 创建时间
      ]
    })

    if (!tags) {
      return {}
    }

    const result: PhotoExif = {}

    // 相机品牌和型号
    if (tags.Make) {
      result.cameraMake = tags.Make
    }
    if (tags.Model) {
      result.cameraModel = tags.Model
    }

    // 镜头型号
    if (tags.LensModel) {
      result.lensModel = tags.LensModel
    }

    // 光圈
    if (tags.FNumber) {
      result.aperture = tags.FNumber
    }

    // 快门速度 - 转换为分数形式
    if (tags.ExposureTime) {
      result.shutterSpeed = formatShutterSpeed(tags.ExposureTime)
    }

    // ISO
    if (tags.ISO || tags.ISOSpeedRatings) {
      result.iso = tags.ISO || tags.ISOSpeedRatings
    }

    // 焦距
    if (tags.FocalLength) {
      const focal = tags.FocalLength
      const focal35 = tags.FocalLengthIn35mmFormat
      if (focal35 && focal35 !== focal) {
        result.focalLength = `${focal}mm (${focal35}mm)`
      } else {
        result.focalLength = `${focal}mm`
      }
    }

    // 拍摄时间
    const dateTime = tags.DateTimeOriginal || tags.CreateDate
    if (dateTime) {
      if (dateTime instanceof Date) {
        result.takenAt = dateTime.toISOString()
      } else if (typeof dateTime === 'string') {
        // 尝试解析字符串格式的时间
        const parsed = new Date(dateTime)
        if (!isNaN(parsed.getTime())) {
          result.takenAt = parsed.toISOString()
        }
      }
    }

    return result
  } catch (error) {
    console.warn('读取 EXIF 数据失败:', error)
    return {}
  }
}

/**
 * 格式化快门速度
 * 将小数转换为分数形式，如 0.004 -> "1/250"
 */
function formatShutterSpeed(seconds: number): string {
  if (seconds >= 1) {
    // 1秒及以上直接显示
    return `${seconds}s`
  }
  // 转换为分数
  const denominator = Math.round(1 / seconds)
  return `1/${denominator}`
}

/**
 * 格式化光圈值
 * @param aperture 光圈值
 * @returns 格式化后的字符串，如 "f/2.8"
 */
export function formatAperture(aperture: number | null | undefined): string {
  if (!aperture) return ''
  return `f/${aperture}`
}

/**
 * 格式化 ISO
 */
export function formatISO(iso: number | null | undefined): string {
  if (!iso) return ''
  return `ISO ${iso}`
}

/**
 * 获取相机信息摘要
 */
export function getCameraSummary(photo: {
  cameraMake?: string | null
  cameraModel?: string | null
  lensModel?: string | null
}): string {
  const parts: string[] = []
  
  if (photo.cameraModel) {
    // 如果型号中已包含品牌，就不重复显示
    if (photo.cameraMake && !photo.cameraModel.includes(photo.cameraMake)) {
      parts.push(`${photo.cameraMake} ${photo.cameraModel}`)
    } else {
      parts.push(photo.cameraModel)
    }
  } else if (photo.cameraMake) {
    parts.push(photo.cameraMake)
  }
  
  return parts.join(' ')
}

/**
 * 获取拍摄参数摘要
 */
export function getExposureSummary(photo: {
  aperture?: number | null
  shutterSpeed?: string | null
  iso?: number | null
  focalLength?: string | null
}): string {
  const parts: string[] = []
  
  if (photo.focalLength) {
    parts.push(photo.focalLength)
  }
  if (photo.aperture) {
    parts.push(formatAperture(photo.aperture))
  }
  if (photo.shutterSpeed) {
    parts.push(photo.shutterSpeed)
  }
  if (photo.iso) {
    parts.push(formatISO(photo.iso))
  }
  
  return parts.join('  ')
}
