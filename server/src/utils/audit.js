import { prisma } from '../config/prisma.js'
export async function audit({ userId, businessId, action, entity, entityId, metadata }) {
  try { await prisma.auditLog.create({ data: { userId, businessId, action, entity, entityId, metadata: metadata === undefined ? undefined : JSON.stringify(metadata) } }) }
  catch (e) { console.error('audit write failed', e.code || e.message) }
}
