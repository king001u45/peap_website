import { describe, it, expect, beforeEach } from 'vitest'
import useAuthStore from './authStore'

describe('authStore', () => {
  beforeEach(() => {
    useAuthStore.getState().logout()
  })

  it('starts logged out', () => {
    const state = useAuthStore.getState()
    expect(state.isAuthenticated).toBe(false)
    expect(state.user).toBeNull()
  })

  it('setAuth stores user and tokens', () => {
    const user = { id: 1, username: 'joe', role: 'customer' }
    useAuthStore.getState().setAuth(user, 'access-token', 'refresh-token')
    const state = useAuthStore.getState()
    expect(state.isAuthenticated).toBe(true)
    expect(state.user).toEqual(user)
    expect(localStorage.getItem('access')).toBe('access-token')
    expect(localStorage.getItem('refresh')).toBe('refresh-token')
  })

  it('logout clears session', () => {
    useAuthStore.getState().setAuth({ id: 1 }, 'a', 'r')
    useAuthStore.getState().logout()
    const state = useAuthStore.getState()
    expect(state.isAuthenticated).toBe(false)
    expect(localStorage.getItem('access')).toBeNull()
  })

  it('updateUser merges profile fields', () => {
    useAuthStore.getState().setAuth({ id: 1, username: 'joe' }, 'a', 'r')
    useAuthStore.getState().updateUser({ phone: '+256700' })
    expect(useAuthStore.getState().user.phone).toBe('+256700')
  })
})
