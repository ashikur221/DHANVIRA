// API client — active only when VITE_API_URL is set.
// Tokens live in localStorage; the access token is refreshed automatically on 401.

const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
export const apiEnabled = !!BASE

const TOKEN_KEY = 'dhanvira-auth'

export function getSession() {
  try {
    const raw = localStorage.getItem(TOKEN_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function setSession(session) {
  if (session) localStorage.setItem(TOKEN_KEY, JSON.stringify(session))
  else localStorage.removeItem(TOKEN_KEY)
}

let refreshing = null

async function rawFetch(path, options = {}, retry = true) {
  const session = getSession()
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(session?.accessToken ? { Authorization: `Bearer ${session.accessToken}` } : {}),
      ...(options.headers || {}),
    },
  })
  if (res.status === 401 && retry && session?.refreshToken && !path.startsWith('/auth/')) {
    refreshing = refreshing || doRefresh().finally(() => { refreshing = null })
    const ok = await refreshing
    if (ok) return rawFetch(path, options, false)
  }
  return res
}

async function doRefresh() {
  const session = getSession()
  if (!session?.refreshToken) return false
  try {
    const res = await fetch(`${BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: session.refreshToken }),
    })
    if (!res.ok) { setSession(null); return false }
    const data = await res.json()
    setSession({ ...session, accessToken: data.accessToken, refreshToken: data.refreshToken, user: data.user || session.user })
    return true
  } catch {
    return false
  }
}

async function request(path, options = {}) {
  const res = await rawFetch(path, options)
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`)
  return data
}

export const api = {
  enabled: apiEnabled,

  async login(email, password) {
    const data = await request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })
    setSession({ accessToken: data.accessToken, refreshToken: data.refreshToken, user: data.user })
    return data.user
  },

  async register(name, email, password) {
    const data = await request('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) })
    setSession({ accessToken: data.accessToken, refreshToken: data.refreshToken, user: data.user })
    return data.user
  },

  async me() {
    const data = await request('/auth/me')
    const session = getSession()
    if (session) setSession({ ...session, user: data.user })
    return data.user
  },

  async logout() {
    try { await request('/auth/logout', { method: 'POST' }) } catch { /* ignore */ }
    setSession(null)
  },

  // full db hydration / persistence
  async pullDb() {
    return request('/data/sync/dump')
  },

  async pushDb(db) {
    return request('/data/sync/dump', { method: 'PUT', body: JSON.stringify({ db }) })
  },
}
