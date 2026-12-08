import * as svc from './auth.service.js'
import { asyncHandler } from '../../utils/ApiError.js'
const prod = process.env.NODE_ENV === 'production'
// Cross-site (Vercel -> Railway) needs SameSite=None; Secure. Scoped to the auth path only.
const cookie = { httpOnly: true, secure: prod, sameSite: prod ? 'none' : 'lax', path: '/api/v1/auth', maxAge: svc.REFRESH_DAYS * 864e5 }
const send = (res, status, s) => { res.cookie('bs_refresh', s.refreshToken, cookie); res.status(status).json({ success: true, data: { user: s.user, accessToken: s.accessToken } }) }
export const register = asyncHandler(async (req, res) => send(res, 201, await svc.register(req.body)))
export const login = asyncHandler(async (req, res) => send(res, 200, await svc.login(req.body)))
export const refresh = asyncHandler(async (req, res) => {
  try { send(res, 200, await svc.refresh(req.cookies?.bs_refresh)) }
  catch (e) { res.clearCookie('bs_refresh', { ...cookie, maxAge: undefined }); throw e }
})
export const logout = asyncHandler(async (req, res) => { await svc.logout(req.cookies?.bs_refresh); res.clearCookie('bs_refresh', { ...cookie, maxAge: undefined }); res.json({ success: true }) })
export const me = asyncHandler(async (req, res) => res.json({ success: true, data: { user: svc.publicUser(req.user), business: await svc.me(req.user.id) } }))
export const forgotPassword = asyncHandler(async (req, res) => { await svc.forgotPassword(req.body.email); res.json({ success: true, data: { message: 'If that email is registered, a reset link has been sent.' } }) })
export const resetPassword = asyncHandler(async (req, res) => { await svc.resetPassword(req.body); res.json({ success: true, data: { message: 'Password updated. Please log in.' } }) })
