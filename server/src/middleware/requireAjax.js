// The refresh cookie is SameSite=None (cross-site API), so cookie-authenticated POSTs need CSRF protection.
// A custom header cannot be sent cross-origin without a CORS preflight, which only CLIENT_URL passes.
export const requireAjax = (req, res, next) =>
  req.method === 'GET' || req.method === 'OPTIONS' || req.headers['x-requested-with'] === 'bizstarter' ? next() : res.status(403).json({ success: false, error: { message: 'Forbidden' } })
