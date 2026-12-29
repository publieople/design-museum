import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { flushSync } from 'react-dom'
import type { ControlValues } from '../data/types'
import { useLocale } from '../i18n'
import { pick } from '../i18n/pick'
import { boolValue, numberValue, stringValue } from '../lib/controls'
import { usePrefersReducedMotion } from '../lib/motion'
import './view-transitions.css'

type Mode = 'cut' | 'fade' | 'shared'
type WorkId = 'atrium' | 'tides' | 'orbit'
type NativeTransition = { finished: Promise<void>; ready: Promise<void>; skipTransition: () => void }
type TransitionDocument = Document & { startViewTransition?: (callback: () => void) => NativeTransition }

const T = {
  collection: { zh: '空间研究 / 临时展览', en: 'SPATIAL STUDIES / TEMPORARY EXHIBITION' },
  edition: { zh: '三件作品 · 原创插图', en: '03 WORKS · ORIGINAL ILLUSTRATION' },
  title: { zh: '空间的另一面', en: 'The other side of space' },
  subtitle: { zh: '点开任意作品，观察同一张图与标题怎样移动到新的位置。', en: 'Open any work. Watch the same image and title travel into their new positions.' },
  compare: { zh: '转场对照', en: 'COMPARE' },
  cut: { zh: '硬切', en: 'Cut' },
  fade: { zh: '交叉淡入', en: 'Crossfade' },
  shared: { zh: '共享元素', en: 'Shared elements' },
  open: { zh: '查看作品', en: 'View work' },
  back: { zh: '返回展览', en: 'Back to gallery' },
  gallery: { zh: '空间研究 / 作品列表', en: 'Spatial studies / Gallery' },
  detail: { zh: '作品详情', en: 'Work detail' },
  observation: { zh: '观察点', en: 'WHAT TO NOTICE' },
  observationBody: { zh: '图像与标题仍是原来的作品，却改变了尺寸和位置。返回时，它们会回到刚才的卡片。', en: 'The image and title are the same work, but their size and position change. On return, they find their original card.' },
  native: { zh: '原生 View Transition API', en: 'Native View Transition API' },
  fallback: { zh: 'FLIP 兼容动效', en: 'FLIP fallback' },
  instant: { zh: '即时切换', en: 'Instant switch' },
  reduced: { zh: '已减少动态，功能不变。', en: 'Reduced motion is active. Everything still works.' },
  paused: { zh: '动效已暂停，功能不变。', en: 'Motion is paused. Everything still works.' },
  labels: { zh: '当前转场', en: 'CURRENT TRANSITION' },
  liveHint: { zh: '图像 · 标题 · 同一作品', en: 'IMAGE · TITLE · SAME WORK' },
  about: { zh: '作品说明', en: 'ABOUT THE WORK' },
  number: { zh: '展品', en: 'WORK' },
  material: { zh: '媒介', en: 'MEDIUM' },
  vector: { zh: '数字矢量绘画', en: 'Digital vector illustration' },
  composition: { zh: '构图', en: 'COMPOSITION' },
  returnHint: { zh: '点击返回，比较反向转场。', en: 'Go back to compare the reverse transition.' },
} as const

const WORKS = [
  {
    id: 'atrium', n: '01', period: '08:40',
    name: { zh: '静默的几何', en: 'A quiet geometry' },
    kind: { zh: '建筑 · 光', en: 'ARCHITECTURE / LIGHT' },
    description: { zh: '晨光越过弧形墙体，在一连串空间里留下不同的边界。留白、光和阴影构成一段可以缓慢阅读的建筑节奏。', en: 'Morning light crosses an arched wall, defining one space after another. Negative space, light and shade form an architectural rhythm to read slowly.' },
  },
  {
    id: 'tides', n: '02', period: '17:25',
    name: { zh: '潮汐之间', en: 'Between tides' },
    kind: { zh: '海岸 · 色域', en: 'COAST / COLOR FIELD' },
    description: { zh: '退潮之后，海水与裸露的岩层交叠。平缓的色带既是风景，也是深度与时间的坐标。', en: 'After the tide recedes, water and exposed rock overlap. Quiet bands of color become both landscape and coordinates of depth and time.' },
  },
  {
    id: 'orbit', n: '03', period: '23:10',
    name: { zh: '夜间星图', en: 'Night atlas' },
    kind: { zh: '天文 · 轨迹', en: 'ASTRONOMY / TRAJECTORIES' },
    description: { zh: '一台朝向天空的观测仪静静运转。环形轨迹、刻度与微小亮点，让看不见的运动留下可以辨认的痕迹。', en: 'An instrument aimed at the sky turns quietly. Circular trajectories, marks and points of light give invisible motion a recognizable trace.' },
  },
] as const satisfies ReadonlyArray<{ id: WorkId; n: string; period: string; name: { zh: string; en: string }; kind: { zh: string; en: string }; description: { zh: string; en: string } }>

/** 原创矢量作品；颜色只属于展品，不改变博物馆外壳。 */
function Illustration({ id }: { id: WorkId }) {
  if (id === 'atrium') return (
    <svg viewBox="0 0 640 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="vt-illustration">
      <defs>
        <linearGradient id="vt-atrium-sky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="var(--vt-atrium-sand)" /><stop offset="1" stopColor="var(--vt-atrium-clay)" /></linearGradient>
        <linearGradient id="vt-atrium-wall" x1="0" y1="0" x2="1" y2=".85"><stop stopColor="var(--vt-atrium-light)" /><stop offset="1" stopColor="var(--vt-atrium-orange)" /></linearGradient>
        <linearGradient id="vt-atrium-floor" x1="0" y1="0" x2="0" y2="1"><stop stopColor="var(--vt-atrium-orange)" /><stop offset="1" stopColor="var(--vt-atrium-dark)" /></linearGradient>
      </defs>
      <rect width="640" height="460" fill="url(#vt-atrium-sky)" />
      <circle cx="472" cy="112" r="69" fill="var(--vt-atrium-light)" opacity=".86" />
      <path d="M0 277 117 202 196 243 288 158 353 219 410 190 540 274 640 231V460H0Z" fill="var(--vt-atrium-clay)" />
      <path d="M0 312 129 279 252 303 390 243 540 291 640 266V460H0Z" fill="var(--vt-atrium-orange)" />
      <path d="M0 341 340 289 640 355V460H0Z" fill="url(#vt-atrium-floor)" />
      <path d="M0 340 304 297 562 352 640 344V358L0 365Z" fill="var(--vt-atrium-light)" opacity=".52" />
      <path d="M32 460V210C32 82 117 17 242 17S459 82 459 210V460H395V215C395 117 335 65 242 65S92 119 92 215V460Z" fill="var(--vt-atrium-dark)" />
      <path d="M0 460V207C0 66 97-13 226-13S446 66 446 207V460H376V208C376 111 319 60 226 60S68 113 68 208V460Z" fill="url(#vt-atrium-wall)" />
      <path d="M170 460V253C170 169 231 117 311 117S454 169 454 253V460H408V255C408 195 372 157 311 157S215 195 215 255V460Z" fill="var(--vt-atrium-dark)" opacity=".75" />
      <path d="M157 460V251C157 160 222 107 301 107S444 160 444 251V460H400V251C400 187 362 148 301 148S201 187 201 251V460Z" fill="var(--vt-atrium-light)" />
      <path d="M444 460V281C444 224 482 188 536 188S628 224 628 281V460H600V281C600 239 571 215 536 215S471 239 471 281V460Z" fill="var(--vt-atrium-orange)" />
      <path d="M70 460 229 337 420 337 640 460Z" fill="var(--vt-atrium-sand)" opacity=".31" />
      <path d="M78 460 242 337M313 460 312 338M548 460 384 338" stroke="var(--vt-atrium-light)" strokeWidth="1.1" opacity=".57" />
      <path d="M0 409H640M0 376H640M0 351H640" stroke="var(--vt-atrium-light)" opacity=".12" />
    </svg>
  )
  if (id === 'tides') return (
    <svg viewBox="0 0 640 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="vt-illustration">
      <defs>
        <linearGradient id="vt-tides-sky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="var(--vt-tides-deep)" /><stop offset="1" stopColor="var(--vt-tides-foam)" /></linearGradient>
        <linearGradient id="vt-tides-water" x1="0" y1="0" x2="1" y2=".8"><stop stopColor="var(--vt-tides-deep)" /><stop offset="1" stopColor="var(--vt-tides-blue)" /></linearGradient>
      </defs>
      <rect width="640" height="460" fill="url(#vt-tides-sky)" />
      <circle cx="173" cy="117" r="52" fill="var(--vt-tides-sun)" />
      <path d="M0 208 63 247 139 211 210 249 302 175 356 229 405 157 484 224 559 180 640 221V460H0Z" fill="var(--vt-tides-deep)" opacity=".68" />
      <path d="M0 274C121 227 188 278 264 242S445 190 640 251V460H0Z" fill="var(--vt-tides-blue)" />
      <path d="M0 303C124 244 229 315 366 266S541 247 640 278V460H0Z" fill="url(#vt-tides-water)" />
      <path d="M0 343C106 375 176 268 292 302S512 389 640 304V460H0Z" fill="var(--vt-tides-foam)" />
      <path d="M0 366C106 398 178 293 286 327S488 414 640 332V460H0Z" fill="var(--vt-tides-blue)" />
      <path d="M0 386C132 422 202 318 300 346S482 436 640 352V460H0Z" fill="var(--vt-tides-rock)" />
      <path d="M0 420C96 439 201 362 304 373S519 461 640 381V460H0Z" fill="var(--vt-tides-sand)" />
      <g fill="none" stroke="var(--vt-tides-sun)" opacity=".5" strokeWidth="1.4">
        <path d="M-20 340C106 376 176 268 292 302S512 391 660 299" />
        <path d="M-20 353C118 382 176 282 292 313S512 400 660 310" />
        <path d="M-20 370C106 399 181 302 302 331S511 420 660 330" />
        <path d="M-20 389C106 414 181 325 304 344S511 435 660 349" />
      </g>
      {Array.from({length: 14}, (_, i) => <path key={i} d={`M${35+i*47} ${418 + Math.sin(i)*12}l30 -5`} stroke="var(--vt-tides-rock)" opacity=".4" />)}
    </svg>
  )
  return (
    <svg viewBox="0 0 640 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="vt-illustration">
      <defs>
        <radialGradient id="vt-orbit-sky"><stop stopColor="var(--vt-orbit-violet)" /><stop offset="1" stopColor="var(--vt-orbit-night)" /></radialGradient>
        <radialGradient id="vt-orbit-disc" cx=".38" cy=".28"><stop stopColor="var(--vt-orbit-cream)" /><stop offset=".68" stopColor="var(--vt-orbit-copper)" /><stop offset="1" stopColor="var(--vt-orbit-violet)" /></radialGradient>
      </defs>
      <rect width="640" height="460" fill="url(#vt-orbit-sky)" />
      {Array.from({length: 48}, (_, i) => <circle key={i} cx={(i*137+37)%640} cy={(i*79+13)%460} r={i%7===0 ? 1.8 : .7} fill="var(--vt-orbit-cream)" opacity={.2+(i%5)*.14} />)}
      <g stroke="var(--vt-orbit-copper)" fill="none" opacity=".67">
        <circle cx="323" cy="230" r="193" strokeWidth="1" />
        <circle cx="323" cy="230" r="177" strokeWidth="1" />
        <circle cx="323" cy="230" r="146" strokeWidth="1" strokeDasharray="2 5" />
        <ellipse cx="323" cy="230" rx="265" ry="65" transform="rotate(-36 323 230)" strokeWidth="1.5" />
        <ellipse cx="323" cy="230" rx="265" ry="65" transform="rotate(35 323 230)" strokeWidth="1.5" />
        <path d="M0 230H640M323 0V460" strokeDasharray="2 8" opacity=".65" />
        {Array.from({length: 60}, (_, i) => <path key={i} d={`M323 37v${i%5===0 ? 12 : 5}`} transform={`rotate(${i*6} 323 230)`} strokeWidth={i%5===0 ? 1.5 : .75} />)}
      </g>
      <circle cx="323" cy="230" r="111" fill="url(#vt-orbit-disc)" />
      <g fill="none" stroke="var(--vt-orbit-night)" opacity=".22">
        {Array.from({length: 10}, (_, i) => <ellipse key={i} cx="323" cy="230" rx={111-i*10} ry="111" transform="rotate(-25 323 230)" strokeWidth=".7" />)}
        {Array.from({length: 8}, (_, i) => <ellipse key={i} cx="323" cy="230" rx="111" ry={15+i*12} transform="rotate(-25 323 230)" strokeWidth=".7" />)}
      </g>
      <path d="M62 356C202 302 433 148 585 61" fill="none" stroke="var(--vt-orbit-cream)" strokeWidth="1.2" opacity=".8" />
      <circle cx="494" cy="102" r="6" fill="var(--vt-orbit-cream)" />
      <circle cx="494" cy="102" r="12" stroke="var(--vt-orbit-cream)" fill="none" opacity=".48" />
      <circle cx="149" cy="342" r="11" fill="var(--vt-orbit-copper)" />
      <path d="M323 0v37M323 423v37M0 230h45M595 230h45" stroke="var(--vt-orbit-cream)" opacity=".5" strokeWidth="2" />
    </svg>
  )
}

const imageSelector = (id: WorkId) => `[data-vt-image="${id}"]`
const titleSelector = (id: WorkId) => `[data-vt-title="${id}"]`
const validEasings = ['cubic-bezier(0.22, 1, 0.36, 1)', 'ease-in-out', 'linear']

export default function ViewTransitionsLive({
  values = {}, paused = false, onChange,
}: {
  values?: ControlValues
  replayKey?: number
  paused?: boolean
  onChange?: (id: string, value: ControlValues[string]) => void
}) {
  const locale = useLocale()
  const wording = (key: keyof typeof T) => pick(T[key], locale)
  const reduced = usePrefersReducedMotion()
  const duration = Math.min(800, Math.max(120, numberValue(values, 'duration', 300)))
  const rawEasing = stringValue(values, 'easing', validEasings[0])
  const easing = validEasings.includes(rawEasing) ? rawEasing : validEasings[0]
  const shared = boolValue(values, 'shared', true)
  const [localMode, setLocalMode] = useState<Mode | null>(null)
  const [open, setOpen] = useState<WorkId | null>(null)
  const [named, setNamed] = useState<WorkId | null>(null)
  const [busy, setBusy] = useState(false)
  const scene = useRef<HTMLElement>(null)
  const detailTitle = useRef<HTMLHeadingElement>(null)
  const previousScroll = useRef(0)
  const mounted = useRef(true)
  const locked = useRef(false)
  const nativeRef = useRef<NativeTransition | null>(null)
  const animations = useRef<Animation[]>([])
  const doc = typeof document === 'undefined' ? undefined : document as TransitionDocument
  const native = typeof doc?.startViewTransition === 'function'
  const mode = localMode ?? (shared ? 'shared' : 'fade')
  const instant = reduced || paused || mode === 'cut' || (!native && mode === 'fade')
  const current = WORKS.find((work) => work.id === open)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      nativeRef.current?.skipTransition()
      animations.current.forEach((animation) => animation.cancel())
      if (nativeRef.current) {
        document.documentElement.removeAttribute('data-museum-vt-active')
        document.documentElement.style.removeProperty('--museum-vt-duration')
        document.documentElement.style.removeProperty('--museum-vt-easing')
      }
    }
  }, [])

  useEffect(() => {
    if (reduced || paused) {
      nativeRef.current?.skipTransition()
      animations.current.forEach((animation) => animation.cancel())
    }
  }, [reduced, paused])

  function selectMode(next: Mode) {
    if (next === 'cut') setLocalMode('cut')
    else {
      if (onChange) {
        setLocalMode(null)
        onChange('shared', next === 'shared')
      } else setLocalMode(next)
    }
  }

  function focusNext(next: WorkId | null, id: WorkId) {
    if (!mounted.current) return
    const target = next ? detailTitle.current : scene.current?.querySelector<HTMLButtonElement>(`[data-vt-card="${id}"]`)
    target?.focus({ preventScroll: true })
  }

  function go(next: WorkId | null) {
    if (locked.current || next === open) return
    const id = next ?? open
    if (!id || !doc) return
    const root = doc.documentElement
    const galleryScroll = previousScroll.current
    if (next) previousScroll.current = window.scrollY
    const scrollTo = () => {
      if (next) {
        const top = (scene.current?.getBoundingClientRect().top ?? 0) + window.scrollY
        window.scrollTo({ top: Math.max(0, top - 56), behavior: 'instant' })
      } else window.scrollTo({ top: galleryScroll, behavior: 'instant' })
    }
    let committed = false
    const commit = () => {
      if (!mounted.current || committed) return
      flushSync(() => setOpen(next))
      committed = true
      scrollTo()
    }
    const finish = () => {
      if (!mounted.current) return
      flushSync(() => { setNamed(null); setBusy(false) })
      locked.current = false
      focusNext(next, id)
    }
    if (instant) {
      commit()
      finish()
      return
    }
    locked.current = true
    setBusy(true)
    if (native && doc.startViewTransition) {
      // 旧快照必须先捕捉被点的唯一图像与标题，新屏使用同一名字。
      flushSync(() => setNamed(mode === 'shared' ? id : null))
      root.setAttribute('data-museum-vt-active', '')
      root.style.setProperty('--museum-vt-duration', `${duration}ms`)
      root.style.setProperty('--museum-vt-easing', easing)
      try {
        const transition = doc.startViewTransition(commit)
        nativeRef.current = transition
        void transition.ready.catch(() => {})
        void transition.finished.catch(() => {}).finally(() => {
          if (nativeRef.current !== transition) return
          nativeRef.current = null
          root.removeAttribute('data-museum-vt-active')
          root.style.removeProperty('--museum-vt-duration')
          root.style.removeProperty('--museum-vt-easing')
          if (mounted.current) {
            commit()
            finish()
          }
        })
        return
      } catch {
        root.removeAttribute('data-museum-vt-active')
        root.style.removeProperty('--museum-vt-duration')
        root.style.removeProperty('--museum-vt-easing')
      }
    }
    // 非原生浏览器：共享模式用真实旧矩形与新矩形做 FLIP；没有 WAAPI 则即时切换。
    const selectors = [imageSelector(id), titleSelector(id)]
    const first = selectors.map((selector) => scene.current?.querySelector(selector)?.getBoundingClientRect())
    commit()
    const active: Animation[] = []
    if (mode === 'shared') {
      selectors.forEach((selector, index) => {
        const element = scene.current?.querySelector<HTMLElement>(selector)
        const before = first[index]
        const after = element?.getBoundingClientRect()
        if (!element?.animate || !before || !after || !after.width || !after.height) return
        active.push(element.animate([
          { transformOrigin: 'top left', transform: `translate(${before.left - after.left}px,${before.top - after.top}px) scale(${before.width / after.width},${before.height / after.height})`, zIndex: 5 },
          { transformOrigin: 'top left', transform: 'none', zIndex: 5 },
        ], { duration, easing }))
      })
    }
    animations.current = active
    void Promise.all(active.map((animation) => animation.finished.catch(() => {}))).then(() => {
      animations.current = []
      finish()
    })
  }

  function namedStyle(id: WorkId, part: 'image' | 'title'): CSSProperties | undefined {
    return named === id ? { viewTransitionName: `museum-vt-${part}` } : undefined
  }

  return (
    <section ref={scene} className="vt-exhibit" data-hall="motion" aria-label={wording('gallery')} data-vt-mode={mode} data-vt-open={open ?? 'gallery'} data-vt-duration={duration}>
      <div className="vt-strip">
        <span><i className="vt-dot" aria-hidden="true" />{wording('collection')}</span>
        <span>{wording('edition')}</span>
      </div>
      <div className="vt-toolbar">
        <div className="vt-toolbar-title"><span>{wording('compare')}</span><span className="vt-mode-status" aria-live="polite">{instant ? wording('instant') : native ? wording('native') : wording('fallback')}</span></div>
        <div className="vt-mode-group" role="group" aria-label={wording('compare')}>
          {(['cut', 'fade', 'shared'] as const).map((option) => (
            <button key={option} type="button" data-vt-compare={option} aria-pressed={mode === option} onClick={() => selectMode(option)} disabled={busy}>
              {wording(option)}
            </button>
          ))}
        </div>
      </div>
      {(reduced || paused) && <p className="vt-motion-note" role="status">{reduced ? wording('reduced') : wording('paused')}</p>}
      <div className="vt-content" aria-busy={busy}>
        {current ? (
          <article className="vt-detail">
            <div className="vt-detail-header">
              <button type="button" className="vt-back" data-vt-back disabled={busy} onClick={() => go(null)}><span aria-hidden="true">←</span> {wording('back')}</button>
              <span>{wording('detail')} / {current.n}</span>
            </div>
            <div className="vt-detail-grid">
              <div className="vt-art" data-vt-image={current.id} data-vt-art={current.id} style={namedStyle(current.id, 'image')}>
                <Illustration id={current.id} />
                <div className="vt-art-label"><span>{current.n} / 03</span><span>{current.period}</span></div>
              </div>
              <div className="vt-detail-info">
                <span className="vt-kicker">{pick(current.kind, locale)}</span>
                <h2 ref={detailTitle} tabIndex={-1} data-vt-title={current.id} style={namedStyle(current.id, 'title')}>{pick(current.name, locale)}</h2>
                <div className="vt-detail-divider" />
                <span className="vt-kicker">{wording('about')}</span>
                <p>{pick(current.description, locale)}</p>
                <dl><div><dt>{wording('number')}</dt><dd>{current.n} / 03</dd></div><div><dt>{wording('material')}</dt><dd>{wording('vector')}</dd></div></dl>
                <div className="vt-observation"><span>{wording('observation')}</span><p>{wording('observationBody')}</p></div>
                <p className="vt-return-hint">{wording('returnHint')}</p>
              </div>
            </div>
          </article>
        ) : (
          <>
            <header className="vt-gallery-hero">
              <div><span className="vt-kicker">FORM / 003</span><h2>{wording('title')}</h2></div>
              <p>{wording('subtitle')} <span aria-hidden="true">↘</span></p>
            </header>
            <div className="vt-gallery">
              {WORKS.map((work) => (
                <button type="button" key={work.id} className="vt-card" data-vt-card={work.id} onClick={() => go(work.id)} disabled={busy} aria-label={`${wording('open')} · ${pick(work.name, locale)}`}>
                  <div className="vt-art" data-vt-image={work.id} data-vt-art={work.id} style={namedStyle(work.id, 'image')}>
                    <Illustration id={work.id} />
                    <div className="vt-art-label"><span>{work.n} / 03</span><span>{work.period}</span></div>
                  </div>
                  <div className="vt-card-caption">
                    <div><span className="vt-kicker">{pick(work.kind, locale)}</span><h3 data-vt-title={work.id} style={namedStyle(work.id, 'title')}>{pick(work.name, locale)}</h3></div>
                    <span className="vt-arrow" aria-hidden="true">↗</span>
                  </div>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
      <div className="vt-foot"><span><i className="vt-dot" aria-hidden="true" />{wording('liveHint')}</span><span>{wording('labels')} / <strong>{wording(mode)}</strong> · {instant ? '0ms' : `${duration}ms`}</span></div>
    </section>
  )
}
