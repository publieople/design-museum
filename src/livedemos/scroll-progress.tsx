import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useLocale } from '../i18n'
import { pick } from '../i18n/pick'
import type { ControlValues } from '../data/types'
import { usePrefersReducedMotion } from '../lib/motion'
import './scroll-progress.css'

const T = {
  issue: { zh: '海岸笔记 / 第 01 期', en: 'COASTAL NOTES / ISSUE 01' },
  title: { zh: '循着光，读到海的尽头', en: 'Follow the light to the end of the sea.' },
  lede: { zh: '海边的灯不是为了照亮所有东西，而是在辽阔与未知之间标记一个可以辨认的位置。这是一篇关于方向感的短文。', en: 'A coastal light does not illuminate everything. It marks one recognizable position between the vast and the unknown. An essay about finding our bearings.' },
  byline: { zh: '博物馆编辑部', en: 'Museum editorial' },
  min: { zh: '约 4 分钟阅读', en: '4 MIN READ' },
  toc: { zh: '阅读目录', en: 'Contents' },
  intro: { zh: '开篇', en: 'Opening' },
  read: { zh: '已读', en: 'Read' },
  left: { zh: '剩余进度', en: 'Remaining' },
  native: { zh: 'CSS 滚动时间线', en: 'CSS scroll timeline' },
  js: { zh: 'JS 滚动采样', en: 'JS scroll sampling' },
  reduced: { zh: '即时指示 · 减少动态', en: 'Instant indicator / reduced motion' },
  fallback: { zh: 'CSS 不支持 · JS 兜底', en: 'CSS unsupported / JS fallback' },
  start: { zh: '开始阅读', en: 'Begin reading' },
  end: { zh: '读完这篇', en: 'End of essay' },
  back: { zh: '回到开篇', en: 'Back to opening' },
  figure: { zh: '原创海岸观察图', en: 'Original coastal study' },
  footer: { zh: '一条线记录的是阅读位置，而不是另一组自动播放的动画。现在试着滚回上一章，看它如何缩短。', en: 'The bar records reading position, not a separate autoplaying animation. Scroll back to a prior chapter and watch it contract.' },
} as const

const CHAPTERS = [
  {
    id: 'horizon',
    title: { zh: '01 / 地平线是一条参照', en: '01 / The horizon as a reference' },
    number: '01',
    caption: { zh: '远处的线，给近处的物体提供尺度。', en: 'A distant line gives scale to things nearby.' },
    quote: { zh: '我们先知道自己面对什么，才知道该向哪里走。', en: 'First understand what you face, then decide where to go.' },
    body: [
      { zh: '站在岸边，最先看见的并不是灯塔，而是分开海与天空的那一道横线。它几乎没有体量，却让整片空间有了上下、远近与尺度。正因为它安静，船、礁石和云的移动才变得容易察觉。', en: 'At the shoreline, the first thing we see is not the lighthouse, but the line dividing sea from sky. It has almost no volume, yet it gives the entire scene an upper and a lower, a near and a far. Its stillness makes the movement of boats, rocks and clouds easier to notice.' },
      { zh: '长文章也需要这样一条安静的参照。越深入正文，起点越远，目录可能早已离开视野；如果没有一个稳定的尺度，读者就不得不猜测自己已经读了多少。', en: 'A long article needs a similarly quiet reference. The deeper we read, the further away the beginning becomes. The contents may be long out of sight. Without a stable scale, a reader is left guessing how far they have come.' },
    ],
  },
  {
    id: 'marker',
    title: { zh: '02 / 一个可以回看的标记', en: '02 / A marker you can return to' },
    number: '02',
    caption: { zh: '坡道转弯之后，仍可以辨认灯的位置。', en: 'The lamp remains recognizable after the path turns.' },
    quote: { zh: '辨认方向，并不意味着每一步都需要被引导。', en: 'Knowing the direction does not require guidance at every step.' },
    body: [
      { zh: '沿着海堤走向灯塔时，路径并不总是笔直：有时经过草地，有时绕过岩石。灯的位置却仍然清晰，它不会随着每一个转弯改变意义。一个可靠的标记，给行走留出自由。', en: 'The path toward a coastal light is not always straight. It passes grass, turns around rocks and occasionally climbs a small slope. Yet the light remains identifiable. It does not change its meaning with each turn. A reliable marker leaves room for freedom.' },
      { zh: '阅读进度也不是一份要求完成的任务清单。它不应抢走正文的注意力，更不必每秒向读者报告一次变化。让它保持在同一个位置，随实际滚动直接伸缩，就足够了。', en: 'Reading progress is not a task list demanding completion. It should not steal attention from the subject, or announce every tiny change. Keeping it in one place and letting it grow or shrink with the actual scroll is enough.' },
    ],
  },
  {
    id: 'rhythm',
    title: { zh: '03 / 停顿也是节奏', en: '03 / A pause is part of rhythm' },
    number: '03',
    caption: { zh: '亮点和黑暗之间，才构成可辨的节奏。', en: 'The intervals between bright points make a readable rhythm.' },
    quote: { zh: '留白让信息变得更容易识别。', en: 'Empty space makes information easier to recognize.' },
    body: [
      { zh: '天色暗下来之后，灯光不必占据整个视野。一次闪烁、一次停顿，再一次闪烁，远处的人便有机会把它与别的光区分开来。节奏首先来自留白，而不是增加更多刺激。', en: 'As the evening deepens, the light does not need to fill the entire view. A flash, an interval, then another flash allows a distant observer to distinguish it from other lights. Rhythm begins with empty space, not more stimulation.' },
      { zh: '同样，文章中的章节标题、插图与段落间距，给阅读安排了呼吸的机会。可以快速滑过，也可以回到刚才的句子重读。进度只需要忠实记录这些决定，不替读者决定动作。', en: 'Similarly, chapter headings, illustrations and paragraph spacing let the reader breathe. They can pass quickly or return to a sentence and read it again. A progress indicator only needs to faithfully record those choices, never make the choices for them.' },
    ],
  },
  {
    id: 'arrival',
    title: { zh: '04 / 回望来时的方向', en: '04 / Looking back at the way we came' },
    number: '04',
    caption: { zh: '从港口看出去，海岸重新成为一条线。', en: 'From the harbor, the shoreline becomes a line again.' },
    quote: { zh: '结束并不抹去起点。', en: 'The end does not erase the beginning.' },
    body: [
      { zh: '走到港口尽头再回望，刚才经过的路线成为一段可以回忆的距离。曾经让人停下观察的岩石、草坡、转弯，在视野中重新排列，像文章里已经读完的几个章节。', en: 'Looking back from the far end of the harbor, the route is now a distance we can remember. The rocks, grassy slopes and turns that once made us stop seem to arrange themselves again, like chapters of an essay already read.' },
      { zh: '当进度条抵达终点，读者可以离开，也可以重新选择任一章节。它最有价值的时刻不是达到百分之百，而是在每一个中间位置都能给人准确、克制的反馈。', en: 'When the progress bar reaches the end, the reader can leave or choose any earlier chapter. Its most valuable moment is not reaching one hundred percent, but giving accurate, restrained feedback at every point in between.' },
    ],
  },
] as const

function CoastArt({ variant = 0 }: { variant?: number }) {
  // Original print-like coast illustrations, not externally sourced photographs.
  const night = variant === 3
  const sunX = [662, 210, 702, 765, 310][variant]
  return (
    <svg className={'sp-art sp-art-' + variant} viewBox="0 0 960 510" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <pattern id={'sp-wave-' + variant} width="98" height="27" patternUnits="userSpaceOnUse">
          <path d="M0 12Q24 4 49 12T98 12" fill="none" stroke="var(--sp-foam)" strokeWidth="1.5" opacity=".32"/>
        </pattern>
        <pattern id={'sp-bank-' + variant} width="13" height="13" patternUnits="userSpaceOnUse">
          <path d="m1 10 5-9M8 13l4-8" stroke="var(--sp-grass-line)" strokeWidth="1.2" opacity=".32"/>
        </pattern>
        <radialGradient id={'sp-light-' + variant}>
          <stop stopColor="var(--sp-sun)" stopOpacity=".5"/><stop offset="1" stopColor="var(--sp-sun)" stopOpacity="0"/>
        </radialGradient>
      </defs>
      <path fill="var(--sp-sky)" d="M0 0h960v510H0z"/>
      <circle cx={sunX} cy={night ? 105 : 127} r={night ? 38 : 65} fill="var(--sp-sun)" opacity=".86"/>
      <path fill="var(--sp-far)" d={variant === 2 ? 'M0 231 167 196 293 221 408 190 524 219 674 202 821 223 960 201v92H0Z' : 'M0 250 152 207 244 242 366 217 491 259 630 241 759 222 856 253 960 229v65H0Z'}/>
      <path fill="var(--sp-water)" d="M0 267Q210 257 434 267T960 265V510H0Z"/>
      <path fill={`url(#sp-wave-${variant})`} d="M0 285h960v225H0z"/>
      <path d="M0 268h960" stroke="var(--sp-foam)" opacity=".8" strokeWidth="2"/>
      <path d="M490 334q90-4 150 0m14 12q40-5 95 0M330 391q85 6 140 0m315 29q67-8 130 0M543 463q126-8 270 0" fill="none" stroke="var(--sp-foam)" strokeWidth="2.2" opacity=".62"/>
      {variant === 1 ? (
        <>
          <path d="M0 374 184 313 275 330 448 396 556 450 960 510H0Z" fill="var(--sp-rock)"/>
          <path d="M0 361 177 297 286 326 435 385 516 428 960 510H0Z" fill="var(--sp-grass)"/>
          <path d="M0 361 177 297 286 326 435 385 516 428 960 510H0Z" fill="url(#sp-bank-1)"/>
          <path d="M0 460 185 360 285 354 400 409 495 480" stroke="var(--sp-path)" strokeWidth="8" fill="none"/>
          <g transform="translate(184 300)"><path fill="var(--sp-paper)" d="m-12 0 6-120h20l6 120z"/><path fill="var(--sp-red)" d="M-12-58h28v24h-28z"/><path fill="var(--sp-ink)" d="M-15-119h36l-2-9H-13zM-15-153 3-169l18 16z"/><path fill="var(--sp-sun)" d="M-10-153h26v24h-26z"/><path d="M-2-153v24m8-24v24" stroke="var(--sp-ink)" strokeWidth="2"/></g>
        </>
      ) : variant === 4 ? (
        <>
          <path d="M0 404 248 378 392 412 505 389 690 420 960 388v122H0Z" fill="var(--sp-rock)"/>
          <path fill="var(--sp-grass)" d="M0 428 190 407 371 432 590 413 760 453 960 426v84H0Z"/>
          <path stroke="var(--sp-path)" strokeWidth="16" d="M120 450H620l88-80" fill="none"/>
          <path fill="var(--sp-ink)" d="M695 378h36v-117h-36zM691 260h44l-22-14z"/>
          <path fill="var(--sp-sun)" d="M700 264h26v20h-26z"/>
          <path d="M429 354h40l-8 9h-22zM485 337h32l-8 7h-17z" fill="var(--sp-ink)"/>
        </>
      ) : (
        <>
          <path d="M0 337 162 306 285 345 358 327 488 405 559 510H0Z" fill="var(--sp-rock)"/>
          <path d="M0 326 156 295 298 329 369 318 487 382 559 460 413 510H0Z" fill="var(--sp-grass)"/>
          <path d="M0 326 156 295 298 329 369 318 487 382 559 460 413 510H0Z" fill={`url(#sp-bank-${variant})`}/>
          <path d="M0 439 103 405 225 365 301 350 342 320" stroke="var(--sp-path)" strokeWidth="8" fill="none" opacity=".8"/>
          <g transform="translate(336 321)">
            {night && <><circle cx="5" cy="-161" r="150" fill="url(#sp-light-3)"/><path d="M5-158 485-255 485-54Z" fill="var(--sp-sun)" opacity=".22"/></>}
            <path fill="var(--sp-shadow)" d="m-26 6 12-141h35L36 6z"/>
            <path fill="var(--sp-paper)" d="m-31 0 13-142h35L29 0z"/>
            <path fill="var(--sp-red)" d="m-23-89 2-26h40l3 26zm-5 55 3-23h51l3 23z"/>
            <path d="M-37-141h73l-5-8h-64zM-27-177 0-199l29 22Z" fill="var(--sp-ink)"/>
            <path d="M-22-176h45v27h-45Z" fill="var(--sp-sun)"/>
            <path d="M-13-176v27m11-27v27m12-27v27" stroke="var(--sp-ink)" strokeWidth="3"/>
            <path d="M-3 0v-22h13v22" fill="var(--sp-ink)"/>
          </g>
          <path d="M800 349h47l-8 10h-29zm22-22v21m0-21 18 21" stroke="var(--sp-ink)" strokeWidth="2" fill="var(--sp-ink)"/>
        </>
      )}
      <path d="M75 105q11-10 22 0 11-10 22 0m39 22q8-7 16 0 8-7 16 0" stroke="var(--sp-shadow)" strokeWidth="2" fill="none" opacity=".68"/>
      <text x="32" y="43" fill="var(--sp-ink)" opacity=".7" fontFamily="monospace" fontSize="13" letterSpacing="3">COASTAL STUDY / 0{variant + 1}</text>
    </svg>
  )
}

export default function ScrollProgressLive({ values }: { values?: ControlValues } = {}) {
  const locale = useLocale()
  const reduced = usePrefersReducedMotion()
  const height = Number(values?.height ?? 3)
  const track = values?.track !== false
  const mode = String(values?.mode ?? 'auto')
  const [supported] = useState(() => typeof CSS !== 'undefined' && CSS.supports('animation-timeline: scroll(root block)'))
  const native = supported && mode !== 'js' && !reduced
  const bar = useRef<HTMLSpanElement>(null)
  const article = useRef<HTMLElement>(null)
  const toc = useRef<HTMLElement>(null)
  const chapters = useRef<Array<HTMLElement | null>>([])
  const [reading, setReading] = useState(0)
  const [active, setActive] = useState(-1)

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const root = document.scrollingElement ?? document.documentElement
      const max = Math.max(1, root.scrollHeight - window.innerHeight)
      const p = Math.max(0, Math.min(1, root.scrollTop / max))
      setReading(Math.round(p * 100))
      if (!native && bar.current) bar.current.style.transform = `scaleX(${p})`
      const offset = parseFloat(getComputedStyle(article.current ?? root).getPropertyValue('--experience-toolbar-offset')) || 0
      let section = -1
      chapters.current.forEach((el, index) => { if (el && el.getBoundingClientRect().top <= offset + window.innerHeight * .4) section = index })
      if (p >= .999) section = CHAPTERS.length - 1
      setActive(section)
    }
    const schedule = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : undefined
    if (article.current) observer?.observe(article.current)
    return () => {
      cancelAnimationFrame(raf); observer?.disconnect()
      window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule)
    }
  }, [native])

  useEffect(() => {
    const nav = toc.current
    const current = nav?.querySelector<HTMLElement>('[aria-current="location"]')
    if (!nav || !current || nav.scrollWidth <= nav.clientWidth) return
    const view = nav.getBoundingClientRect()
    const item = current.getBoundingClientRect()
    if (item.left < view.left || item.right > view.right) {
      nav.scrollTo({ left: nav.scrollLeft + item.left - view.left - (nav.clientWidth - item.width) / 2, behavior: 'instant' })
    }
  }, [active])

  const jump = (index: number) => {
    const target = index === -1 ? article.current : chapters.current[index]
    if (!target) return
    if (index === -1) window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' })
    else target.scrollIntoView({ block: 'start', behavior: reduced ? 'instant' : 'smooth' })
  }

  return (
    <article className="sp-experience" ref={article} style={{ '--sp-progress-height': `${height}px` } as CSSProperties}>
      <div className="sp-progress-line" data-track={track ? 'true' : 'false'} aria-hidden="true"><span ref={bar} data-native={native ? 'true' : 'false'}/></div>
      <div className="sp-layout">
        <aside className="sp-toc">
          <div className="sp-meter"><span>{pick(T.read, locale)}</span><output data-testid="scroll-progress-value">{reading}<small>%</small></output></div>
          <div className="sp-mini-meter" aria-hidden="true"><span style={{ transform: `scaleX(${reading / 100})` }}/></div>
          <span className="sp-remaining">{100 - reading}% {pick(T.left, locale)}</span>
          <nav ref={toc} aria-label={pick(T.toc, locale)}>
            <h3>{pick(T.toc, locale)}</h3>
            <button type="button" onClick={() => jump(-1)} aria-current={active === -1 ? 'location' : undefined}>00 / {pick(T.intro, locale)}</button>
            {CHAPTERS.map((ch, i) => <button key={ch.id} type="button" aria-current={active === i ? 'location' : undefined} onClick={() => jump(i)}>{pick(ch.title, locale)}</button>)}
          </nav>
          <span className="sp-engine"><i aria-hidden="true"/>{reduced ? pick(T.reduced, locale) : native ? pick(T.native, locale) : mode === 'css' || mode === 'auto' ? pick(T.fallback, locale) : pick(T.js, locale)}</span>
        </aside>
        <div className="sp-story">
          <header className="sp-hero">
            <div className="sp-eyebrow"><span>●</span> {pick(T.issue, locale)} <span className="sp-code">M–09</span></div>
            <h2>{pick(T.title, locale)}</h2>
            <p className="sp-lede">{pick(T.lede, locale)}</p>
            <div className="sp-byline"><span>{pick(T.byline, locale)}</span><span>{pick(T.min, locale)}</span><button type="button" onClick={() => jump(0)}>{pick(T.start, locale)} ↓</button></div>
            <figure className="sp-hero-art"><CoastArt/><figcaption><span>FIG. 00</span>{pick(T.figure, locale)}</figcaption></figure>
          </header>
          {CHAPTERS.map((ch, i) => (
            <section key={ch.id} id={'sp-' + ch.id} ref={el => { chapters.current[i] = el }} className="sp-chapter">
              <div className="sp-chapter-eyebrow">{ch.number} <span>/</span> {String(CHAPTERS.length).padStart(2, '0')}</div>
              <h3>{pick(ch.title, locale).replace(/^\d+ \/ /, '')}</h3>
              <p className="sp-chapter-lead">{pick(ch.body[0], locale)}</p>
              <figure><CoastArt variant={i + 1}/><figcaption><span>FIG. {ch.number}</span>{pick(ch.caption, locale)}</figcaption></figure>
              <p>{pick(ch.body[1], locale)}</p>
              <blockquote>{pick(ch.quote, locale)}</blockquote>
            </section>
          ))}
          <footer className="sp-end"><p className="sp-eyebrow">FIN / 04</p><h3>{pick(T.end, locale)}</h3><p>{pick(T.footer, locale)}</p><button type="button" onClick={() => jump(-1)}>{pick(T.back, locale)} ↑</button></footer>
        </div>
      </div>
    </article>
  )
}
