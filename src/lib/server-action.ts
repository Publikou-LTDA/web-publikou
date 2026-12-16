import { clearRemote } from "@/hooks/use-remote"

type Answer = { result?: unknown; redirect?: string }

let navigate = async (to: string) => window.location.assign(to)

/** The router moves between pages without reloading them. Set once, when the app starts. */
export function setActionNavigate(fn: (to: string) => Promise<void>) {
  navigate = fn
}

async function send(name: string, args: unknown[]) {
  const form = args.find((arg) => arg instanceof FormData)
  const res = await fetch(`/api/actions/${name}`, {
    method: "POST",
    headers: { Accept: "application/json", ...(form ? {} : { "Content-Type": "application/json" }) },
    body: form ?? JSON.stringify(args),
  })
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`)
  const answer = (await res.json()) as Answer
  if (answer.redirect) {
    // Only signing in and out redirect: what was loaded belongs to the previous person.
    clearRemote()
    await navigate(answer.redirect)
  }
  return answer.result
}

let last: Promise<unknown> = Promise.resolve()

/**
 * Browser side of a function of `server/actions` (`name` is "file/function"). Calls run one at a time, in order,
 * so an answer and its "Desfazer" never swap places on the way to the backend.
 */
export function serverAction<Action extends (...args: never[]) => Promise<unknown>>(name: string) {
  return ((...args: unknown[]) => {
    const run = () => send(name, args)
    return (last = last.then(run, run))
  }) as unknown as Action
}
