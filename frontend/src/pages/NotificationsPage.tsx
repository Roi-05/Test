import { useEffect } from 'react'
import { useNotificationsStore } from '../stores/notificationsStore'

export default function NotificationsPage() {
  const { items, unread, load, markAllRead } = useNotificationsStore()

  useEffect(() => {
    load().catch(() => {})
  }, [])

  return (
    <div className="min-h-screen bg-secondary-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-secondary-900">Notifications</h1>
            <div className="text-sm text-secondary-600">{unread} unread</div>
          </div>
          <button className="btn btn-outline" onClick={() => markAllRead()}>Mark all read</button>
        </div>

        <div className="space-y-3">
          {items.map(n => (
            <div key={n.id} className={`card ${n.read ? '' : 'ring-1 ring-primary-200'}`}>
              <div className="card-content">
                <div className="text-sm text-secondary-500">{new Date(n.createdAt).toLocaleString()}</div>
                <div className="text-secondary-900 font-medium">{n.title}</div>
                <div className="text-secondary-700">{n.message}</div>
              </div>
            </div>
          ))}
          {items.length === 0 && (
            <div className="text-secondary-500">No notifications yet.</div>
          )}
        </div>
      </div>
    </div>
  )
}
