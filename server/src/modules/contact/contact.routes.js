import { Router } from 'express'; import { z } from 'zod'; import rateLimit from 'express-rate-limit'; import nodemailer from 'nodemailer'
const router = Router()
const contactRecipient = process.env.CONTACT_TO || 'lemabarijoyful@gmail.com'
const schema = z.object({ name: z.string().trim().min(2).max(100), email: z.string().trim().email().max(150), organisation: z.string().trim().max(150).optional(),
  message: z.string().trim().min(10).max(2000), website: z.string().max(0).optional() }) // "website" is a honeypot
router.post('/', rateLimit({ windowMs: 60 * 60 * 1000, limit: 5 }), async (req, res, next) => {
  const p = schema.safeParse(req.body)
  if (!p.success) return res.status(422).json({ success: false, error: { message: 'Please check your details and try again.' } })
  if (!process.env.SMTP_HOST) return res.status(503).json({ success: false, error: { message: 'Email is not configured yet. Please try again later.' } })
  try {
    const t = nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } })
    const { name, email, organisation, message } = p.data
    await t.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to: contactRecipient, replyTo: email, subject: `BizStarter enquiry from ${name.replace(/[\r\n]+/g, ' ')}`, text: `${name} <${email}>\n${organisation || ''}\n\n${message}` })
    res.status(201).json({ success: true, data: { sent: true } })
  } catch (e) { next(e) }
})
export default router
