import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { LogIn, User, UserCog, Shield, KeyRound } from 'lucide-react'
import { authAPI } from '../../services/api'
import useAuthStore from '../../store/authStore'
import '../../styles/Login.css'

const LOGIN_AS_OPTIONS = {
  customer: {
    label: 'Customer',
    description: 'Book repairs, track orders, make payments',
    icon: User,
    showSignUp: true,
  },
  staff: {
    label: 'Technician / Admin',
    description: 'Login only — accounts are created by administrators',
    icon: UserCog,
    showSignUp: false,
  },
}

const Login = () => {
  const navigate = useNavigate()
  const setAuth = useAuthStore((state) => state.setAuth)
  const [loginAs, setLoginAs] = useState(null)
  const [twoFaState, setTwoFaState] = useState(null) // { user_id }
  const { register, handleSubmit, formState: { errors } } = useForm()
  const { register: register2fa, handleSubmit: handleSubmit2fa, formState: { errors: errors2fa } } = useForm()

  const loginMutation = useMutation({
    mutationFn: authAPI.login,
    onSuccess: async (response) => {
      const data = response.data

      // 2FA required
      if (data.requires_2fa) {
        setTwoFaState({ user_id: data.user_id })
        return
      }

      // Normal login — store tokens and fetch profile
      localStorage.setItem('access', data.access)
      localStorage.setItem('refresh', data.refresh)
      try {
        const profileRes = await authAPI.getProfile()
        setAuth(profileRes.data, data.access, data.refresh)
      } catch {
        setAuth(data.user || {}, data.access, data.refresh)
      }
      toast.success('Login successful!')
      navigate('/dashboard')
    },
    onError: (error) => {
      const msg = error.response?.data?.detail || 'Invalid username or password'
      toast.error(typeof msg === 'string' ? msg : 'Login failed')
    },
  })

  const twoFaMutation = useMutation({
    mutationFn: authAPI.login2fa,
    onSuccess: async (response) => {
      const data = response.data
      localStorage.setItem('access', data.access)
      localStorage.setItem('refresh', data.refresh)
      try {
        const profileRes = await authAPI.getProfile()
        setAuth(profileRes.data, data.access, data.refresh)
      } catch {
        setAuth(data.user || {}, data.access, data.refresh)
      }
      toast.success('Login successful!')
      navigate('/dashboard')
    },
    onError: () => toast.error('Invalid 2FA code'),
  })

  const onSubmit = (data) => loginMutation.mutate(data)
  const on2faSubmit = (data) => twoFaMutation.mutate({ user_id: twoFaState.user_id, token: data.token })

  // ── 2FA step ───────────────────────────────────────────────────────────────
  if (twoFaState) {
    return (
      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <div className="login-icon-wrapper"><KeyRound className="login-icon" /></div>
            <h2 className="login-title">Two-Factor Auth</h2>
            <p className="login-subtitle">Enter the 6-digit code from your authenticator app</p>
          </div>
          <form className="login-form" onSubmit={handleSubmit2fa(on2faSubmit)}>
            <div className="form-group">
              <label htmlFor="token" className="form-label">Authentication Code</label>
              <input
                id="token"
                type="text"
                inputMode="numeric"
                maxLength={6}
                {...register2fa('token', { required: 'Code is required', minLength: { value: 6, message: '6-digit code required' } })}
                className="form-input"
                placeholder="123456"
                autoFocus
              />
              {errors2fa.token && <p className="form-error">{errors2fa.token.message}</p>}
            </div>
            <button type="submit" disabled={twoFaMutation.isPending} className="submit-button">
              {twoFaMutation.isPending ? 'Verifying...' : 'Verify'}
            </button>
            <button type="button" className="login-back-type" onClick={() => setTwoFaState(null)}>
              ← Back to login
            </button>
          </form>
        </div>
      </div>
    )
  }

  // ── Choose account type ────────────────────────────────────────────────────
  if (loginAs === null) {
    return (
      <div className="login-container">
        <div className="login-card login-choose-card">
          <div className="login-header">
            <div className="login-icon-wrapper"><LogIn className="login-icon" /></div>
            <h2 className="login-title">Sign in</h2>
            <p className="login-subtitle">Choose your account type to continue</p>
          </div>
          <div className="login-choose-options">
            {Object.entries(LOGIN_AS_OPTIONS).map(([key, opt]) => {
              const Icon = opt.icon
              return (
                <button key={key} type="button" className="login-choose-btn" onClick={() => setLoginAs(key)}>
                  <Icon className="login-choose-icon" />
                  <span className="login-choose-label">{opt.label}</span>
                  <span className="login-choose-desc">{opt.description}</span>
                </button>
              )
            })}
          </div>
          <p className="login-admin-hint">
            <Shield className="icon-inline" />
            Admin login: use the "Technician / Admin" option.
          </p>
        </div>
      </div>
    )
  }

  const opt = LOGIN_AS_OPTIONS[loginAs]

  return (
    <div className="login-container">
      <div className="login-card">
        <button type="button" className="login-back-type" onClick={() => setLoginAs(null)}>
          ← Change account type
        </button>
        <div className="login-header">
          <div className="login-icon-wrapper"><LogIn className="login-icon" /></div>
          <h2 className="login-title">
            {loginAs === 'customer' ? 'Customer sign in' : 'Technician / Admin sign in'}
          </h2>
          <p className="login-subtitle">
            {opt.showSignUp ? (
              <>New here? <Link to="/register" className="login-link">Create an account</Link></>
            ) : (
              'Accounts are created by an administrator.'
            )}
          </p>
        </div>

        <form className="login-form" onSubmit={handleSubmit(onSubmit)}>
          <div className="form-fields">
            <div className="form-group">
              <label htmlFor="username" className="form-label">Username</label>
              <input
                id="username"
                type="text"
                autoComplete="username"
                {...register('username', { required: 'Username is required' })}
                className="form-input"
                placeholder="Enter your username"
              />
              {errors.username && <p className="form-error">{errors.username.message}</p>}
            </div>
            <div className="form-group">
              <label htmlFor="password" className="form-label">Password</label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                {...register('password', { required: 'Password is required' })}
                className="form-input"
                placeholder="Enter your password"
              />
              {errors.password && <p className="form-error">{errors.password.message}</p>}
            </div>
          </div>
          <Link to="/password-reset" className="login-link" style={{ display: 'block', textAlign: 'right', marginBottom: '1rem', fontSize: '0.85rem' }}>
            Forgot password?
          </Link>
          <button type="submit" disabled={loginMutation.isPending} className="submit-button">
            {loginMutation.isPending ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default Login
