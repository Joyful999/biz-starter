import { useCallback, useEffect, useRef, useState } from 'react'
import { api, apiError } from '../services/api.js'
export function useFetch(url, params) {
  const [s, setS] = useState({ data: null, loading: true, error: '' }), seq = useRef(0), key = url + JSON.stringify(params || {})
  const load = useCallback(async () => {
    if (!url) { setS({ data: null, loading: false, error: '' }); return }
    const n = ++seq.current; setS(p => ({ ...p, loading: true, error: '' }))
    try { const { data } = await api.get(url, { params }); if (n === seq.current) setS({ data: data.data, loading: false, error: '' }) }
    catch (e) { if (n === seq.current) setS({ data: null, loading: false, error: apiError(e) }) }
  }, [key])
  useEffect(() => { load() }, [load])
  return { ...s, reload: load }
}
