import React from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import { AlertTriangle, CheckCircle } from 'lucide-react'
import { disputesAPI } from '../services/api'
import useAuthStore from '../store/authStore'
import toast from 'react-hot-toast'
import { useState } from 'react'

const isManager = (role) => ['manager', 'admin'].includes(role)

const Disputes = () => {
  const qc = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const role = user?.role || 'customer'
  const [resolutionNotes, setResolutionNotes] = useState({})

  const { data: disputes = [], isLoading } = useQuery({
    queryKey: ['disputes-all'],
    queryFn: () => disputesAPI.list().then((r) => {
      const d = r.data; return Array.isArray(d) ? d : (d.results ?? [])
    }),
  })

  const resolveMutation = useMutation({
    mutationFn: ({ id, note }) => disputesAPI.resolve(id, note),
    onSuccess: () => { qc.invalidateQueries(['disputes-all']); toast.success('Dispute resolved') },
    onError: (e) => toast.error(e.response?.data?.detail || 'Failed'),
  })

  return (
    <div className="dashboard-container">
      <div className="container">
        <div className="dashboard-header">
          <h1 className="dashboard-title"><AlertTriangle style={{ marginRight: 8 }} />Disputes</h1>
        </div>

        {isLoading ? (
          <div className="loading-state"><div className="loading-spinner" /><p>Loading...</p></div>
        ) : disputes.length === 0 ? (
          <div className="empty-state"><AlertTriangle className="empty-icon" /><p className="empty-text">No disputes</p></div>
        ) : (
          <div className="repairs-items">
            {disputes.map((d) => (
              <div key={d.id} className="repair-item" style={{ borderLeft: d.status === 'resolved' ? '3px solid green' : '3px solid orange' }}>
                <div className="repair-content">
                  <div className="repair-main">
                    <div>
                      <h3 className="repair-title">Dispute #{d.id} — Repair #{d.repair}</h3>
                      <p className="repair-description">{d.reason}</p>
                      {d.resolution_note && <p style={{ color: 'green', fontSize: '0.85rem', marginTop: '0.25rem' }}>Resolution: {d.resolution_note}</p>}
                      <p className="repair-date">{d.created_at ? format(new Date(d.created_at), 'PPp') : ''}</p>
                    </div>
                  </div>
                  <div className="repair-meta">
                    <span className={`repair-status ${d.status === 'resolved' ? 'status-completed' : 'status-pending'}`}>
                      {d.status?.toUpperCase()}
                    </span>
                    {isManager(role) && d.status !== 'resolved' && (
                      <div style={{ marginTop: '0.5rem' }}>
                        <textarea
                          value={resolutionNotes[d.id] || ''}
                          onChange={(e) => setResolutionNotes(prev => ({ ...prev, [d.id]: e.target.value }))}
                          placeholder="Resolution note…"
                          className="form-input"
                          rows={2}
                          style={{ fontSize: '0.8rem' }}
                        />
                        <button
                          className="action-btn action-btn-primary"
                          style={{ marginTop: '0.25rem', fontSize: '0.75rem' }}
                          disabled={!resolutionNotes[d.id]?.trim() || resolveMutation.isPending}
                          onClick={() => resolveMutation.mutate({ id: d.id, note: resolutionNotes[d.id] })}
                        >
                          <CheckCircle style={{ width: 12, height: 12 }} /> Resolve
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Disputes
