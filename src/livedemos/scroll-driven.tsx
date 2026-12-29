import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useLocale } from '../i18n'
import { pick } from '../i18n/pick'
import type { ControlValues } from '../data/types'
import { usePrefersReducedMotion } from '../lib/motion'
import './scroll-driven.css'

const T = {
  eyebrow: { zh: 'M–06 / 滚动驱动动画', en: 'M–06 / SCROLL-DRIVEN ANIMATION' },
  title: { zh: '光路的诞生', en: 'Anatomy of light.' },
  subtitle: { zh: 'L–04 光学模组 · 结构研究', en: 'L–04 optical module / assembly study' },
  intro: { zh: '向下滚动，让零件逐一归位。往回滚动，模组会重新拆开。同一滚动位置，永远是同一帧。', en: 'Scroll down to assemble the optics. Scroll back to take them apart. The same scroll position always shows the same frame.' },
  scroll: { zh: '滚动驱动', en: 'Scroll-linked' },
  time: { zh: '时间驱动', en: 'Time-driven' },
  scrub: { zh: '装配进度', en: 'Assembly progress' },
  exploded: { zh: '拆解', en: 'Exploded' },
  assembled: { zh: '装配', en: 'Assembled' },
  replay: { zh: '播放普通动画', en: 'Play timed animation' },
  pause: { zh: '暂停', en: 'Pause' },
  resume: { zh: '继续', en: 'Resume' },
  reset: { zh: '回到起点', en: 'Back to start' },
  mode: { zh: '时间线', en: 'Timeline' },
  range: { zh: '滚动区间', en: 'Scroll range' },
  rotation: { zh: '最大旋转', en: 'Max rotation' },
  duration: { zh: '播放时长', en: 'Duration' },
  native: { zh: 'CSS 视图时间线', en: 'CSS view timeline' },
  fallback: { zh: '滚动采样兜底', en: 'Scroll sampling fallback' },
  still: { zh: '减少动态：选择静态帧', en: 'Reduced motion: choose a still frame' },
  moving: { zh: '位置映射帧', en: 'Position → frame' },
  timed: { zh: '时钟映射帧', en: 'Elapsed time → frame' },
  difference: { zh: '两种时间线，区别在哪里？', en: 'Two timelines, one difference.' },
  scrollNote: { zh: '位置就是时间。停下就定格，反向滚动就倒放；拖动进度条也会移动页面。', en: 'Position is time. Stop and the frame holds; reverse the scroll and the animation reverses. Scrubbing moves the page, too.' },
  timeNote: { zh: '按下播放后，动画按设定时长走完。滚得再快、再慢，也不会改变这个时钟。', en: 'After pressing play, the animation runs for the chosen duration. Scrolling faster or slower cannot change that clock.' },
  assembly: { zh: '光学模组的拆解与装配示意', en: 'Exploded and assembled optical module' },
  component01: { zh: '铝合金机身', en: 'Aluminum housing' },
  component02: { zh: '感光元件', en: 'Image sensor' },
  component03: { zh: '调焦镜组', en: 'Focus assembly' },
  component04: { zh: '保护环与前镜', en: 'Bezel and front optic' },
} as const

const clamp = (value: number) => Math.max(0, Math.min(1, value))

/** An original vector drawing of a fictional compact optical module. No external art assets. */
function OpticalModule() {
  return (
    <svg className="sda-illustration" viewBox="0 0 960 530" aria-hidden="true">
      <defs>
        <linearGradient id="sda-alloy" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="var(--sda-alloy-light)" />
          <stop offset=".45" stopColor="var(--sda-alloy)" />
          <stop offset="1" stopColor="var(--sda-edge)" />
        </linearGradient>
        <linearGradient id="sda-body" x1="0" x2=".2" y1="0" y2="1">
          <stop stopColor="var(--sda-carbon-light)" />
          <stop offset=".45" stopColor="var(--sda-carbon)" />
          <stop offset="1" stopColor="var(--sda-edge)" />
        </linearGradient>
        <linearGradient id="sda-glass" x1="0" x2="1" y1="1" y2="0">
          <stop stopColor="var(--sda-glass-dark)" />
          <stop offset=".55" stopColor="var(--sda-glass)" />
          <stop offset=".8" stopColor="var(--sda-glass-light)" />
          <stop offset="1" stopColor="var(--sda-glass-dark)" />
        </linearGradient>
        <radialGradient id="sda-lens" cx=".35" cy=".3" r=".8">
          <stop stopColor="var(--sda-glass-light)" />
          <stop offset=".25" stopColor="var(--sda-glass)" />
          <stop offset=".68" stopColor="var(--sda-glass-dark)" />
          <stop offset="1" stopColor="var(--sda-edge)" />
        </radialGradient>
        <pattern id="sda-knurl" width="5" height="6" patternUnits="userSpaceOnUse">
          <path d="M1 0v6M4 0v6" stroke="var(--sda-alloy)" strokeWidth="1" opacity=".65" />
        </pattern>
        <pattern id="sda-grain" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="2" r=".48" fill="var(--sda-alloy)" opacity=".48" />
          <circle cx="4.4" cy="5" r=".35" fill="var(--sda-alloy-light)" opacity=".35" />
        </pattern>
      </defs>
      {/* Technical drawing frame: fixed reference lines make object motion legible. */}
      <g stroke="var(--line-strong)" strokeWidth="1" opacity=".44" fill="none">
        <path d="M46 58v-18h18m832 0h18v18m0 414v18h-18m-832 0H46v-18" />
        <path strokeDasharray="5 8" d="M70 265h820M480 52v426" />
        <circle cx="480" cy="265" r="206" strokeDasharray="2 7" />
        <circle cx="480" cy="265" r="142" strokeDasharray="1 7" />
        <path d="M80 454h800m-800-8v16m100-11v6m100-6v6m100-6v6m100-11v16m100-11v6m100-6v6m100-6v6m100-11v16" />
      </g>
      <g className="sda-assembly">
        <path className="sda-optical-axis" d="M110 265h735" stroke="var(--accent)" strokeDasharray="5 9" strokeWidth="1.5" fill="none" />
        <g transform="translate(0 0)">
          {/* Machined aluminum frame and stippled grip. */}
          <path d="M128 178 166 141H331l47 38v171l-34 39H161l-33-36z" fill="url(#sda-alloy)" stroke="var(--sda-edge)" strokeWidth="2.5" />
          <path d="M111 165q0-17 20-20h194l36 36v166l-34 37H131q-20 0-20-18z" fill="url(#sda-body)" stroke="var(--sda-edge)" strokeWidth="2" />
          <path d="M113 178h246v151H113z" fill="url(#sda-grain)" />
          <path d="M128 151h190l25 25H128q-11 0-11-12t11-13z" fill="url(#sda-alloy)" />
          <path d="M135 351h201l-19 24H135q-15 0-15-12t15-12z" fill="url(#sda-alloy)" />
          <path d="M128 190h56v141h-56z" fill="var(--sda-edge)" opacity=".78" />
          {[200,213,226,239,252,265,278,291,304,317].map(y => <path key={y} d={`M133 ${y}h45`} stroke="var(--sda-alloy)" strokeWidth="1" opacity=".58" />)}
          <rect x="135" y="133" width="74" height="17" rx="4" fill="url(#sda-alloy)" stroke="var(--sda-edge)" />
          <path d="M234 143v-16h44v16" fill="url(#sda-alloy)" stroke="var(--sda-edge)" />
          <path d="M246 130h20m-25 5h30" stroke="var(--sda-edge)" opacity=".5" />
          <rect x="205" y="201" width="40" height="13" rx="4" fill="var(--sda-alloy)" opacity=".75" />
          <circle cx="226" cy="305" r="5" fill="var(--sda-glass-light)" />
          <text x="133" y="173" fontSize="11" fontWeight="700" fill="var(--sda-edge)" letterSpacing="2">L–04</text>
          <text x="131" y="344" fontSize="8" fill="var(--sda-alloy-light)" letterSpacing="1.5">OPTICAL STUDY</text>
          <ellipse cx="337" cy="264" rx="56" ry="79" fill="url(#sda-alloy)" stroke="var(--sda-edge)" strokeWidth="2.5" />
          <ellipse cx="338" cy="264" rx="46" ry="67" fill="var(--sda-edge)" />
          <ellipse cx="337" cy="264" rx="33" ry="51" fill="var(--sda-carbon)" stroke="var(--sda-alloy)" strokeWidth="3" />
          <path d="M337 185v10m0 138v10M282 265h10m90 0h10" stroke="var(--sda-alloy-light)" strokeWidth="3" />
        </g>
        <g transform="translate(430 265)">
          {/* Sensor assembly. */}
          <g className="sda-part" style={{ '--sda-travel': '-79px' } as CSSProperties}>
            <path d="M-28-68 8-58 24-39v78L8 58l-36 10z" fill="var(--sda-carbon)" stroke="var(--sda-edge)" strokeWidth="2" />
            <ellipse rx="29" ry="68" fill="url(#sda-alloy)" stroke="var(--sda-edge)" strokeWidth="2" />
            <ellipse rx="22" ry="57" fill="var(--sda-glass-dark)" stroke="var(--sda-alloy)" strokeWidth="1.5" />
            <rect x="-13" y="-36" width="27" height="72" rx="3" fill="url(#sda-glass)" stroke="var(--sda-glass-light)" strokeWidth="1.5" />
            {[ -29,-18,-7,4,15,26 ].map(y => <g key={y} stroke="var(--sda-alloy-light)" opacity=".72"><path d={`M-20 ${y}h7M14 ${y}h7`} /></g>)}
            <path d="M-9-33 12-20v43L-10 35z" fill="var(--sda-glass-light)" opacity=".12" />
          </g>
        </g>
        <g transform="translate(550 265)">
          {/* Precision focus barrel with knurled adjustment. */}
          <g className="sda-part" style={{ '--sda-travel': '-161px' } as CSSProperties}>
            <path d="M-45-78H0C43-78 43 78 0 78H-45C-5 78-5-78-45-78Z" fill="url(#sda-body)" stroke="var(--sda-edge)" strokeWidth="2" />
            <path d="M-38-71H-8Q31 0-8 71h-30Q2 0-38-71Z" fill="url(#sda-knurl)" />
            <ellipse cx="-45" rx="34" ry="78" fill="var(--sda-carbon)" stroke="var(--sda-alloy)" strokeWidth="1.5" />
            <ellipse cx="-45" rx="24" ry="57" fill="var(--sda-edge)" />
            <ellipse rx="42" ry="78" fill="url(#sda-alloy)" stroke="var(--sda-edge)" strokeWidth="2" />
            <ellipse rx="34" ry="65" fill="var(--sda-edge)" />
            <ellipse rx="22" ry="47" fill="url(#sda-lens)" stroke="var(--sda-alloy)" strokeWidth="2" />
            <path d="M-46-78h46m-46 156H0" stroke="var(--sda-alloy-light)" strokeWidth="1.4" />
            <path d="M-7-70v8m10-8v6m8-3v6" stroke="var(--sda-alloy-light)" strokeWidth="2" />
          </g>
        </g>
        <g transform="translate(661 265)">
          {/* Floating aspheric optical lens. */}
          <g className="sda-part" style={{ '--sda-travel': '-251px' } as CSSProperties}>
            <path d="M-13-72H5C50-72 50 72 5 72h-18Q35 0-13-72Z" fill="url(#sda-glass)" stroke="var(--sda-glass-dark)" strokeWidth="2" />
            <ellipse cx="5" rx="48" ry="72" fill="url(#sda-lens)" stroke="var(--sda-glass-light)" strokeWidth="2" />
            <ellipse cx="5" rx="39" ry="62" fill="none" stroke="var(--sda-glass-light)" opacity=".5" />
            <path d="M-21-45q30-36 57 5" fill="none" stroke="var(--sda-glass-light)" strokeWidth="4" strokeLinecap="round" opacity=".52" />
            <path d="M-14 12q9 38 29 37" fill="none" stroke="var(--sda-glass-light)" strokeWidth="1.5" opacity=".52" />
          </g>
        </g>
        <g transform="translate(785 265)">
          {/* Front anodized bezel with aperture markings. */}
          <g className="sda-part" style={{ '--sda-travel': '-348px' } as CSSProperties}>
            <path d="M-26-85H0q57 85 0 170h-26q50-85 0-170Z" fill="url(#sda-body)" stroke="var(--sda-edge)" strokeWidth="2" />
            <ellipse rx="55" ry="85" fill="url(#sda-alloy)" stroke="var(--sda-edge)" strokeWidth="2.5" />
            <ellipse rx="48" ry="74" fill="var(--sda-edge)" stroke="var(--sda-alloy-light)" strokeWidth="1.2" />
            <ellipse rx="39" ry="62" fill="url(#sda-lens)" stroke="var(--sda-alloy)" strokeWidth="2" />
            <ellipse rx="31" ry="50" fill="none" stroke="var(--sda-glass-light)" strokeWidth="1" opacity=".75" />
            <ellipse rx="18" ry="29" fill="var(--sda-glass-dark)" opacity=".68" />
            <path d="M-27-35q20-25 47-13" stroke="var(--sda-glass-light)" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".75" />
            <path d="M0-81v5m0 152v5M-51 0h6m90 0h6" stroke="var(--sda-alloy-light)" strokeWidth="1.8" />
            <text x="0" y="-68" fontSize="10" fill="var(--sda-alloy-light)" textAnchor="middle" letterSpacing="2">L04</text>
            <text x="0" y="72" fontSize="9" fill="var(--sda-alloy-light)" textAnchor="middle" letterSpacing="1">1:1.4</text>
          </g>
        </g>
      </g>
      <g fontSize="11" fontFamily="monospace" fill="var(--muted)" letterSpacing="1">
        <text x="54" y="34">FIG. 01</text>
        <text x="906" y="34" textAnchor="end">AXIS / X</text>
        <text x="80" y="480">0</text>
        <text x="480" y="480" textAnchor="middle">50</text>
        <text x="880" y="480" textAnchor="end">100</text>
      </g>
    </svg>
  )
}

export default function ScrollDrivenLive({
  values,
  paused = false,
}: {
  values?: ControlValues
  replayKey?: number
  paused?: boolean
} = {}) {
  const locale = useLocale()
  const reduced = usePrefersReducedMotion()
  const rotate = Number(values?.rotate ?? 30)
  const range = Number(values?.range ?? 60)
  const duration = Number(values?.duration ?? 600)
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [native] = useState(() => typeof CSS !== 'undefined' && CSS.supports('animation-timeline: view()') && CSS.supports('animation-range: contain 0% contain 60%'))
  const [mode, setMode] = useState<'scroll' | 'time'>('scroll')
  const [progress, setProgress] = useState(0)
  const [staticFrame, setStaticFrame] = useState(0)
  const [playing, setPlaying] = useState(false)
  const timeProgress = useRef(0)

  const measure = () => {
    const root = section.current
    const sticky = stage.current
    if (!root || !sticky) return { top: 0, distance: 1 }
    const stickyTop = parseFloat(getComputedStyle(sticky).top) || 0
    return { top: window.scrollY + root.getBoundingClientRect().top - stickyTop, distance: Math.max(1, root.offsetHeight - sticky.offsetHeight) * range / 100 }
  }

  useEffect(() => {
    if (reduced || mode !== 'scroll') return
    let frame = 0
    const update = () => {
      frame = 0
      const root = section.current
      const sticky = stage.current
      if (!root || !sticky) return
      const stickyTop = parseFloat(getComputedStyle(sticky).top) || 0
      const distance = Math.max(1, root.offsetHeight - sticky.offsetHeight) * range / 100
      setProgress(clamp((stickyTop - root.getBoundingClientRect().top) / distance))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onScroll) : undefined
    if (section.current) observer?.observe(section.current)
    if (stage.current) observer?.observe(stage.current)
    return () => {
      cancelAnimationFrame(frame)
      observer?.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [mode, range, reduced])

  useEffect(() => {
    if (reduced || paused || mode !== 'time' || !playing) return
    let frame = 0
    let previous: number | undefined
    const tick = (now: number) => {
      if (previous !== undefined) {
        timeProgress.current = clamp(timeProgress.current + (now - previous) / duration)
        setProgress(timeProgress.current)
      }
      previous = now
      if (timeProgress.current < 1) frame = requestAnimationFrame(tick)
      else setPlaying(false)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [mode, playing, paused, duration, reduced])

  const displayed = reduced ? staticFrame : progress
  const scrollMode = mode === 'scroll' && !reduced
  // Native view() animation is used when the sticky stage fills the visual viewport.
  // JS measures the same contain range for the scrub/readout and supplies an honest
  // fallback on unsupported engines, not a separate time-based tween.
  const sceneStyle = {
    '--sda-progress': displayed,
    '--sda-rotate': `${rotate}deg`,
    '--sda-scale-start': Math.max(.59, .95 - rotate / 280),
    '--sda-range': `${range}%`,
  } as CSSProperties

  const scrub = (next: number) => {
    if (reduced) {
      setStaticFrame(next)
    } else if (mode === 'scroll') {
      const { top, distance } = measure()
      window.scrollTo({ top: Math.max(0, top + distance * next), behavior: 'instant' })
      setProgress(next)
    } else {
      setPlaying(false)
      timeProgress.current = next
      setProgress(next)
    }
  }

  const switchMode = (next: 'scroll' | 'time') => {
    if (next === mode) return
    setPlaying(false)
    setMode(next)
    if (next === 'time') {
      timeProgress.current = displayed
      setProgress(displayed)
    }
  }

  const togglePlayback = () => {
    if (playing) {
      setPlaying(false)
      return
    }
    if (timeProgress.current >= 1) {
      timeProgress.current = 0
      setProgress(0)
    }
    setPlaying(true)
  }

  return (
    <div className="sda-experience">
      <section
        ref={section}
        className="sda-track"
        data-reduced={reduced ? 'true' : 'false'}
        data-mode={mode}
        style={sceneStyle}
        aria-label={pick(T.eyebrow, locale)}
      >
        <div className="sda-stage" ref={stage}>
          <div className="sda-content">
            <header className="sda-intro">
              <p className="sda-serial"><span aria-hidden="true" />{pick(T.eyebrow, locale)}</p>
              <h2>{pick(T.title, locale)}</h2>
              <p className="sda-subtitle">{pick(T.subtitle, locale)}</p>
              <p className="sda-lede">{pick(T.intro, locale)}</p>
              <dl className="sda-specs">
                <div><dt>{pick(T.rotation, locale)}</dt><dd>{rotate}°</dd></div>
                <div><dt>{pick(T.range, locale)}</dt><dd>{range}%</dd></div>
                <div><dt>{pick(T.duration, locale)}</dt><dd>{duration}<small> ms</small></dd></div>
              </dl>
            </header>
            <figure className="sda-product" aria-label={pick(T.assembly, locale)}>
              <div className="sda-canvas" data-scroll-linked={scrollMode && native ? 'true' : 'false'}>
                <div className="sda-viewfinder"><OpticalModule /></div>
                <div className="sda-figure-caption">
                  <div className="sda-part-index"><b>01</b> {pick(T.component01, locale)}</div>
                  <div className="sda-part-index"><b>02</b> {pick(T.component02, locale)}</div>
                  <div className="sda-part-index"><b>03</b> {pick(T.component03, locale)}</div>
                  <div className="sda-part-index"><b>04</b> {pick(T.component04, locale)}</div>
                </div>
              </div>
            </figure>
          </div>
          <div className="sda-instrument">
            <div className="sda-instrument-top">
              <div className="sda-mode-group" role="group" aria-label={pick(T.mode, locale)}>
                <button type="button" aria-pressed={mode === 'scroll'} disabled={reduced} onClick={() => switchMode('scroll')}>{pick(T.scroll, locale)}</button>
                <button type="button" aria-pressed={mode === 'time'} disabled={reduced} onClick={() => switchMode('time')}>{pick(T.time, locale)}</button>
              </div>
              <span className="sda-engine"><span aria-hidden="true" />{reduced ? pick(T.still, locale) : mode === 'time' ? pick(T.timed, locale) : native ? pick(T.native, locale) : pick(T.fallback, locale)}</span>
              <output className="sda-readout" data-testid="scroll-driven-progress" aria-label={pick(T.scrub, locale)}>{String(Math.round(displayed * 100)).padStart(2, '0')}<small>%</small></output>
            </div>
            <div className="sda-scrub">
              <label className="sr-only" htmlFor="sda-progress-range">{pick(T.scrub, locale)}</label>
              <div className="sda-track-labels"><span>{pick(T.exploded, locale)}</span><span>{pick(T.assembled, locale)}</span></div>
              <input id="sda-progress-range" className="sda-range" aria-valuetext={`${Math.round(displayed * 100)}%`} type="range" min={0} max={100} step={1} value={Math.round(displayed * 100)} onChange={event => scrub(Number(event.target.value) / 100)} style={{ '--sda-fill': `${displayed * 100}%` } as CSSProperties} />
              <div className="sda-ticks" aria-hidden="true">{Array.from({ length: 21 }, (_, i) => <span key={i} />)}</div>
            </div>
            <div className="sda-controls">
              {reduced ? (
                <div className="sda-frame-buttons">
                  {[0, .5, 1].map(frame => <button key={frame} type="button" aria-pressed={displayed === frame} onClick={() => scrub(frame)}>{frame * 100}%</button>)}
                </div>
              ) : mode === 'time' ? (
                <button type="button" className="sda-primary" onClick={togglePlayback} disabled={paused}>{playing ? pick(T.pause, locale) : displayed > 0 && displayed < 1 ? pick(T.resume, locale) : pick(T.replay, locale)}</button>
              ) : (
                <span className="sda-scroll-cue"><span aria-hidden="true">↓</span>{pick(T.moving, locale)}</span>
              )}
              <button type="button" className="sda-reset" onClick={() => scrub(0)}>{pick(T.reset, locale)}</button>
            </div>
          </div>
        </div>
      </section>
      <section className="sda-explanation">
        <h3>{pick(T.difference, locale)}</h3>
        <div>
          <article><p className="sda-explanation-label">{pick(T.scroll, locale)}</p><p>{pick(T.scrollNote, locale)}</p><code>animation-timeline: view();<br />animation-range: contain 0% contain {range}%;</code></article>
          <article><p className="sda-explanation-label">{pick(T.time, locale)}</p><p>{pick(T.timeNote, locale)}</p><code>animation-duration: {duration}ms;</code></article>
        </div>
      </section>
    </div>
  )
}
