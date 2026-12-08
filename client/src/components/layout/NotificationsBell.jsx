import { useEffect, useRef, useState } from 'react'
import { Bell } from 'lucide-react'
import { useFetch } from '../../hooks/useFetch.js'; import { api } from '../../services/api.js'
export default function NotificationsBell() {
  const { data, reload } = useFetch('/notifications'), [open, setOpen] = useState(false), ref = useRef(null)
  useEffect(() => { const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }; document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h) }, [])
  const toggle = () => { if (!open) reload(); setOpen(!open) }
  const markAll = async () => { await api.post('/notifications/read-all'); reload() }
  const unread = data?.unread || 0
  return <div className="relative" ref={ref}><button onClick={toggle} aria-label={`Notifications, ${unread} unread`} aria-expanded={open} className="relative rounded-xl p-2 hover:bg-slate-100"><Bell size={20}/>{unread > 0 && <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-navy-dark">{unread}</span>}</button>
    {open && <div className="absolute right-0 z-20 mt-2 w-80 rounded-xl2 bg-white p-3 shadow-card"><div className="mb-2 flex justify-between text-sm"><b className="text-navy">Notifications</b>{unread > 0 && <button className="text-navy underline" onClick={markAll}>Mark all read</button>}</div>
      {data?.notifications.length ? <ul className="max-h-72 divide-y divide-slate-100 overflow-auto text-sm">{data.notifications.map(n => <li key={n.id} className={`py-2 ${n.readAt ? 'text-slate-400' : ''}`}><p className="font-medium">{n.title}</p><p className="text-xs">{n.body}</p></li>)}</ul> : <p className="py-4 text-center text-sm text-slate-500">No notifications.</p>}</div>}</div>
}
