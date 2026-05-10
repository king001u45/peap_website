import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router-dom'
import { format } from 'date-fns'
import { FileText, DollarSign, Download, Plus } from 'lucide-react'
import { billingAPI, repairsAPI } from '../services/api'
import useAuthStore from '../store/authStore'
import toast from 'react-hot-toast'
import { formatPrice } from '../config/currency'

const isStaff = (role) => ['technician', 'manager', 'admin'].includes(role)

const STATUS_COLOR = { unpaid: 'status-pending', partial: 'status-in-progress', paid: 'status-completed', overdue: 'status-cancelled' }

const Invoices = () => {
  const [searchParams] = useSearchParams()
  const repairId = searchParams.get('repair')
  const user = useAuthStore((s) => s.user)
  const role = user?.role || 'customer'
  const qc = useQueryClient()

  // Create invoice form (staff only)
  const [newRepairId, setNewRepairId] = useState(repairId || '')
  const [amountDue, setAmountDue] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('card')
  const [notes, setNotes] = useState('')
  const [showCreate, setShowCreate] = useState(!!repairId)

  const { data: invoices = [], isLoading } = useQuery({
    queryKey: ['invoices'],
    queryFn: () => billingAPI.listInvoices().then((r) => {
      const d = r.data; return Array.isArray(d) ? d : (d.results ?? [])
    }),
  })

  const createMutation = useMutation({
    mutationFn: billingAPI.createInvoice,
    onSuccess: () => {
      qc.invalidateQueries(['invoices'])
      toast.success('Invoice created!')
      setShowCreate(false)
      setAmountDue(''); setNotes(''); setNewRepairId('')
    },
    onError: (e) => toast.error(e.response?.data?.detail || 'Failed to create invoice'),
  })

  const downloadPdf = async (id) => {
    try {
      const res = await billingAPI.downloadPdf(id)
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
      const a = document.createElement('a'); a.href = url; a.download = `invoice-${id}.pdf`; a.click()
      URL.revokeObjectURL(url)
    } catch {
      toast.error('Failed to download PDF')
    }
  }

  return (
    <div className="dashboard-container">
      <div className="container">
        <div className="dashboard-header">
          <h1 className="dashboard-title"><FileText style={{ marginRight: 8 }} />Invoices</h1>
          {isStaff(role) && (
            <button className="new-repair-btn" onClick={() => setShowCreate(!showCreate)}>
              <Plus className="icon-sm" /> {showCreate ? 'Cancel' : 'New Invoice'}
            </button>
          )}
        </div>

        {/* Create invoice form */}
        {showCreate && isStaff(role) && (
          <div className="info-card" style={{ marginBottom: '1.5rem', padding: '1.5rem', background: 'var(--color-surface)' }}>
            <h3 style={{ marginBottom: '1rem' }}>Create Invoice</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div className="form-group">
                <label className="form-label">Repair ID *</label>
                <input type="number" value={newRepairId} onChange={(e) => setNewRepairId(e.target.value)} className="form-input" placeholder="Repair ID" />
              </div>
              <div className="form-group">
                <label className="form-label">Amount Due *</label>
                <input type="number" step="0.01" value={amountDue} onChange={(e) => setAmountDue(e.target.value)} className="form-input" placeholder="0.00" />
              </div>
              <div className="form-group">
                <label className="form-label">Payment Method</label>
                <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="form-select">
                  {['cash', 'card', 'on_pickup', 'upfront'].map(m => (
                    <option key={m} value={m}>{m.replace(/_/g, ' ').toUpperCase()}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Notes</label>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="form-input" rows={2} placeholder="Optional notes" />
              </div>
              <button
                className="action-btn action-btn-primary"
                disabled={!newRepairId || !amountDue || createMutation.isPending}
                onClick={() => createMutation.mutate({ repair: parseInt(newRepairId), amount_due: amountDue, payment_method: paymentMethod, notes })}
              >
                {createMutation.isPending ? 'Creating...' : 'Create Invoice'}
              </button>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="loading-state"><div className="loading-spinner" /><p>Loading...</p></div>
        ) : invoices.length === 0 ? (
          <div className="empty-state"><FileText className="empty-icon" /><p className="empty-text">No invoices yet</p></div>
        ) : (
          <div className="repairs-items">
            {invoices.map((inv) => (
              <div key={inv.id} className="repair-item">
                <div className="repair-content">
                  <div className="repair-main">
                    <div>
                      <h3 className="repair-title">Invoice #{inv.id}</h3>
                      <p className="repair-description">Repair #{inv.repair} — {inv.payment_method?.replace(/_/g, ' ')}</p>
                      {inv.notes && <p className="repair-description" style={{ opacity: 0.7 }}>{inv.notes}</p>}
                      <p className="repair-date">{inv.created_at ? format(new Date(inv.created_at), 'PPP') : ''}</p>
                    </div>
                  </div>
                  <div className="repair-meta">
                    <span className={`repair-status ${STATUS_COLOR[inv.payment_status] || 'status-pending'}`}>
                      {inv.payment_status?.toUpperCase()}
                    </span>
                    <p className="repair-cost">{formatPrice(inv.amount_due || 0)}</p>
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                      <Link to={`/invoices/${inv.id}`} className="action-btn action-btn-primary" style={{ fontSize: '0.75rem', padding: '0.25rem 0.75rem' }}>
                        View
                      </Link>
                      <button
                        className="action-btn action-btn-primary"
                        style={{ fontSize: '0.75rem', padding: '0.25rem 0.75rem', background: 'var(--color-secondary, #6366f1)' }}
                        onClick={() => downloadPdf(inv.id)}
                      >
                        <Download style={{ width: 12, height: 12 }} />
                      </button>
                    </div>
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

export default Invoices
