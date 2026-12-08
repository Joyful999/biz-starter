import { jsPDF } from 'jspdf'
import { pdfMoney } from './documents.js'
import { fmtDate } from './sales.js'
const cell = (v, type, rep, tz) => v === '' || v === null || v === undefined ? '' : type === 'money' ? pdfMoney(Number(v), rep.currency) : type === 'date' ? fmtDate(v, tz) : type === 'percent' ? `${v}%` : String(v)

export function buildReportPdf(rep, b, periodLabel) {
  const tz = b.timezone, wide = rep.columns.length > 5, doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: wide ? 'landscape' : 'portrait' })
  const W = wide ? 297 : 210, H = wide ? 210 : 297, M = 14, usable = W - 2 * M
  let y = 18
  doc.setTextColor(16, 36, 58).setFont('helvetica', 'bold').setFontSize(18).text(rep.title, M, y)
  doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(90).text(`${b.name} · ${rep.currency}${periodLabel ? ' · ' + periodLabel : ''}`, M, y + 6); y += 14
  if (rep.summary?.length) { doc.setFontSize(9.5); rep.summary.forEach(s => { doc.setTextColor(90).text(s.label, M, y); doc.setTextColor(16, 36, 58).setFont('helvetica', 'bold').text(cell(s.value, s.type, rep, tz), M + 70, y); doc.setFont('helvetica', 'normal'); y += 5.5 }); y += 3 }
  if (rep.breakdown) { doc.setFont('helvetica', 'bold').setTextColor(16, 36, 58).text(rep.breakdown.title, M, y); y += 5.5; doc.setFont('helvetica', 'normal').setTextColor(90)
    rep.breakdown.rows.forEach(r => { doc.text(String(r.label), M, y); doc.text(pdfMoney(r.value, rep.currency), M + 70, y, { align: 'right' }); y += 5 }); y += 3 }
  const weights = rep.columns.map(c => c.type === 'text' ? 2 : 1), total = weights.reduce((a, b) => a + b, 0), widths = weights.map(w => usable * w / total)
  const xs = widths.reduce((acc, w, i) => (acc.push(i ? acc[i - 1] + widths[i - 1] : M), acc), [])
  const header = () => { doc.setFillColor(16, 36, 58).rect(M, y, usable, 7, 'F'); doc.setTextColor(255).setFont('helvetica', 'bold').setFontSize(8)
    rep.columns.forEach((c, i) => { const right = c.type !== 'text' && c.type !== 'date'; doc.text(doc.splitTextToSize(c.label, widths[i] - 2)[0], right ? xs[i] + widths[i] - 1.5 : xs[i] + 1.5, y + 4.8, { align: right ? 'right' : 'left' }) }); y += 7 }
  header()
  rep.rows.forEach(r => {
    if (y > H - 20) { doc.addPage(); y = 16; header() }
    doc.setFont('helvetica', r.bold ? 'bold' : 'normal').setFontSize(8).setTextColor(37, 50, 71)
    rep.columns.forEach((c, i) => { const right = c.type !== 'text' && c.type !== 'date', t = doc.splitTextToSize(cell(r[c.key], c.type, rep, tz), widths[i] - 3)[0] || ''; doc.text(t, right ? xs[i] + widths[i] - 1.5 : xs[i] + 1.5, y + 4.5, { align: right ? 'right' : 'left' }) })
    doc.setDrawColor(235).line(M, y + 6.5, M + usable, y + 6.5); y += 6.5 })
  if (!rep.rows.length) { doc.setTextColor(120).setFontSize(9).text('No records for this period.', M, y + 6); y += 10 }
  const notes = [rep.truncated && 'Showing the first 5,000 rows only.', rep.note].filter(Boolean)
  if (notes.length) { if (y > H - 24) { doc.addPage(); y = 16 } y += 6; doc.setFont('helvetica', 'italic').setFontSize(8).setTextColor(110); notes.forEach(n => { const l = doc.splitTextToSize(n, usable); doc.text(l, M, y); y += l.length * 4 }) }
  const pages = doc.getNumberOfPages()
  for (let i = 1; i <= pages; i++) { doc.setPage(i); doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(150).text(`Generated with BizStarter · Page ${i} of ${pages}`, W / 2, H - 8, { align: 'center' }) }
  return doc
}
