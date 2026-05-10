import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  Users, Package, TrendingUp, DollarSign,
  Clock, CheckCircle, AlertTriangle, ChevronRight, Bell
} from 'lucide-react'
import { analyticsAPI, repairsAPI, notificationsAPI, authAPI } from '../../services/api'
import useAuthStore from '../../store/authStore'
import { format } from 'date-fns'
import '../../styles/Dashboard.css'
import { formatPrice } from '../../config/currency'

const STATUS_COLORS = {
  pending:     'status-pending',
  assigned:    'status-pending',
  in_progress: 'status-in-progress',
  on_hold:     'status-awaiting-parts',
  completed:   'status-completed',
  cancelled:   'status-cancelled',
  disputed:    'status-cancelled',
}

const ManagerDashboard = () => {
  const user = useAuthStore((s) => s.user)

  const { data: analytics } = useQuery({
    queryKey: ['analytics-overview'],
    queryFn: () => analyticsAPI.overview().then((r) => r.data),
  })

  const { data: repairs = [], isLoading: repairsLoading } = useQuery({
    queryKey: ['all-repairs'],
    queryFn: () => repairsAPI.list().then((r) => {
      const d = r.data
      return Array.isArray(d) ? d : (d.results ?? [])
    }),
  })

  const { data: technicians = [] } = useQuery({
    queryKey: ['technicians'],
    queryFn: () => authAPI.listTechnicians().then((r) => {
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

  const stats = [
    { label: 'Total Repairs',    value: analytics?.repairs?.total ?? 0,       icon: <Package className="icon-md" />,     color: 'blue' },
    { label: 'This Month',       value: analytics?.repairs?.this_month ?? 0,   icon: <TrendingUp className="icon-md" />,  color: 'blue' },
    { label: 'Pending',          value: analytics?.repairs?.pending ?? 0,      icon: <Clock className="icon-md" />,       color: 'yellow' },
    { label: 'Completed',        value: analytics?.repairs?.completed ?? 0,    icon: <CheckCircle className="icon-md" />, color: 'green' },
    { label: 'Disputed',         value: analytics?.repairs?.disputed ?? 0,     icon: <AlertTriangle className="icon-md" />, color: 'yellow' },
    { label: 'Monthly Revenue',  value: formatPrice(analytics?.revenue?.this_month ?? 0), icon: <DollarSign className="icon-md" />, color: 'green' },
    { label: 'Technicians',      value: technicians.length,                    icon: <Users className="icon-md" />,       color: 'blue' },
    { label: 'Customers',        value: analytics?.users?.customers ?? 0,      icon: <Users className="icon-md" />,       color: 'blue' },
  ]

  const recentRepairs = [...repairs].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 10)

  return (
    <div className="dashboard-container">
      <div className="container">

        {/* Header */}
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-title">Manager Dashboard</h1>
            <p style={{ opacity: 0.6, marginTop: 4 }}>
              Welcome back, {user?.first_name || user?.username}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {notifications.length > 0 && (
              <Link to="/notifications" className="new-repair-btn" style={{ background: 'var(--color-warning, #f59e0b)' }}>
                <Bell className="icon-sm" /> {notifications.length} new
              </Link>
            )}
            <Link to="/admin/analytics" className="new-repair-btn" style={{ background: 'var(--color-secondary, #6366f1)' }}>
              <TrendingUp className="icon-sm" /> Analytics
            </Link>
            <Link to="/admin/technicians" className="new-repair-btn">
              <Users className="icon-sm" /> Technicians
            </Link>
          </div>
        </div>

        {/* Stats grid */}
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

        {/* Quick actions */}
        <div className="repairs-list" style={{ marginBottom: '1.5rem' }}>
          <div className="repairs-header">
            <h2 className="repairs-title">Quick Actions</h2>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', padding: '1rem' }}>
            <Link to="/admin/technicians" className="new-repair-btn">Manage Technicians</Link>
            <Link to="/invoices" className="new-repair-btn" style={{ background: 'var(--color-secondary, #6366f1)' }}>Invoices</Link>
            <Link to="/disputes" className="new-repair-btn" style={{ background: 'var(--color-warning, #f59e0b)' }}>Disputes</Link>
            <Link to="/admin/analytics" className="new-repair-btn" style={{ background: '#10b981' }}>Full Analytics</Link>
          </div>
        </div>

        {/* Available technicians */}
        <div className="repairs-list" style={{ marginBottom: '1.5rem' }}>
          <div className="repairs-header">
            <h2 className="repairs-title">Technician Status</h2>
            <Link to="/admin/technicians" style={{ fontSize: '0.875rem', color: 'var(--color-primary)' }}>
              Manage all →
            </Link>
          </div>
          {technicians.length === 0 ? (
            <div className="empty-state">
              <Users className="empty-icon" />
              <p className="empty-text">No technicians yet</p>
            </div>
          ) : (
            <div className="repairs-items">
              {technicians.map((t) => (
                <div key={t.id} className="repair-item">
                  <div className="repair-content">
                    <div className="repair-main">
                      <div className="repair-icon"><Users className="icon-sm" /></div>
                      <div>
                        <h3 className="repair-title">
                          {t.first_name} {t.last_name}
                          <span style={{ opacity: 0.5, fontWeight: 400, marginLeft: 6 }}>@{t.username}</span>
                        </h3>
                        {t.skills?.length > 0 && (
                          <p className="repair-description">Skills: {t.skills.join(', ')}</p>
                        )}
                        {t.location && <p className="repair-date">📍 {t.location}</p>}
                      </div>
                    </div>
                    <div className="repair-meta">
                      <span className={`repair-status ${t.is_available ? 'status-completed' : 'status-cancelled'}`}>
                        {t.is_available ? 'AVAILABLE' : 'BUSY'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent repairs */}
        <div className="repairs-list">
          <div className="repairs-header">
            <h2 className="repairs-title">Recent Repairs</h2>
            <Link to="/dashboard" style={{ fontSize: '0.875rem', color: 'var(--color-primary)' }}>
              All repairs →
            </Link>
          </div>
          {repairsLoading ? (
            <div className="loading-state">
              <div className="loading-spinner" />
              <p className="loading-text">Loading...</p>
            </div>
          ) : recentRepairs.length === 0 ? (
            <div className="empty-state">
              <Package className="empty-icon" />
              <p className="empty-text">No repairs yet</p>
            </div>
          ) : (
            <div className="repairs-items">
              {recentRepairs.map((repair) => (
                <Link key={repair.id} to={`/repairs/${repair.id}`} className="repair-item">
                  <div className="repair-content">
                    <div className="repair-main">
                      <div className="repair-icon"><Package className="icon-sm" /></div>
                      <div>
                        <h3 className="repair-title">
                          #{repair.id} — {repair.device_brand} {repair.device_model}
                        </h3>
                        <p className="repair-description">
                          Customer: {repair.customer?.first_name} {repair.customer?.last_name}
                          {repair.technician && ` · Tech: ${repair.technician.first_name} ${repair.technician.last_name}`}
                        </p>
                        <p className="repair-date">
                          {repair.created_at ? format(new Date(repair.created_at), 'PPP') : '—'}
                        </p>
                      </div>
                    </div>
                    <div className="repair-meta">
                      <span className={`repair-status ${STATUS_COLORS[repair.status] || 'status-pending'}`}>
                        {(repair.status || '').replace(/_/g, ' ').toUpperCase()}
                      </span>
                      {repair.final_cost && (
                        <p className="repair-cost">{formatPrice(repair.final_cost)}</p>
                      )}
                      <ChevronRight style={{ width: 16, height: 16, opacity: 0.4 }} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}

export default ManagerDashboard
