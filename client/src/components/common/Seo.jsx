import { useEffect } from 'react'
const SITE = (import.meta.env.VITE_SITE_URL || '').replace(/\/$/, '')
function meta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el) }
  el.setAttribute('content', content)
}
export default function Seo({ title, description, path = '', jsonLd }) {
  useEffect(() => {
    const url = (SITE || window.location.origin) + path
    document.title = title
    meta('name', 'description', description)
    meta('property', 'og:title', title); meta('property', 'og:description', description)
    meta('property', 'og:url', url); meta('property', 'og:type', 'website'); meta('property', 'og:site_name', 'BizStarter'); if (SITE) meta('property', 'og:image', `${SITE}/logo.png`)
    let link = document.head.querySelector('link[rel="canonical"]')
    if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link) }
    link.href = url
    let ld = document.getElementById('ld-json'); if (ld) ld.remove()
    if (jsonLd) { ld = document.createElement('script'); ld.id = 'ld-json'; ld.type = 'application/ld+json'; ld.textContent = JSON.stringify(jsonLd); document.head.appendChild(ld) }
    return () => document.getElementById('ld-json')?.remove()
  }, [title, description, path, JSON.stringify(jsonLd)])
  return null
}
