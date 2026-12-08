import { jsPDF } from 'jspdf'
import { pdfMoney } from './documents.js'

export function buildPdf({ meta, d, t }) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' }), W = 210, M = 16, bottom = 278
  const navy = [16, 36, 58], gold = [214, 168, 79], muted = [99, 112, 128], ink = [37, 50, 71]
  const M$ = v => pdfMoney(v, d.currency)
  let y = 0, page = 1

  const footer = () => {
    doc.setDrawColor(229, 233, 238).line(M, 285, W - M, 285)
    doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(...muted)
      .text('Made with BizStarter · Simple tools. Smarter business.', M, 291)
      .text(`${page}`, W - M, 291, { align: 'right' })
  }
  const nextPage = () => {
    footer()
    doc.addPage()
    page += 1
    doc.setFillColor(...navy).rect(0, 0, W, 18, 'F')
    doc.setFillColor(...gold).rect(0, 18, W, 1.5, 'F')
    doc.setTextColor(255).setFont('helvetica', 'bold').setFontSize(11).text(meta.title.toUpperCase(), M, 12)
    doc.setTextColor(220, 228, 236).setFont('helvetica', 'normal').setFontSize(8).text(`No. ${d.number || '-'}`, W - M, 12, { align: 'right' })
    y = 28
  }
  const tableHead = () => {
    doc.setFillColor(...navy).roundedRect(M, y, W - 2 * M, 9, 1.5, 1.5, 'F')
    doc.setTextColor(255).setFont('helvetica', 'bold').setFontSize(8.5)
    doc.text('DESCRIPTION', M + 3, y + 6)
    doc.text('QTY', 119, y + 6, { align: 'right' })
    doc.text('UNIT PRICE', 153, y + 6, { align: 'right' })
    doc.text('TOTAL', W - M - 3, y + 6, { align: 'right' })
    y += 9
  }
  const contactLines = (prefix, legacy) => {
    const fields = [
      ['Address', d[`${prefix}Address`]],
      ['Phone', d[`${prefix}Phone`]],
      ['Email', d[`${prefix}Email`]],
    ].filter(([, value]) => value)
    const raw = fields.length ? fields.map(([label, value]) => `${label}: ${value}`) : (legacy || '').split(/\r?\n/).filter(Boolean)
    return raw.flatMap(line => doc.splitTextToSize(line, 78))
  }

  doc.setFillColor(...navy).rect(0, 0, W, 37, 'F')
  doc.setFillColor(...gold).rect(0, 37, W, 2, 'F')
  if (d.logo) {
    try {
      doc.setFillColor(255).roundedRect(M, 5, 28, 27, 2, 2, 'F')
      doc.addImage(d.logo, M + 2, 7, 24, 23, undefined, 'FAST')
    } catch { /* Unsupported images are omitted from the PDF. */ }
  }
  doc.setTextColor(255).setFont('helvetica', 'bold').setFontSize(22).text(meta.title.toUpperCase(), W - M, 17, { align: 'right' })
  doc.setTextColor(220, 228, 236).setFont('helvetica', 'normal').setFontSize(9).text(`DOCUMENT  ·  ${d.number || '-'}`, W - M, 26, { align: 'right' })

  y = 48
  const businessName = doc.splitTextToSize(d.businessName || 'Your Business', 78)
  const businessContact = contactLines('business', d.businessContact)
  const customerName = doc.splitTextToSize(d.customerName || 'Customer', 78)
  const customerContact = contactLines('customer', d.customerContact)
  const cardHeight = Math.max(34, 17 + Math.max(businessName.length + businessContact.length, customerName.length + customerContact.length) * 4.2)
  const cardWidth = (W - 2 * M - 8) / 2
  doc.setFillColor(247, 249, 252).roundedRect(M, y, cardWidth, cardHeight, 2, 2, 'F')
  doc.setFillColor(247, 249, 252).roundedRect(M + cardWidth + 8, y, cardWidth, cardHeight, 2, 2, 'F')
  doc.setFont('helvetica', 'bold').setFontSize(7.5).setTextColor(...muted).text('FROM', M + 4, y + 6)
  doc.setFont('helvetica', 'bold').setFontSize(10).setTextColor(...navy).text(businessName, M + 4, y + 12)
  doc.setFont('helvetica', 'normal').setFontSize(8.5).setTextColor(...muted).text(businessContact, M + 4, y + 12 + businessName.length * 4.2)
  const toX = M + cardWidth + 12
  doc.setFont('helvetica', 'bold').setFontSize(7.5).setTextColor(...muted).text(meta.toLabel.toUpperCase(), toX, y + 6)
  doc.setFont('helvetica', 'bold').setFontSize(10).setTextColor(...navy).text(customerName, toX, y + 12)
  if (customerContact.length) {
    doc.setFont('helvetica', 'normal').setFontSize(8.5).setTextColor(...muted).text(customerContact, toX, y + 12 + customerName.length * 4.2)
  }
  y += cardHeight + 8

  const dates = [['Issue date', d.issueDate], ...meta.extraFields.filter(f => f.pdf).map(f => [f.label, d[f.key]])].filter(r => r[1])
  if (dates.length) {
    const metaWidth = (W - 2 * M - (dates.length - 1) * 4) / dates.length
    dates.forEach(([label, value], i) => {
      const x = M + i * (metaWidth + 4)
      doc.setFillColor(255, 250, 239).roundedRect(x, y, metaWidth, 14, 2, 2, 'F')
      doc.setFont('helvetica', 'bold').setFontSize(7).setTextColor(...muted).text(String(label).toUpperCase(), x + 3, y + 5)
      doc.setFont('helvetica', 'normal').setFontSize(8.5).setTextColor(...navy).text(String(value), x + 3, y + 10.5)
    })
    y += 21
  }

  tableHead()
  t.lines.forEach((line, i) => {
    const desc = doc.splitTextToSize(line.description || '-', 82)
    const rowHeight = Math.max(9, desc.length * 4.3 + 4)
    if (y + rowHeight > bottom) {
      nextPage()
      tableHead()
    }
    if (i % 2 === 0) doc.setFillColor(248, 250, 252).rect(M, y, W - 2 * M, rowHeight, 'F')
    doc.setFont('helvetica', 'normal').setFontSize(8.5).setTextColor(...ink)
    doc.text(desc, M + 3, y + 5.5)
    doc.text(String(line.qty || 0), 119, y + 5.5, { align: 'right' })
    doc.text(M$(Number(line.price) || 0), 153, y + 5.5, { align: 'right' })
    doc.setFont('helvetica', 'bold').text(M$(line.total), W - M - 3, y + 5.5, { align: 'right' })
    doc.setDrawColor(232, 236, 241).line(M, y + rowHeight, W - M, y + rowHeight)
    y += rowHeight
  })

  const summaryRows = 2 + (t.discount > 0 ? 1 : 0) + (Number(d.taxRate) > 0 ? 1 : 0) + (meta.type === 'receipt' ? 2 : 0)
  if (y + summaryRows * 7 + 16 > bottom) nextPage()
  y += 7
  const totalLine = (label, value, total = false) => {
    if (total) {
      doc.setFillColor(255, 248, 230).roundedRect(112, y - 5, W - M - 112, 12, 1.5, 1.5, 'F')
      doc.setDrawColor(...gold).line(112, y - 5, W - M, y - 5)
    }
    doc.setFont('helvetica', total ? 'bold' : 'normal').setFontSize(total ? 10.5 : 8.5)
    doc.setTextColor(...(total ? navy : muted)).text(label, 116, y + (total ? 2 : 0))
    doc.setFont('helvetica', total ? 'bold' : 'normal').setTextColor(...navy).text(value, W - M - 3, y + (total ? 2 : 0), { align: 'right' })
    y += total ? 11 : 6
  }
  totalLine('Subtotal', M$(t.subtotal))
  if (t.discount > 0) totalLine('Discount', `- ${M$(t.discount)}`)
  if (Number(d.taxRate) > 0) totalLine(`${d.taxName || 'Tax'} (${d.taxRate}%)`, M$(t.tax))
  totalLine('TOTAL', M$(t.total), true)
  if (meta.type === 'receipt') {
    totalLine('Amount paid', M$(Number(d.amountPaid) || 0))
    totalLine('Balance', M$(Math.max(0, t.total - (Number(d.amountPaid) || 0))))
  }

  const notes = [[meta.notesLabel, d.notes], ...(meta.type === 'receipt' ? [['Payment details', `${d.paymentMethod || ''}${d.reference ? ` · Ref: ${d.reference}` : ''}`]] : [])].filter(([, value]) => value)
  if (notes.length) {
    y += 5
    notes.forEach(([label, value]) => {
      const lines = doc.splitTextToSize(String(value), W - 2 * M - 8)
      const blockHeight = 12 + lines.length * 4.2
      if (y + blockHeight > bottom) nextPage()
      doc.setFillColor(247, 249, 252).roundedRect(M, y, W - 2 * M, blockHeight, 2, 2, 'F')
      doc.setFont('helvetica', 'bold').setFontSize(8).setTextColor(...navy).text(String(label), M + 4, y + 5)
      doc.setFont('helvetica', 'normal').setFontSize(8.5).setTextColor(...muted).text(lines, M + 4, y + 10)
      y += blockHeight + 4
    })
  }

  footer()
  return doc
}
