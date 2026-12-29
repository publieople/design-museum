import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import type { ControlValues } from '../data/types'
import { useLocale } from '../i18n'
import { usePrefersReducedMotion } from '../lib/motion'
import './parallax.css'

type Mode = 'depth' | 'flat' | 'compare'
type LayerOffset = [number, number, number]

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** The same artwork is drawn in all comparison panes, with only its transforms changed. */
function Valley({ offsets, markers, label }: { offsets: LayerOffset; markers: boolean; label: string }) {
  const id = useId()
  const paint = (name: string) => `url(#${id}-${name})`
  const position = (layer: number) => ({ transform: `translate3d(0, ${offsets[layer]}px, 0)` })
  return (
    <div className="px-valley" role="img" aria-label={label}>
      <svg className="px-layer" data-layer="back" style={position(0)} viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2=".25" y2="1">
            <stop stopColor="var(--px-sky-top)" />
            <stop offset=".66" stopColor="var(--px-sky-low)" />
            <stop offset="1" stopColor="var(--px-haze)" />
          </linearGradient>
          <radialGradient id={`${id}-halo`}>
            <stop stopColor="var(--px-sun)" stopOpacity=".54" />
            <stop offset="1" stopColor="var(--px-sun)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="-100" y="-160" width="1400" height="1120" fill={paint('sky')} />
        <circle cx="824" cy="214" r="190" fill={paint('halo')} />
        <circle cx="824" cy="214" r="61" fill="var(--px-sun)" />
        <path d="M-80 416 80 267 173 328 264 179 344 316 421 248 544 396 650 273 717 345 859 222 957 328 1087 187 1280 368V900H-80Z" fill="var(--px-far)" />
        <g opacity=".23" fill="var(--px-snow)"><path d="m264 179 24 175 56-38-71-56Z"/><path d="m1087 187 17 163 74-76-69-33Z"/><path d="m859 222 24 138 74-32-72-56Z"/></g>
        <path d="m173 328 91-149 80 137-71-56-20 24-25-22Zm686-106 98 106-72-56-22 18-24-18Zm228-35 91 87-69-33-20 11-26-21Z" fill="var(--px-snow)" opacity=".88" />
        <path d="M-80 524 97 344 209 388 313 295 440 410 548 353 681 459 790 369 904 433 1045 332 1280 450V900H-80Z" fill="var(--px-ridge)" />
        <g fill="none" stroke="var(--px-snow)" strokeWidth=".95" opacity=".24"><path d="m-15 451 104-87 56 24M241 439l72-92 67 64M657 447l62-62 31 32M973 435l67-67 86 45"/><path d="m-26 475 115-92 39 26M244 460l69-92 56 55M665 464l54-60 21 24M980 457l60-68 71 43"/></g>
        <path d="M-80 555 230 461 432 499 615 463 864 493 1140 436 1280 496V900H-80Z" fill="var(--px-haze)" opacity=".72"/>
        <path d="M-80 566Q234 516 425 545T833 534 1280 549V900H-80Z" fill="var(--px-water)" />
        <g stroke="var(--px-water-light)" strokeWidth="1.25" opacity=".6">
          {[0, 1, 2, 3, 4, 5, 6].map(n => <path key={n} d={`M${190 + n * 28} ${576 + n * 11}h${480 - n * 49}`} />)}
        </g>
      </svg>
      <svg className="px-layer" data-layer="mid" style={position(1)} viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}-land`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="var(--px-mid-light)"/>
            <stop offset="1" stopColor="var(--px-mid-dark)" />
          </linearGradient>
        </defs>
        <path d="M-100 528 78 433 162 462 277 531 393 546 523 594 700 609 822 552 968 489 1092 511 1300 396V900H-100Z" fill={paint('land')} />
        <path d="M-100 637 62 569 214 562 421 617 680 621 870 589 1094 564 1300 518V900H-100Z" fill="var(--px-mid-dark)" opacity=".52"/>
        {/* A modern lakeside pavilion: glazed colonnade, folded roof and reflected light. */}
        <g transform="translate(535 405)">
          <path d="M-42 113 224 113 293 149 16 149Z" fill="var(--px-building-shadow)" />
          <path d="M-5 32 214 32 261 59 261 129 40 129-5 99Z" fill="var(--px-building)" />
          <path d="M-5 32 214 32 261 59 40 59Z" fill="var(--px-snow)" opacity=".84"/>
          <path d="M40 65H250V120H40Z" fill="var(--px-glass)" />
          {[0, 1, 2, 3, 4, 5].map(n => (
            <g key={n}>
              <path d={`M${43 + n * 40} 59v70`} stroke="var(--px-building)" strokeWidth="7" />
              <path d={`M${52 + n * 40} 70l24 36`} stroke="var(--px-water-light)" strokeWidth="1" opacity=".35" />
            </g>
          ))}
          <path d="M-67 29 164-14 283 40 42 79Z" fill="var(--px-building-shadow)" />
          <path d="M-67 21 164-21 283 32 42 70Z" fill="var(--px-building)" />
          <path d="M-56 23 164-17 269 32 44 65Z" fill="var(--px-building-top)" />
          <g stroke="var(--px-building)" strokeWidth="1.4" opacity=".5" fill="none">{[0,1,2,3,4].map(n => <path key={n} d={`M${-41+n*19} ${25+n*8} ${169+n*19} ${-13+n*9}`} />)}</g>
          <path d="M66 130h184l16 12H80Z" fill="var(--px-building-top)" />
          <path d="M80 142h186l15 10H92Z" fill="var(--px-building)" />
          <g opacity=".55" stroke="var(--px-water-light)" strokeWidth="1.25"><path d="M94 156h126M110 161h118M126 166h63"/></g>
        </g>
        <g fill="var(--px-mid-dark)">
          {[[-23, 541, 42], [39, 514, 50], [96, 528, 31], [174, 553, 25], [949, 543, 45], [996, 525, 55], [1053, 536, 37], [1124, 491, 65], [1190, 509, 52]].map(([x, y, r], n) => (
            <path key={n} d={`M${x} ${y-r*1.7}l${r*.32} ${r*.7}h-${r*.17}l${r*.3} ${r*.51}h-${r*.2}l${r*.28} ${r*.49}h-${r*.49}v${r*.24}h-${r*.12}v-${r*.24}h-${r*.49}l${r*.28} -${r*.49}h-${r*.2}l${r*.3} -${r*.51}h-${r*.17}Z`} />
          ))}
        </g>
      </svg>
      <svg className="px-layer" data-layer="front" style={position(2)} viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g transform="translate(0 -92)">
        <path d="M-120 694 113 592 282 631 438 705 609 730 761 666 1019 595 1310 655V1200H-120Z" fill="var(--px-near)" />
        <path d="M-100 774 342 683 723 693 1300 625V1200H-100Z" fill="var(--px-near-dark)" />
        <path d="M-160 1200 553 720 647 710 1560 1200Z" fill="var(--px-walk)" />
        <path d="M80 1200 577 724 600 721 280 1200Z" fill="var(--px-walk-light)" opacity=".55"/>
        <g stroke="var(--px-railing)" strokeWidth="5" fill="none" strokeLinecap="round">
          <path d="M-100 704 553 687M647 687 1300 640" />
          <path d="M-100 739 553 710M647 710 1300 675" strokeWidth="2.5" opacity=".8"/>
          {[[-20, 700], [102, 697], [228, 692], [358, 691], [486, 688], [647, 686], [775, 677], [913, 667], [1048, 658], [1180, 649]].map(([x,y], n) => <path key={n} d={`M${x} ${y}v${n > 5 ? 81 : 92}`} />)}
        </g>
        <g stroke="var(--px-near-dark)" strokeLinecap="round" fill="none">
          <path d="M-20 745Q20 515 126 296" strokeWidth="20"/>
          <path d="M4 602Q83 528 165 494M40 485Q114 437 192 435M82 384Q155 348 218 357M13 583Q-13 516 -68 484" strokeWidth="9"/>
          {[[-4, 601], [48, 548], [93, 503], [142, 446], [172, 363], [86, 418]].map(([x,y], n) => <path key={n} d={`M${x-22} ${y+11}q49 -32 101 -29M${x+4} ${y-5}l67 -52M${x+17} ${y-11}l69 -6`} strokeWidth="3.3" />)}
        </g>
        <g fill="var(--px-plant)">
          {Array.from({length: 11}, (_, n) => <path key={n} d={`M${1034+n*17} 776q${-22+n*5} -${93+(n%3)*21} ${26-n*3} -${142+(n%4)*13}q${-2+n*4} ${73} 0 ${142+(n%4)*13}Z`} />)}
        </g>
        </g>
      </svg>
      {markers && (
        <div className="px-marker-set" aria-hidden="true">
          {([['01', 0], ['02', 1], ['03', 2]] as const).map(([name, index]) => (
            <span key={name} className={`px-marker px-marker-${index}`} style={{ transform: `translateY(${offsets[index]}px)` }}>{name} · {Math.round(offsets[index])}px</span>
          ))}
        </div>
      )}
    </div>
  )
}

const pages = [
  {
    number: '01', title: { zh: '抵达', en: 'Arrival' },
    subtitle: { zh: '山谷入口', en: 'At the valley' },
    body: { zh: '远方的光先进入视野，近处的栏杆随后离开。', en: 'Distant light arrives first; the rail in front moves out of view.' },
  },
  {
    number: '02', title: { zh: '穿行', en: 'Passage' },
    subtitle: { zh: '临水展馆', en: 'Waterside pavilion' },
    body: { zh: '文字与图像在同一个方向上移动，却保持不同的速度。', en: 'Text and imagery travel in the same direction, at different speeds.' },
  },
  {
    number: '03', title: { zh: '停留', en: 'Stillness' },
    subtitle: { zh: '远山回望', en: 'A final look' },
    body: { zh: '返回时方向也倒过来，空间关系因而保持连续。', en: 'Go back and the direction reverses, preserving a continuous sense of space.' },
  },
] as const

function Horizontal({ locale, reduced, speed, reverse }: { locale: 'zh' | 'en'; reduced: boolean; speed: number; reverse: boolean }) {
  const [page, setPage] = useState(0)
  const go = (index: number) => setPage(clamp(index, 0, pages.length - 1))
  return (
    <section className="px-horizontal" aria-labelledby="px-horizontal-title">
      <div className="px-horizontal-heading">
        <div>
          <p className="px-eyebrow">02 / {locale === 'zh' ? '横向视差' : 'HORIZONTAL PARALLAX'}</p>
          <h3 id="px-horizontal-title">{locale === 'zh' ? '同样的速度差，换一个方向' : 'The same depth, in another direction'}</h3>
        </div>
        <p>{locale === 'zh' ? '切换页面，观察标题、正文与画面如何以不同距离滑动。' : 'Turn a page. Watch the title, copy and image travel at different rates.'}</p>
      </div>
      <div className="px-chapters" data-reduced={reduced} tabIndex={0} onKeyDown={event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
        event.preventDefault()
        go(page + (event.key === 'ArrowRight' ? 1 : -1))
      }} aria-label={locale === 'zh' ? '横向换页，使用左右方向键' : 'Horizontal pagination, use arrow keys'}>
        {pages.map((item,index) => (
          <div key={item.number} className={`px-chapter px-chapter-${index}`} data-active={index === page} aria-hidden={index !== page}
            style={{ '--shift': (index-page) * (reverse ? -1 : 1), '--motion': speed * 1.8 } as CSSProperties}>
            <div className="px-chapter-title"><span>{item.number}</span><h4>{item.title[locale]}</h4></div>
            <div className="px-chapter-copy"><span>{item.subtitle[locale]}</span><p>{item.body[locale]}</p></div>
            <div className="px-chapter-picture" aria-hidden="true">
              <Valley offsets={[-8 + index * 12, index * 18, index * 32]} markers={false} label="" />
            </div>
          </div>
        ))}
        <div className="px-chapter-nav">
          <span aria-live="polite" className="px-count">{String(page+1).padStart(2,'0')} / 03</span>
          <div>
            <button type="button" disabled={page === 0} onClick={() => go(page-1)} aria-label={locale === 'zh' ? '上一页' : 'Previous page'}>←</button>
            <button type="button" disabled={page === pages.length-1} onClick={() => go(page+1)} aria-label={locale === 'zh' ? '下一页' : 'Next page'}>→</button>
          </div>
        </div>
      </div>
    </section>
  )
}

/**
 * A real sticky scroll region owns one progress value, shared by every layer and by
 * the ordinary-scroll comparison. The artwork never depends on animation support.
 */
export default function ParallaxLive({ values = {}, replayKey = 0, paused = false }: { values?: ControlValues; replayKey?: number; paused?: boolean } = {}) {
  const locale = useLocale()
  const zh = locale === 'zh'
  const reduced = usePrefersReducedMotion()
  const section = useRef<HTMLElement>(null)
  const sticky = useRef<HTMLDivElement>(null)
  const lastReplay = useRef(replayKey)
  const [mode, setMode] = useState<Mode>('depth')
  const [markers, setMarkers] = useState(false)
  const [progress, setProgress] = useState(0)
  const [staticFrame, setStaticFrame] = useState(0)
  const [small, setSmall] = useState(false)
  const speed = clamp(Number(values.speed ?? 0.45), 0, 1)
  const distance = clamp(Number(values.distance ?? 60), 0, 120)
  const reverse = Boolean(values.reverse)
  useEffect(() => {
    if (!window.matchMedia) return
    const media = window.matchMedia('(max-width: 640px), (pointer: coarse)')
    const sync = () => setSmall(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])
  useEffect(() => {
    if (reduced || paused) return
    let frame = 0
    const sync = () => {
      frame = 0
      const region = section.current
      const panel = sticky.current
      if (!region || !panel) return
      const rect = region.getBoundingClientRect()
      const travel = rect.height - panel.offsetHeight
      const offset = Number.parseFloat(getComputedStyle(panel).top) || 0
      setProgress(clamp((offset - rect.top) / Math.max(1, travel), 0, 1))
    }
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(sync)
    }
    sync()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [reduced, mode, paused])
  useEffect(() => {
    if (lastReplay.current !== replayKey) {
      lastReplay.current = replayKey
      section.current?.scrollIntoView({ behavior: 'auto' })
      setStaticFrame(0)
    }
  }, [replayKey])

  const p = reduced ? staticFrame : progress
  const travel = (small ? .45 : 1) * distance * p * (reverse ? 1 : -1)
  // At strength=0, the three offsets are identical to the ordinary-scroll pane.
  const flat: LayerOffset = [travel, travel, travel]
  const depth: LayerOffset = [travel * (1 - .8 * speed), travel * (1 - .25 * speed), travel * (1 + .55 * speed)]
  const offsets = mode === 'flat' ? flat : depth
  const jumpProgress = (next: number) => {
    if (reduced) { setStaticFrame(next); return }
    const region = section.current
    const panel = sticky.current
    if (!region || !panel) return
    const offset = Number.parseFloat(getComputedStyle(panel).top) || 0
    setProgress(next)
    window.scrollTo({ top: window.scrollY + region.getBoundingClientRect().top - offset + next * (region.offsetHeight - panel.offsetHeight), behavior: 'auto' })
  }
  const labels = {
    flat: zh ? '普通滚动' : 'Ordinary scroll',
    depth: zh ? '视差滚动' : 'Parallax',
    compare: zh ? '同步对照' : 'Compare',
  }
  const detail = zh ? '山谷与展馆的三层插画，远山、中景建筑、前景栏杆随滚动产生不同位移。' : 'A three-layer illustration of a valley and pavilion, with different displacements in the mountains, building and foreground rail.'
  return (
    <div className="px-live">
      <section ref={section} className="px-scroll-region" data-static={reduced} aria-labelledby="px-title">
        <div className="px-sticky" ref={sticky}>
          <div className="px-head">
            <div>
              <p className="px-eyebrow"><span className="px-lamp" /> M-05 / {zh ? '空间 · 滚动' : 'SPACE · SCROLL'}</p>
              <h2 id="px-title">{zh ? '穿过一座三层空间' : 'Through three layers of space'}</h2>
              <p className="px-hint">{reduced ? (zh ? '减少动态模式：选择静态帧观察位移' : 'Reduced motion: choose a still frame') : (zh ? '向下滚动，留意远山、展馆与近处栏杆的速度差。' : 'Scroll down and notice the difference between the mountains, pavilion and nearby rail.')}</p>
            </div>
            <div className="px-options">
              <div className="px-segment" role="group" aria-label={zh ? '滚动模式' : 'Scroll mode'}>
                {(['depth', 'flat', 'compare'] as const).map(item => (
                  <button type="button" key={item} aria-pressed={mode === item} onClick={() => setMode(item)}>{labels[item]}</button>
                ))}
              </div>
              <button type="button" className="px-mark-toggle" aria-pressed={markers} onClick={() => setMarkers(!markers)}>{zh ? '图层标记' : 'Layer markers'}</button>
            </div>
          </div>
          <div className={`px-composition ${mode === 'compare' ? 'px-comparison' : ''}`}>
            {mode === 'compare' ? (
              <>
                <figure><figcaption>A / {labels.flat}</figcaption><Valley offsets={flat} markers={markers} label={detail} /></figure>
                <figure><figcaption>B / {labels.depth}</figcaption><Valley offsets={depth} markers={markers} label={detail} /></figure>
              </>
            ) : (
              <><Valley offsets={offsets} markers={markers} label={detail} />
              <div className="px-image-caption"><span>{zh ? '山谷 · 临水展馆' : 'VALLEY · WATERSIDE PAVILION'}</span><span>01 / 03</span></div></>
            )}
            <div className="px-progress-bar" aria-hidden="true"><span style={{ width: `${p * 100}%` }} /></div>
          </div>
          <div className="px-instruments">
            <div className="px-readouts" aria-label={zh ? '当前图层位移' : 'Current layer displacements'}>
              {([zh ? '远山' : 'Mountains', zh ? '展馆' : 'Pavilion', zh ? '栏杆' : 'Rail']).map((label,index) => (
                <div className="px-readout" key={index}><span className={`px-swatch px-swatch-${index}`}/><span>{label}</span><strong>{Math.round(offsets[index])} <small>px</small></strong></div>
              ))}
            </div>
            <div className="px-frame">
              <span className="px-progress-number">{Math.round(p*100)}%</span>
              {reduced ? (
                <div className="px-segment" role="group" aria-label={zh ? '静态帧' : 'Still frames'}>
                  {[0, .5, 1].map(value => <button type="button" key={value} aria-pressed={p === value} onClick={() => jumpProgress(value)}>{Math.round(value*100)}%</button>)}
                </div>
              ) : (
                <input type="range" min="0" max="100" value={Math.round(p*100)} onChange={event => jumpProgress(Number(event.currentTarget.value)/100)} aria-label={zh ? '场景滚动进度' : 'Scene scroll progress'} />
              )}
            </div>
          </div>
        </div>
      </section>
      <Horizontal locale={locale} reduced={reduced} speed={speed} reverse={reverse} />
    </div>
  )
}
