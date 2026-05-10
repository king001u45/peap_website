import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { TrendingUp, DollarSign, Users, Package, AlertTriangle, Activity } from 'lucide-react'
import { analyticsAPI } from '../../services/api'
import { formatPrice } from '../../config/currency'

const Card = ({ title, value, sub, icon, color = 'blue' }) => (
  <div className="stat-card">
    <div className="stat-content">
      <div className="stat-info">
        <p style={{ fontSize: '0.8rem', opacity: 0.7 }}>{title}</p>
        <p className="stat-value">{value}</p>
        {sub && <p style={{ fontSize: '0.8rem', opacity: 0.6 }}>{sub}</p>}
      </div>
      <div className={`stat-icon-wrapper ${color}`}>{icon}</div>
    </div>
  </div>
)

const Analytics = () => {
  const { data: overview } = useQuery({ queryKey: ['analytics-overview'], queryFn: () => analyticsAPI.overview().then(r => r.data) })
  const { data: techPerf = [] } = useQuery({ queryKey: ['tech-perf'], queryFn: () => analyticsAPI.technicianPerformance().then(r => { const d = r.data; return Array.isArray(d) ? d : (d.results ?? []) }) })
  const { data: deviceBrk = [] } = useQuery({ queryKey: ['device-brk'], queryFn: () => analyticsAPI.deviceBreakdown().then(r => { const d = r.data; return Array.isArray(d) ? d : [] }) })
  const { data: disputeRate } = useQuery({ queryKey: ['dispute-rate'], queryFn: () => analyticsAPI.disputeRate().then(r => r.data) })

  return (
    <div className="dashboard-container">
      <div className="container">
        <div className="dashboard-header">
          <h1 className="dashboard-title"><TrendingUp style={{ marginRight: 8 }} />Analytics</h1>
        </div>

        {overview && (
          <>
            <h2 style={{ marginBottom: '1rem', fontSize: '1rem', opacity: 0.7 }}>Overview</h2>
            <div className="stats-grid" style={{ marginBottom: '2rem' }}>
              <Card title="Total Repairs"   value={overview.repairs?.total}      sub={`${overview.repairs?.this_month} this month`} icon={<Package className="icon-md" />} color="blue" />
              <Card title="Completed"       value={overview.repairs?.completed}   icon={<Package className="icon-md" />} color="green" />
              <Card title="Pending"         value={overview.repairs?.pending}     icon={<Activity className="icon-md" />} color="yellow" />
              <Card title="Disputed"        value={overview.repairs?.disputed}    icon={<AlertTriangle className="icon-md" />} color="yellow" />
              <Card title="Total Revenue"   value={formatPrice(overview.revenue?.total ?? 0)}    sub={`${formatPrice(overview.revenue?.this_month ?? 0)} this month`} icon={<DollarSign className="icon-md" />} color="green" />
              <Card title="Customers"       value={overview.users?.customers}     icon={<Users className="icon-md" />} color="blue" />
              <Card title="Technicians"     value={overview.users?.technicians}   icon={<Users className="icon-md" />} color="blue" />
            </div>
          </>
        )}

        {disputeRate && (
          <div className="repairs-list" style={{ marginBottom: '1.5rem' }}>
            <div className="repairs-header"><h2 className="repairs-title">Dispute Rate</h2></div>
            <div style={{ padding: '1rem' }}>
              <p>Total disputes: <strong>{disputeRate.total_disputes}</strong></p>
              <p>Resolved: <strong>{disputeRate.resolved_disputes}</strong></p>
              <p>Rate: <strong>{disputeRate.dispute_rate}%</strong></p>
            </div>
          </div>
        )}

        {techPerf.length > 0 && (
          <div className="repairs-list" style={{ marginBottom: '1.5rem' }}>
            <div className="repairs-header"><h2 className="repairs-title">Technician Performance</h2></div>
            <div className="repairs-items">
              {techPerf.map((t, i) => (
                <div key={i} className="repair-item">
                  <div className="repair-content">
                    <div className="repair-main">
                      <div>
                        <h3 className="repair-title">{t.technician_name || t.username}</h3>
                        <p className="repair-description">Assigned: {t.total_assigned} · Completed: {t.completed} · Active: {t.active}</p>
                      </div>
                    </div>
                    {t.average_rating && (
                      <div className="repair-meta">
                        <span className="repair-status status-completed">★ {parseFloat(t.average_rating).toFixed(1)}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {deviceBrk.length > 0 && (
          <div className="repairs-list">
            <div className="repairs-header"><h2 className="repairs-title">Device Breakdown</h2></div>
            <div style={{ padding: '1rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              {deviceBrk.map((d, i) => (
                <div key={i} className="stat-card" style={{ minWidth: 120 }}>
                  <div className="stat-content">
                    <div className="stat-info">
                      <p style={{ fontSize: '0.8rem' }}>{d.device_type}</p>
                      <p className="stat-value">{d.count}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Analytics
