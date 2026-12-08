export function assertEnv() {
  const missing = ['DATABASE_URL', 'JWT_ACCESS_SECRET', 'CLIENT_URL'].filter(k => !process.env[k])
  if (missing.length) throw new Error(`Missing environment variables: ${missing.join(', ')}`)
  if (process.env.NODE_ENV === 'production' && process.env.JWT_ACCESS_SECRET.length < 32) throw new Error('JWT_ACCESS_SECRET must be at least 32 characters in production')
}
