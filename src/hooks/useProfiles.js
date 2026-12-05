import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { listProfiles } from '../services/profiles'

let cache = null
let inflight = null

function fetchProfiles(force = false) {
  if (!force && cache) return Promise.resolve(cache)
  if (!force && inflight) return inflight
  inflight = listProfiles()
    .then((data) => {
      cache = data
      return data
    })
    .finally(() => {
      inflight = null
    })
  return inflight
}

export function useProfiles() {
  const { profile: me } = useAuth()
  const [profiles, setProfiles] = useState(cache ?? [])
  const [loading, setLoading] = useState(!cache)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    fetchProfiles(Boolean(cache))
      .then((data) => active && setProfiles(data))
      .catch((err) => active && setError(err))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [me?.nombre, me?.avatar_url])

  const byId = useMemo(() => {
    const map = new Map(profiles.map((p) => [p.id, p]))
    if (me) map.set(me.id, { ...map.get(me.id), ...me })
    return map
  }, [profiles, me])

  return { profiles, byId, loading, error }
}
