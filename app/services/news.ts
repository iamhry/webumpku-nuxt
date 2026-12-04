import type { NewsResponse, NewsDetailResponse } from '~/types/news'

export type NewsListQuery = {
  page?: number
  category?: string
  tag?: string
  sdg?: string | number
  featured?: boolean | string
  headline?: boolean | string
  per_page?: number
  locale?: string
}

export const newsService = {
  async getNews(
    page: number = 1,
    options: Omit<NewsListQuery, 'page'> = {}
  ): Promise<NewsResponse | null> {
    try {
      const config = useRuntimeConfig()
      const { locale: localeRef } = useLocale()
      const locale = options.locale || localeRef.value

      return await $fetch<NewsResponse>('/api/v1/news', {
        baseURL: config.public.apiBase || '',
        query: {
          page,
          locale,
          ...(options.category ? { category: options.category } : {}),
          ...(options.tag ? { tag: options.tag } : {}),
          ...(options.sdg != null ? { sdg: options.sdg } : {}),
          ...(options.featured != null ? { featured: options.featured } : {}),
          ...(options.headline != null ? { headline: options.headline } : {}),
          ...(options.per_page != null ? { per_page: options.per_page } : {}),
        },
      })
    } catch (error) {
      console.warn('Failed to fetch news list API.', error)
      return null
    }
  },

  async getNewsBySlug(slug: string): Promise<NewsDetailResponse | null> {
    try {
      const config = useRuntimeConfig()
      const { locale: localeRef } = useLocale()
      const locale = localeRef.value

      return await $fetch<NewsDetailResponse>(`/api/v1/news/${slug}`, {
        baseURL: config.public.apiBase || '',
        query: { locale },
      })
    } catch (error: any) {
      if (error.response?.status === 404) return null
      console.warn('Failed to fetch news detail API.', error)
      return null
    }
  },

  async getLatestNews(limit: number = 5): Promise<NewsResponse | null> {
    try {
      const config = useRuntimeConfig()
      const { locale: localeRef } = useLocale()
      const locale = localeRef.value

      return await $fetch<NewsResponse>('/api/v1/news/latest', {
        baseURL: config.public.apiBase || '',
        query: { limit, locale },
      })
    } catch (error) {
      console.warn('Failed to fetch latest news API.', error)
      return null
    }
  },
}
