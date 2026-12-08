// Time-zone-aware ranges without external libraries. Returned ranges are [start, end) in UTC instants.
const parts = (ts, tz) => {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })
  return Object.fromEntries(f.formatToParts(new Date(ts)).map(p => [p.type, p.value]))
}
const offset = (ts, tz) => { const o = parts(ts, tz); return Date.UTC(+o.year, o.month - 1, +o.day, +o.hour, +o.minute, +o.second) - Math.floor(ts / 1000) * 1000 }
export function zonedMidnight(y, m, d, tz) { const g = Date.UTC(y, m - 1, d); let t = g - offset(g, tz); t = g - offset(t, tz); return new Date(t) }
export const localYMD = (date, tz) => { const o = parts(date.getTime(), tz); return { y: +o.year, m: +o.month, d: +o.day } }
const pad = n => String(n).padStart(2, '0')
export const dayKey = (date, tz) => { const { y, m, d } = localYMD(date, tz); return `${y}-${pad(m)}-${pad(d)}` }
const parseYMD = s => { const x = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); if (!x) throw new RangeError('Invalid date range'); return [+x[1], +x[2], +x[3]] }

export function resolveRange({ range = 'month', from, to } = {}, tz, now = new Date()) {
  const { y, m, d } = localYMD(now, tz), at = (yy, mm, dd) => zonedMidnight(yy, mm, dd, tz)
  switch (range) {
    case 'today': return { start: at(y, m, d), end: at(y, m, d + 1) }
    case 'week': { const dow = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7; return { start: at(y, m, d - dow), end: at(y, m, d - dow + 7) } }   // weeks start Monday
    case 'month': return { start: at(y, m, 1), end: at(y, m + 1, 1) }
    case 'year': return { start: at(y, 1, 1), end: at(y + 1, 1, 1) }
    case 'custom': {
      const [fy, fm, fd] = parseYMD(from), [ty, tm, td] = parseYMD(to)
      const start = at(fy, fm, fd), end = at(ty, tm, td + 1)
      if (end <= start) throw new RangeError('End date must not be before start date')
      if (end - start > 366 * 864e5) throw new RangeError('Date range cannot exceed one year')
      return { start, end }
    }
    default: throw new RangeError('Invalid range')
  }
}
// Calendar keys for every day in [start,end) in the business time zone.
export function dayKeys(start, end, tz) {
  const { y, m, d } = localYMD(start, tz), keys = []
  for (let i = 0; ; i++) { const k = new Date(Date.UTC(y, m - 1, d + i)); if (zonedMidnight(k.getUTCFullYear(), k.getUTCMonth() + 1, k.getUTCDate(), tz) >= end) break; keys.push(k.toISOString().slice(0, 10)) }
  return keys
}
// A date-only input ("2026-11-09") arrives as UTC midnight. Re-anchor it to midnight in the business time zone so it
// displays and buckets as the intended calendar day everywhere. Real timestamps (non-midnight) pass through unchanged.
export const normDate = (d, tz) => (d.getUTCHours() || d.getUTCMinutes() || d.getUTCSeconds() || d.getUTCMilliseconds()) ? d : zonedMidnight(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), tz)
