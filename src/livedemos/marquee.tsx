import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useLocale } from '../i18n'
import { pick } from '../i18n/pick'
import type { ControlValues } from '../data/types'
import { usePrefersReducedMotion } from '../lib/motion'
import './marquee.css'

const T = {
  eyebrow: { zh: '视觉联合 / 工作室交换周', en: 'VISUAL COLLECTIVE / STUDIO EXCHANGE WEEK' },
  title: { zh: '让设计相遇，持续流动', en: 'Good design keeps moving.' },
  lede: { zh: '一个持续滚动的合作伙伴墙，以及另一条新闻带。每一轮内容首尾相接，不跳回起点；你可以暂停，改变速度和方向。', en: 'A moving wall of studio partners and an independent news ticker. Each copy joins the next without jumping back; pause, adjust speed or reverse direction.' },
  partners: { zh: '参与工作室', en: 'Participating studios' }, dispatch: { zh: '工作室简报', en: 'Studio dispatch' },
  sample: { zh: '原创虚构品牌', en: 'Original fictional brands' },
  pause: { zh: '暂停', en: 'Pause' }, play: { zh: '继续流动', en: 'Resume motion' },
  reverse: { zh: '反转方向', en: 'Reverse direction' },
  left: { zh: '向左', en: 'Left' }, right: { zh: '向右', en: 'Right' },
  speed: { zh: '速度', en: 'Speed' }, hover: { zh: '悬停暂停', en: 'Hover pause' },
  hoverStop: { zh: '悬停中', en: 'Hover paused' }, stopped: { zh: '已暂停', en: 'Paused' }, moving: { zh: '持续滚动', en: 'In motion' }, reduced: { zh: '减少动态：静态展示全部品牌', en: 'Reduced motion: all brands shown as a static list' },
  mask: { zh: '两端渐隐', en: 'Edge fading' }, yes: { zh: '开', en: 'On' }, no: { zh: '关', en: 'Off' },
  note: { zh: '重复的轨道长度经过实际测量。每次从一份内容末尾回到另一份完全相同的内容，速度连续，方向也可以随时反转。', en: 'The repeating track width is measured. Wrapping from the end of one copy into the identical next copy preserves speed, including when direction changes.' },
} as const
const BRANDS = [
  { name: 'NORTH', kind: 0, desc: 'Design Office' },
  { name: 'FOLD', kind: 1, desc: 'Forms & Matter' },
  { name: 'OVAL', kind: 2, desc: 'Motion Works' },
  { name: 'GRID 08', kind: 3, desc: 'Information Studio' },
  { name: 'LOWTIDE', kind: 4, desc: 'Visual Research' },
  { name: 'AMP', kind: 5, desc: 'Typographic Practice' },
  { name: 'MOSS', kind: 6, desc: 'Objects & Spaces' },
  { name: 'FIELD', kind: 7, desc: 'Creative Workshop' },
]
const NEWS = [
  { zh: '开放工作室 / 周五 14:00', en: 'Open studios / Fri 14:00' },
  { zh: '形状与动效 / 新展览', en: 'Shape & motion / New exhibition' },
  { zh: '小型出版 / 设计手稿交换', en: 'Independent editions / Print exchange' },
  { zh: '在线讲座 / 从观察到表达', en: 'Online session / Observation to expression' },
  { zh: '合作项目征集 / 现已开启', en: 'Collaborative open call / Now open' },
  { zh: '设计原型 / 周末共享展厅', en: 'Design prototypes / Weekend gallery' },
]
function Mark({ kind }: { kind: number }) {
  return <svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    {kind === 0 && <><path d="M6 39 24 7 42 39 24 28Z" fill="currentColor"/><path d="M24 7v21" stroke="var(--mq-mark-bg)"/></>}
    {kind === 1 && <><path d="M7 13 24 5l17 8-17 8zm0 10 17 8 17-8M7 33l17 8 17-8"/><path d="M24 21v10"/></>}
    {kind === 2 && <><ellipse cx="24" cy="24" rx="17" ry="10" transform="rotate(-30 24 24)"/><ellipse cx="24" cy="24" rx="17" ry="10" transform="rotate(30 24 24)"/><circle cx="24" cy="24" r="3" fill="currentColor"/></>}
    {kind === 3 && <>{[8,20,32].flatMap(x=>[8,20,32].map(y=><rect key={x+':'+y} x={x} y={y} width="8" height="8" fill={(x+y)%24===0?'currentColor':'none'} strokeWidth="2"/>))}</>}
    {kind === 4 && <><path d="M4 18q10-10 20 0t20 0M4 25q10-10 20 0t20 0M4 32q10-10 20 0t20 0"/></>}
    {kind === 5 && <><path d="M5 37 19 10l8 15 7-15 9 27M13 27h13m4 4h11"/></>}
    {kind === 6 && <><path d="M24 24C-1 17 8 3 24 12 40 3 49 17 24 24 49 31 40 45 24 36 8 45-1 31 24 24Z" fill="currentColor"/></>}
    {kind === 7 && <><path d="M6 6h36v36H6zM6 18h36M6 30h36M18 6v36M30 6v36" strokeWidth="2.5"/><path d="M18 18h12v12H18z" fill="currentColor"/></>}
  </svg>
}

function Lane({ speed, direction, paused, reduced, mask, onHover, kind, locale }: {
  speed: number; direction: number; paused: boolean; reduced: boolean; mask: boolean; onHover: (hover: boolean) => void; kind: 'brand' | 'news'; locale: ReturnType<typeof useLocale>
}) {
  const windowRef = useRef<HTMLDivElement>(null)
  const group = useRef<HTMLDivElement>(null)
  const belt = useRef<HTMLDivElement>(null)
  const [copies, setCopies] = useState(2)
  const width = useRef(0)
  const phase = useRef(0)
  const config = useRef({ speed, direction, paused, reduced })
  useEffect(() => { config.current = { speed, direction, paused, reduced } }, [speed, direction, paused, reduced])
  useEffect(() => {
    const view = windowRef.current
    const first = group.current
    if (!view || !first || reduced) return
    const measure = () => {
      const measured = first.getBoundingClientRect().width
      if (measured > 0) {
        const previous = width.current
        phase.current = previous ? phase.current / previous * measured : 0
        width.current = measured
        setCopies(Math.max(2, Math.ceil(view.clientWidth / measured) + 2))
      }
    }
    const observer = new ResizeObserver(measure)
    observer.observe(view); observer.observe(first)
    measure()
    return () => observer.disconnect()
  }, [reduced, locale])
  useEffect(() => {
    if (reduced || paused) return
    let raf = 0
    let previous: number | undefined
    const tick = (now: number) => {
      const state = config.current
      if (previous !== undefined && width.current > 0 && belt.current && !state.paused && !state.reduced) {
        const delta = Math.min(now - previous, 80) * state.speed * (kind === 'news' ? .65 : 1) * state.direction * (kind === 'news' ? -1 : 1) / 1000
        phase.current = ((phase.current + delta) % width.current + width.current) % width.current
        belt.current.style.transform = `translate3d(${-phase.current}px,0,0)`
      }
      previous = now
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [kind, paused, reduced])
  return (
    <div ref={windowRef} className={'mq-lane mq-'+kind} data-mask={mask && !reduced ? 'true' : 'false'} data-static={reduced ? 'true' : 'false'}
      onPointerEnter={e => { if (e.pointerType === 'mouse') onHover(true) }} onPointerLeave={e => { if (e.pointerType === 'mouse') onHover(false) }}
      aria-label={pick(kind === 'brand' ? T.partners : T.dispatch, locale)}>
      <div className="mq-belt" ref={belt} style={reduced ? { transform: 'none' } : undefined}>
        {Array.from({length: reduced ? 1 : copies}, (_, index) =>
          <div className="mq-group" key={index} ref={index === 0 ? group : undefined} aria-hidden={index > 0 ? true : undefined}>
            {kind === 'brand' ? BRANDS.map(brand => <div key={brand.name} className="mq-brand-tile"><Mark kind={brand.kind}/><div><b>{brand.name}</b><small>{brand.desc}</small></div></div>) : NEWS.map((item,i)=><div className="mq-news-item" key={i}><span aria-hidden="true">✳</span>{pick(item, locale)}</div>)}
          </div>
        )}
      </div>
    </div>
  )
}

export default function MarqueeLive({ values, paused = false }: { values?: ControlValues; paused?: boolean } = {}) {
  const locale = useLocale()
  const reduced = usePrefersReducedMotion()
  const speed = Number(values?.speed ?? 40)
  const pauseOnHover = values?.pauseOnHover !== false
  const mask = values?.edgeMask !== false
  const [direction, setDirection] = useState(1)
  const [manualPause, setManualPause] = useState(false)
  const [brandHover, setBrandHover] = useState(false)
  const [newsHover, setNewsHover] = useState(false)
  const hoverPaused = pauseOnHover && (brandHover || newsHover)
  const stop = paused || manualPause || hoverPaused || reduced
  return (
    <section className="mq-experience" style={{ '--mq-speed': speed } as CSSProperties}>
      <header className="mq-heading">
        <div className="mq-kicker"><span aria-hidden="true">✳</span> L–08 / {pick(T.eyebrow, locale)}</div>
        <div className="mq-headline"><h2>{pick(T.title, locale)}</h2><p>{pick(T.lede, locale)}</p></div>
      </header>
      <div className="mq-wall">
        <div className="mq-wall-meta"><span><b>08</b> / {pick(T.partners, locale)}</span><span>{pick(T.sample, locale)}</span></div>
        <Lane speed={speed} direction={direction} paused={stop} reduced={reduced} mask={mask} onHover={setBrandHover} kind="brand" locale={locale}/>
        <div className="mq-wall-meta mq-dispatch-label"><span><i/> {pick(T.dispatch, locale)}</span><span>VOL. 01 / 06</span></div>
        <Lane speed={speed} direction={direction} paused={stop} reduced={reduced} mask={mask} onHover={setNewsHover} kind="news" locale={locale}/>
      </div>
      <div className="mq-controls">
        <div className="mq-action"><button type="button" disabled={reduced || paused} onClick={() => setManualPause(p=>!p)}>{manualPause ? '▶' : 'Ⅱ'} {pick(manualPause ? T.play : T.pause, locale)}</button><button type="button" disabled={reduced} onClick={() => setDirection(d=>-d)}>{direction === 1 ? '←' : '→'} {pick(T.reverse, locale)}</button></div>
        <div className="mq-readout"><span>{pick(T.speed, locale)} <b>{speed} px/s</b></span><span>{pick(direction === 1 ? T.left : T.right, locale)} <b> / </b> {pick(T.hover, locale)} {pick(pauseOnHover ? T.yes : T.no, locale)}</span><span>{pick(T.mask, locale)} {pick(mask ? T.yes : T.no, locale)}</span></div>
        <div className="mq-state" data-paused={stop ? 'true' : 'false'}><i/>{pick(reduced ? T.reduced : hoverPaused ? T.hoverStop : stop ? T.stopped : T.moving, locale)}</div>
      </div>
      <p className="mq-note">{pick(T.note, locale)}</p>
    </section>
  )
}
