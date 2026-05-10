import React from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import { Bell, CheckCheck, Loader } from 'lucide-react'
import { notificationsAPI } from '../services/api'
import toast from 'react-hot-toast'

const Notifications = () => {
  const qc = useQueryClient()

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationsAPI.list().then((r) => {
      const d = r.data; return Array.isArray(d) ? d : (d.results ?? [])
    }),
  })

  const markReadMutation = useMutation({
    mutationFn: notificationsAPI.markRead,
    onSuccess: () => qc.invalidateQueries(['notifications']),
  })

  const markAllMutation = useMutation({
    mutationFn: notificationsAPI.markAllRead,
    onSuccess: () => { qc.invalidateQueries(['notifications']); toast.success('All marked as read') },
  })

  return (
    <div className="dashboard-container">
      <div className="container">
        <div className="dashboard-header">
          <h1 className="dashboard-title"><Bell style={{ marginRight: 8 }} />Notifications</h1>
          {notifications.some(n => !n.is_read) && (
            <button className="new-repair-btn" onClick={() => markAllMutation.mutate()} disabled={markAllMutation.isPending}>
              <CheckCheck className="icon-sm" /> Mark All Read
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="loading-state"><Loader className="loading-spinner" /><p>Loading...</p></div>
        ) : notifications.length === 0 ? (
          <div className="empty-state">
            <Bell className="empty-icon" />
            <p className="empty-text">No notifications</p>
          </div>
        ) : (
          <div className="repairs-items">
            {notifications.map((n) => (
              <div
                key={n.id}
                className="repair-item"
                style={{ opacity: n.is_read ? 0.6 : 1, borderLeft: n.is_read ? '3px solid transparent' : '3px solid var(--color-primary)' }}
              >
                <div className="repair-content">
                  <div className="repair-main">
                    <div>
                      <h3 className="repair-title">{n.title}</h3>
                      <p className="repair-description">{n.message}</p>
                      <p className="repair-date">{n.created_at ? format(new Date(n.created_at), 'PPp') : ''}</p>
                    </div>
                  </div>
                  {!n.is_read && (
                    <button
                      className="action-btn action-btn-primary"
                      style={{ fontSize: '0.75rem', padding: '0.25rem 0.75rem' }}
                      onClick={() => markReadMutation.mutate(n.id)}
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Notifications
