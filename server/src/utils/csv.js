// CSV for Excel/Sheets. Text cells starting with = + - @ (or tab/CR) are prefixed with ' so they cannot run as formulas.
const fmtDate = (v, tz) => v ? new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(new Date(v)) : ''
const esc = v => { const s = String(v ?? ''); return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }
const safeText = v => { const s = String(v ?? ''); return /^[=+\-@\t\r]/.test(s) ? `'${s}` : s }
function cell(v, type, tz) {
  if (v === null || v === undefined || v === '') return ''
  if (type === 'money') return Number(v).toFixed(2)
  if (type === 'number' || type === 'percent') return String(Number(v))
  if (type === 'date') return fmtDate(v, tz)
  return safeText(v)
}
export function toCsv(report, tz) {
  const lines = [report.columns.map(c => esc(safeText(c.label))).join(',')]
  for (const r of report.rows) lines.push(report.columns.map(c => esc(cell(r[c.key], c.type, tz))).join(','))
  if (report.summary?.length) { lines.push(''); lines.push('Summary'); for (const s of report.summary) lines.push([esc(safeText(s.label)), esc(cell(s.value, s.type, tz))].join(',')) }
  if (report.note) { lines.push(''); lines.push(esc(safeText(report.note))) }
  return '\uFEFF' + lines.join('\r\n') + '\r\n'   // BOM so Excel reads UTF-8 (₦, accents) correctly
}
