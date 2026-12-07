/** Thrown by an action to send the person to another page. */
export class Redirect extends Error {
  constructor(readonly to: string) {
    super(`redirect ${to}`)
  }
}

export function redirect(to: string): never {
  throw new Redirect(to)
}
