import { useEffect, useState } from 'react'
import { getSignedUrl, peekSignedUrl } from '../lib/storage'

export function useSignedUrl(path) {
  const [state, setState] = useState(() => ({ path, url: peekSignedUrl(path), error: null }))

  useEffect(() => {
    let active = true
    getSignedUrl(path)
      .then((url) => active && setState({ path, url, error: null }))
      .catch((error) => active && setState({ path, url: null, error }))
    return () => {
      active = false
    }
  }, [path])

  if (state.path !== path) return { url: peekSignedUrl(path), error: null }
  return { url: state.url, error: state.error }
}
