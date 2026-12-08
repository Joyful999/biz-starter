import { prisma } from '../../config/prisma.js'
import { ApiError } from '../../utils/ApiError.js'
import { audit } from '../../utils/audit.js'
const withLow = p => ({ ...p, isLow: p.trackInventory && Number(p.stockQty) <= Number(p.lowStockThreshold) })
const dupSku = e => { if (e.code === 'P2002') throw new ApiError(409, 'Another product already uses that SKU'); throw e }
const find = async (business, id) => { const p = await prisma.product.findFirst({ where: { id, businessId: business.id, deletedAt: null } }); if (!p) throw new ApiError(404, 'Product not found'); return p }

// Crossing the low-stock threshold creates one notification for the business owner (not repeated while stock stays low).
export async function notifyIfLow(tx, business, product, before, after) {
  if (!product.trackInventory) return
  const th = Number(product.lowStockThreshold)
  if (Number(before) > th && Number(after) <= th)
    await tx.notification.create({ data: { userId: business.ownerId, businessId: business.id, type: 'LOW_STOCK', title: `Low stock: ${product.name}`, body: `${after} left (alert level ${th}).` } })
}
export async function list(business, q) {
  const where = { businessId: business.id, deletedAt: null, ...(q.status !== 'all' && { isActive: q.status === 'active' }), ...(q.category && { category: q.category }), ...(q.q && { OR: [{ name: { contains: q.q } }, { sku: { contains: q.q } }] }) }
  if (q.lowStock === 'true') where.id = { in: (await prisma.$queryRaw`SELECT id FROM Product WHERE businessId = ${business.id} AND deletedAt IS NULL AND trackInventory = 1 AND stockQty <= lowStockThreshold`).map(r => r.id) }
  const [products, total, cats] = await Promise.all([prisma.product.findMany({ where, orderBy: { name: 'asc' }, skip: (q.page - 1) * q.pageSize, take: q.pageSize }), prisma.product.count({ where }),
    prisma.product.findMany({ where: { businessId: business.id, deletedAt: null, category: { not: null } }, distinct: ['category'], select: { category: true } })])
  return { products: products.map(withLow), categories: cats.map(c => c.category).sort(), pagination: { page: q.page, pageSize: q.pageSize, total } }
}
export async function summary(business) {
  const [r] = await prisma.$queryRaw`SELECT COUNT(*) AS products, COALESCE(SUM(stockQty),0) AS units, COALESCE(SUM(stockQty * costPrice),0) AS value,
    COALESCE(SUM(CASE WHEN trackInventory = 1 AND stockQty <= lowStockThreshold THEN 1 ELSE 0 END),0) AS low FROM Product WHERE businessId = ${business.id} AND deletedAt IS NULL`
  return { products: Number(r.products), units: Number(r.units), inventoryValue: Number(r.value).toFixed(2), lowStock: Number(r.low), currency: business.currency }
}
export const get = async (business, id) => withLow(await find(business, id))
export async function create(user, business, d) {
  const { stockQty, ...data } = d, initial = data.trackInventory ? stockQty : 0
  try {
    const p = await prisma.$transaction(async tx => {
      const created = await tx.product.create({ data: { ...data, businessId: business.id, currency: business.currency, stockQty: initial } })
      if (initial > 0) await tx.stockMovement.create({ data: { businessId: business.id, productId: created.id, type: 'INITIAL', quantityChange: initial, balanceAfter: initial, reason: 'Opening stock', createdById: user.id } })
      return created
    })
    await audit({ userId: user.id, businessId: business.id, action: 'product.create', entity: 'Product', entityId: p.id }); return withLow(p)
  } catch (e) { dupSku(e) }
}
export async function update(user, business, id, d) {
  await find(business, id)
  try { const p = await prisma.product.update({ where: { id }, data: d }); await audit({ userId: user.id, businessId: business.id, action: 'product.update', entity: 'Product', entityId: id, metadata: { fields: Object.keys(d) } }); return withLow(p) } catch (e) { dupSku(e) }
}
// Soft delete keeps sale history intact; the SKU is released for reuse.
export async function remove(user, business, id) {
  await find(business, id)
  await prisma.product.update({ where: { id }, data: { deletedAt: new Date(), isActive: false, sku: null } })
  await audit({ userId: user.id, businessId: business.id, action: 'product.delete', entity: 'Product', entityId: id })
}
export async function adjust(user, business, id, { type, quantity, reason }) {
  const result = await prisma.$transaction(async tx => {
    const p = await tx.product.findFirst({ where: { id, businessId: business.id, deletedAt: null } })
    if (!p) throw new ApiError(404, 'Product not found'); if (!p.trackInventory) throw new ApiError(422, 'This product does not track inventory')
    if (type === 'IN') await tx.product.update({ where: { id }, data: { stockQty: { increment: quantity } } })
    else { const r = await tx.product.updateMany({ where: { id, businessId: business.id, stockQty: { gte: quantity } }, data: { stockQty: { decrement: quantity } } }); if (r.count !== 1) throw new ApiError(409, 'Stock cannot go below zero') }
    const after = await tx.product.findUnique({ where: { id } })
    await tx.stockMovement.create({ data: { businessId: business.id, productId: id, type: type === 'IN' ? 'ADJUSTMENT_IN' : 'ADJUSTMENT_OUT', quantityChange: type === 'IN' ? quantity : -quantity, balanceAfter: after.stockQty, reason, createdById: user.id } })
    await notifyIfLow(tx, business, p, p.stockQty, after.stockQty); return after
  })
  await audit({ userId: user.id, businessId: business.id, action: 'product.adjust_stock', entity: 'Product', entityId: id, metadata: { type, quantity, reason } }); return withLow(result)
}
export async function movements(business, q) {
  const where = { businessId: business.id, ...(q.productId && { productId: q.productId }) }
  const [rows, total] = await Promise.all([prisma.stockMovement.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (q.page - 1) * q.pageSize, take: q.pageSize, include: { product: { select: { name: true, sku: true } } } }), prisma.stockMovement.count({ where })])
  return { movements: rows, pagination: { page: q.page, pageSize: q.pageSize, total } }
}
