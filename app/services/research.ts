import type { ResearchListResponse } from '~/types/research'

export interface GetResearchParams {
  locale?: string
  category?: string
  year?: number
  limit?: number
  page?: number
}

export const researchService = {
  async getResearch(params: GetResearchParams = {}): Promise<ResearchListResponse> {
    const config = useRuntimeConfig()
    try {
      const response = await $fetch<ResearchListResponse>('/api/v1/researchs', {
        baseURL: config.public.apiBase || '',
        params: {
          locale: params.locale,
          category: params.category,
          year: params.year,
          limit: params.limit ?? 2,
          page: params.page,
        },
      })
      return response
    } catch (e) {
      console.error('Failed to fetch research data:', e)
      return { data: [] }
    }
  },
}
