import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { useLocale } from '../i18n'
import { pick } from '../i18n/pick'
import type { ControlValues } from '../data/types'
import { usePrefersReducedMotion } from '../lib/motion'
import './scroll-snap.css'

const T = {
  eyebrow: { zh: '走入地貌图鉴', en: 'INTO THE TERRAIN ATLAS' },
  intro: { zh: '横向滑动，观察自然如何在页边停住。触控板、Shift + 滚轮或方向键均可浏览。', en: 'Swipe across the atlas and watch where a page settles. Use a trackpad, Shift + wheel, or arrow keys.' },
  label: { zh: '横向地貌展览', en: 'Horizontal terrain exhibition' },
  mode: { zh: '吸附强度', en: 'Snap strictness' },
  mandatory: { zh: '强制对齐', en: 'Mandatory' },
  proximity: { zh: '附近吸附', en: 'Proximity' },
  none: { zh: '普通滚动', en: 'No snapping' },
  previous: { zh: '上一幅', en: 'Previous plate' },
  next: { zh: '下一幅', en: 'Next plate' },
  position: { zh: '实际滚动位置', en: 'Actual scroll position' },
  aligned: { zh: '已对齐', en: 'Aligned' },
  between: { zh: '停在两幅之间', en: 'Between plates' },
  alignment: { zh: '吸附位置', en: 'Alignment' },
  padding: { zh: '边距', en: 'Padding' },
  stop: { zh: '跨幅限制', en: 'Skip limit' },
  yes: { zh: '开启', en: 'On' },
  no: { zh: '关闭', en: 'Off' },
  reduced: { zh: '减少动态：即时切换', en: 'Reduced motion: instant jumps' },
  guide: { zh: '停在哪里，由 CSS 决定。', en: 'CSS decides where scrolling settles.' },
  guideNote: { zh: '横向容器使用原生惯性滚动，不劫持纵向滚轮。切换强制、附近吸附或普通滚动，再滑一次，比较页面最终停住的位置。方向键与分页按钮也直接操作同一个滚动容器。', en: 'This horizontal container uses native momentum and does not hijack vertical scrolling. Switch between mandatory, proximity and no snapping, then swipe again to compare where it stops. Arrow keys and page controls operate this same scroller.' },
} as const

const PLATES = [
  {
    name: { zh: '风之褶皱', en: 'Folded by wind' },
    sub: { zh: '砂丘 · 柔软的边界', en: 'Dunes / soft boundaries' },
    body: { zh: '漫过沙脊的风，将地表写成一张不断变化的等高线图。', en: 'Wind over the ridge rewrites the earth as a constantly changing contour map.' },
    coordinate: '01 / 24° N',
    id: 'dune',
  },
  {
    name: { zh: '水的指纹', en: 'A fingerprint of water' },
    sub: { zh: '河口 · 交错的流线', en: 'Estuary / branching currents' },
    body: { zh: '支流分开，又汇合。水在平坦的地面留下自己的路线。', en: 'Channels part and meet again. Water leaves its own pathways across a flat plain.' },
    coordinate: '02 / 41° N',
    id: 'estuary',
  },
  {
    name: { zh: '岩石的时间', en: 'Time in stone' },
    sub: { zh: '峡谷 · 层层切面', en: 'Canyon / exposed strata' },
    body: { zh: '沟谷将岩层展开。不同的年代，一层一层出现在眼前。', en: 'A canyon opens the layers of rock. Different ages appear, one stratum at a time.' },
    coordinate: '03 / 36° N',
    id: 'canyon',
  },
  {
    name: { zh: '雪的折线', en: 'A line drawn in snow' },
    sub: { zh: '山脊 · 冷静的轮廓', en: 'Ridge / a quiet silhouette' },
    body: { zh: '在光与阴影之间，白色山脊把空间划成清晰的方向。', en: 'Between light and shadow, a white ridge divides the landscape into clear directions.' },
    coordinate: '04 / 62° N',
    id: 'alpine',
  },
] as const

function Landscape({ kind }: { kind: typeof PLATES[number]['id'] }) {
  return (
    <svg className="sn-landscape" viewBox="0 0 900 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <pattern id={`sn-lines-${kind}`} width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 0v8M4 0v8" stroke="var(--sn-line)" strokeWidth=".7" opacity=".22"/></pattern>
        <pattern id={`sn-dots-${kind}`} width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r=".75" fill="var(--sn-line)" opacity=".22"/><circle cx="8" cy="9" r=".5" fill="var(--sn-line)" opacity=".22"/></pattern>
      </defs>
      <rect width="900" height="640" fill="var(--sn-sky)"/>
      {kind === 'dune' && (
        <>
          <circle cx="704" cy="157" r="93" fill="var(--sn-sun)"/>
          <path d="M0 327Q150 185 332 300T674 280Q805 214 900 280V640H0Z" fill="var(--sn-far)"/>
          <path d="M0 392Q250 194 467 384T900 312V640H0Z" fill="var(--sn-mid)"/>
          <path d="M0 397Q212 389 388 299Q565 225 708 445T900 382V640H0Z" fill="var(--sn-shadow)"/>
          <path d="M0 445Q178 342 388 299Q530 247 635 406Q724 526 900 465V640H0Z" fill="var(--sn-front)"/>
          <path d="M0 513Q240 395 437 500T900 467V640H0Z" fill="var(--sn-front2)"/>
          <path d="M0 545Q269 416 450 527T900 506V640H0Z" fill={`url(#sn-lines-${kind})`}/>
          {Array.from({length:9},(_,i)=><path key={i} d={`M-30 ${462+i*20}Q178 ${375+i*17} 353 ${394+i*17}T920 ${468+i*17}`} stroke="var(--sn-line)" opacity=".25" strokeWidth="1.6" fill="none"/>)}
          <path d="M340 348q17-11 37-16m27 3 15-3m-99 28 11-6" stroke="var(--sn-line)" strokeWidth="3" strokeLinecap="round" opacity=".85" fill="none"/>
        </>
      )}
      {kind === 'estuary' && (
        <>
          <path d="M0 0H900V640H0Z" fill="var(--sn-mid)"/>
          <path d="M0 0H900V640H0Z" fill={`url(#sn-dots-${kind})`}/>
          <path d="M-30 88Q175 100 267 228T451 338Q657 409 936 558" stroke="var(--sn-shadow)" strokeWidth="225" fill="none"/>
          <path d="M-35 88Q175 100 267 228T451 338Q657 409 936 558" stroke="var(--sn-front)" strokeWidth="182" fill="none"/>
          <path d="M-20 95Q175 103 276 236T447 340Q659 415 926 555" stroke="var(--sn-far)" strokeWidth="86" fill="none"/>
          <path d="M387 317Q570 299 674 139T891-20M511 363Q605 312 716 334T922 273M310 262Q149 324 98 464T-36 592M574 404Q445 481 448 652" stroke="var(--sn-shadow)" strokeWidth="56" fill="none"/>
          <path d="M387 317Q570 299 674 139T891-20M511 363Q605 312 716 334T922 273M310 262Q149 324 98 464T-36 592M574 404Q445 481 448 652" stroke="var(--sn-front)" strokeWidth="39" fill="none"/>
          <path d="M694 116Q730 118 789 172T936 166M109 444Q208 494 209 662M688 334q45 51 123 27m-361 149q49 13 63 54" stroke="var(--sn-front)" strokeWidth="20" fill="none"/>
          <path d="M-5 94Q175 100 267 228T451 338Q657 409 936 558" stroke="var(--sn-line)" strokeDasharray="7 9" strokeWidth="1.8" opacity=".58" fill="none"/>
          <path d="M523 242 551 217l12 19-29 25z" fill="var(--sn-sun)"/>
        </>
      )}
      {kind === 'canyon' && (
        <>
          <circle cx="685" cy="92" r="58" fill="var(--sn-sun)"/>
          <path d="M0 212 215 160 324 199 472 138 605 218 785 186 900 238v402H0Z" fill="var(--sn-far)"/>
          <path d="M0 267 170 218 289 270 377 219 486 319 603 268 731 333 900 277v363H0Z" fill="var(--sn-mid)"/>
          <path d="M0 99 126 153 251 240 337 290 296 337 350 402 261 440 304 498 206 640H0Z" fill="var(--sn-shadow)"/>
          <path d="M900 151 735 221 640 296 587 348 622 411 522 471 553 542 650 640h250Z" fill="var(--sn-shadow)"/>
          <path d="M0 78 123 145 250 232 337 290 239 310 308 354 264 403 293 479 162 640H0Z" fill="var(--sn-front)"/>
          <path d="M900 132 717 209 650 273 587 348 685 324 639 389 700 422 612 492 733 640h167Z" fill="var(--sn-front2)"/>
          {[0,1,2,3,4,5,6].map(i=><g key={i} fill="none" stroke="var(--sn-line)" opacity=".42" strokeWidth={i%2===0?3:1.4}><path d={`M0 ${152+i*65} 150 ${201+i*65} 236 ${245+i*65}`}/><path d={`M900 ${185+i*61} 754 ${232+i*61} 681 ${272+i*61}`}/></g>)}
          <path d="M357 640q75-87 117-121t-7-102q-23-35 12-62t-5-55" stroke="var(--sn-sky)" strokeWidth="19" fill="none" opacity=".78"/>
        </>
      )}
      {kind === 'alpine' && (
        <>
          <circle cx="652" cy="138" r="88" fill="var(--sn-sun)"/>
          <path d="M0 345 189 161 325 300 486 132 668 306 764 207 900 345V640H0Z" fill="var(--sn-far)"/>
          <path d="M0 393 204 224 324 357 455 204 635 340 717 265 900 426V640H0Z" fill="var(--sn-mid)"/>
          <path d="M0 524 280 187 394 315 498 260 611 409 728 278 900 482V640H0Z" fill="var(--sn-shadow)"/>
          <path d="M0 524 280 187 258 310 309 287 394 315 289 420 240 535 181 640H0Z" fill="var(--sn-front)"/>
          <path d="M498 260 477 362 522 338 611 409 534 432 478 525 390 640H285Z" fill="var(--sn-front)"/>
          <path d="M728 278 708 358 763 334 900 482V640H658Z" fill="var(--sn-front2)"/>
          <path d="M0 566Q156 529 324 565T629 548 900 541v99H0Z" fill="var(--sn-mid)"/>
          <path d="M33 602Q210 570 379 601T890 589" stroke="var(--sn-line)" opacity=".5" strokeWidth="2" fill="none" />
          <path d="M268 215 281 190 292 207M489 281 499 262 510 279M718 299 728 279 739 298" fill="none" stroke="var(--sn-sky)" strokeWidth="2"/>
        </>
      )}
      <rect x="26" y="27" width="848" height="586" rx="2" fill="none" stroke="var(--sn-line)" strokeWidth="1.1" opacity=".43"/>
      <g fill="var(--sn-line)" fontFamily="monospace" fontSize="13" letterSpacing="3" opacity=".78"><text x="46" y="50">FIELD PLATE / {kind.toUpperCase()}</text><text x="854" y="590" textAnchor="end">NOT TO SCALE</text></g>
    </svg>
  )
}

type SnapMode = 'x mandatory' | 'x proximity' | 'none'
export default function ScrollSnapLive({ values, onChange }: { values?: ControlValues; onChange?: (id: string, value: number | string | boolean) => void } = {}) {
  const locale = useLocale()
  const reduced = usePrefersReducedMotion()
  const [fallbackMode, setFallbackMode] = useState<SnapMode>('x mandatory')
  const snap = (values?.snap ?? fallbackMode) as SnapMode
  const padding = Number(values?.padding ?? 12)
  const align = String(values?.align ?? 'start')
  const stop = values?.stop !== false
  const track = useRef<HTMLDivElement>(null)
  const cards = useRef<Array<HTMLElement | null>>([])
  const [active, setActive] = useState(0)
  const [position, setPosition] = useState(0)
  const [error, setError] = useState(0)

  const offsets = () => {
    const root = track.current
    if (!root) return []
    const rootRect = root.getBoundingClientRect()
    return cards.current.map(card => {
      if (!card) return 0
      const rect = card.getBoundingClientRect()
      const space = align === 'center' ? (root.clientWidth - card.offsetWidth) / 2 : align === 'end' ? root.clientWidth - card.offsetWidth - padding : padding
      return Math.max(0, Math.min(root.scrollWidth - root.clientWidth, root.scrollLeft + rect.left - rootRect.left - space))
    })
  }

  useEffect(() => {
    const root = track.current
    if (!root) return
    let frame = 0
    const update = () => {
      frame = 0
      const rect = root.getBoundingClientRect()
      let closest = 0
      let delta = Infinity
      cards.current.forEach((card, index) => {
        if (!card) return
        const space = align === 'center' ? (root.clientWidth - card.offsetWidth) / 2 : align === 'end' ? root.clientWidth - card.offsetWidth - padding : padding
        const offset = Math.max(0, Math.min(root.scrollWidth - root.clientWidth, root.scrollLeft + card.getBoundingClientRect().left - rect.left - space))
        const distance = Math.abs(root.scrollLeft - offset)
        if (distance < delta) { closest = index; delta = distance }
      })
      setPosition(Math.round(root.scrollLeft))
      setActive(closest)
      setError(Math.round(delta))
    }
    const queue = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    root.addEventListener('scroll', queue, { passive: true })
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(queue) : undefined
    observer?.observe(root)
    return () => { cancelAnimationFrame(frame); observer?.disconnect(); root.removeEventListener('scroll', queue) }
  }, [snap, align, padding])

  const go = (index: number) => {
    const root = track.current
    if (!root) return
    const destination = offsets()[Math.max(0, Math.min(PLATES.length - 1, index))]
    root.scrollTo({ left: destination, behavior: reduced ? 'instant' : 'smooth' })
  }

  const keyboard = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return
    let target = active
    if (event.key === 'ArrowRight') target++
    else if (event.key === 'ArrowLeft') target--
    else if (event.key === 'Home') target = 0
    else if (event.key === 'End') target = PLATES.length - 1
    else return
    if (target < 0 || target >= PLATES.length) return
    event.preventDefault()
    go(target)
  }

  const changeMode = (mode: SnapMode) => {
    setFallbackMode(mode)
    onChange?.('snap', mode)
  }

  return (
    <div className="sn-experience">
      <header className="sn-heading">
        <div><span className="sn-kicker">L–05 / TERRAIN ATLAS</span><h2>{pick(T.eyebrow, locale)}</h2></div>
        <p>{pick(T.intro, locale)}</p>
        <div className="sn-mode" role="group" aria-label={pick(T.mode, locale)}>
          <button type="button" aria-pressed={snap === 'x mandatory'} onClick={() => changeMode('x mandatory')}>{pick(T.mandatory, locale)}</button>
          <button type="button" aria-pressed={snap === 'x proximity'} onClick={() => changeMode('x proximity')}>{pick(T.proximity, locale)}</button>
          <button type="button" aria-pressed={snap === 'none'} onClick={() => changeMode('none')}>{pick(T.none, locale)}</button>
        </div>
      </header>
      <div className="sn-gallery" style={{ '--sn-pad': `${padding}px`, '--sn-align': align, '--sn-stop': stop ? 'always' : 'normal', '--sn-type': snap } as CSSProperties} data-align={align}>
        <div className="sn-track" ref={track} tabIndex={0} role="region" aria-label={pick(T.label, locale)} onKeyDown={keyboard}>
          <div className="sn-space sn-first" aria-hidden="true"/>
          {PLATES.map((plate, i) => (
            <article key={plate.id} ref={el => { cards.current[i] = el }} className={'sn-card sn-' + plate.id} aria-label={pick(plate.name, locale)}>
              <div className="sn-card-text">
                <p className="sn-coordinate">{plate.coordinate}</p>
                <h3>{pick(plate.name, locale)}</h3>
                <p className="sn-subtitle">{pick(plate.sub, locale)}</p>
                <p className="sn-description">{pick(plate.body, locale)}</p>
                <span className="sn-index">0{i+1}<small>/04</small></span>
              </div>
              <figure><Landscape kind={plate.id}/></figure>
            </article>
          ))}
          <div className="sn-space sn-last" aria-hidden="true"/>
        </div>
        <div className="sn-instrument">
          <div className="sn-arrows">
            <button type="button" aria-label={pick(T.previous, locale)} title={pick(T.previous, locale)} onClick={() => go(active - 1)} disabled={active === 0}>←</button>
            <output data-testid="scroll-snap-active">{String(active + 1).padStart(2,'0')}<small> / 04</small></output>
            <button type="button" aria-label={pick(T.next, locale)} title={pick(T.next, locale)} onClick={() => go(active + 1)} disabled={active === PLATES.length - 1}>→</button>
          </div>
          <nav className="sn-plates" aria-label={pick(T.label, locale)}>
            {PLATES.map((plate, index) => <button type="button" key={plate.id} aria-current={active === index ? 'location' : undefined} onClick={() => go(index)}><span aria-hidden="true">0{index+1}</span>{pick(plate.name, locale)}</button>)}
          </nav>
          <div className="sn-status"><b>{error < 3 ? pick(T.aligned, locale) : pick(T.between, locale)}</b><span>{pick(T.position, locale)}: {position}px</span></div>
        </div>
      </div>
      <div className="sn-detail">
        <div><h3>{pick(T.guide, locale)}</h3><p>{pick(T.guideNote, locale)}</p></div>
        <dl><div><dt>{pick(T.mode, locale)}</dt><dd><code>{snap}</code></dd></div><div><dt>{pick(T.alignment, locale)}</dt><dd><code>{align}</code></dd></div><div><dt>{pick(T.padding, locale)}</dt><dd>{padding}px</dd></div><div><dt>{pick(T.stop, locale)}</dt><dd>{stop ? pick(T.yes, locale) : pick(T.no, locale)}</dd></div>{reduced && <div><dt>{pick(T.reduced, locale)}</dt><dd><code>auto</code></dd></div>}</dl>
      </div>
    </div>
  )
}
