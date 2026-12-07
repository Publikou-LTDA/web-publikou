import { useSyncExternalStore } from "react"

const subscribe = () => () => {}

/** False on the server and on the first render in the browser, which must match it. Portals only exist after that. */
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
}
