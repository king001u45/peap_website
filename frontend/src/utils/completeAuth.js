import toast from 'react-hot-toast'
import { authAPI } from '../services/api'
import { getPostLoginPath } from './authRedirect'

/** Store tokens, load profile, toast, and route by role / superuser. */
export async function completeAuth(data, setAuth, navigate, { successMessage } = {}) {
  localStorage.setItem('access', data.access)
  localStorage.setItem('refresh', data.refresh)

  let user = data.user
  try {
    const profileRes = await authAPI.getProfile()
    user = profileRes.data
  } catch {
    /* use user from login response */
  }

  setAuth(user, data.access, data.refresh)
  toast.success(successMessage || 'Signed in successfully')

  const path = getPostLoginPath(user)
  if (path === '/admin/') {
    window.location.href = path
    return
  }
  navigate(path)
}
