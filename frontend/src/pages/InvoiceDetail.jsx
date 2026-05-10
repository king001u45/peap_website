import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import { ArrowLeft, DollarSign, Download, Plus } from 'lucide-react'
import { billingAPI } from '../services/api'
import useAuthStore from '../store/authStore'
import toast from 'react-hot-toast'
import '../styles/RepairDetails.css'
import { formatPrice } from '../config/currency'

const isStaff = (role) => ['technician', 'manager', 'admin'].includes(role)

const InvoiceDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const role = user?.role || 'customer'

  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState('cash')
  const [ref, setRef] = useState('')
  const [note, setNote] = useState('')

  const { data: invoice, isLoading } = useQuery({
    queryKey: ['invoice', id],
    queryFn: () => billingAPI.getInvoice(id).then((r) => r.data),
  })

  const paymentMutation = useMutation({
    mutationFn: (d) => billingAPI.addPayment(id, d),
    onSuccess: () => {
      qc.invalidateQueries(['invoice', id])
      toast.success('Payment recorded!')
      setAmount(''); setRef(''); setNote('')
    },
    onError: (e) => toast.error(e.response?.data?.detail || 'Failed'),
  })

  const downloadPdf = async () => {
    try {
      const res = await billingAPI.downloadPdf(id)
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
      const a = document.createElement('a'); a.href = url; a.download = `invoice-${id}.pdf`; a.click()
      URL.revokeObjectURL(url)
    } catch { toast.error('Failed to download PDF') }
  }

  if (isLoading) return <div className="loading-screen"><div className="loading-content"><div className="loading-spinner" /></div></div>
  if (!invoice) return <div className="error-screen"><p>Invoice not found</p></div>

  const payments = invoice.payments ?? []

  return (
    <div className="repair-details-page">
      <div className="container">
        <button onClick={() => navigate(-1)} className="back-btn"><ArrowLeft className="icon-sm" /> Back</button>

        <div className="details-header">
          <h1>Invoice #{invoice.id}</h1>
          <p className="device-info">Repair #{invoice.repair}</p>
          <button className="action-btn action-btn-primary" onClick={downloadPdf} style={{ marginTop: '0.5rem' }}>
            <Download className="icon-sm" /> Download PDF
          </button>
        </div>

        <div className="details-grid">
          <div className="details-main">

            <div className="info-card">
              <h2 className="card-title"><DollarSign className="icon-sm" /> Invoice Details</h2>
              <div className="cost-info">
                <div className="cost-item bordered">
                  <span className="cost-label">Amount Due</span>
                  <span className="cost-value">{formatPrice(invoice.amount_due || 0)}</span>
                </div>
                <div className="cost-item">
                  <span className="cost-label">Status</span>
                  <span className="cost-value">{invoice.payment_status?.toUpperCase()}</span>
                </div>
                <div className="cost-item">
                  <span className="cost-label">Payment Method</span>
                  <span className="cost-value">{invoice.payment_method?.replace(/_/g, ' ')}</span>
                </div>
              </div>
              {invoice.notes && <p style={{ marginTop: '0.75rem', opacity: 0.8 }}>{invoice.notes}</p>}
            </div>

            <div className="info-card">
              <h2 className="card-title">Payment History</h2>
              {payments.length === 0 ? (
                <p className="cost-pending">No payments recorded yet</p>
              ) : payments.map((p) => (
                <div key={p.id} style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: '0.5rem', marginBottom: '0.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontWeight: 600 }}>{formatPrice(p.amount || 0)}</span>
                    <span style={{ opacity: 0.7 }}>{p.payment_method?.replace(/_/g, ' ')}</span>
                  </div>
                  {p.reference && <p style={{ fontSize: '0.8rem', opacity: 0.6 }}>Ref: {p.reference}</p>}
                  {p.note && <p style={{ fontSize: '0.8rem', opacity: 0.6 }}>{p.note}</p>}
                  <p style={{ fontSize: '0.75rem', opacity: 0.5 }}>{p.created_at ? format(new Date(p.created_at), 'PPp') : ''}</p>
                </div>
              ))}
            </div>

            {isStaff(role) && (
              <div className="info-card">
                <h2 className="card-title"><Plus className="icon-sm" /> Record Payment</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">Amount *</label>
                    <input type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className="form-input" placeholder="0.00" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Method</label>
                    <select value={method} onChange={(e) => setMethod(e.target.value)} className="form-select">
                      {['cash', 'card', 'on_pickup', 'upfront'].map(m => (
                        <option key={m} value={m}>{m.replace(/_/g, ' ').toUpperCase()}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Reference</label>
                    <input type="text" value={ref} onChange={(e) => setRef(e.target.value)} className="form-input" placeholder="TXN-001" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Note</label>
                    <input type="text" value={note} onChange={(e) => setNote(e.target.value)} className="form-input" placeholder="Deposit, etc." />
                  </div>
                  <button
                    className="action-btn action-btn-primary"
                    disabled={!amount || paymentMutation.isPending}
                    onClick={() => paymentMutation.mutate({ amount, payment_method: method, reference: ref, note })}
                  >
                    {paymentMutation.isPending ? 'Recording...' : 'Record Payment'}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="details-sidebar">
            <div className="info-card">
              <h3 className="card-title"><DollarSign className="icon-sm" /> Summary</h3>
              <div className="cost-info">
                <div className="cost-item bordered">
                  <span className="cost-label">Created</span>
                  <span className="cost-value">{invoice.created_at ? format(new Date(invoice.created_at), 'PPP') : '—'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default InvoiceDetail
