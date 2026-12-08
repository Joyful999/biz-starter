// Atomic per-business numbering: the UPDATE takes a row lock, so concurrent transactions get distinct numbers.
export async function nextNumber(tx, businessId, type) {
  const s = await tx.documentSequence.update({ where: { businessId_type: { businessId, type } }, data: { nextNumber: { increment: 1 } } })
  return `${s.prefix}${String(s.nextNumber - 1).padStart(5, '0')}`
}
