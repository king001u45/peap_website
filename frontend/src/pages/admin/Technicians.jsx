import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Users, Plus, X } from 'lucide-react'
import { authAPI } from '../../services/api'
import toast from 'react-hot-toast'

const SKILLS = ['phone', 'laptop', 'tablet', 'desktop', 'tv', 'speaker', 'fan', 'printer', 'camera', 'other']

const Technicians = () => {
  const qc = useQueryClient()
  const [showCreate, setShowCreate] = useState(false)
  const [selectedSkills, setSelectedSkills] = useState([])

  const { data: technicians = [], isLoading } = useQuery({
    queryKey: ['technicians'],
    queryFn: () => authAPI.listTechnicians().then((r) => {
      const d = r.data; return Array.isArray(d) ? d : (d.results ?? [])
    }),
  })

  const { register, handleSubmit, formState: { errors }, reset } = useForm()

  const createMutation = useMutation({
    mutationFn: authAPI.createTechnician,
    onSuccess: () => {
      qc.invalidateQueries(['technicians'])
      toast.success('Technician created!')
      setShowCreate(false)
      setSelectedSkills([])
      reset()
    },
    onError: (e) => {
      const d = e.response?.data
      if (d && typeof d === 'object') {
        toast.error(Object.entries(d).map(([k, v]) => `${k}: ${Array.isArray(v) ? v[0] : v}`).join('\n'))
      } else {
        toast.error(d?.detail || 'Failed to create technician')
      }
    },
  })

  const toggleSkill = (s) => setSelectedSkills(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s])

  return (
    <div className="dashboard-container">
      <div className="container">
        <div className="dashboard-header">
          <h1 className="dashboard-title"><Users style={{ marginRight: 8 }} />Technicians</h1>
          <button className="new-repair-btn" onClick={() => setShowCreate(!showCreate)}>
            {showCreate ? <><X className="icon-sm" /> Cancel</> : <><Plus className="icon-sm" /> Add Technician</>}
          </button>
        </div>

        {showCreate && (
          <div style={{ background: 'var(--color-surface)', borderRadius: 8, padding: '1.5rem', marginBottom: '1.5rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Create Technician Account</h3>
            <form onSubmit={handleSubmit((d) => createMutation.mutate({ ...d, skills: selectedSkills }))} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Username *</label>
                  <input type="text" {...register('username', { required: true })} className="form-input" placeholder="tech_alice" />
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input type="email" {...register('email', { required: true })} className="form-input" placeholder="alice@peap.com" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">First Name *</label>
                  <input type="text" {...register('first_name', { required: true })} className="form-input" />
                </div>
                <div className="form-group">
                  <label className="form-label">Password *</label>
                  <input type="password" {...register('password', { required: true, minLength: 8 })} className="form-input" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Location</label>
                <input type="text" {...register('location')} className="form-input" placeholder="Downtown" />
              </div>
              <div className="form-group">
                <label className="form-label">Skills</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {SKILLS.map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => toggleSkill(s)}
                      style={{
                        padding: '0.25rem 0.75rem',
                        borderRadius: 20,
                        border: '1px solid var(--color-border)',
                        background: selectedSkills.includes(s) ? 'var(--color-primary)' : 'transparent',
                        color: selectedSkills.includes(s) ? 'white' : 'inherit',
                        cursor: 'pointer',
                        fontSize: '0.85rem',
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <button type="submit" disabled={createMutation.isPending} className="action-btn action-btn-primary">
                {createMutation.isPending ? 'Creating...' : 'Create Technician'}
              </button>
            </form>
          </div>
        )}

        {isLoading ? (
          <div className="loading-state"><div className="loading-spinner" /><p>Loading...</p></div>
        ) : technicians.length === 0 ? (
          <div className="empty-state"><Users className="empty-icon" /><p className="empty-text">No technicians yet</p></div>
        ) : (
          <div className="repairs-items">
            {technicians.map((t) => (
              <div key={t.id} className="repair-item">
                <div className="repair-content">
                  <div className="repair-main">
                    <div className="repair-icon"><Users className="icon-sm" /></div>
                    <div>
                      <h3 className="repair-title">{t.first_name} {t.last_name} <span style={{ opacity: 0.5, fontWeight: 400 }}>@{t.username}</span></h3>
                      <p className="repair-description">{t.email}</p>
                      {t.skills?.length > 0 && (
                        <p className="repair-description">Skills: {t.skills.join(', ')}</p>
                      )}
                      {t.location && <p className="repair-date">Location: {t.location}</p>}
                    </div>
                  </div>
                  <div className="repair-meta">
                    <span className={`repair-status ${t.is_available ? 'status-completed' : 'status-cancelled'}`}>
                      {t.is_available ? 'AVAILABLE' : 'UNAVAILABLE'}
                    </span>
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

export default Technicians
