import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { getApiBaseUrl, getApiErrorMessage, isNgrokHost } from './api'

describe('api helpers', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_API_URL', '/api')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('getApiBaseUrl uses VITE_API_URL without trailing slash', () => {
    expect(getApiBaseUrl()).toBe('/api')
  })

  it('getApiBaseUrl defaults to /api when env unset', () => {
    vi.stubEnv('VITE_API_URL', '')
    expect(getApiBaseUrl()).toBe('/api')
  })

  it('isNgrokHost detects ngrok hostnames', () => {
    expect(isNgrokHost('abc.ngrok-free.app')).toBe(true)
    expect(isNgrokHost('localhost')).toBe(false)
  })

  it('getApiErrorMessage handles network errors', () => {
    const msg = getApiErrorMessage({ code: 'ERR_NETWORK' })
    expect(msg).toContain('Cannot reach the server')
  })

  it('getApiErrorMessage handles DRF detail', () => {
    const msg = getApiErrorMessage({
      response: { status: 400, data: { detail: 'Invalid credentials.' } },
    })
    expect(msg).toBe('Invalid credentials.')
  })

  it('getApiErrorMessage handles field errors', () => {
    const msg = getApiErrorMessage({
      response: { status: 400, data: { username: ['This field is required.'] } },
    })
    expect(msg).toBe('username: This field is required.')
  })
})
