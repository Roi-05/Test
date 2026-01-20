import { apiClient } from './client'

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  username: string
  password: string
}

export interface AuthResponse {
  user: {
    id: string
    email: string
    username: string
    role: 'USER' | 'MODERATOR' | 'ADMIN'
    avatar?: string
    bio?: string
    location?: string
    createdAt: string
  }
  accessToken: string
  refreshToken: string
}

export interface RefreshTokenResponse {
  accessToken: string
  refreshToken: string
}

export const authApi = {
  login: async (email: string, password: string): Promise<AuthResponse> => {
    return apiClient.post<AuthResponse>('/auth/login', { email, password })
  },

  register: async (email: string, username: string, password: string): Promise<AuthResponse> => {
    return apiClient.post<AuthResponse>('/auth/register', { email, username, password })
  },

  refreshToken: async (refreshToken: string): Promise<RefreshTokenResponse> => {
    return apiClient.post<RefreshTokenResponse>('/auth/refresh', { refreshToken })
  },

  getCurrentUser: async () => {
    return apiClient.get('/auth/me')
  },

  logout: async () => {
    return apiClient.post('/auth/logout')
  },
}
