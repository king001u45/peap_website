import React, { useState } from 'react'
import '../styles/RepairDetails.css'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import {
  ArrowLeft, Clock, DollarSign, AlertCircle, CheckCircle,
  Package, Calendar, Wrench, XCircle, Star, AlertTriangle, FileText, Upload
} from 'lucide-react'
import { repairsAPI, disputesAPI, reviewsAPI, billingAPI } from '../services/api'
import useAuthStore from '../store/authStore'
import { formatPrice } from '../config/currency'
import { resolveMediaUrl } from '../utils/mediaUrl'

const isStaff = (role) => ['technician', 'manager', 'admin'].includes(role)
const isManager = (role) => ['manager', 'admin'].includes(role)

const VALID_STATUSES = ['pending', 'assigned', 'in_progress', 'on_hold', 'completed', 'cancelled', 'disputed']

const STATUS_CONFIG = {
  pending:     { color: 'pending',      label: 'Pending',     icon: <Clock className="icon-sm" /> },
  assigned:    { color: 'pending',      label: 'Assigned',    icon: <Clock className="icon-sm" /> },
  in_progress: { color: 'in-progress',  label: 'In Progress', icon: <Wrench className="icon-sm" /> },
  on_hold:     { color: 'awaiting-parts',label: 'On Hold',    icon: <Package className="icon-sm" /> },
  completed:   { color: 'completed',    label: 'Completed',   icon: <CheckCircle className="icon-sm" /> },
  cancelled:   { color: 'cancelled',    label: 'Cancelled',   icon: <XCircle className="icon-sm" /> },
  disputed:    { color: 'cancelled',    label: 'Disputed',    icon: <AlertTriangle className="icon-sm" /> },
}

const RepairDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const role = user?.role || 'customer'

  const [statusNote, setStatusNote]     = useState('')
  const [newStatus, setNewStatus]       = useState('')
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [disputeReason, setDisputeReason] = useState('')
  const [disputeMsg, setDisputeMsg]     = useState('')
  const [costEstimate, setCostEstimate] = useState('')
  const [costFinal, setCostFinal]       = useState('')

  // ── Data ─────────────────────────────────────────────────────────────────
  const { data: repair, isLoading, error } = useQuery({
    queryKey: ['repair', id],
    queryFn: () => repairsAPI.getById(id).then((r) => r.data),
  })

  const { data: invoices = [] } = useQuery({
    queryKey: ['invoices', id],
    queryFn: () => billingAPI.listInvoices({ repair: id }).then((r) => {
      const d = r.data; return Array.isArray(d) ? d : (d.results ?? [])
    }),
    enabled: !!id,
  })

  const { data: disputes = [] } = useQuery({
    queryKey: ['disputes', id],
    queryFn: () => disputesAPI.list({ repair: id }).then((r) => {
      const d = r.data; return Array.isArray(d) ? d : (d.results ?? [])
    }),
    enabled: !!id,
  })

  const { data: reviews = [] } = useQuery({
    queryKey: ['reviews', id],
    queryFn: () => reviewsAPI.list({ repair: id }).then((r) => {
      const d = r.data; return Array.isArray(d) ? d : (d.results ?? [])
    }),
    enabled: !!id,
  })

  // ── Mutations ─────────────────────────────────────────────────────────────
  const statusMutation = useMutation({
    mutationFn: (d) => repairsAPI.updateStatus(id, d),
    onSuccess: () => { qc.invalidateQueries(['repair', id]); toast.success('Status updated'); setStatusNote(''); setNewStatus('') },
    onError: (e) => toast.error(e.response?.data?.detail || 'Failed'),
  })

  const costMutation = useMutation({
    mutationFn: (d) => repairsAPI.updateCost(id, d),
    onSuccess: () => { qc.invalidateQueries(['repair', id]); toast.success('Cost updated') },
    onError: (e) => toast.error(e.response?.data?.detail || 'Failed'),
  })

  const cancelMutation = useMutation({
    mutationFn: () => repairsAPI.updateStatus(id, { status: 'cancelled', note: 'Cancelled by customer' }),
    onSuccess: () => { qc.invalidateQueries(['repair', id]); qc.invalidateQueries(['repairs']); toast.success('Repair cancelled') },
    onError: (e) => toast.error(e.response?.data?.detail || 'Failed to cancel'),
  })

  const reviewMutation = useMutation({
    mutationFn: () => reviewsAPI.create({ repair: parseInt(id), rating: reviewRating, comment: reviewComment }),
    onSuccess: () => { qc.invalidateQueries(['reviews', id]); setReviewComment(''); toast.success('Review submitted!') },
    onError: (e) => toast.error(e.response?.data?.detail || 'Failed to submit review'),
  })

  const disputeMutation = useMutation({
    mutationFn: () => disputesAPI.create({ repair: parseInt(id), reason: disputeReason }),
    onSuccess: () => { qc.invalidateQueries(['disputes', id]); qc.invalidateQueries(['repair', id]); setDisputeReason(''); toast.success('Dispute opened') },
    onError: (e) => toast.error(e.response?.data?.detail || 'Failed to open dispute'),
  })

  const disputeMessageMutation = useMutation({
    mutationFn: ({ disputeId }) => disputesAPI.addMessage(disputeId, { message: disputeMsg }),
    onSuccess: () => { qc.invalidateQueries(['disputes', id]); setDisputeMsg(''); toast.success('Message sent') },
    onError: (e) => toast.error(e.response?.data?.detail || 'Failed'),
  })

  const fileUploadRef = React.useRef()
  const uploadMutation = useMutation({
    mutationFn: (file) => repairsAPI.uploadFile(id, file, 'progress_photo', 'Progress photo'),
    onSuccess: () => { qc.invalidateQueries(['repair', id]); toast.success('File uploaded') },
    onError: (e) => toast.error(e.response?.data?.detail || 'Upload failed'),
  })

  // ── Render ────────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="loading-content">
          <div className="loading-spinner" />
          <p className="loading-text">Loading repair details...</p>
        </div>
      </div>
    )
  }

  if (error || !repair) {
    return (
      <div className="error-screen">
        <div className="error-content">
          <AlertCircle className="error-icon" />
          <h2 className="error-title">Repair not found</h2>
          <button onClick={() => navigate('/dashboard')} className="error-btn">Back to Dashboard</button>
        </div>
      </div>
    )
  }

  const sc = STATUS_CONFIG[repair.status] || STATUS_CONFIG.pending
  const canCancel = repair.status === 'pending' && !isStaff(role)
  const canReview = !isStaff(role) && repair.status === 'completed' && reviews.length === 0
  const hasOpenDispute = disputes.some(d => d.status !== 'resolved')

  return (
    <div className="repair-details-page">
      <div className="container">
        <div className="details-container">
          <button onClick={() => navigate(-1)} className="back-btn">
            <ArrowLeft className="icon-sm" /> Back
          </button>

          {/* Header */}
          <div className="details-header">
            <div className="header-top">
              <div className="header-info">
                <h1>Repair #{repair.id}</h1>
                <p className="device-info">
                  {repair.device_type}{repair.device_brand && ` — ${repair.device_brand}`}
                  {repair.device_model && ` ${repair.device_model}`}
                </p>
              </div>
              <div className="header-badges">
                <span className={`status-badge ${sc.color}`}>{sc.icon}{sc.label}</span>
              </div>
            </div>
          </div>

          <div className="details-grid">
            <div className="details-main">

              {/* Issue description */}
              <div className="info-card">
                <h2 className="card-title"><AlertCircle className="icon-sm" /> Issue Description</h2>
                <p className="issue-text">{repair.issue_description}</p>
                {repair.serial_number && <p style={{ marginTop: '0.5rem', fontSize: '0.875rem', opacity: 0.7 }}>Serial: {repair.serial_number}</p>}
              </div>

              {/* Status timeline */}
              {repair.status_history?.length > 0 && (
                <div className="info-card">
                  <h2 className="card-title"><Clock className="icon-sm" /> Status History</h2>
                  {repair.status_history.map((h, i) => (
                    <div key={i} style={{ borderLeft: '2px solid var(--color-border)', paddingLeft: '1rem', marginBottom: '0.75rem' }}>
                      <p style={{ fontWeight: 600 }}>{h.old_status?.replace(/_/g, ' ').toUpperCase()} → {h.new_status?.replace(/_/g, ' ').toUpperCase()}</p>
                      {h.note && <p style={{ fontSize: '0.875rem', opacity: 0.8 }}>{h.note}</p>}
                      <p style={{ fontSize: '0.75rem', opacity: 0.5 }}>{h.created_at ? format(new Date(h.created_at), 'PPp') : ''}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Files */}
              {repair.files?.length > 0 && (
                <div className="info-card">
                  <h2 className="card-title"><FileText className="icon-sm" /> Files</h2>
                  {repair.files.map((f) => {
                    const url = resolveMediaUrl(f.file)
                    const isImage = url && /\.(jpe?g|png|gif|webp)$/i.test(url)
                    return (
                      <div key={f.id} style={{ marginBottom: '0.75rem' }}>
                        {isImage ? (
                          <a href={url} target="_blank" rel="noopener noreferrer">
                            <img src={url} alt={f.description || 'Repair file'} style={{ maxWidth: '100%', maxHeight: 200, borderRadius: 8 }} />
                          </a>
                        ) : (
                          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <FileText className="icon-sm" />
                            <a href={url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-primary)' }}>
                              {f.description || f.file_type || 'File'}
                            </a>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}

              {/* Upload file (staff or customer owner) */}
              <div className="info-card">
                <h2 className="card-title"><Upload className="icon-sm" /> Upload File</h2>
                <input
                  type="file"
                  ref={fileUploadRef}
                  style={{ display: 'none' }}
                  onChange={(e) => e.target.files[0] && uploadMutation.mutate(e.target.files[0])}
                />
                <button
                  className="action-btn action-btn-primary"
                  onClick={() => fileUploadRef.current?.click()}
                  disabled={uploadMutation.isPending}
                >
                  {uploadMutation.isPending ? 'Uploading...' : 'Choose File'}
                </button>
              </div>

              {/* Staff: update status */}
              {isStaff(role) && (
                <div className="info-card">
                  <h2 className="card-title"><Wrench className="icon-sm" /> Update Status</h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="form-select">
                      <option value="">Select new status…</option>
                      {VALID_STATUSES.filter(s => s !== repair.status).map(s => (
                        <option key={s} value={s}>{s.replace(/_/g, ' ').toUpperCase()}</option>
                      ))}
                    </select>
                    <textarea
                      value={statusNote}
                      onChange={(e) => setStatusNote(e.target.value)}
                      placeholder="Note (optional)"
                      className="form-input"
                      rows={2}
                    />
                    <button
                      className="action-btn action-btn-primary"
                      disabled={!newStatus || statusMutation.isPending}
                      onClick={() => statusMutation.mutate({ status: newStatus, note: statusNote })}
                    >
                      {statusMutation.isPending ? 'Updating…' : 'Update Status'}
                    </button>
                  </div>
                </div>
              )}

              {/* Staff: update cost */}
              {isStaff(role) && (
                <div className="info-card">
                  <h2 className="card-title"><DollarSign className="icon-sm" /> Update Cost</h2>
                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <div className="form-group" style={{ flex: 1 }}>
                      <label className="form-label">Estimated</label>
                      <input type="number" step="0.01" value={costEstimate} onChange={(e) => setCostEstimate(e.target.value)} className="form-input" placeholder="0.00" />
                    </div>
                    <div className="form-group" style={{ flex: 1 }}>
                      <label className="form-label">Final</label>
                      <input type="number" step="0.01" value={costFinal} onChange={(e) => setCostFinal(e.target.value)} className="form-input" placeholder="0.00" />
                    </div>
                  </div>
                  <button
                    className="action-btn action-btn-primary"
                    disabled={costMutation.isPending}
                    onClick={() => {
                      const payload = {}
                      if (costEstimate) payload.estimated_cost = costEstimate
                      if (costFinal)    payload.final_cost = costFinal
                      if (Object.keys(payload).length) costMutation.mutate(payload)
                    }}
                  >
                    {costMutation.isPending ? 'Saving…' : 'Save Cost'}
                  </button>
                </div>
              )}

              {/* Review */}
              {canReview && (
                <div className="info-card">
                  <h2 className="card-title"><Star className="icon-sm" /> Leave a Review</h2>
                  <div className="review-form">
                    <label className="form-label">Rating</label>
                    <select value={reviewRating} onChange={(e) => setReviewRating(Number(e.target.value))} className="form-select">
                      {[1,2,3,4,5].map(n => <option key={n} value={n}>{n} star{n > 1 ? 's' : ''}</option>)}
                    </select>
                    <label className="form-label" style={{ marginTop: '0.75rem' }}>Comment (optional)</label>
                    <textarea value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} className="form-input" rows={2} />
                    <button className="action-btn action-btn-primary" onClick={() => reviewMutation.mutate()} disabled={reviewMutation.isPending}>
                      {reviewMutation.isPending ? 'Submitting…' : 'Submit Review'}
                    </button>
                  </div>
                </div>
              )}

              {reviews.length > 0 && (
                <div className="info-card">
                  <h2 className="card-title"><Star className="icon-sm" /> Reviews</h2>
                  {reviews.map((r) => (
                    <div key={r.id} className="review-item">
                      <span className="review-rating">{'★'.repeat(Math.round(r.rating))}{'☆'.repeat(5 - Math.round(r.rating))}</span>
                      {r.comment && <p className="review-comment">{r.comment}</p>}
                      <span className="review-date">{r.created_at ? format(new Date(r.created_at), 'PP') : ''}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Disputes */}
              <div className="info-card">
                <h2 className="card-title"><AlertTriangle className="icon-sm" /> Disputes</h2>
                {disputes.length === 0 && <p className="cost-pending">No open disputes.</p>}
                {disputes.map((d) => (
                  <div key={d.id} className="dispute-item" style={{ marginBottom: '1rem' }}>
                    <p><strong>Reason:</strong> {d.reason}</p>
                    <p style={{ fontSize: '0.8rem', opacity: 0.7 }}>Status: {d.status}</p>
                    {d.resolution_note && <p style={{ fontSize: '0.85rem', color: 'green' }}>Resolution: {d.resolution_note}</p>}
                    {/* Message thread */}
                    {d.messages?.map((m, i) => (
                      <div key={i} style={{ background: 'var(--color-surface)', borderRadius: 6, padding: '0.5rem', marginTop: '0.5rem' }}>
                        <p style={{ fontSize: '0.875rem' }}>{m.message}</p>
                        <p style={{ fontSize: '0.75rem', opacity: 0.5 }}>{m.created_at ? format(new Date(m.created_at), 'PPp') : ''}</p>
                      </div>
                    ))}
                    {d.status !== 'resolved' && (
                      <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem' }}>
                        <input
                          type="text"
                          value={disputeMsg}
                          onChange={(e) => setDisputeMsg(e.target.value)}
                          placeholder="Add a message…"
                          className="form-input"
                        />
                        <button
                          className="action-btn action-btn-primary"
                          disabled={!disputeMsg.trim() || disputeMessageMutation.isPending}
                          onClick={() => disputeMessageMutation.mutate({ disputeId: d.id })}
                        >
                          Send
                        </button>
                      </div>
                    )}
                  </div>
                ))}

                {!hasOpenDispute && repair.status !== 'cancelled' && (
                  <div style={{ marginTop: '1rem' }}>
                    <label className="form-label">Open a dispute</label>
                    <textarea
                      value={disputeReason}
                      onChange={(e) => setDisputeReason(e.target.value)}
                      placeholder="Describe the issue…"
                      className="form-input"
                      rows={2}
                    />
                    <button
                      className="action-btn action-btn-danger"
                      disabled={!disputeReason.trim() || disputeMutation.isPending}
                      onClick={() => disputeMutation.mutate()}
                      style={{ marginTop: '0.5rem' }}
                    >
                      {disputeMutation.isPending ? 'Submitting…' : 'Open Dispute'}
                    </button>
                  </div>
                )}
              </div>

            </div>

            {/* Sidebar */}
            <div className="details-sidebar">

              {/* Cost */}
              <div className="info-card">
                <h3 className="card-title"><DollarSign className="icon-sm" /> Cost</h3>
                <div className="cost-info">
                  {repair.estimated_cost ? (
                    <div className="cost-item bordered">
                      <span className="cost-label">Estimated</span>
                      <span className="cost-value">{formatPrice(repair.estimated_cost)}</span>
                    </div>
                  ) : null}
                  {repair.final_cost ? (
                    <div className="cost-item">
                      <span className="cost-label">Final</span>
                      <span className="final-cost">{formatPrice(repair.final_cost)}</span>
                    </div>
                  ) : null}
                  {!repair.estimated_cost && !repair.final_cost && <p className="cost-pending">Cost estimate pending</p>}
                </div>
              </div>

              {/* Invoices */}
              <div className="info-card">
                <h3 className="card-title"><FileText className="icon-sm" /> Invoices</h3>
                {invoices.length === 0 ? (
                  <p className="cost-pending">No invoice yet</p>
                ) : invoices.map((inv) => (
                  <div key={inv.id} style={{ marginBottom: '0.5rem' }}>
                    <Link to={`/invoices/${inv.id}`} style={{ color: 'var(--color-primary)' }}>
                      Invoice #{inv.id} — {formatPrice(inv.amount_due)}
                    </Link>
                    <p style={{ fontSize: '0.75rem', opacity: 0.6 }}>{inv.payment_status}</p>
                  </div>
                ))}
                {isStaff(role) && (
                  <Link to={`/invoices/new?repair=${id}`} className="action-btn action-btn-primary" style={{ display: 'inline-block', marginTop: '0.5rem' }}>
                    Create Invoice
                  </Link>
                )}
              </div>

              {/* Timeline */}
              <div className="info-card">
                <h3 className="card-title"><Calendar className="icon-sm" /> Timeline</h3>
                <div className="timeline-info">
                  <div className="timeline-item">
                    <p className="timeline-label">Created</p>
                    <p className="timeline-value">{repair.created_at ? format(new Date(repair.created_at), 'PPP p') : '—'}</p>
                  </div>
                  {repair.estimated_completion && (
                    <div className="timeline-item">
                      <p className="timeline-label">Est. Completion</p>
                      <p className="timeline-value">{format(new Date(repair.estimated_completion), 'PPP')}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="info-card actions-card">
                <h3>Actions</h3>
                <div className="actions-list">
                  {canCancel && (
                    <button
                      onClick={() => window.confirm('Cancel this repair?') && cancelMutation.mutate()}
                      disabled={cancelMutation.isPending}
                      className="action-btn action-btn-danger"
                    >
                      {cancelMutation.isPending ? 'Cancelling…' : 'Cancel Repair'}
                    </button>
                  )}
                  <Link to="/contact" className="action-btn action-btn-primary">Contact Support</Link>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RepairDetails
