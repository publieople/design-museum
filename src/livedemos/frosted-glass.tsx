import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import type { ControlValues } from '../data/types'
import { useLocale } from '../i18n'
import { pick } from '../i18n/pick'
import { usePrefersReducedMotion } from '../lib/motion'
import './frosted-glass.css'

const T = {
  eyebrow: { zh: '材质实验 / 植物展厅', en: 'MATERIAL STUDY / BOTANICAL GALLERY' },
  title: { zh: '隔着一层玻璃看世界', en: 'Through a pane of glass.' },
  intro: { zh: '拖动导览面板，或滚动它背后的两幅场景。模糊改变的是背后的图形，面板自己的文字仍然清晰。', en: 'Drag the guide panel, or scroll the two scenes behind it. Blur changes the graphics behind the panel; its own text stays sharp.' },
  compare: { zh: '模糊对照', en: 'Blur comparison' },
  on: { zh: '毛玻璃开启', en: 'Frosted glass on' }, off: { zh: '移除模糊', en: 'Remove blur' },
  guide: { zh: '展厅导览', en: 'Gallery guide' }, drag: { zh: '拖动或方向键移动面板', en: 'Drag or use arrow keys to move panel' }, next: { zh: '下一幅底图', en: 'Next backdrop' }, prev: { zh: '上一幅底图', en: 'Previous backdrop' },
  gallery: { zh: '植物温室 / 01', en: 'Conservatory / 01' }, gallery2: { zh: '标本长廊 / 02', en: 'Specimen aisle / 02' },
  clear: { zh: '面板文字保持清晰', en: 'Panel text stays sharp' },
  details: { zh: '细看图案和字边', en: 'Look at the patterned edges' },
  blur: { zh: '模糊半径', en: 'Blur radius' }, sat: { zh: '饱和度', en: 'Saturation' }, alpha: { zh: '底色不透明度', en: 'Fill opacity' }, radius: { zh: '圆角', en: 'Radius' },
  reset: { zh: '复位面板', en: 'Reset position' },
  scroll: { zh: '滚动底图', en: 'Scroll backdrop' },
  note: { zh: '透明度决定透过多少颜色，backdrop-filter 决定背后的细节是否模糊。两者不是一回事。将模糊设为 0，仍可保留半透明底色。', en: 'Opacity determines how much color passes through; backdrop-filter determines how blurred the details behind are. They are independent. At blur 0, the translucent fill still remains.' },
} as const
const clamp = (x:number) => Math.max(0,Math.min(1,x))

function GalleryArt({ variant }: { variant: 0 | 1 }) {
  const second = variant===1
  return (
    <svg className={'fg-art fg-variant-'+variant} viewBox="0 0 1100 600" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      <defs>
        <pattern id={'fg-window-'+variant} width="86" height="86" patternUnits="userSpaceOnUse">
          <path d="M0 0H86V86H0Z" fill="none" stroke="var(--fg-frame)" strokeWidth="5"/><path d="M43 0V86M0 43h86" stroke="var(--fg-frame)" strokeWidth="1.2" opacity=".5"/>
        </pattern>
        <pattern id={'fg-tile-'+variant} width="23" height="23" patternUnits="userSpaceOnUse"><path d="M0 0h23v23H0z" stroke="var(--fg-frame)" strokeWidth="1" fill="none" opacity=".4"/></pattern>
        <linearGradient id={'fg-leaf-'+variant} x1="0" x2="1" y1="0" y2="1"><stop stopColor="var(--fg-leaf-hi)"/><stop offset="1" stopColor="var(--fg-leaf-low)"/></linearGradient>
      </defs>
      <rect width="1100" height="600" fill="var(--fg-paper)"/>
      <rect x="0" y="0" width="1100" height="95" fill="var(--fg-header)"/>
      <text x="55" y="46" fill="var(--fg-ink)" fontSize="15" fontFamily="monospace" letterSpacing="5">BOTANICAL ARCHIVE / 0{variant+1}</text>
      <text x="55" y="76" fill="var(--fg-ink)" fontSize="12" fontFamily="monospace" letterSpacing="2">FIELD OBSERVATION • COLLECTION A</text>
      <text x="1040" y="62" textAnchor="end" fill="var(--fg-ink)" fontSize="17" fontFamily="monospace" letterSpacing="4">NO. {variant+1} / 02</text>
      {second ? (
        <>
          <rect x="54" y="120" width="308" height="416" fill="#c88a6e"/>
          <rect x="380" y="120" width="308" height="416" fill="#8dacaf"/>
          <rect x="706" y="120" width="338" height="416" fill="#e8ce8f"/>
          {[208,534,874].map((x,i)=><g key={i} transform={`translate(${x} 338)`}>
            <circle r="119" fill="var(--fg-paper)" opacity=".7"/>
            <path d="M0 150V-136M0 58Q-109 7-105-94 0-74 0 34M0 18Q100-5 105-90 4-77 0 18M0 125Q-86 87-75 17 -9 36 0 101M2 93Q70 64 67 9 3 39 2 93" fill="url(#fg-leaf-1)" stroke="var(--fg-leaf-low)" strokeWidth="2"/>
            <path d="M-106-93 0 34 105-90M-74 19 0 100 67 9" stroke="var(--fg-paper)" fill="none" strokeWidth="2" opacity=".6"/>
          </g>)}
          {[80,406,730].map((x,i)=><g key={i}><rect x={x} y="485" width="110" height="20" fill="var(--fg-paper)"/><text x={x+7} y="499" fontFamily="monospace" fontSize="12" fill="var(--fg-ink)">SPECIMEN 0{i+1}</text></g>)}
        </>
      ) : (
        <>
          <rect x="54" y="120" width="992" height="357" rx="9" fill="var(--fg-sky)"/>
          <path d="M54 383q157-67 283-4t240-22 242 35 227-35V477H54Z" fill="var(--fg-far)"/>
          <circle cx="716" cy="215" r="80" fill="var(--fg-sun)"/>
          <rect x="54" y="120" width="992" height="357" fill="url(#fg-window-0)"/>
          <path d="M54 295h992M382 120v357M714 120v357" fill="none" stroke="var(--fg-frame)" strokeWidth="9"/>
          <rect x="54" y="477" width="992" height="70" fill="#d8ba98"/>
          <rect x="54" y="477" width="992" height="70" fill="url(#fg-tile-0)"/>
          <g transform="translate(178 454)"><path d="M-56 0h112l-14 72h-85z" fill="#ce6f50" stroke="#8c543e" strokeWidth="4"/><path d="M0 0v-213" stroke="var(--fg-leaf-low)" strokeWidth="8"/>{[[-53,-61,-38], [54,-89,45],[-62,-126,-48],[60,-167,42],[-27,-196,-25]].map(([x,y,r],i)=><g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><ellipse rx="31" ry="71" fill="url(#fg-leaf-0)" stroke="var(--fg-leaf-low)" strokeWidth="2"/><path d="M0-65v130" stroke="#d8d39a" strokeWidth="1.8" opacity=".6"/></g>)}</g>
          <g transform="translate(455 435)"><path d="M-50 0H50L29 87h-58Z" fill="#e3aa62" stroke="#8f7047" strokeWidth="3"/><path d="M0 0v-160" stroke="#795d40" strokeWidth="5"/>{Array.from({length:7},(_,i)=><ellipse key={i} cx={(i%2===0?-1:1)*(36+i*2)} cy={-25-i*24} rx="19" ry={45+i*2} transform={`rotate(${i%2===0?-50:48} ${(i%2===0?-1:1)*(36+i*2)} ${-25-i*24})`} fill={i%3===0?'#e8a35e':'var(--fg-leaf-hi)'}/>)}</g>
          <g transform="translate(838 454)"><path d="M-58 0H58l-12 74h-92Z" fill="#ac6959" stroke="#754a40" strokeWidth="3"/><path d="M0 0v-227" stroke="var(--fg-leaf-low)" strokeWidth="7"/>{[-66,-33,0,33,66].map((angle,i)=><path key={i} d="M0 0Q-105-120 0-219Q105-120 0 0Z" transform={`rotate(${angle})`} fill={i%2?'var(--fg-leaf-hi)':'var(--fg-leaf-low)'} stroke="#d7c794" strokeWidth="1.5"/>)}</g>
          <g fill="var(--fg-ink)" fontFamily="monospace" fontSize="12"><text x="86" y="146">LIGHT / EAST</text><text x="769" y="146">LIVING COLLECTION</text></g>
          <path d="M54 547h992" stroke="var(--fg-frame)" strokeWidth="3"/>
        </>
      )}
      <text x="55" y="576" fontSize="12" fontFamily="monospace" fill="var(--fg-ink)" letterSpacing="2">BOTANICA  /  01–02</text>
    </svg>
  )
}

export default function FrostedGlassLive({ values, onChange }: { values?: ControlValues; onChange?: (id:string,value:number|string|boolean)=>void } = {}) {
  const locale = useLocale()
  const reduced = usePrefersReducedMotion()
  const [fallbackBlur,setFallbackBlur] = useState(12)
  const blur = Number(values?.blur ?? fallbackBlur)
  const saturate = Number(values?.saturate ?? 115)
  const alpha = Number(values?.alpha ?? 8)
  const radius = Number(values?.radius ?? 14)
  const lastBlur = useRef(12)
  const [position, setPosition] = useState({x:.73,y:.58})
  const [scene, setScene] = useState(0)
  const stage = useRef<HTMLDivElement>(null)
  const overlay = useRef<HTMLDivElement>(null)
  const gallery = useRef<HTMLDivElement>(null)
  const drag = useRef<{ pointer:number; x:number;y:number;startX:number;startY:number;dx:number;dy:number } | null>(null)
  const toggle = () => {
    if (blur > 0) lastBlur.current = blur
    const next = blur > 0 ? 0 : lastBlur.current
    setFallbackBlur(next)
    onChange?.('blur',next)
  }
  const pointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0 || !stage.current || !overlay.current) return
    drag.current={pointer:event.pointerId,x:position.x,y:position.y,startX:event.clientX,startY:event.clientY,dx:Math.max(1,stage.current.clientWidth-overlay.current.offsetWidth),dy:Math.max(1,stage.current.clientHeight-overlay.current.offsetHeight)}
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const pointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const state = drag.current
    if (!state || state.pointer!==event.pointerId) return
    setPosition({x:clamp(state.x+(event.clientX-state.startX)/state.dx),y:clamp(state.y+(event.clientY-state.startY)/state.dy)})
  }
  const pointerEnd = (event: PointerEvent<HTMLButtonElement>) => { if (drag.current?.pointer===event.pointerId) drag.current=null }
  const key = (event: KeyboardEvent<HTMLButtonElement>) => {
    const dx=event.key==='ArrowLeft'?-.045:event.key==='ArrowRight' ? .045 : 0
    const dy=event.key==='ArrowUp'?-.045:event.key==='ArrowDown' ? .045 : 0
    if (!dx && !dy) return
    event.preventDefault();setPosition(p=>({x:clamp(p.x+dx),y:clamp(p.y+dy)}))
  }
  const go = (next: number) => {
    const el=gallery.current
    if (!el) return
    el.scrollTo({top:next*el.clientHeight,behavior:reduced?'instant':'smooth'})
    setScene(next)
  }
  const style = {'--fg-blur':`${blur}px`,'--fg-saturate':`${saturate}%`,'--fg-alpha':`${alpha}%`,'--fg-radius':`${radius}px`,'--fg-x':position.x,'--fg-y':position.y} as CSSProperties
  return (
    <section className="fg-experience" style={style}>
      <header className="fg-header"><div><p className="fg-kicker">V–01 / {pick(T.eyebrow,locale)}</p><h2>{pick(T.title,locale)}</h2><p>{pick(T.intro,locale)}</p></div><button type="button" className="fg-compare" aria-pressed={blur>0} onClick={toggle}>{pick(blur>0?T.off:T.on,locale)} <span>{blur>0?'◉':'○'}</span></button></header>
      <div className="fg-stage" ref={stage}>
        <div className="fg-gallery" ref={gallery} tabIndex={0} aria-label={pick(T.scroll,locale)} onScroll={()=>{if(gallery.current)setScene(Math.round(gallery.current.scrollTop/gallery.current.clientHeight))}}>
          <div className="fg-slide"><GalleryArt variant={0}/></div><div className="fg-slide"><GalleryArt variant={1}/></div>
        </div>
        <div className="fg-panel" ref={overlay} data-blur={blur}>
          <button type="button" className="fg-handle" onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={pointerEnd} onLostPointerCapture={()=>{drag.current=null}} onKeyDown={key} aria-label={pick(T.drag,locale)} title={pick(T.drag,locale)}><span>••••</span><span>↔</span></button>
          <div className="fg-panel-content"><p>{pick(T.guide,locale)} / 0{scene+1}</p><h3>{pick(scene===0?T.gallery:T.gallery2,locale)}</h3><span>{pick(T.clear,locale)}</span></div>
          <div className="fg-panel-nav"><button type="button" onClick={()=>go(0)} disabled={scene===0} aria-label={pick(T.prev,locale)}>←</button><span>0{scene+1} / 02</span><button type="button" onClick={()=>go(1)} disabled={scene===1} aria-label={pick(T.next,locale)}>→</button></div>
        </div>
        <div className="fg-scroll-caption">{pick(T.scroll,locale)} ↓</div>
      </div>
      <div className="fg-instrument"><div className="fg-values"><span>{pick(T.blur,locale)} <b>{blur}px</b></span><span>{pick(T.sat,locale)} <b>{saturate}%</b></span><span>{pick(T.alpha,locale)} <b>{alpha}%</b></span><span>{pick(T.radius,locale)} <b>{radius}px</b></span></div><button type="button" onClick={()=>setPosition({x:.73,y:.58})}>{pick(T.reset,locale)}</button></div>
      <p className="fg-note">{pick(T.note,locale)} <code>backdrop-filter: blur({blur}px) saturate({saturate}%);</code></p>
    </section>
  )
}
