import { useCallback, useEffect, useState } from "react"

const cache = new Map<string, Promise<unknown>>()
const listeners = new Set<(key: string) => void>()

/** Drop cached answers whose key starts with `prefix` and reload the ones on screen. */
export function invalidate(prefix: string) {
  for (const key of [...cache.keys()]) if (key.startsWith(prefix)) cache.delete(key)
  for (const listener of listeners) listener(prefix)
}

/** Forget every answer without reloading: they belong to the person who was signed in. */
export function clearRemote() {
  cache.clear()
}

/** Replace a cached answer (e.g. after a mutation) and update every component showing it. */
export function setCached<T>(key: string, value: T) {
  cache.set(key, Promise.resolve(value))
  for (const listener of listeners) listener(key)
}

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
      (data) => alive && setState({ key, data, error: undefined }),
      (error) => alive && setState({ key, error })
    )
    return () => {
      alive = false
    }
    // The fetcher is identified by the key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt])

  useEffect(() => {
    if (!key) return
    const onChange = (changed: string) => {
      if (key.startsWith(changed)) setAttempt((a) => a + 1)
    }
    listeners.add(onChange)
    return () => {
      listeners.delete(onChange)
    }
  }, [key])

  const retry = useCallback(() => {
    if (key) cache.delete(key)
    setAttempt((a) => a + 1)
  }, [key])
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
