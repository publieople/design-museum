import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { ControlValues } from '../data/types'
import { useLocale } from '../i18n'
import { usePrefersReducedMotion } from '../lib/motion'
import './scroll-reveal.css'

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const works = [
  { number: '01', zh: '光的容器', en: 'A vessel for light', detailZh: '光穿过一层弧面，落在重复的几何结构上。', detailEn: 'Light passes through a curved surface and lands on a rhythm of repeated forms.', label: 'CERAMIC / 2025' },
  { number: '02', zh: '风的形状', en: 'The shape of wind', detailZh: '同一条曲线重复、偏移，逐步成为可以触摸的体积。', detailEn: 'One curve repeats and shifts, gradually becoming a volume you could touch.', label: 'PAPER / 2025' },
  { number: '03', zh: '结构的回声', en: 'Echoes of structure', detailZh: '边缘、阴影和留白，让简单的叠加产生层次。', detailEn: 'Edges, shadow and negative space give simple repetition a sense of depth.', label: 'STONE / 2025' },
  { number: '04', zh: '日常的余光', en: 'A quieter light', detailZh: '温暖的透色和细密线条，构成最后一个安静的观察。', detailEn: 'Warm translucent colour and fine lines form one final, quiet observation.', label: 'GLASS / 2025' },
] as const

/** Original vector studies, designed as the artwork of an editorial exhibition. */
function Study({ index }: { index: number }) {
  const id = useId()
  const paint = (key: string) => `url(#${id}-${key})`
  return (
    <svg viewBox="0 0 920 620" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={`rv-art rv-art-${index}`}>
      <defs>
        <linearGradient id={`${id}-bg`} x2="1" y2="1"><stop stopColor="var(--rv-bg)"/><stop offset="1" stopColor="var(--rv-bg2)"/></linearGradient>
        <linearGradient id={`${id}-shape`} x1="0" y1="0" x2="1" y2=".8"><stop stopColor="var(--rv-light)"/><stop offset=".55" stopColor="var(--rv-mid)"/><stop offset="1" stopColor="var(--rv-dark)"/></linearGradient>
        <radialGradient id={`${id}-light`}><stop stopColor="var(--rv-light)" stopOpacity=".42"/><stop offset="1" stopColor="var(--rv-light)" stopOpacity="0"/></radialGradient>
        <pattern id={`${id}-grain`} width="9" height="9" patternUnits="userSpaceOnUse"><path d="M2 2h.5M7 6h.6" stroke="var(--rv-light)" strokeWidth=".45" opacity=".16"/></pattern>
      </defs>
      <rect width="920" height="620" fill={paint('bg')}/>
      <circle cx="255" cy="105" r="410" fill={paint('light')}/>
      <ellipse cx="477" cy="530" rx="300" ry="43" fill="var(--rv-dark)" opacity=".27"/>
      {index === 0 ? (
        <>
          <path d="M263 488V250C263 118 342 69 455 69S666 153 666 278v210h-87V266c0-74-41-118-124-118s-107 60-107 119v221Z" fill="var(--rv-shadow)" opacity=".34" transform="translate(17 17)"/>
          <path d="M263 488V250C263 118 342 69 455 69S666 153 666 278v210h-87V266c0-74-41-118-124-118s-107 60-107 119v221Z" fill={paint('shape')}/>
          {Array.from({length: 17}, (_,n)=><path key={n} d={`M${272+n*4.5} 487V${257+n*1.6}C${272+n*4.5} ${145+n*2.9} ${355+n*5.9} ${76+n*2.75} ${455+n*1.9} ${76+n*2.75}S${653-n*4} ${157+n*5.5} ${653-n*4} ${275+n*1.15}V487`} fill="none" stroke="var(--rv-light)" strokeWidth="1.35" opacity=".62"/>)}
          <ellipse cx="455" cy="352" rx="62" ry="62" fill="var(--rv-disc)" />
          <path d="M412 349c32-41 81-47 99-14" stroke="var(--rv-light)" fill="none" strokeWidth="3" opacity=".54"/>
          <path d="M217 488h486l54 25H164Z" fill="var(--rv-dark)" opacity=".73"/>
        </>
      ) : index === 1 ? (
        <>
          {Array.from({length: 15},(_,n) => <path key={n} d={`M${190+n*14} ${443-n*7} Q${435+n*11} ${28+n*12} ${702+n*5} ${214+n*10} Q${499+n*7} ${464+n*5} ${190+n*14} ${443-n*7}Z`} fill={paint('shape')} fillOpacity=".08" stroke="var(--rv-light)" strokeWidth="2.5" strokeOpacity={.35+n*.034}/>)}
          <path d="M192 453 Q465 512 742 381" fill="none" stroke="var(--rv-disc)" strokeWidth="2.8"/>
          <circle cx="705" cy="215" r="30" fill="var(--rv-disc)" opacity=".5"/>
        </>
      ) : index === 2 ? (
        <>
          {[0,1,2,3,4,5].map(n=><g key={n} transform={`translate(${n*31} ${n*-20})`}>
            <path d="M202 402 425 331 652 409 428 486Z" fill="var(--rv-dark)" transform="translate(5 15)"/>
            <path d="M202 402 425 331 652 409 428 486Z" fill={paint('shape')}/>
            <path d="m202 402 226 84 224-77v22L428 508l-226-84Z" fill="var(--rv-mid)" opacity=".95"/>
            <path d="m226 404 201 72 200-68" fill="none" stroke="var(--rv-light)" strokeWidth="2" opacity=".64"/>
          </g>)}
          <circle cx="667" cy="114" r="52" fill="var(--rv-disc)" opacity=".86"/>
        </>
      ) : (
        <>
          {Array.from({length: 11},(_,n)=><circle key={n} cx={460+n*13} cy={305-n*10} r={199-n*10} fill="none" stroke="var(--rv-light)" strokeWidth={16-n*.8} opacity=".24"/>)}
          <circle cx="460" cy="305" r="178" fill={paint('shape')} opacity=".71"/>
          <path d="M311 334C371 233 488 199 594 257M313 352c80-72 183-93 284-48M323 390c89-56 181-67 255-34" stroke="var(--rv-light)" strokeWidth="2.1" fill="none"/>
          <ellipse cx="460" cy="305" rx="89" ry="176" fill="none" stroke="var(--rv-light)" opacity=".7" strokeWidth="1.6" transform="rotate(-28 460 305)"/>
          <circle cx="410" cy="288" r="23" fill="var(--rv-disc)" />
        </>
      )}
      <rect width="920" height="620" fill={paint('grain')} />
      <g fill="none" stroke="var(--rv-light)" opacity=".36" strokeWidth=".75"><path d="M38 65V38h27M855 38h27v27M38 555v27h27M882 555v27h-27"/><path d="M444 38h32m-16-16v32M444 582h32m-16-16v32"/></g>
    </svg>
  )
}

function Reveal({ index, children }: {index: number; children: ReactNode }) {
  return <div className="rv-observe" data-reveal={index}><div className="rv-reveal" style={{ '--rv-index': index % 2 } as CSSProperties}>{children}</div></div>
}
export default function ScrollRevealLive({ values = {}, paused = false }: { values?: ControlValues; paused?: boolean } = {}) {
  const locale = useLocale()
  const zh = locale === 'zh'
  const reduced = usePrefersReducedMotion()
  const [normal, setNormal] = useState(false)
  const [guide, setGuide] = useState(false)
  const [generation, setGeneration] = useState(0)
  const [shown, setShown] = useState(0)
  const scope = useRef<HTMLDivElement>(null)
  const triggered = useRef(new Set<Element>())
  const distance = clamp(Number(values.distance ?? 24),0,64)
  const duration = clamp(Number(values.duration ?? 550),150,1200)
  const threshold = clamp(Number(values.threshold ?? 20)/100,0,.9)
  const delay = clamp(Number(values.delay ?? 60),0,200)
  useEffect(() => {
    const root = scope.current
    if (!root) return
    if (normal || reduced || typeof IntersectionObserver === 'undefined') {
      return
    }
    if (paused) return
    const entries = [...root.querySelectorAll<HTMLElement>('.rv-observe')]
    // A sentinel is the whole content block. Cap the required ratio at the amount
    // of the block that can actually fit in the available viewport on a phone.
    const observers = entries.map(el => {
      const toolbar = Number.parseFloat(getComputedStyle(root).getPropertyValue('--experience-toolbar-offset')) || 0
      const fit = Math.max(.01, (window.innerHeight-toolbar) / Math.max(1,el.getBoundingClientRect().height) - .02)
      const actual = Math.min(threshold,fit)
      el.style.setProperty('--rv-trigger',`${actual*100}%`)
      const observer = new IntersectionObserver(records => {
        for (const record of records) {
          if (!record.isIntersecting || record.intersectionRatio < actual) continue
          record.target.setAttribute('data-visible','true')
          triggered.current.add(record.target)
          setShown(triggered.current.size)
          observer.unobserve(record.target)
        }
      },{ threshold: actual, rootMargin: `-${toolbar}px 0px 0px 0px` })
      if (!triggered.current.has(el)) observer.observe(el)
      return observer
    })
    return () => observers.forEach(observer => observer.disconnect())
  },[normal,reduced,paused,threshold,generation])
  const reset = () => {
    triggered.current.clear()
    scope.current?.querySelectorAll('.rv-observe').forEach(node => node.removeAttribute('data-visible'))
    setShown(0)
    setGeneration(value => value + 1)
    scope.current?.scrollIntoView({behavior:'auto'})
  }
  const effective = typeof IntersectionObserver !== 'undefined' && !normal && !reduced
  return (
    <div ref={scope} className="rv-live" data-enabled={effective} data-guide={guide} data-paused={paused} data-threshold={threshold} style={{'--rv-distance':`${distance}px`,'--rv-duration':`${duration}ms`,'--rv-delay':`${delay}ms`} as CSSProperties}>
      <header className="rv-header">
        <div><p className="rv-kicker">M-04 / {zh ? '时间与节奏' : 'TIMING & RHYTHM'}</p><h2>{zh ? '形状，逐渐进入视线' : 'Forms come into view'}</h2><p>{zh ? '向下滚动，观察展品和文字怎样在进入视口的那一刻显现。' : 'Scroll down. Watch each artwork and its caption emerge as they enter the viewport.'}</p></div>
        <div className="rv-tools"><div className="rv-segment" role="group" aria-label={zh?'内容呈现模式':'Presentation mode'}><button type="button" aria-pressed={!normal} onClick={()=>setNormal(false)}>{zh?'滚动揭示':'Reveal'}</button><button type="button" aria-pressed={normal} onClick={()=>setNormal(true)}>{zh?'普通显示':'Static'}</button></div><button type="button" aria-pressed={guide} onClick={()=>setGuide(!guide)}>{zh?'触发线':'Trigger guide'}</button><button type="button" onClick={reset}>{zh?'重置':'Reset'}</button></div>
      </header>
      <article className="rv-feature">
        <div className="rv-feature-art"><Study index={0}/><span className="rv-art-label">FORM STUDIES / 001</span></div>
        <div className="rv-feature-copy"><span className="rv-volume">VOL. 01 — {zh?'材料观察':'MATERIAL STUDIES'}</span><h3>{zh?'光的容器':'A vessel for light'}</h3><p>{zh?works[0].detailZh:works[0].detailEn}</p><div className="rv-feature-bottom"><span>01 / 04</span><span>{reduced?(zh?'减少动态 · 内容直接显示':'Reduced motion · always visible'):(zh?'↓ 滚动，继续观察':'↓ Scroll to explore')}</span></div></div>
      </article>
      <div className="rv-status"><span>{zh?'展览 · 形态研究':'EXHIBITION · FORM STUDIES'}</span><span>{normal||reduced? (zh?'内容直接显示':'All content visible') : `${zh?'已揭示':'Revealed'} ${shown}/6`}</span><span>{Math.round(threshold*100)}% <span>{zh?'触发阈值':'threshold'}</span></span></div>
      <div className="rv-stories">
        {works.slice(1).map((work,index)=>(
          <article className={`rv-story rv-story-${index}`} key={work.number}>
            <Reveal index={index*2}><div className="rv-story-art"><Study index={index+1}/><span className="rv-art-label">FORM STUDIES / 00{index+2}</span></div></Reveal>
            <Reveal index={index*2+1}><section className="rv-story-copy"><span className="rv-volume">{work.number} — {work.label}</span><h3>{zh?work.zh:work.en}</h3><p>{zh?work.detailZh:work.detailEn}</p><span className="rv-caption">{zh?'滚入视口后仅触发一次；往回滚，作品仍保持可见。':'The reveal fires once on entry. Scroll back, and the work remains visible.'}</span></section></Reveal>
          </article>
        ))}
      </div>
      <div className="rv-end"><span>04 / 04</span><h3>{zh?'每一件作品都已经出现':'Every work is now in view'}</h3><button type="button" onClick={reset}>{zh?'从头再看一次 ↑':'Start the exhibition again ↑'}</button></div>
      {guide&&effective&&<div className="rv-guide" aria-hidden="true"><span>{zh?'视口底边 · 阈值':'Viewport edge · threshold'} {Math.round(threshold*100)}%</span></div>}
    </div>
  )
}
