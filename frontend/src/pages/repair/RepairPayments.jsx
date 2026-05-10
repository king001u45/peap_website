import React, { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { ArrowLeft, DollarSign, CreditCard, Smartphone, Banknote, Plus } from 'lucide-react'
import { repairsAPI, paymentsAPI } from '../../services/api'
import '../../styles/RepairDetails.css'
import { formatPrice } from '../../config/currency'

const PAYMENT_METHODS = [
  { value: 'mtn_mobile_money', label: 'MTN Mobile Money', icon: Smartphone },
  { value: 'airtel_money', label: 'Airtel Money', icon: Smartphone },
  { value: 'cash', label: 'Cash on pickup', icon: Banknote },
  { value: 'card_visa', label: 'Visa', icon: CreditCard },
  { value: 'card_mastercard', label: 'Mastercard', icon: CreditCard },
  { value: 'other', label: 'Other', icon: DollarSign },
]

const statusColor = (s) => ({ pending: 'yellow', completed: 'green', refunded: 'gray', failed: 'red' }[s] || 'gray')

const RepairPayments = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState('cash')
  const [transactionRef, setTransactionRef] = useState('')

  const { data: repair, isLoading: repairLoading } = useQuery({
    queryKey: ['repair', id],
    queryFn: () => repairsAPI.getById(id).then((r) => r.data),
  })
  const { data: payments = [], isLoading: paymentsLoading } = useQuery({
    queryKey: ['payments', id],
    queryFn: () => paymentsAPI.list(id).then((r) => r.data),
    enabled: !!id,
  })

  const createMutation = useMutation({
    mutationFn: (payload) => paymentsAPI.create(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries(['payments', id])
      toast.success('Payment recorded')
      setAmount('')
      setTransactionRef('')
    },
    onError: (e) => toast.error(e.response?.data?.detail || 'Failed to add payment'),
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    const num = parseFloat(amount)
    if (!num || num <= 0) {
      toast.error('Enter a valid amount')
      return
    }
    createMutation.mutate({
      amount: num,
      method,
      transaction_ref: transactionRef || undefined,
    })
  }

  if (repairLoading || !repair) {
    return (
      <div className="repair-details-page">
        <div className="container"><p>Loading...</p></div>
      </div>
    )
  }

  return (
    <div className="repair-details-page">
      <div className="container">
        <button onClick={() => navigate(`/repairs/${id}`)} className="back-btn">
          <ArrowLeft className="icon-sm" /> Back to repair
        </button>
        <div className="details-header">
          <h1>Payments — {repair.reference_number || `#${repair.id}`}</h1>
          <p className="device-info">{repair.device_type} {repair.device_brand && ` • ${repair.device_brand}`}</p>
        </div>

        <div className="details-grid">
          <div className="details-main">
            <div className="info-card">
              <h2 className="card-title"><DollarSign className="icon-sm" /> Record payment</h2>
              <form onSubmit={handleSubmit} className="payment-form">
                <div className="form-group">
                  <label>Amount *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    required
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Payment method *</label>
                  <select value={method} onChange={(e) => setMethod(e.target.value)} className="form-select">
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m.value} value={m.value}>{m.label}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Transaction reference (optional)</label>
                  <input
                    type="text"
                    value={transactionRef}
                    onChange={(e) => setTransactionRef(e.target.value)}
                    placeholder="e.g. receipt or gateway ref"
                    className="form-input"
                  />
                </div>
                <button type="submit" disabled={createMutation.isPending} className="action-btn action-btn-primary">
                  <Plus className="icon-sm" /> Record payment
                </button>
              </form>
            </div>
          </div>
          <div className="details-sidebar">
            <div className="info-card">
              <h3 className="card-title">Payment history</h3>
              {paymentsLoading ? (
                <p>Loading...</p>
              ) : payments.length === 0 ? (
                <p className="cost-pending">No payments yet.</p>
              ) : (
                <ul className="payments-list">
                  {payments.map((p) => (
                    <li key={p.id} className="payment-item">
                      <span className="payment-amount">{formatPrice(p.amount)}</span>
                      <span className="payment-method">{p.method.replace(/_/g, ' ')}</span>
                      <span className={`payment-status status-${statusColor(p.status)}`}>{p.status}</span>
                      <span className="payment-date">{format(new Date(p.created_at), 'PP')}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RepairPayments
