/**
 * API base URL and shared error helpers (production).
 *
 * VITE_API_URL=/api is baked in at Docker build time so the browser calls
 * the same host as the SPA; Nginx proxies /api to Gunicorn.
 */
export function getApiBaseUrl() {
  const fromEnv = import.meta.env.VITE_API_URL?.trim()
  if (fromEnv) return fromEnv.replace(/\/$/, '')
  return '/api'
}

export function isNgrokHost(hostname = window.location.hostname) {
  return /ngrok/i.test(hostname)
}

/** Human-readable message from Axios / fetch errors (validation, auth, network). */
export function getApiErrorMessage(error, fallback = 'Request failed') {
  if (!error?.response) {
    if (error?.code === 'ERR_NETWORK') {
      return 'Cannot reach the server. Ensure Docker is running (docker compose ps) and you access the site via the same public URL (domain or ngrok) that serves both the app and /api.'
    }
    return error?.message || fallback
  }

  const { status, data } = error.response

  if (typeof data === 'string') {
    return data.length > 240 ? `${fallback} (HTTP ${status})` : data
  }

  if (data?.detail) {
    return typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail)
  }

  if (data?.non_field_errors) {
    const msg = data.non_field_errors
    return Array.isArray(msg) ? msg[0] : String(msg)
  }

  if (data && typeof data === 'object') {
    for (const [field, msgs] of Object.entries(data)) {
      const msg = Array.isArray(msgs) ? msgs[0] : msgs
      const text = typeof msg === 'object' ? JSON.stringify(msg) : String(msg)
      return field === 'non_field_errors' ? text : `${field}: ${text}`
    }
  }

  return `${fallback} (HTTP ${status})`
}
