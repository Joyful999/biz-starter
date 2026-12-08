import nodemailer from 'nodemailer'
export const mailConfigured = () => Boolean(process.env.SMTP_HOST)
export async function sendMail({ to, subject, text }) {
  if (!mailConfigured()) return false
  const t = nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } })
  await t.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to, subject, text }); return true
}
