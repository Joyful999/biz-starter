// `npm run doctor`: checks everything the API needs before it starts, with fixes for common XAMPP problems.
import 'dotenv/config'
import net from 'node:net'
import fs from 'node:fs'
let bad = 0
const ok = m => console.log(`  ✔ ${m}`), warn = m => console.log(`  ! ${m}`), fail = (m, fix) => { bad++; console.log(`  ✘ ${m}${fix ? `\n      fix: ${fix}` : ''}`) }
console.log('BizStarter doctor\n')
const major = Number(process.versions.node.split('.')[0]); major >= 20 ? ok(`Node ${process.version}`) : fail(`Node ${process.version} is too old`, 'install Node.js 20 or newer from nodejs.org')
for (const k of ['DATABASE_URL', 'JWT_ACCESS_SECRET', 'CLIENT_URL']) process.env[k] ? ok(`${k} is set`) : fail(`${k} is missing`, 'copy server/.env.example to server/.env')
if ((process.env.JWT_ACCESS_SECRET || '').length < 16) warn('JWT_ACCESS_SECRET is short; use a long random string')
let host = '127.0.0.1', port = 3306, dbName = ''
try { const u = new URL(process.env.DATABASE_URL.replace(/^mysql:/, 'http:')); host = u.hostname; port = Number(u.port || 3306); dbName = u.pathname.slice(1) } catch { fail('DATABASE_URL is not a valid URL', 'format: mysql://root:@127.0.0.1:3306/bizstarter') }
const reachable = await new Promise(r => { const s = net.connect({ host, port, timeout: 3000 }, () => { s.destroy(); r(true) }); s.on('error', () => r(false)); s.on('timeout', () => { s.destroy(); r(false) }) })
reachable ? ok(`MySQL is listening on ${host}:${port}`) : fail(`nothing is listening on ${host}:${port}`, 'open the XAMPP Control Panel and Start "MySQL". If XAMPP shows a different port (e.g. 3307), put that port in DATABASE_URL.')
if (reachable) {
  try {
    const { PrismaClient } = await import('@prisma/client'), prisma = new PrismaClient()
    try {
      const [v] = await prisma.$queryRaw`SELECT VERSION() AS v`; ok(`connected as ${new URL(process.env.DATABASE_URL.replace(/^mysql:/, 'http:')).username || 'root'} (server ${v.v}${/mariadb/i.test(v.v) ? ', MariaDB: supported' : ''})`)
      const [t] = await prisma.$queryRaw`SELECT COUNT(*) AS c FROM information_schema.tables WHERE table_schema = DATABASE()`
      Number(t.c) >= 25 ? ok(`database "${dbName}" has ${Number(t.c)} tables`) : fail(`database "${dbName}" has ${Number(t.c)} tables (expected 25+)`, 'run: npx prisma migrate dev --name init')
      if (Number(t.c) >= 25) { const a = await prisma.user.count({ where: { role: 'SUPER_ADMIN' } }); a ? ok('a super admin exists') : warn('no super admin yet (set ADMIN_EMAIL/ADMIN_PASSWORD in .env, then: npm run seed)') }
    } catch (e) {
      const m = String(e.message)
      fail(`could not use the database: ${m.split('\n').filter(Boolean).pop()}`, /P1000|Access denied/i.test(m) ? 'XAMPP root normally has no password. If you set one, use mysql://root:PASSWORD@127.0.0.1:3306/bizstarter' : /P1003|Unknown database/i.test(m) ? 'run: npx prisma migrate dev --name init (it creates the database)' : 'run: npx prisma generate, then retry')
    } finally { await prisma.$disconnect() }
  } catch { fail('@prisma/client is not installed or generated', 'run: npm install   (then: npx prisma generate)') }
}
fs.existsSync(new URL('../prisma/migrations', import.meta.url)) ? ok('prisma/migrations exists') : warn('prisma/migrations is missing: run npx prisma migrate dev --name init, then commit the folder')
try { const r = await fetch(`http://127.0.0.1:${process.env.PORT || 4000}/api/v1/health`, { signal: AbortSignal.timeout(2000) }); r.ok ? ok('API is running') : warn(`API answered ${r.status}`) } catch { warn('API is not running yet (that is fine before `npm run dev`)') }
console.log(bad ? `\n${bad} problem(s) found. Fix the items marked ✘ and run again.` : '\nAll checks passed.'); process.exit(bad ? 1 : 0)
