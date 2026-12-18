/**
 * SEO 配置 composable
 * 统一管理页面标题和关键词
 * 从数据库设置中读取配置，支持动态修改
 */

interface SeoOptions {
  /** 页面标题（会自动拼接网站名） */
  title?: string
  /** 页面描述（留空则使用全局配置） */
  description?: string
  /** 页面特定关键词（会与全局关键词合并） */
  keywords?: string[]
}

/**
 * 设置页面 SEO
 * @param options SEO 配置选项
 */
export function useSeo(options: SeoOptions = {}) {
  const { settings } = useSettings()
  const { title, description, keywords = [] } = options

  // 从设置中获取网站名称（使用 computed 保持响应式）
  const siteName = computed(() => settings.value.site_title || '小金毛与小白')
  const siteShortName = computed(() => settings.value.site_short_name || settings.value.site_title || '小金毛与小白')

  // 从设置中获取全局 SEO 配置
  const globalDescription = computed(() => 
    settings.value.seo_description || '小金毛与小白的专属小窝，记录我们的甜蜜日常'
  )
  const globalKeywords = computed(() => 
    settings.value.seo_keywords || '4amy,小金毛,小白,线条小狗,情侣,博客,小本本,恋爱'
  )
  const themeColor = computed(() => 
    settings.value.seo_theme_color || '#fce7f3'
  )

  // 拼接标题（全部使用 computed）
  const pageTitle = computed(() => 
    title ? `${title} | ${siteShortName.value}` : siteName.value
  )

  // 页面描述（全部使用 computed）
  const pageDescription = computed(() => 
    description || globalDescription.value
  )

  // 合并关键词
  const allKeywords = computed(() => 
    keywords.length > 0
      ? `${keywords.join(',')},${globalKeywords.value}`
      : globalKeywords.value
  )

  // 设置 head - 所有动态值使用 computed
  useHead({
    title: pageTitle,
    meta: [
      {
        name: 'description',
        content: pageDescription
      },
      {
        name: 'keywords',
        content: allKeywords
      },
      {
        name: 'theme-color',
        content: themeColor
      }
    ]
  })
}
