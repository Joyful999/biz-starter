import { useEffect } from 'react'
// Private areas must never be indexed (robots.txt also disallows them).
export default function NoIndex() {
  useEffect(() => { const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex,nofollow'; document.head.appendChild(m); return () => m.remove() }, [])
  return null
}
