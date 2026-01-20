import { apiClient } from './client'

export type Problem = {
  id: string
  title: string
  description: string
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED'
  location?: string
  latitude?: number
  longitude?: number
  tags: string[] | string
  images: string[] | string
  createdAt: string
  updatedAt: string
  author?: {
    id: string
    username: string
    avatar?: string | null
  }
  _count?: {
    solutions: number
    comments: number
    votes: number
  }
}

export type ProblemsListResponse = {
  problems: Problem[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

export const problemsApi = {
  async list(params?: { page?: number; limit?: number; search?: string; status?: string; tag?: string; location?: string }): Promise<ProblemsListResponse> {
    return apiClient.get('/problems', { params })
  },

  async getById(id: string): Promise<Problem> {
    return apiClient.get(`/problems/${id}`)
  },

  async create(data: {
    title: string
    description: string
    location?: string
    latitude?: number
    longitude?: number
    tags?: string[]
    images?: string[]
  }): Promise<Problem> {
    return apiClient.post('/problems', data)
  },
}


