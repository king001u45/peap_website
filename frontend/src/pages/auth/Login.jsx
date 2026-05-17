import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { LogIn, KeyRound } from 'lucide-react'
import { authAPI } from '../../services/api'
import { getApiErrorMessage } from '../../config/api'
import { completeAuth } from '../../utils/completeAuth'
import useAuthStore from '../../store/authStore'
import GoogleSignIn from '../../components/auth/GoogleSignIn'
import '../../styles/Login.css'

const Login = () => {
  const navigate = useNavigate()
  const setAuth = useAuthStore((state) => state.setAuth)
  const [twoFaState, setTwoFaState] = useState(null)
  const { register, handleSubmit, formState: { errors } } = useForm()
  const { register: register2fa, handleSubmit: handleSubmit2fa, formState: { errors: errors2fa } } = useForm()

  const loginMutation = useMutation({
    mutationFn: authAPI.login,
    onSuccess: async (response) => {
      const data = response.data
      if (data.requires_2fa) {
        setTwoFaState({ user_id: data.user_id })
        return
      }
      await completeAuth(data, setAuth, navigate)
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Invalid username or password'))
    },
  })

  const twoFaMutation = useMutation({
    mutationFn: authAPI.login2fa,
    onSuccess: async (response) => {
      await completeAuth(response.data, setAuth, navigate)
    },
    onError: () => toast.error('Invalid 2FA code'),
  })

  const onSubmit = (data) => loginMutation.mutate(data)
  const on2faSubmit = (data) => twoFaMutation.mutate({ user_id: twoFaState.user_id, token: data.token })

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

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-icon-wrapper"><LogIn className="login-icon" /></div>
          <h2 className="login-title">Sign in</h2>
          <p className="login-subtitle">
            New here? <Link to="/register" className="login-link">Create an account</Link>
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

        <GoogleSignIn onRequires2fa={setTwoFaState} />
      </div>
    </div>
  )
}

export default Login
