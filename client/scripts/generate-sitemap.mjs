import { writeFileSync } from 'node:fs'
import { TOOLS } from '../src/features/tools/toolsConfig.js'
const site = (process.env.SITE_URL || 'https://bizstarter.example').replace(/\/$/, '')
const paths = ['/', '/tools', '/features', '/pricing', '/about', '/contact', '/privacy', '/terms', ...TOOLS.map(t => `/tools/${t.slug}`)]
writeFileSync('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map(p => `  <url><loc>${site}${p}</loc></url>`).join('\n')}\n</urlset>\n`)
writeFileSync('public/robots.txt', `User-agent: *\nAllow: /\nDisallow: /app\nDisallow: /admin\nSitemap: ${site}/sitemap.xml\n`)
console.log(`${paths.length} URLs written for ${site}`)
