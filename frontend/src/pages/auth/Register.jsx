import React from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { UserPlus } from 'lucide-react'
import { authAPI } from '../../services/api'
import { getApiErrorMessage } from '../../config/api'
import useAuthStore from '../../store/authStore'
import { completeAuth } from '../../utils/completeAuth'
import GoogleSignIn from '../../components/auth/GoogleSignIn'
import '../../styles/Register.css'

/**
 * Registration is for customers only.
 * API expects: username, email, password, password2, first_name, last_name, phone, address
 */
const Register = () => {
  const navigate = useNavigate()
  const setAuth = useAuthStore((state) => state.setAuth)
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
  const { register, handleSubmit, watch, formState: { errors } } = useForm()
  const password = watch('password')

  const registerMutation = useMutation({
    mutationFn: authAPI.register,
    onSuccess: async (response) => {
      const data = response.data
      if (data.access && data.refresh) {
        await completeAuth(data, setAuth, navigate, {
          successMessage: 'Account created! Welcome to PEAP Technologies.',
        })
      } else {
        toast.success('Account created! Please sign in.')
        navigate('/login')
      }
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Registration failed'))
    },
  })

  const onSubmit = (data) => {
    const { password2_confirm: confirm, ...rest } = data
    registerMutation.mutate({ ...rest, password2: confirm })
  }

  return (
    <div className="register-container">
      <div className="register-card">
        <div className="register-header">
          <div className="register-icon-wrapper">
            <UserPlus className="register-icon" />
          </div>
          <h2 className="register-title">Create customer account</h2>
          <p className="register-subtitle">
            Already have an account? <Link to="/login" className="register-link">Sign in</Link>
          </p>
        </div>

        <form className="register-form" onSubmit={handleSubmit(onSubmit)}>
          <div className="form-fields">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="first_name" className="form-label">First Name *</label>
                <input
                  id="first_name"
                  type="text"
                  {...register('first_name', { required: 'First name is required' })}
                  className="form-input"
                  placeholder="Your First Name"
                />
                {errors.first_name && <p className="form-error">{errors.first_name.message}</p>}
              </div>
              <div className="form-group">
                <label htmlFor="last_name" className="form-label">Last Name *</label>
                <input
                  id="last_name"
                  type="text"
                  {...register('last_name', { required: 'Last name is required' })}
                  className="form-input"
                  placeholder="Your Last name"
                />
                {errors.last_name && <p className="form-error">{errors.last_name.message}</p>}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="username" className="form-label">Username *</label>
              <input
                id="username"
                type="text"
                {...register('username', {
                  required: 'Username is required',
                  minLength: { value: 3, message: 'At least 3 characters' },
                })}
                className="form-input"
                placeholder="Your User Name"
              />
              {errors.username && <p className="form-error">{errors.username.message}</p>}
            </div>

            <div className="form-group">
              <label htmlFor="email" className="form-label">Email *</label>
              <input
                id="email"
                type="email"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' },
                })}
                className="form-input"
                placeholder="yourmail@example.com"
              />
              {errors.email && <p className="form-error">{errors.email.message}</p>}
            </div>

            <div className="form-group">
              <label htmlFor="phone" className="form-label">Phone (optional)</label>
              <input id="phone" type="tel" {...register('phone')} className="form-input" placeholder="+1234567890" />
            </div>

            <div className="form-group">
              <label htmlFor="address" className="form-label">Address (optional)</label>
              <input id="address" type="text" {...register('address')} className="form-input" placeholder="Your address" />
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">Password *</label>
              <input
                id="password"
                type="password"
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 8, message: 'At least 8 characters' },
                })}
                className="form-input"
                placeholder="••••••••"
              />
              {errors.password && <p className="form-error">{errors.password.message}</p>}
            </div>

            <div className="form-group">
              <label htmlFor="password2_confirm" className="form-label">Confirm password *</label>
              <input
                id="password2_confirm"
                type="password"
                {...register('password2_confirm', {
                  required: 'Confirm your password',
                  validate: (v) => v === password || 'Passwords do not match',
                })}
                className="form-input"
                placeholder="••••••••"
              />
              {errors.password2_confirm && <p className="form-error">{errors.password2_confirm.message}</p>}
            </div>
          </div>

          <button type="submit" disabled={registerMutation.isPending} className="submit-button">
            {registerMutation.isPending ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        {googleClientId && (
          <div className="oauth-section">
            <div className="auth-divider"><span>or continue with</span></div>
            <GoogleSignIn />
          </div>
        )}
      </div>
    </div>
  )
}

export default Register
