import crypto from 'node:crypto'
export const randomToken = () => crypto.randomBytes(48).toString('base64url')
export const hashToken = t => crypto.createHash('sha256').update(String(t)).digest('hex')
