import React from 'react'
import '../styles/Dashboard.css'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  Plus, Package, Clock, CheckCircle, AlertTriangle,
  DollarSign, Users, TrendingUp, Bell
} from 'lucide-react'
import { repairsAPI, analyticsAPI, notificationsAPI } from '../services/api'
import useAuthStore from '../store/authStore'
import { format } from 'date-fns'
import { formatPrice } from '../config/currency'

const STATUS_COLORS = {
  pending:     'status-pending',
  assigned:    'status-pending',
  in_progress: 'status-in-progress',
  on_hold:     'status-awaiting-parts',
  completed:   'status-completed',
  cancelled:   'status-cancelled',
  disputed:    'status-cancelled',
}

const STATUS_ICON = (status) => {
  if (['completed'].includes(status)) return <CheckCircle className="icon-sm" />
  if (['in_progress', 'assigned'].includes(status)) return <Clock className="icon-sm" />
  if (status === 'disputed') return <AlertTriangle className="icon-sm" />
  return <Package className="icon-sm" />
}

const isStaff = (role) => ['technician', 'manager', 'admin'].includes(role)
const isManager = (role) => ['manager', 'admin'].includes(role)

const Dashboard = () => {
  const user = useAuthStore((state) => state.user)
  const role = user?.role || 'customer'

  // All roles: their relevant repairs
  const { data: repairs = [], isLoading } = useQuery({
    queryKey: ['repairs'],
    queryFn: () => repairsAPI.list().then((r) => {
      const d = r.data
      return Array.isArray(d) ? d : (d.results ?? d.repairs ?? [])
    }),
  })

  // Manager/admin: analytics overview
  const { data: analytics } = useQuery({
    queryKey: ['analytics-overview'],
    queryFn: () => analyticsAPI.overview().then((r) => r.data),
    enabled: isManager(role),
  })

  // Unread notifications count
  const { data: unreadNotifs = [] } = useQuery({
    queryKey: ['notifications-unread'],
    queryFn: () => notificationsAPI.list({ unread: true }).then((r) => {
      const d = r.data
      return Array.isArray(d) ? d : (d.results ?? [])
    }),
  })

  // ── Stats cards ──────────────────────────────────────────────────────────
  let stats = []
  if (isManager(role) && analytics) {
    stats = [
      { label: 'Total Repairs',   value: analytics.repairs?.total ?? 0,      icon: <Package className="icon-md" />,     color: 'blue' },
      { label: 'This Month',      value: analytics.repairs?.this_month ?? 0,  icon: <TrendingUp className="icon-md" />,  color: 'blue' },
      { label: 'Pending',         value: analytics.repairs?.pending ?? 0,     icon: <Clock className="icon-md" />,       color: 'yellow' },
      { label: 'Completed',       value: analytics.repairs?.completed ?? 0,   icon: <CheckCircle className="icon-md" />, color: 'green' },
      { label: 'Monthly Revenue', value: formatPrice(analytics.revenue?.this_month ?? 0), icon: <DollarSign className="icon-md" />, color: 'green' },
      { label: 'Customers',       value: analytics.users?.customers ?? 0,     icon: <Users className="icon-md" />,       color: 'blue' },
    ]
  } else {
    const inProgress = repairs.filter(r => ['in_progress', 'assigned', 'on_hold'].includes(r.status)).length
    const completed  = repairs.filter(r => r.status === 'completed').length
    stats = [
      { label: 'Total Repairs', value: repairs.length, icon: <Package className="icon-md" />,     color: 'blue' },
      { label: 'In Progress',   value: inProgress,      icon: <Clock className="icon-md" />,       color: 'yellow' },
      { label: 'Completed',     value: completed,        icon: <CheckCircle className="icon-md" />, color: 'green' },
    ]
    if (unreadNotifs.length > 0) {
      stats.push({ label: 'Unread Alerts', value: unreadNotifs.length, icon: <Bell className="icon-md" />, color: 'yellow' })
    }
  }

  return (
    <div className="dashboard-container">
      <div className="container">
        <div className="dashboard-header">
          <h1 className="dashboard-title">Dashboard</h1>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            {unreadNotifs.length > 0 && (
              <Link to="/notifications" className="new-repair-btn" style={{ background: 'var(--color-warning, #f59e0b)' }}>
                <Bell className="icon-sm" />
                {unreadNotifs.length} new
              </Link>
            )}
            {!isStaff(role) && (
              <Link to="/repairs/new" className="new-repair-btn">
                <Plus className="icon-sm" /> New Repair
              </Link>
            )}
            {isManager(role) && (
              <Link to="/admin/analytics" className="new-repair-btn" style={{ background: 'var(--color-secondary, #6366f1)' }}>
                <TrendingUp className="icon-sm" /> Analytics
              </Link>
            )}
          </div>
        </div>

        {/* Stats */}
        {!isLoading && (
          <div className="stats-grid">
            {stats.map((stat, i) => (
              <div key={i} className="stat-card">
                <div className="stat-content">
                  <div className="stat-info">
                    <p>{stat.label}</p>
                    <p className="stat-value">{stat.value}</p>
                  </div>
                  <div className={`stat-icon-wrapper ${stat.color}`}>{stat.icon}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Quick links for manager/admin */}
        {isManager(role) && (
          <div className="repairs-list" style={{ marginBottom: '1.5rem' }}>
            <div className="repairs-header">
              <h2 className="repairs-title">Management</h2>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', padding: '1rem' }}>
              <Link to="/admin/technicians" className="new-repair-btn">Manage Technicians</Link>
              <Link to="/invoices" className="new-repair-btn">Invoices</Link>
              <Link to="/disputes" className="new-repair-btn">Disputes</Link>
            </div>
          </div>
        )}

        {/* Repairs list */}
        <div className="repairs-list">
          <div className="repairs-header">
            <h2 className="repairs-title">
              {role === 'technician' ? 'Assigned to Me' : isManager(role) ? 'All Repairs' : 'Your Repairs'}
            </h2>
            {!isStaff(role) && (
              <Link to="/invoices" style={{ fontSize: '0.875rem', color: 'var(--color-primary)' }}>
                View Invoices →
              </Link>
            )}
          </div>

          {isLoading ? (
            <div className="loading-state">
              <div className="loading-spinner" />
              <p className="loading-text">Loading repairs...</p>
            </div>
          ) : repairs.length === 0 ? (
            <div className="empty-state">
              <Package className="empty-icon" />
              <p className="empty-text">No repairs yet</p>
              {!isStaff(role) && (
                <Link to="/repairs/new" className="new-repair-btn">Submit Your First Repair</Link>
              )}
            </div>
          ) : (
            <div className="repairs-items">
              {repairs.map((repair) => (
                <Link key={repair.id} to={`/repairs/${repair.id}`} className="repair-item">
                  <div className="repair-content">
                    <div className="repair-main">
                      <div className="repair-icon">{STATUS_ICON(repair.status)}</div>
                      <div>
                        <h3 className="repair-title">
                          {repair.device_type} {repair.device_brand && `— ${repair.device_brand}`}
                          {repair.device_model && ` ${repair.device_model}`}
                        </h3>
                        <p className="repair-description">
                          {(repair.issue_description || '').substring(0, 100)}
                          {(repair.issue_description || '').length > 100 && '...'}
                        </p>
                        <p className="repair-date">
                          Created {repair.created_at ? format(new Date(repair.created_at), 'PPP') : '—'}
                        </p>
                      </div>
                    </div>
                    <div className="repair-meta">
                      <span className={`repair-status ${STATUS_COLORS[repair.status] || 'status-pending'}`}>
                        {(repair.status || '').replace(/_/g, ' ').toUpperCase()}
                      </span>
                      {repair.estimated_cost && (
                        <p className="repair-cost">Est: {formatPrice(repair.estimated_cost)}</p>
                      )}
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

export default Dashboard
