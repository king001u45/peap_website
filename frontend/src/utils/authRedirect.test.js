import { describe, it, expect } from 'vitest'
import { getPostLoginPath } from './authRedirect'

describe('getPostLoginPath', () => {
  it('returns login when user is missing', () => {
    expect(getPostLoginPath(null)).toBe('/login')
    expect(getPostLoginPath(undefined)).toBe('/login')
  })

  it('sends superuser to Django admin', () => {
    expect(getPostLoginPath({ is_superuser: true, role: 'admin' })).toBe('/admin/')
  })

  it('sends all roles to dashboard', () => {
    for (const role of ['admin', 'manager', 'technician', 'customer']) {
      expect(getPostLoginPath({ role })).toBe('/dashboard')
    }
  })
})
