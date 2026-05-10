import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  Wrench, Clock, CheckCircle, AlertTriangle,
  Package, Bell, ChevronRight, User
} from 'lucide-react'
import { repairsAPI, notificationsAPI } from '../../services/api'
import useAuthStore from '../../store/authStore'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import '../../styles/Dashboard.css'

const STATUS_COLORS = {
  pending:     'status-pending',
  assigned:    'status-pending',
  in_progress: 'status-in-progress',
  on_hold:     'status-awaiting-parts',
  completed:   'status-completed',
  cancelled:   'status-cancelled',
  disputed:    'status-cancelled',
}

const STATUS_OPTIONS = ['in_progress', 'on_hold', 'completed']

const TechnicianDashboard = () => {
  const user = useAuthStore((s) => s.user)
  const qc = useQueryClient()
  const [updatingId, setUpdatingId] = useState(null)

  const { data: repairs = [], isLoading } = useQuery({
    queryKey: ['technician-repairs'],
    queryFn: () => repairsAPI.list().then((r) => {
      const d = r.data
      return Array.isArray(d) ? d : (d.results ?? [])
    }),
  })

  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications-unread'],
    queryFn: () => notificationsAPI.list({ unread: true }).then((r) => {
      const d = r.data
      return Array.isArray(d) ? d : (d.results ?? [])
    }),
  })

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => repairsAPI.updateStatus(id, { status }),
    onSuccess: () => {
      qc.invalidateQueries(['technician-repairs'])
      toast.success('Status updated')
      setUpdatingId(null)
    },
    onError: () => toast.error('Failed to update status'),
  })

  const active   = repairs.filter(r => ['assigned', 'in_progress', 'on_hold'].includes(r.status))
  const completed = repairs.filter(r => r.status === 'completed')
  const disputed  = repairs.filter(r => r.status === 'disputed')

  const stats = [
    { label: 'Active',     value: active.length,    icon: <Wrench className="icon-md" />,       color: 'blue' },
    { label: 'Completed',  value: completed.length,  icon: <CheckCircle className="icon-md" />,  color: 'green' },
    { label: 'Disputed',   value: disputed.length,   icon: <AlertTriangle className="icon-md" />, color: 'yellow' },
    { label: 'Unread',     value: notifications.length, icon: <Bell className="icon-md" />,      color: 'yellow' },
  ]

  return (
    <div className="dashboard-container">
      <div className="container">

        {/* Header */}
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-title">
              <Wrench style={{ display: 'inline', marginRight: 8 }} />
              Technician Dashboard
            </h1>
            <p style={{ opacity: 0.6, marginTop: 4 }}>
              Welcome back, {user?.first_name || user?.username}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            {notifications.length > 0 && (
              <Link to="/notifications" className="new-repair-btn" style={{ background: 'var(--color-warning, #f59e0b)' }}>
                <Bell className="icon-sm" /> {notifications.length} new
              </Link>
            )}
            <Link to="/profile" className="new-repair-btn" style={{ background: 'var(--color-secondary, #6366f1)' }}>
              <User className="icon-sm" /> My Profile
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          {stats.map((s, i) => (
            <div key={i} className="stat-card">
              <div className="stat-content">
                <div className="stat-info">
                  <p>{s.label}</p>
                  <p className="stat-value">{s.value}</p>
                </div>
                <div className={`stat-icon-wrapper ${s.color}`}>{s.icon}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Skills */}
        {user?.skills?.length > 0 && (
          <div className="repairs-list" style={{ marginBottom: '1.5rem' }}>
            <div className="repairs-header">
              <h2 className="repairs-title">My Skills</h2>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', padding: '1rem' }}>
              {user.skills.map(skill => (
                <span key={skill} style={{
                  padding: '0.25rem 0.75rem',
                  borderRadius: 20,
                  background: 'var(--color-primary)',
                  color: 'white',
                  fontSize: '0.85rem',
                  textTransform: 'capitalize',
                }}>
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Assigned Repairs */}
        <div className="repairs-list">
          <div className="repairs-header">
            <h2 className="repairs-title">Assigned to Me</h2>
          </div>

          {isLoading ? (
            <div className="loading-state">
              <div className="loading-spinner" />
              <p className="loading-text">Loading repairs...</p>
            </div>
          ) : repairs.length === 0 ? (
            <div className="empty-state">
              <Package className="empty-icon" />
              <p className="empty-text">No repairs assigned yet</p>
            </div>
          ) : (
            <div className="repairs-items">
              {repairs.map((repair) => (
                <div key={repair.id} className="repair-item">
                  <div className="repair-content">
                    <div className="repair-main">
                      <div className="repair-icon">
                        <Wrench className="icon-sm" />
                      </div>
                      <div>
                        <h3 className="repair-title">
                          #{repair.id} — {repair.device_brand} {repair.device_model}
                          <span style={{ opacity: 0.5, fontWeight: 400, marginLeft: 6, fontSize: '0.85rem' }}>
                            ({repair.device_type})
                          </span>
                        </h3>
                        <p className="repair-description">
                          {repair.customer?.first_name} {repair.customer?.last_name}
                          {repair.customer?.phone && ` · ${repair.customer.phone}`}
                        </p>
                        <p className="repair-description">
                          {(repair.issue_description || '').substring(0, 100)}
                          {(repair.issue_description || '').length > 100 && '...'}
                        </p>
                        <p className="repair-date">
                          Created {repair.created_at ? format(new Date(repair.created_at), 'PPP') : '—'}
                        </p>
                      </div>
                    </div>

                    <div className="repair-meta" style={{ gap: '0.5rem', alignItems: 'flex-end' }}>
                      <span className={`repair-status ${STATUS_COLORS[repair.status] || 'status-pending'}`}>
                        {(repair.status || '').replace(/_/g, ' ').toUpperCase()}
                      </span>

                      {/* Quick status update */}
                      {!['completed', 'cancelled'].includes(repair.status) && (
                        <div>
                          {updatingId === repair.id ? (
                            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                              {STATUS_OPTIONS.map(s => (
                                <button
                                  key={s}
                                  onClick={() => statusMutation.mutate({ id: repair.id, status: s })}
                                  className="action-btn action-btn-primary"
                                  style={{ padding: '0.2rem 0.6rem', fontSize: '0.75rem' }}
                                >
                                  {s.replace(/_/g, ' ')}
                                </button>
                              ))}
                              <button
                                onClick={() => setUpdatingId(null)}
                                style={{ padding: '0.2rem 0.6rem', fontSize: '0.75rem', background: 'transparent', border: '1px solid var(--color-border)', borderRadius: 6, cursor: 'pointer' }}
                              >
                                cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setUpdatingId(repair.id)}
                              className="action-btn action-btn-primary"
                              style={{ fontSize: '0.8rem', padding: '0.25rem 0.75rem' }}
                            >
                              Update Status
                            </button>
                          )}
                        </div>
                      )}

                      <Link to={`/repairs/${repair.id}`} style={{ fontSize: '0.8rem', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: 2 }}>
                        View <ChevronRight style={{ width: 14, height: 14 }} />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default TechnicianDashboard
