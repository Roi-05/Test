import { create } from 'zustand'
import { notificationsApi, Notification } from '../api/notifications'

type State = {
  items: Notification[]
  unread: number
  source?: EventSource
  load: () => Promise<void>
  markAllRead: () => Promise<void>
  connect: () => void
  disconnect: () => void
}

export const useNotificationsStore = create<State>((set, get) => ({
  items: [],
  unread: 0,
  async load() {
    const items = await notificationsApi.list()
    set({ items, unread: items.filter(i => !i.read).length })
  },
  async markAllRead() {
    await notificationsApi.markAllRead()
    set(state => ({ items: state.items.map(i => ({ ...i, read: true })), unread: 0 }))
  },
  connect() {
    if (get().source) return
    const source = notificationsApi.connectSSE((evt) => {
      if (!evt) return
      // For now, just bump unread and prepend a synthetic item if possible
      set(state => ({ unread: state.unread + 1 }))
    })
    set({ source })
  },
  disconnect() {
    get().source?.close()
    set({ source: undefined })
  },
}))


