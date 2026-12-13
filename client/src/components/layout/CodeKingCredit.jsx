import { ArrowUpRight, Sparkles } from 'lucide-react'

export default function CodeKingCredit() {
  const url = import.meta.env.VITE_CODEKING_URL || 'https://codeking-six.vercel.app/'
  const displayUrl = url.replace(/^https?:\/\//i, '').replace(/\/+$/, '')

  return <div className="motion-rise group relative isolate mt-4 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-navy via-[#163956] to-[#1d4c68] p-4 text-white shadow-[0_12px_30px_rgba(16,36,58,0.18)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_38px_rgba(16,36,58,0.25)]">
    <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-8 -z-10 h-24 w-24 rounded-full bg-gold/20 blur-2xl transition-transform duration-700 group-hover:scale-150"/>
    <div className="flex items-center justify-between">
      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-300">Built by</p>
      <span className="rounded-lg border border-white/10 bg-white/[.07] p-2 text-gold transition-transform duration-300 group-hover:rotate-12">
        <Sparkles aria-hidden="true" size={15} className="motion-pulse"/>
      </span>
    </div>
    <a href={url} target="_blank" rel="noreferrer" className="mt-2 flex items-center justify-between gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold">
      <span className="min-w-0">
        <span className="block text-lg font-bold tracking-tight text-white transition-colors group-hover:text-gold">CodeKing</span>
        <span className="block truncate text-[11px] text-slate-300">{displayUrl}</span>
      </span>
      <ArrowUpRight aria-hidden="true" size={17} className="shrink-0 text-gold transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"/>
    </a>
  </div>
}
