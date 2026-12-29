import { useEffect,useRef,useState,type CSSProperties,type PointerEvent as ReactPointerEvent } from 'react'
import type { ControlValues } from '../data/types'
import { useLocale } from '../i18n'
import { pick } from '../i18n/pick'
import { numberValue } from '../lib/controls'
import './fluid-type.css'

const T={
  kicker:{zh:'排版工作室 / 尺寸实验',en:'TYPE STUDIO / RESPONSIVE SPECIMEN'},
  title:{zh:'宽度变了，字也在生长',en:'Type grows with space.'},
  subtitle:{zh:'拖动两张网页的边缘，观察相同标题的一条连续斜线与一段固定台阶。',en:'Drag either webpage’s edge. Compare the same heading as a continuous slope and as fixed steps.'},
  width:{zh:'画布宽度',en:'CANVAS WIDTH'},
  wide:{zh:'桌面',en:'Desktop'},medium:{zh:'平板',en:'Tablet'},narrow:{zh:'手机',en:'Phone'},
  fluid:{zh:'连续 · clamp()',en:'Continuous · clamp()'},
  stepped:{zh:'断点 · @container',en:'Stepped · @container'},
  drag:{zh:'拖动改变画布宽度',en:'Drag to resize canvas'},
  label:{zh:'编辑杂志 / 第 02 期',en:'FIELD JOURNAL / ISSUE 02'},
  nav:{zh:'城市生活 / 建筑观察',en:'CITY LIFE / ARCHITECTURE'},
  headline:{zh:'让城市慢慢长出绿色',en:'Let the city grow green'},
  article:{zh:'在城市边缘，一座温室让光线穿过建筑，将日常步行变成一次短暂的自然体验。',en:'At the city’s edge, a greenhouse lets daylight travel through architecture, turning an everyday walk into a brief encounter with nature.'},
  read:{zh:'专题报道',en:'FEATURE STORY'},
  computed:{zh:'实测字号',en:'COMPUTED SIZE'},
  lower:{zh:'下限',en:'MIN'},
  upper:{zh:'上限',en:'MAX'},
  actual:{zh:'实际宽度',en:'ACTUAL WIDTH'},
  note:{zh:'固定断点只在特定宽度换字号；流体排版使用同一组上下限和增长速率，在其间连续变化。',en:'Fixed breakpoints change only at selected widths. Fluid type uses the same limits and growth rate and moves continuously between them.'},
  details:{zh:'当前公式',en:'CURRENT FORMULA'},
}as const

function Cover({id}:{id:string}){return <svg viewBox="0 0 700 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><linearGradient id={`ft-cover-sky-${id}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#cbd5a4"/><stop offset="1" stopColor="#e5dec1"/></linearGradient></defs>
  <rect width="700" height="300" fill={`url(#ft-cover-sky-${id})`}/><circle cx="532" cy="62" r="43" fill="#f8efc5"/><path d="M0 260L102 164 193 220 293 141 420 238 531 162 700 230V300H0Z" fill="#718b59"/>
  <path d="M65 300V169C65 74 178 29 263 29S456 74 456 169V300Z" fill="#d6dfb8" stroke="#476648" strokeWidth="2.5"/>
  <g fill="none" stroke="#54764c" opacity=".85">{Array.from({length:9},(_,i)=><path key={i} d={`M${65+i*49} 300V${169-Math.sin(i*Math.PI/8)*112}`} strokeWidth="2"/>)}<path d="M65 188H456M65 235H456" strokeWidth="1.5"/><path d="M65 169C65 74 178 29 263 29S456 74 456 169" strokeWidth="2.5"/></g>
  {Array.from({length:13},(_,i)=><g key={i} transform={`translate(${75+i*48} ${220+Math.sin(i)*20})`}><path d="M0 80Q-15 17-37 -10Q-4 10 0 39Q10 0 31 -24Q17 18 5 80Z" fill={i%2?'#567d4a':'#355740'} /><path d="M2 80L0 6M4 77L25 -11" stroke="#b1bd85" fill="none" strokeWidth="1"/></g>)}
  <path d="M0 300H700" stroke="#314a32" strokeWidth="4"/>
</svg>}

type Metric={width:number;fluid:number;stepped:number}
export default function FluidTypeLive({values={},onChange}:{values?:ControlValues;onChange?:(id:string,value:ControlValues[string])=>void}){
 const locale=useLocale(),t=(k:keyof typeof T)=>pick(T[k],locale)
 const min=numberValue(values,'minSize',16),max=numberValue(values,'maxSize',44),growth=numberValue(values,'growth',3)
 const [localWidth,setLocalWidth]=useState(100),[metric,setMetric]=useState<Metric>({width:0,fluid:0,stepped:0})
 const width= Math.min(100,Math.max(45,numberValue(values,'boxWidth',localWidth)))
 const fluid=useRef<HTMLDivElement>(null),stepped=useRef<HTMLDivElement>(null)
 const drag=useRef<{x:number;start:number;host:number}|null>(null)
 const update=(n:number)=>{const v=Math.round(Math.min(100,Math.max(45,n)));if(onChange)onChange('boxWidth',v);else setLocalWidth(v)}
 const formula=`clamp(${min}px, calc(${min}px + ${growth}cqw), ${max}px)`
 const scale=(w:number)=>Math.max(min,Math.min(max,min+growth*w/100))
 const step=(w:number)=>scale(w>=720?720:w>=540?540:w>=360?360:0)
 const css={'--ft-width':`${width}%`,'--ft-formula':formula,'--ft-step0':`${scale(0)}px`,'--ft-step1':`${scale(360)}px`,'--ft-step2':`${scale(540)}px`,'--ft-step3':`${scale(720)}px`}as CSSProperties
 useEffect(()=>{
   const a=fluid.current,b=stepped.current
   if(!a||!b)return
   let frame=0
   const measure=()=>{frame=0;const x=a.querySelector('h3'),y=b.querySelector('h3');if(!x||!y)return
     const next={width:Math.round(a.getBoundingClientRect().width),fluid:Number.parseFloat(getComputedStyle(x).fontSize),stepped:Number.parseFloat(getComputedStyle(y).fontSize)}
     setMetric(old=>old.width===next.width&&old.fluid===next.fluid&&old.stepped===next.stepped?old:next)}
   const schedule=()=>{if(!frame)frame=requestAnimationFrame(measure)}
   schedule();const observer=typeof ResizeObserver==='function'?new ResizeObserver(schedule):undefined;observer?.observe(a);observer?.observe(b);window.addEventListener('resize',schedule)
   return()=>{observer?.disconnect();window.removeEventListener('resize',schedule);if(frame)cancelAnimationFrame(frame)}
 },[min,max,growth,width,locale])
 const start=(e:ReactPointerEvent<HTMLButtonElement>)=>{const container=e.currentTarget.closest<HTMLElement>('.ft-column-body');if(!container)return;drag.current={x:e.clientX,start:width,host:container.getBoundingClientRect().width};e.currentTarget.setPointerCapture(e.pointerId)}
 const move=(e:ReactPointerEvent<HTMLButtonElement>)=>{if(!drag.current)return;const d=drag.current;update(d.start+(e.clientX-d.x)*200/d.host)}
 const stop=()=>{drag.current=null}
 const readout=(n:number)=>n?Number(n.toFixed(1))+'px':'—'
 const device=(v:number)=>v===100?t('wide'):v===75?t('medium'):t('narrow')
 const preview=(kind:'fluid'|'stepped')=><div className="ft-column" key={kind}><header><span className="ft-method">{t(kind)}</span><strong data-ft-size={kind}>{readout(metric[kind])}</strong></header><div className="ft-column-body"><div className={'ft-device ft-device-'+kind} ref={kind==='fluid'?fluid:stepped} data-ft-canvas={kind}><div className="ft-window"><span className="ft-window-dots">● ● ●</span><span>field / journal</span><span>↗</span></div><div className="ft-web"><span className="ft-web-nav">{t('label')} <span>02</span></span><span className="ft-web-tag">{t('nav')}</span><h3>{t('headline')}</h3><p>{t('article')}</p><div className="ft-cover"><Cover id={kind}/></div><div className="ft-web-foot"><span>{t('read')}</span> <span>02 — 06</span></div></div><button className="ft-drag" role="slider" tabIndex={0} aria-label={t('drag')} aria-valuemin={45} aria-valuemax={100} aria-valuenow={width} data-ft-drag={kind} onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop} onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowUp'){e.preventDefault();update(width+1)}if(e.key==='ArrowLeft'||e.key==='ArrowDown'){e.preventDefault();update(width-1)}if(e.key==='Home'){e.preventDefault();update(45)}if(e.key==='End'){e.preventDefault();update(100)}}}><span aria-hidden="true">⋮</span></button></div></div></div>
 const ys=(v:number)=>84-(v-min)/Math.max(1,max-min)*70
 const x=(w:number)=>12+w/9
 const curve=Array.from({length:91},(_,i)=>`${i===0?'M':'L'}${x(i*10)} ${ys(scale(i*10))}`).join(' ')
 const staircase=`M${x(0)} ${ys(step(0))}H${x(360)}V${ys(step(360))}H${x(540)}V${ys(step(540))}H${x(720)}V${ys(step(720))}H${x(900)}`
 return <section className="ft-studio" data-hall="type" style={css} data-ft-width={width}>
   <header className="ft-hero"><div><span className="ft-kicker">{t('kicker')}</span><h2>{t('title')}</h2></div><p>{t('subtitle')}</p></header>
   <div className="ft-ruler"><div className="ft-presets" role="group" aria-label={t('width')}>{[100,75,45].map(v=><button type="button" key={v} aria-pressed={width===v} onClick={()=>update(v)} data-ft-preset={v}>{device(v)} <span>{v}%</span></button>)}</div><label className="ft-range"><span>{t('width')}</span><input type="range" min={45} max={100} value={width} onChange={e=>update(Number(e.currentTarget.value))} data-ft-range/><output>{width}%</output></label><div className="ft-actual"><span>{t('actual')}</span><strong>{metric.width||'—'}px</strong></div></div>
   <div className="ft-mobile-readout"><span>{t('fluid')} <strong>{readout(metric.fluid)}</strong></span><span>{t('stepped')} <strong>{readout(metric.stepped)}</strong></span></div>
   <div className="ft-comparison">{preview('fluid')}{preview('stepped')}</div>
   <div className="ft-chart"><div className="ft-chart-plot"><svg viewBox="0 0 125 100" role="img" aria-label={t('note')} preserveAspectRatio="none"><path d="M12 14V84H112" fill="none" stroke="var(--line-strong)" strokeWidth=".6" vectorEffect="non-scaling-stroke"/><path d={staircase} fill="none" stroke="var(--muted)" strokeWidth="1.6" strokeDasharray="3 3" vectorEffect="non-scaling-stroke"/><path d={curve} fill="none" stroke="var(--accent)" strokeWidth="2" vectorEffect="non-scaling-stroke"/><path d={`M${x(Math.min(metric.width,900))} 10V84`} stroke="var(--line-strong)" strokeWidth=".9" strokeDasharray="3 3" vectorEffect="non-scaling-stroke"/><circle cx={x(Math.min(metric.width,900))} cy={ys(scale(metric.width))} r="1.8" fill="var(--accent)"/><circle cx={x(Math.min(metric.width,900))} cy={ys(step(metric.width))} r="1.8" fill="var(--muted)"/></svg><div className="ft-chart-ticks"><span>0</span><span>360</span><span>540</span><span>720</span><span>900px</span></div></div><div className="ft-chart-note"><span className="ft-kicker">{t('details')}</span><code>{formula}</code><p>{t('note')}</p></div></div>
 </section>
}
