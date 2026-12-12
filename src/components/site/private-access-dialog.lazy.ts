import { lazy } from "react"

/**
 * The password modal pulls in Base UI's dialog (~65 kB), which only visitors
 * opening a private demo need. Load it on demand, and preload it when a
 * locked row is hovered or focused, so it's usually ready by the click.
 */
const load = () => import("./PrivateAccessDialog")

export const LazyPrivateAccessDialog = lazy(() =>
  load().then((m) => ({ default: m.PrivateAccessDialog }))
)

export function preloadPrivateAccessDialog() {
  void load()
}
