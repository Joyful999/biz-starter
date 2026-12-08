import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, refreshSession, setAccessToken } from '../services/api.js'
const Ctx = createContext(null)
export const useAuth = () => useContext(Ctx)
const empty = { user: null, business: null, loading: false }

export function AuthProvider({ children }) {
  const [s, setS] = useState({ ...empty, loading: true })
  const loadMe = async () => { const { data } = await api.get('/auth/me'); setS({ user: data.data.user, business: data.data.business, loading: false }) }
  useEffect(() => {
    refreshSession().then(loadMe).catch(() => { setAccessToken(null); setS(empty) })   // no valid cookie = logged out
    const out = () => setS(empty); window.addEventListener('bs:logout', out); return () => window.removeEventListener('bs:logout', out)
  }, [])
  const start = async (path, body) => { const { data } = await api.post(path, body); setAccessToken(data.data.accessToken); await loadMe() }
  const value = {
    ...s,
    login: b => start('/auth/login', b), register: b => start('/auth/register', b),
    logout: useCallback(async () => { try { await api.post('/auth/logout') } catch { /* cookie cleared locally regardless */ } setAccessToken(null); setS(empty) }, []),
    refreshProfile: loadMe,
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
