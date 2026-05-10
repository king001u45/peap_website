import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { User, Mail, Phone, Lock, Save, Edit2, X, Shield, ShieldCheck, ShieldOff } from 'lucide-react'
import { authAPI } from '../services/api'
import useAuthStore from '../store/authStore'
import '../styles/Profile.css'

const Profile = () => {
  const [isEditing, setIsEditing] = useState(false)
  const [showPasswordChange, setShowPasswordChange] = useState(false)
  const [show2faSetup, setShow2faSetup] = useState(false)
  const [qrData, setQrData] = useState(null)
  const queryClient = useQueryClient()
  const updateUser = useAuthStore((state) => state.updateUser)

  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: () => authAPI.getProfile().then((res) => res.data),
  })

  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    values: profile || {},
  })

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors },
    watch: watchPassword,
    reset: resetPassword,
  } = useForm()

  const { register: register2fa, handleSubmit: handleSubmit2fa, reset: reset2fa } = useForm()

  // ── Update profile ──────────────────────────────────────────────────────────
  const updateProfileMutation = useMutation({
    mutationFn: (data) => authAPI.updateProfile(data),
    onSuccess: (res) => {
      queryClient.invalidateQueries(['profile'])
      updateUser(res.data)
      toast.success('Profile updated!')
      setIsEditing(false)
    },
    onError: (error) => toast.error(error.response?.data?.detail || 'Failed to update profile'),
  })

  // ── Change password ─────────────────────────────────────────────────────────
  const changePasswordMutation = useMutation({
    mutationFn: (data) =>
      authAPI.changePassword({
        old_password: data.old_password,
        new_password: data.new_password,
        new_password2: data.new_password2,
      }),
    onSuccess: () => {
      toast.success('Password changed!')
      setShowPasswordChange(false)
      resetPassword()
    },
    onError: (error) => toast.error(error.response?.data?.detail || 'Failed to change password'),
  })

  // ── 2FA setup ───────────────────────────────────────────────────────────────
  const setup2faMutation = useMutation({
    mutationFn: authAPI.setup2fa,
    onSuccess: (res) => setQrData(res.data),
    onError: () => toast.error('Failed to load 2FA setup'),
  })

  const verify2faMutation = useMutation({
    mutationFn: ({ token }) => authAPI.verify2fa(token),
    onSuccess: () => {
      queryClient.invalidateQueries(['profile'])
      toast.success('2FA enabled!')
      setShow2faSetup(false)
      setQrData(null)
      reset2fa()
    },
    onError: () => toast.error('Invalid code'),
  })

  const disable2faMutation = useMutation({
    mutationFn: ({ token }) => authAPI.disable2fa(token),
    onSuccess: () => {
      queryClient.invalidateQueries(['profile'])
      toast.success('2FA disabled')
      setShow2faSetup(false)
      reset2fa()
    },
    onError: () => toast.error('Invalid code'),
  })

  const handleOpenSetup = () => {
    setShow2faSetup(true)
    if (!profile?.is_2fa_enabled) setup2faMutation.mutate()
  }

  const onSubmit = (data) => updateProfileMutation.mutate(data)

  const onPasswordSubmit = (data) => changePasswordMutation.mutate(data)

  const on2faSubmit = (data) => {
    if (profile?.is_2fa_enabled) {
      disable2faMutation.mutate(data)
    } else {
      verify2faMutation.mutate(data)
    }
  }

  if (isLoading) {
    return (
      <div className="profile-loading-container">
        <div className="profile-loading-content">
          <div className="profile-spinner"></div>
          <p className="profile-loading-text">Loading profile...</p>
        </div>
      </div>
    )
  }

  const fullName = [profile?.first_name, profile?.last_name].filter(Boolean).join(' ') || profile?.username

  return (
    <div className="profile-page">
      <div className="profile-container">
        <div className="profile-wrapper">
          <div className="profile-header">
            <h1 className="profile-title">My Profile</h1>
            <p className="profile-subtitle">Manage your account information and security</p>
          </div>

          <div className="profile-grid">
            {/* Sidebar */}
            <div className="profile-sidebar">
              <div className="profile-sidebar-card">
                <div className="profile-avatar-section">
                  <div className="profile-avatar">
                    <User className="profile-avatar-icon" />
                  </div>
                  <h2 className="profile-name">{fullName}</h2>
                  <p className="profile-username">@{profile?.username}</p>
                  <span className="profile-role-badge">{profile?.role?.toUpperCase()}</span>
                </div>
                <div className="profile-contact-info">
                  <div className="contact-info-item">
                    <Mail className="contact-info-icon" />
                    <span className="contact-info-text">{profile?.email}</span>
                  </div>
                  {profile?.phone && (
                    <div className="contact-info-item">
                      <Phone className="contact-info-icon" />
                      <span className="contact-info-text">{profile?.phone}</span>
                    </div>
                  )}
                </div>
                <div className="profile-status-section">
                  <div className="status-item">
                    <span className="status-label">2FA</span>
                    <span className={`status-value ${profile?.is_2fa_enabled ? 'verified' : 'pending'}`}>
                      {profile?.is_2fa_enabled ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Main content */}
            <div className="profile-main">
              {/* Profile info */}
              <div className="profile-card">
                <div className="card-header">
                  <h3 className="card-title">Profile Information</h3>
                  {!isEditing ? (
                    <button onClick={() => setIsEditing(true)} className="edit-btn">
                      <Edit2 className="btn-icon" /> Edit
                    </button>
                  ) : (
                    <button onClick={() => { reset(profile); setIsEditing(false) }} className="cancel-edit-btn">
                      <X className="btn-icon" /> Cancel
                    </button>
                  )}
                </div>
                <form onSubmit={handleSubmit(onSubmit)} className="profile-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">First Name</label>
                      <input
                        type="text"
                        {...register('first_name')}
                        disabled={!isEditing}
                        className="form-input"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Last Name</label>
                      <input
                        type="text"
                        {...register('last_name')}
                        disabled={!isEditing}
                        className="form-input"
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Username</label>
                    <input type="text" {...register('username')} disabled className="form-input" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input
                      type="email"
                      {...register('email', { required: 'Email is required' })}
                      disabled={!isEditing}
                      className="form-input"
                    />
                    {errors.email && <p className="form-error">{errors.email.message}</p>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input type="tel" {...register('phone')} disabled={!isEditing} className="form-input" />
                  </div>
                  {isEditing && (
                    <div className="form-actions">
                      <button type="submit" disabled={updateProfileMutation.isPending} className="save-btn">
                        <Save className="btn-icon" />
                        {updateProfileMutation.isPending ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  )}
                </form>
              </div>

              {/* Change password */}
              <div className="profile-card">
                <div className="card-header">
                  <h3 className="card-title">Change Password</h3>
                  {!showPasswordChange && (
                    <button onClick={() => setShowPasswordChange(true)} className="edit-btn">
                      <Lock className="btn-icon" /> Change
                    </button>
                  )}
                </div>
                {showPasswordChange ? (
                  <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="profile-form">
                    <div className="form-group">
                      <label className="form-label">Current Password</label>
                      <input
                        type="password"
                        {...registerPassword('old_password', { required: 'Current password is required' })}
                        className="form-input"
                      />
                      {passwordErrors.old_password && <p className="form-error">{passwordErrors.old_password.message}</p>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">New Password</label>
                      <input
                        type="password"
                        {...registerPassword('new_password', {
                          required: 'New password is required',
                          minLength: { value: 8, message: 'At least 8 characters' },
                        })}
                        className="form-input"
                      />
                      {passwordErrors.new_password && <p className="form-error">{passwordErrors.new_password.message}</p>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Confirm New Password</label>
                      <input
                        type="password"
                        {...registerPassword('new_password2', {
                          required: 'Confirm your password',
                          validate: (v) => v === watchPassword('new_password') || 'Passwords do not match',
                        })}
                        className="form-input"
                      />
                      {passwordErrors.new_password2 && <p className="form-error">{passwordErrors.new_password2.message}</p>}
                    </div>
                    <div className="form-actions">
                      <button type="button" onClick={() => { setShowPasswordChange(false); resetPassword() }} className="cancel-btn">Cancel</button>
                      <button type="submit" disabled={changePasswordMutation.isPending} className="save-btn">
                        {changePasswordMutation.isPending ? 'Updating...' : 'Update Password'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <p className="password-section-text">Keep your account secure with a strong password.</p>
                )}
              </div>

              {/* 2FA */}
              <div className="profile-card">
                <div className="card-header">
                  <h3 className="card-title">Two-Factor Authentication</h3>
                  {!show2faSetup && (
                    <button onClick={handleOpenSetup} className="edit-btn">
                      {profile?.is_2fa_enabled ? <ShieldOff className="btn-icon" /> : <ShieldCheck className="btn-icon" />}
                      {profile?.is_2fa_enabled ? 'Disable' : 'Enable'}
                    </button>
                  )}
                </div>

                {!show2faSetup ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: profile?.is_2fa_enabled ? 'var(--color-success, green)' : 'var(--color-text-secondary, #666)' }}>
                    <Shield className="btn-icon" />
                    <span>{profile?.is_2fa_enabled ? '2FA is active on your account.' : '2FA is not enabled. Enable it for extra security.'}</span>
                  </div>
                ) : (
                  <div>
                    {!profile?.is_2fa_enabled && qrData && (
                      <div style={{ marginBottom: '1rem', textAlign: 'center' }}>
                        <p style={{ marginBottom: '0.5rem', fontSize: '0.9rem' }}>Scan this QR code with your authenticator app:</p>
                        <img src={qrData.qr_code} alt="2FA QR Code" style={{ maxWidth: 200, border: '1px solid #e5e7eb', borderRadius: '0.5rem' }} />
                        <p style={{ fontSize: '0.75rem', color: '#666', marginTop: '0.5rem' }}>
                          Manual key: <code style={{ background: '#f3f4f6', padding: '0.1rem 0.3rem', borderRadius: '0.25rem' }}>{qrData.secret}</code>
                        </p>
                      </div>
                    )}
                    {setup2faMutation.isPending && <p>Loading QR code...</p>}
                    <form onSubmit={handleSubmit2fa(on2faSubmit)} className="profile-form">
                      <div className="form-group">
                        <label className="form-label">
                          {profile?.is_2fa_enabled ? 'Enter your current 2FA code to disable:' : 'Enter the 6-digit code from your app:'}
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          {...register2fa('token', { required: 'Code required', minLength: { value: 6, message: '6 digits required' } })}
                          className="form-input"
                          placeholder="123456"
                        />
                      </div>
                      <div className="form-actions">
                        <button type="button" onClick={() => { setShow2faSetup(false); setQrData(null); reset2fa() }} className="cancel-btn">Cancel</button>
                        <button type="submit" disabled={verify2faMutation.isPending || disable2faMutation.isPending} className="save-btn">
                          {profile?.is_2fa_enabled ? 'Disable 2FA' : 'Confirm & Enable'}
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>

              {/* Account info */}
              <div className="profile-card">
                <h3 className="card-title">Account Information</h3>
                <div className="account-info-list">
                  <div className="account-info-item">
                    <span className="account-info-label">Member Since</span>
                    <span className="account-info-value">
                      {profile?.date_joined && new Date(profile.date_joined).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="account-info-item">
                    <span className="account-info-label">Account ID</span>
                    <span className="account-info-value">#{profile?.id}</span>
                  </div>
                  <div className="account-info-item">
                    <span className="account-info-label">Role</span>
                    <span className="account-info-value">{profile?.role}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile
