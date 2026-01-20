import { apiClient } from './client'

export type VoteType = 'upvote' | 'downvote'

export const votesApi = {
  async get(targetType: 'problem' | 'solution', targetId: string): Promise<{ exists: boolean; type?: VoteType }> {
    return apiClient.get('/votes', { params: { targetType, targetId } })
  },
  async vote(targetType: 'problem' | 'solution', targetId: string, type: VoteType) {
    return apiClient.post('/votes', { targetType, targetId, type })
  },
  async remove(targetType: 'problem' | 'solution', targetId: string) {
    return apiClient.delete('/votes', { data: { targetType, targetId } })
  },
}


