// Sends only {tool, event}; signed-in use can be associated with the account, while public use remains anonymous.
import { getAccessToken } from '../services/api.js'
const API = import.meta.env.VITE_API_URL || ''
export function track(tool, event) {
  try {
    const headers = { 'Content-Type': 'application/json' }, token = getAccessToken()
    if (token) headers.Authorization = `Bearer ${token}`
    fetch(`${API}/api/v1/analytics/tool-event`, { method: 'POST', headers, body: JSON.stringify({ tool, event }), credentials: 'omit', keepalive: true }).catch(() => {})
  } catch { /* analytics must never break the tool */ }
}
