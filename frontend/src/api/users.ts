import { apiClient } from './client'

export type Profile = {
  id: string
  email: string
  username: string
  role: string
  avatar?: string | null
  bio?: string | null
  location?: string | null
  createdAt: string
  _count?: { problems: number; solutions: number; comments: number }
}

export const usersApi = {
  async getProfile(): Promise<Profile> {
    return apiClient.get('/users/profile')
  },
  async updateProfile(data: Partial<Pick<Profile, 'username' | 'bio' | 'location' | 'avatar'>>): Promise<Profile> {
    return apiClient.put('/users/profile', data)
  },
}


