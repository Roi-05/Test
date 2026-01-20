import { apiClient } from './client'

export type Solution = {
  id: string
  title: string
  description: string
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED'
  images: string[] | string
  createdAt: string
  updatedAt: string
  author?: { id: string; username: string; avatar?: string | null }
  problemId: string
}

export const solutionsApi = {
  async create(data: { problemId: string; title: string; description: string; images?: string[] }): Promise<Solution> {
    return apiClient.post('/solutions', data)
  },
}


