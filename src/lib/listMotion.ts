const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'

interface Tile {
  node: HTMLElement
  rect: DOMRect
}

const animations = new WeakMap<HTMLElement, Animation>()

/** Read only near-viewport tiles, not a whole catalog of offscreen demos. */
function visibleTiles(root: HTMLElement | null, selector: string): Map<string, Tile> {
  const tiles = new Map<string, Tile>()
  if (!root) return tiles
  for (const node of root.querySelectorAll<HTMLElement>(selector)) {
    const key = node.dataset.slug ?? node.dataset.motionKey
    if (!key || tiles.has(key)) continue
    const rect = node.getBoundingClientRect()
    if (rect.bottom < -80 || rect.top > window.innerHeight + 80 || !rect.width || !rect.height) continue
    tiles.set(key, { node, rect })
  }
  return tiles
}

/**
 * Synchronous FLIP for typing and unsupported View Transition browsers. The
 * controlled input commits immediately; only results move, keeping its caret
 * and focus stable. Cancel interrupted animations from their displayed position.
 */
export function animateResultUpdate(root: HTMLElement | null, apply: () => void, selector = '.exhibit[data-slug]') {
  if (!root || typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches
      || typeof HTMLElement.prototype.animate !== 'function') {
    apply()
    return
  }
  const old = visibleTiles(root, selector)
  for (const { node } of old.values()) animations.get(node)?.cancel()
  apply()
  const next = visibleTiles(root, selector)
  const entered = [...next.keys()].filter((key) => !old.has(key))
  for (const [key, { node, rect }] of next) {
    const previous = old.get(key)
    const dx = previous ? previous.rect.left - rect.left : 0
    const dy = previous ? previous.rect.top - rect.top : 0
    if (previous && Math.abs(dx) < 1 && Math.abs(dy) < 1) continue
    const keyframes: Keyframe[] = previous
      ? [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }]
      : [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }]
    const animation = node.animate(keyframes, {
      duration: previous ? 320 : 240,
      delay: previous ? 0 : Math.min(entered.indexOf(key) * 22, 88),
      easing: EASE,
      fill: 'backwards',
    })
    animations.set(node, animation)
    animation.onfinish = () => { if (animations.get(node) === animation) animations.delete(node) }
    animation.oncancel = animation.onfinish
  }
}

/** Let View Transitions name each visible old/new tile by its stable slug. */
export function nameBrowseTiles(root: HTMLElement | null, onMark: (el: HTMLElement) => void) {
  for (const [key, { node }] of visibleTiles(root, '.exhibit[data-slug]')) {
    node.style.setProperty('view-transition-name', `browse-${key}`)
    node.style.setProperty('view-transition-class', 'tile')
    onMark(node)
  }
}
