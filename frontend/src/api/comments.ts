import { apiClient } from './client'

export type Comment = {
  id: string
  content: string
  createdAt: string
  updatedAt: string
  author?: { id: string; username: string; avatar?: string | null }
  problemId?: string
  solutionId?: string
}

export const commentsApi = {
  async create(data: { targetType: 'problem' | 'solution'; targetId: string; content: string }): Promise<Comment> {
    return apiClient.post('/comments', data)
  },

  async delete(id: string): Promise<{ message: string }> {
    return apiClient.delete(`/comments/${id}`)
  },
}


