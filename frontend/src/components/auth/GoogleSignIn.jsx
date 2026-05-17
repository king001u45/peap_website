import React from 'react'
import { GoogleLogin } from '@react-oauth/google'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { authAPI } from '../../services/api'
import { getApiErrorMessage } from '../../config/api'
import { completeAuth } from '../../utils/completeAuth'
import useAuthStore from '../../store/authStore'

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

const GoogleSignIn = ({ onRequires2fa }) => {
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)

  if (!clientId) return null

  const handleSuccess = async (credentialResponse) => {
    const idToken = credentialResponse?.credential
    if (!idToken) {
      toast.error('Google sign-in did not return a token')
      return
    }
    try {
      const res = await authAPI.googleAuth(idToken)
      if (res.data.requires_2fa) {
        onRequires2fa?.({ user_id: res.data.user_id })
        return
      }
      await completeAuth(res.data, setAuth, navigate)
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Google sign-in failed'))
    }
  }

  return (
    <div className="google-signin-wrap" style={{ display: 'flex', justifyContent: 'center', marginTop: '1rem' }}>
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={() => toast.error('Google sign-in was cancelled or failed')}
        useOneTap={false}
        theme="outline"
        size="large"
        text="continue_with"
      />
    </div>
  )
}

export default GoogleSignIn
