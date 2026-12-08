import { z } from 'zod'
const password = z.string().min(8, 'At least 8 characters').max(128).regex(/[A-Za-z]/, 'Include a letter').regex(/\d/, 'Include a number')
export const registerSchema = z.object({ name: z.string().trim().min(2).max(100), email: z.string().trim().toLowerCase().email().max(150), password })
export const loginSchema = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1).max(128) })
export const forgotSchema = z.object({ email: z.string().trim().toLowerCase().email() })
export const resetSchema = z.object({ token: z.string().min(20).max(200), password })
