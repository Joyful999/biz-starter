import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
const Splash = () => <div className="grid min-h-[50vh] place-items-center text-sm text-slate-500" role="status">Loading…</div>
export function RequireAuth({ children }) { const { user, loading } = useAuth(); const loc = useLocation()
  if (loading) return <Splash/>; return user ? children : <Navigate to="/login" state={{ from: loc.pathname }} replace/> }
export function RequireBusiness({ children }) { const { business, user } = useAuth(); if (user?.role === 'SUPER_ADMIN') return <Navigate to="/admin/dashboard" replace/>; return business ? children : <Navigate to="/onboarding" replace/> }
// Client-side convenience only: every /admin API endpoint independently enforces the SUPER_ADMIN role on the server.
export function RequireAdmin({ children }) { const { user, loading } = useAuth(); if (loading) return <Splash/>; if (!user) return <Navigate to="/login" replace/>; return user.role === 'SUPER_ADMIN' ? children : <Navigate to="/app" replace/> }
export function GuestOnly({ children }) { const { user, business, loading } = useAuth()
  if (loading) return <Splash/>; return user ? <Navigate to={user.role === 'SUPER_ADMIN' ? '/admin/dashboard' : business ? '/app' : '/onboarding'} replace/> : children }
