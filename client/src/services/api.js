import axios from 'axios'
const base = `${import.meta.env.VITE_API_URL || ''}/api/v1`
const CSRF = { 'X-Requested-With': 'bizstarter' }   // required by the server on auth routes (CSRF defence)
export const api = axios.create({ baseURL: base, withCredentials: true, headers: CSRF })
// Access token lives in memory only (never localStorage). The refresh token is an HTTP-only cookie.
let token = null
export const setAccessToken = t => { token = t }
export const getAccessToken = () => token
api.interceptors.request.use(c => { if (token) c.headers.Authorization = `Bearer ${token}`; return c })
let refreshing = null
export const refreshSession = () => (refreshing ??= axios.post(`${base}/auth/refresh`, null, { withCredentials: true, headers: CSRF })
  .then(r => { token = r.data.data.accessToken; return r.data.data }).finally(() => { refreshing = null }))
api.interceptors.response.use(r => r, async err => {
  const { config, response } = err
  if (response?.status === 401 && config && !config._retry && !/auth\/(login|register|refresh|forgot|reset)/.test(config.url)) {
    config._retry = true
    try { await refreshSession(); return api(config) } catch { token = null; window.dispatchEvent(new Event('bs:logout')) }
  }
  return Promise.reject(err)
})
export const apiError = e => e?.response?.data?.error?.message || (e?.response ? 'Something went wrong. Please try again.' : 'Cannot reach the server. Check your connection.')
