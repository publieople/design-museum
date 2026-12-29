import { ROUTE_EVENT } from './routes'
import type { ThemeMode } from './prefs'
import { animateResultUpdate, nameBrowseTiles } from './listMotion'

type Transition = { finished: Promise<void>; ready?: Promise<void>; updateCallbackDone?: Promise<void>; skipTransition?: () => void }
type StartViewTransition = (callback: () => void | Promise<void>) => Transition
type Scope = {
  marks: Set<HTMLElement>
  transition?: Transition
  pendingUpdate?: () => void
  cleanup: () => void
}
let activeScope: Scope | null = null
let pendingExhibit: HTMLElement | null = null
let themeTimer: number | undefined

function startViewTransition(): StartViewTransition | undefined {
  if (typeof document === 'undefined') return undefined
  return (document as unknown as { startViewTransition?: StartViewTransition }).startViewTransition
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function clearMarks(scope: Scope) {
  for (const item of scope.marks) {
    item.style.removeProperty('view-transition-name')
    item.style.removeProperty('view-transition-class')
  }
  scope.marks.clear()
}

/** An interrupted animation must not leave a dataset or a named tile behind. */
export function cancelSiteTransition() {
  const scope = activeScope
  if (!scope) return
  // Flush a queued wall/filter update before another interaction reads the URL.
  // Route updates instead carry their own navigation ticket and may be superseded.
  scope.transition?.skipTransition?.()
  scope.pendingUpdate?.()
  scope.cleanup()
}

function beginScope(kind: 'wallTransition' | 'routeTransition'): Scope {
  cancelSiteTransition()
  const root = document.documentElement
  root.dataset[kind] = 'true'
  const scope: Scope = {
    marks: new Set(),
    cleanup: () => {
      clearMarks(scope)
      if (activeScope !== scope) return
      delete root.dataset[kind]
      activeScope = null
    },
  }
  activeScope = scope
  return scope
}

function watchTransition(scope: Scope, transition: Transition) {
  scope.transition = transition
  // Skipping an interrupted transition intentionally rejects ready. Consume
  // that rejection; the actual update still owns its normal error boundary.
  void transition.ready?.catch(() => {})
  void transition.updateCallbackDone?.catch(() => {})
  void transition.finished.then(scope.cleanup, scope.cleanup)
  window.setTimeout(scope.cleanup, 1400)
}

/** Theme/locale are crossfades; fallback keeps the color transition short-lived. */
export function withThemeTransition(apply: () => void) {
  if (typeof document === 'undefined' || prefersReducedMotion()) {
    apply()
    return
  }
  cancelSiteTransition()
  const start = startViewTransition()
  if (start) {
    try {
      const transition = start.call(document, apply)
      void transition.ready?.catch(() => {})
      void transition.updateCallbackDone?.catch(() => {})
      void transition.finished.catch(() => {})
      return
    } catch {
      // Older implementations can fail; use the color-only fallback.
    }
  }
  const root = document.documentElement
  root.classList.add('theme-animating')
  apply()
  window.clearTimeout(themeTimer)
  themeTimer = window.setTimeout(() => root.classList.remove('theme-animating'), 320)
}

const EXHIBIT_NAME = 'exhibit'

function heroInViewport(element: HTMLElement | null): boolean {
  if (!element?.isConnected) return false
  const { width, height, top, bottom } = element.getBoundingClientRect()
  return width > 0 && height > 0 && top < window.innerHeight && bottom > 0 && height <= window.innerHeight * 1.4
}

function currentHero(): HTMLElement | null {
  const legacy = document.querySelector<HTMLElement>('.exhibit-stage')
  if (legacy && heroInViewport(legacy)) return legacy
  const canonical = document.querySelector<HTMLElement>('.experience-shell #live-main > :first-child')
  // A long scrolling scene or a loading skeleton is not a coherent shared object.
  if (!canonical || canonical.classList.contains('experience-loading')) return null
  if (heroInViewport(canonical)) return canonical
  // Long scenes have a bounded stage inside their scrolling region. Prefer the
  // authored focal area rather than trying to snapshot many screens of content.
  const candidates = canonical.querySelectorAll<HTMLElement>('[data-entry-hero], .px-composition, .sda-stage, .ss-stage, figure, [role="img"]')
  for (const candidate of candidates) {
    if (heroInViewport(candidate) && candidate.offsetWidth >= 120 && candidate.offsetHeight >= 100) return candidate
  }
  return null
}

function labelHero(scope: Scope, element: HTMLElement | null) {
  if (!element || !heroInViewport(element)) return
  element.style.setProperty('view-transition-name', EXHIBIT_NAME)
  scope.marks.add(element)
}

/**
 * Route changes wait briefly for React's actual commit before taking the new
 * snapshot. A canonical standalone scene may mount after its outer shell;
 * wait only a bounded interval and fall back to a page crossfade if needed.
 */
export function withRouteTransition(apply: () => void, settle?: () => void) {
  const source = pendingExhibit
  pendingExhibit = null
  const start = startViewTransition()
  if (!start || prefersReducedMotion()) {
    cancelSiteTransition()
    apply()
    return
  }
  const scope = beginScope('routeTransition')
  labelHero(scope, heroInViewport(source) ? source : currentHero())
  let applied = false
  const applyOnce = () => { if (!applied) { applied = true; apply() } }
  try {
    const transition = start.call(document, () => new Promise<void>((resolve) => {
      if (activeScope !== scope) { resolve(); return }
      let settled = false
      const done = () => {
        if (settled) return
        settled = true
        window.removeEventListener(ROUTE_EVENT, done)
        const deadline = Date.now() + 180
        const finish = () => {
          if (activeScope !== scope) { resolve(); return }
          const loading = document.querySelector('.experience-shell #live-main > .experience-loading')
          if (loading && Date.now() < deadline) { window.setTimeout(finish, 24); return }
          clearMarks(scope)
          settle?.()
          if (scope.marks.size === 0) labelHero(scope, currentHero())
          resolve()
        }
        window.setTimeout(finish, 24)
      }
      window.addEventListener(ROUTE_EVENT, done, { once: true })
      window.setTimeout(done, 180)
      applyOnce()
    }))
    watchTransition(scope, transition)
  } catch {
    scope.cleanup()
    applyOnce()
  }
}

/** Home's hanging wall already owns stable tile identifiers in CSS. */
export function withWallTransition(apply: () => void) {
  runWallTransition(apply)
}

/** Browse's grid spans multiple rooms; match only visible tiles by slug. */
export function withBrowseTransition(root: HTMLElement | null, apply: () => void) {
  if (!startViewTransition() || prefersReducedMotion()) {
    cancelSiteTransition()
    animateResultUpdate(root, apply)
    return
  }
  runWallTransition(apply, root)
}

function runWallTransition(apply: () => void, browseRoot?: HTMLElement | null) {
  const start = startViewTransition()
  if (!start || prefersReducedMotion()) {
    cancelSiteTransition()
    apply()
    return
  }
  const scope = beginScope('wallTransition')
  const mark = () => { if (browseRoot) nameBrowseTiles(browseRoot, (item) => scope.marks.add(item)) }
  mark()
  let applied = false
  const applyOnce = () => { if (!applied) { applied = true; scope.pendingUpdate = undefined; apply() } }
  scope.pendingUpdate = applyOnce
  try {
    const transition = start.call(document, () => {
      if (activeScope !== scope) { applyOnce(); return }
      clearMarks(scope)
      applyOnce()
      mark()
    })
    watchTransition(scope, transition)
  } catch {
    scope.cleanup()
    applyOnce()
  }
}

/** Link handlers nominate a source. Do not write a transition name until a
 * route transition actually begins (preloading can be cancelled). */
export function markExhibit(element: HTMLElement | null) {
  pendingExhibit = element
}

/** Discard any nominated source that doesn't lead to the requested entry. */
export function keepExhibitFor(slug: string | undefined) {
  if (pendingExhibit?.closest<HTMLElement>('.exhibit[data-slug]')?.dataset.slug !== slug) pendingExhibit = null
}

export function markReturningExhibit(slug: string | undefined) {
  if (!slug || !activeScope || currentHero()) return
  labelHero(activeScope, document.querySelector<HTMLElement>(`.exhibit[data-slug="${CSS.escape(slug)}"] .niche`))
}

/** 用户偏好写到 html；system 交给 CSS 媒体查询。 */
export function applyTheme(theme: ThemeMode) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  if (theme === 'system') root.removeAttribute('data-theme')
  else root.dataset.theme = theme
}
