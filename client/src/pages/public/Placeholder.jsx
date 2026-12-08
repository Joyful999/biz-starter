import { useLocation, Link } from 'react-router-dom'
export default function Placeholder({ title }) {
  const { pathname } = useLocation()
  return <section className="mx-auto max-w-2xl px-4 py-24 text-center"><h1 className="text-3xl">{title || pathname}</h1><p className="mt-3 text-slate-600">We couldn’t find the page you’re looking for. It may have moved or no longer be available.</p><Link to="/" className="btn-primary mt-6">Back home</Link></section>
}
