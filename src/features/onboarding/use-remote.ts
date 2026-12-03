"use client"

import { useCallback, useEffect, useState } from "react"

const cache = new Map<string, Promise<unknown>>()

type Remote<T> = { data: T | undefined; error: unknown; loading: boolean; retry: () => void }

/**
 * Loads `fetcher()` once per `key` (shared by every component that asks for it) and exposes loading and error.
 * A null key loads nothing.
 */
export function useRemote<T>(key: string | null, fetcher: (signal: AbortSignal) => Promise<T>): Remote<T> {
  const [state, setState] = useState<{ key: string | null; data?: T; error?: unknown }>({ key: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!key) return
    let alive = true
    let pending = cache.get(key) as Promise<T> | undefined
    if (!pending) {
      pending = fetcher(new AbortController().signal)
      cache.set(key, pending)
      pending.catch(() => cache.delete(key))
    }
    pending.then(
      (data) => alive && setState({ key, data }),
      (error) => alive && setState({ key, error })
    )
    return () => {
      alive = false
    }
    // The fetcher is identified by the key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt])

  const retry = useCallback(() => setAttempt((a) => a + 1), [])
  const current = state.key === key
  return { data: current ? state.data : undefined, error: current ? state.error : undefined, loading: !!key && (!current || (state.data === undefined && !state.error)), retry }
}

/** The value after it stops changing for `ms`. */
export function useDebounced<T>(value: T, ms = 300) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return debounced
}
