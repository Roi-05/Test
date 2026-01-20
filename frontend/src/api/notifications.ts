import { apiClient } from './client'

export type Notification = {
  id: string
  title: string
  message: string
  type: string
  read: boolean
  createdAt: string
}

export const notificationsApi = {
  async list(): Promise<Notification[]> {
    return apiClient.get('/notifications')
  },
  async markAllRead(): Promise<{ message: string }> {
    return apiClient.post('/notifications/read')
  },
  connectSSE(onEvent: (event: any) => void): EventSource {
    const source = new EventSource('/api/notifications/stream')
    source.onmessage = (e) => {
      try { onEvent(JSON.parse(e.data)) } catch {}
    }
    return source
  },
}


