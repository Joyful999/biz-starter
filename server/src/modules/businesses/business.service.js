import { prisma } from '../../config/prisma.js'
import { ApiError } from '../../utils/ApiError.js'
import { audit } from '../../utils/audit.js'
const TZ = { NG: 'Africa/Lagos', US: 'America/New_York' }
const DEFAULT_CATEGORIES = ['Rent', 'Transportation', 'Utilities', 'Salaries', 'Stock purchases', 'Marketing', 'Equipment', 'Internet', 'Miscellaneous']
const SEQUENCES = [['SALE', 'RCT-'], ['INVOICE', 'INV-'], ['QUOTATION', 'QUO-']]

// MVP rule: one workspace per user (enforced here, not in the schema, so multi-workspace can come later).
export async function createForUser(user, data) {
  if (await prisma.businessMember.findFirst({ where: { userId: user.id, business: { deletedAt: null } } })) throw new ApiError(409, 'You already have a business workspace')
  const b = await prisma.$transaction(async tx => {
    const business = await tx.business.create({ data: { ...data, ownerId: user.id, timezone: TZ[data.country], onboardingCompleted: true } })
    await tx.businessMember.create({ data: { businessId: business.id, userId: user.id, role: 'OWNER' } })
    await tx.expenseCategory.createMany({ data: DEFAULT_CATEGORIES.map(name => ({ businessId: business.id, name, isDefault: true })) })
    await tx.documentSequence.createMany({ data: SEQUENCES.map(([type, prefix]) => ({ businessId: business.id, type, prefix })) })
    return business
  })
  await audit({ userId: user.id, businessId: b.id, action: 'business.create', entity: 'Business', entityId: b.id })
  return b
}
export async function updateCurrent(user, business, data) {
  const b = await prisma.business.update({ where: { id: business.id }, data })   // id comes from the authenticated membership
  await audit({ userId: user.id, businessId: b.id, action: 'business.update', entity: 'Business', entityId: b.id, metadata: { fields: Object.keys(data) } })
  return b
}
