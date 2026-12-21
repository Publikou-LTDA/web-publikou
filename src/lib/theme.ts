const KEY = "pk3-theme"
/** Browser bar on phones, in step with --panel of each theme. */
const BAR = { dark: "#141417", light: "#f8fafd" }

/**
 * Runs in the <head>, before the first paint, so the page never opens in the wrong theme and then changes.
 * The site opens dark; the choice stays in this browser. Not in a cookie: the CDN keeps the public pages, the same for everyone.
 */
export const THEME_SCRIPT = `try{if(localStorage.getItem("${KEY}")==="light"){document.documentElement.classList.remove("dark");document.querySelector("meta[name=theme-color]").content="${BAR.light}"}}catch{}`

function apply(theme: "dark" | "light") {
  const root = document.documentElement
  // Without this each element would fade at its own pace.
  root.dataset.themeChange = ""
  root.classList.toggle("dark", theme === "dark")
  document.querySelector<HTMLMetaElement>("meta[name=theme-color]")?.setAttribute("content", BAR[theme])
  void root.offsetHeight
  delete root.dataset.themeChange
}

/** Swaps the theme of the whole page and remembers it. The page crossfades where the browser can do it. */
export function toggleTheme() {
  const theme = document.documentElement.classList.contains("dark") ? "light" : "dark"
  try {
    localStorage.setItem(KEY, theme)
  } catch {}
  if ("startViewTransition" in document && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(() => apply(theme))
  else apply(theme)
}
