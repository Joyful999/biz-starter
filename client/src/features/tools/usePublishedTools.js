import { useEffect, useState } from 'react'
import { api } from '../../services/api.js'
// Admin can unpublish tools. Fail-open: if the API is unreachable, every tool stays visible.
let cache = null
export function useUnpublished() {
  const [u, setU] = useState(cache || [])
  useEffect(() => { if (cache) return; api.get('/public/tools').then(r => { cache = r.data.data.unpublished; setU(cache) }).catch(() => {}) }, [])
  return u
}
