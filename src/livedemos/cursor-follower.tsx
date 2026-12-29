import { useEffect,useRef,useState,type CSSProperties } from 'react'
import type { ControlValues } from '../data/types'
import { useLocale } from '../i18n'
import { pick } from '../i18n/pick'
import { boolValue,numberValue,stringValue } from '../lib/controls'
import { usePrefersReducedMotion } from '../lib/motion'
import './cursor-follower.css'

const TEXT = {
  label:{zh:'交互展厅 / 指针语言',en:'INTERACTION GALLERY / POINTER LANGUAGE'},
  title:{zh:'移动，也是一种表达',en:'Movement is a language.'},
  desc:{zh:'把指针移过展品与导航。圆环慢半拍追来，进入可点击区域会展开为提示；小点始终标记真正的位置。',en:'Move across the works and navigation. The ring follows a beat behind, then opens into a cue over interactive surfaces. The small dot marks your true position.'},
  compare:{zh:'对照模式',en:'COMPARE MODE'},
  native:{zh:'原始指针',en:'Native pointer'},
  follow:{zh:'光标跟随',en:'Follower'},
  browse:{zh:'全部展品',en:'All works'},
  about:{zh:'关于展厅',en:'About'},
  open:{zh:'查看',en:'VIEW'},
  nav:{zh:'导航',en:'GO'},
  back:{zh:'返回',en:'BACK'},
  return:{zh:'返回展厅',en:'Back to gallery'},
  hint:{zh:'移过不同区域，观察圆环的大小与滞后。点击作品可读详情。',en:'Move across different surfaces to see the ring change size and lag. Open any work for its details.'},
  touch:{zh:'触屏 / 减少动态：跟随关闭，点击和键盘操作不变。',en:'Touch / reduced motion: follower off, tap and keyboard controls still work.'},
  paused:{zh:'跟随已暂停，保留系统指针。',en:'Follower paused. Native cursor restored.'},
  delay:{zh:'延迟',en:'LAG'},
  diameter:{zh:'直径',en:'DIAMETER'},
  blend:{zh:'混合',en:'BLEND'},
  aboutBody:{zh:'这间虚构的展厅以触感为主题，三件作品分别研究流动、重复与层次。指针不只是坐标，而是与作品之间的轻量交互语言。',en:'This fictional gallery explores tactile perception through three studies of flow, repetition and depth. The pointer becomes a lightweight language between you and the works.'},
  detail:{zh:'作品说明',en:'ABOUT THE WORK'},
  selected:{zh:'当前作品',en:'SELECTED WORK'},
} as const
const WORKS = [
  {id:'flow',n:'01',name:{zh:'流动的轮廓',en:'Contours in motion'},tag:{zh:'弧线 · 地貌',en:'CURVES / TERRAIN'},body:{zh:'一层层柔和的地貌线穿过空白。指针经过它时，环形反馈沿着视觉节奏伸展。',en:'Soft contours cross the negative space. The expanding cursor follows this visual rhythm as you approach the work.'}},
  {id:'repeat',n:'02',name:{zh:'重复之室',en:'Room of repetition'},tag:{zh:'形体 · 秩序',en:'FORM / ORDER'},body:{zh:'三组重复构件构成一个稳定的秩序；移过不同部位时，可以观察真实指针与滞后圆环之间距离的变化。',en:'Three repeating elements establish a stable order. Moving across the piece reveals the changing distance between the true pointer and the delayed ring.'}},
  {id:'light',n:'03',name:{zh:'余光',en:'Remaining light'},tag:{zh:'光 · 界面',en:'LIGHT / SURFACE'},body:{zh:'暗色空间里的明亮光源让混合模式的区别更加清晰。切换差值、滤色和正常，比较同一个跟随物在不同底色上的表现。',en:'A bright source in a dark space reveals blend-mode differences. Try difference, screen and normal on the same follower against varying backgrounds.'}},
] as const
type WorkId=typeof WORKS[number]['id']
function Art({id}:{id:WorkId}){
  if(id==='flow')return <svg viewBox="0 0 640 440" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><rect width="640" height="440" fill="var(--cf-flow-base)"/><circle cx="464" cy="112" r="65" fill="var(--cf-flow-sun)"/><path d="M0 380C105 165 230 220 320 115S525 27 640 120V440H0Z" fill="var(--cf-flow-mass)"/>{Array.from({length:16},(_,i)=><path key={i} d={`M-40 ${370+i*14} C80 ${130+i*12}, 230 ${240+i*10}, 344 ${103+i*14} S570 ${34+i*14}, 680 ${150+i*12}`} stroke="var(--cf-flow-line)" strokeWidth="1.2" fill="none" opacity=".65"/>)}</svg>
  if(id==='repeat')return <svg viewBox="0 0 640 440" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><rect width="640" height="440" fill="var(--cf-repeat-base)"/>{Array.from({length:7},(_,i)=><g key={i} transform={`translate(${i*65-28} ${i%2*23+36})`}><rect x="45" y="30" width="82" height="324" rx="41" fill="var(--cf-repeat-shadow)" opacity=".55" transform="translate(10 10)"/><rect x="45" y="30" width="82" height="324" rx="41" fill="var(--cf-repeat-shape)"/><rect x="56" y="47" width="60" height="290" rx="30" stroke="var(--cf-repeat-light)" strokeWidth="1.7" fill="none"/><circle cx="86" cy="192" r="14" fill="var(--cf-repeat-light)"/></g>)}</svg>
  return <svg viewBox="0 0 640 440" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="cf-light-glow"><stop stopColor="var(--cf-light-core)"/><stop offset=".55" stopColor="var(--cf-light-ring)"/><stop offset="1" stopColor="var(--cf-light-base)"/></radialGradient></defs><rect width="640" height="440" fill="var(--cf-light-base)"/><circle cx="320" cy="220" r="230" fill="url(#cf-light-glow)"/><g transform="rotate(-30 320 220)">{Array.from({length:13},(_,i)=><ellipse key={i} cx="320" cy="220" rx={48+i*15} ry={26+i*11} fill="none" stroke="var(--cf-light-core)" opacity=".52"/>)}</g><circle cx="320" cy="220" r="24" fill="var(--cf-light-core)"/></svg>
}

export default function CursorFollowerLive({values={},paused=false}:{values?:ControlValues;paused?:boolean}){
  const locale=useLocale(),t=(key:keyof typeof TEXT)=>pick(TEXT[key],locale)
  const reduced=usePrefersReducedMotion()
  const [fine,setFine]=useState(false),[enabled,setEnabled]=useState(true)
  const [selected,setSelected]=useState<WorkId|'about'|null>(null)
  const lag=Math.min(300,Math.max(0,numberValue(values,'lag',90)))
  const size=Math.min(48,Math.max(8,numberValue(values,'size',20)))
  const rawBlend=stringValue(values,'blend','difference'),blend=['difference','screen','normal'].includes(rawBlend)?rawBlend:'difference'
  const hideNative=boolValue(values,'hideNative',true)
  const active=fine&&enabled&&!reduced&&!paused
  const root=useRef<HTMLElement>(null),ring=useRef<HTMLSpanElement>(null),dot=useRef<HTMLSpanElement>(null),label=useRef<HTMLSpanElement>(null)
  const heading=useRef<HTMLHeadingElement>(null),previous=useRef<HTMLElement|null>(null)
  useEffect(()=>{
    const query=window.matchMedia('(hover: hover) and (pointer: fine)')
    const sync=()=>setFine(query.matches);sync();query.addEventListener('change',sync)
    return()=>query.removeEventListener('change',sync)
  },[])
  useEffect(()=>{
    const field=root.current,follower=ring.current,point=dot.current,tag=label.current
    if(!field||!follower||!point||!tag||!active)return
    let frame=0,previousTime=0,engaged=false
    let current={x:0,y:0},target={x:0,y:0}
    let cue=''
    const paint=()=>{
      follower.style.transform=`translate3d(${current.x}px,${current.y}px,0)`
      point.style.transform=`translate3d(${target.x}px,${target.y}px,0)`
    }
    const step=(now:number)=>{
      const k=lag===0?1:1-Math.exp(-Math.min(80,Math.max(0,now-previousTime))/lag)
      previousTime=now
      current.x+=(target.x-current.x)*k;current.y+=(target.y-current.y)*k
      const settled=Math.hypot(target.x-current.x,target.y-current.y)<.35
      if(settled)current={...target}
      paint()
      frame=settled?0:requestAnimationFrame(step)
    }
    const hide=()=>{
      engaged=false; field.removeAttribute('data-cf-engaged');follower.removeAttribute('data-cf-cue');cue=''
      if(frame)cancelAnimationFrame(frame);frame=0
    }
    const move=(e:PointerEvent)=>{
      if(e.pointerType!=='mouse'&&e.pointerType!=='pen'){hide();return}
      target={x:e.clientX,y:e.clientY}
      if(!engaged){current={...target};engaged=true;field.setAttribute('data-cf-engaged','true');paint()}
      point.style.transform=`translate3d(${target.x}px,${target.y}px,0)`
      const button=e.target instanceof Element?e.target.closest<HTMLElement>('[data-cf-action]'):null
      const next=button?.dataset.cfAction??''
      if(next!==cue){
        cue=next
        if(next)follower.setAttribute('data-cf-cue',next);else follower.removeAttribute('data-cf-cue')
        tag.textContent=button?.dataset.cfLabel??''
      }
      if(!frame){previousTime=performance.now();frame=requestAnimationFrame(step)}
    }
    const keyboard=(e:KeyboardEvent)=>{if(e.key==='Tab')hide()}
    field.addEventListener('pointermove',move,{passive:true});field.addEventListener('pointerleave',hide)
    window.addEventListener('blur',hide);window.addEventListener('keydown',keyboard)
    return()=>{hide();field.removeEventListener('pointermove',move);field.removeEventListener('pointerleave',hide);window.removeEventListener('blur',hide);window.removeEventListener('keydown',keyboard)}
  },[active,lag,locale])
  const work=WORKS.find(w=>w.id===selected)
  function select(id:WorkId|'about',element:HTMLElement){previous.current=element;setSelected(id);requestAnimationFrame(()=>heading.current?.focus({preventScroll:true}))}
  function back(){setSelected(null);requestAnimationFrame(()=>{const key=previous.current?.dataset.cfWork;const target=key?root.current?.querySelector<HTMLElement>(`[data-cf-work="${key}"]`):root.current?.querySelector<HTMLElement>('[data-cf-about]');target?.focus({preventScroll:true})})}
  const style={'--cf-size':`${size}px`, '--cf-mode':blend} as CSSProperties
  return <section ref={root} className="cf-gallery" data-hall="motion" data-cf-active={active} data-cf-hide={hideNative} data-cf-blend={blend} style={style}>
    <span ref={ring} className="cf-ring" data-cf-ring aria-hidden="true"><span className="cf-ring-shape"><span ref={label}/></span></span>
    <span ref={dot} className="cf-dot" data-cf-dot aria-hidden="true"/>
    <header className="cf-header"><div className="cf-mark">FORM<span> / </span>ALIVE</div><nav aria-label={t('label')}><button data-cf-action="nav" data-cf-label={t('nav')} onClick={back}>{t('browse')}</button><button data-cf-action="nav" data-cf-label={t('nav')} data-cf-about onClick={e=>select('about',e.currentTarget)}>{t('about')}</button></nav></header>
    <div className="cf-intro"><div><span className="cf-kicker">{t('label')}</span><h2>{t('title')}</h2></div><div><p>{t('desc')}</p><div className="cf-toggle" role="group" aria-label={t('compare')}><button data-cf-action="nav" data-cf-label={t('nav')} aria-pressed={!enabled} onClick={()=>setEnabled(false)}>{t('native')}</button><button data-cf-action="nav" data-cf-label={t('nav')} aria-pressed={enabled} onClick={()=>setEnabled(true)}>{t('follow')}</button></div></div></div>
    {(!fine||reduced||paused)&&<p className="cf-status">{paused?t('paused'):t('touch')}</p>}
    {selected?<article className="cf-detail"><button className="cf-back" data-cf-action="return" data-cf-label={t('back')} onClick={back}>← {t('return')}</button>{work?<div className="cf-detail-grid"><div className="cf-art" data-cf-art={work.id}><Art id={work.id}/></div><div><span className="cf-kicker">{t('selected')} / {work.n}</span><h3 ref={heading} tabIndex={-1}>{pick(work.name,locale)}</h3><p>{pick(work.body,locale)}</p></div></div>:<div className="cf-about"><h3 ref={heading} tabIndex={-1}>{t('about')}</h3><p>{t('aboutBody')}</p></div>}</article>:
    <div className="cf-works">{WORKS.map(w=><button key={w.id} data-cf-action="open" data-cf-work={w.id} data-cf-label={t('open')} onClick={e=>select(w.id,e.currentTarget)} className="cf-card"><div className="cf-art" data-cf-art={w.id}><Art id={w.id}/><span className="cf-index">{w.n}</span></div><div className="cf-caption"><div><span className="cf-kicker">{pick(w.tag,locale)}</span><h3>{pick(w.name,locale)}</h3></div><span className="cf-arrow" aria-hidden="true">↗</span></div></button>)}</div>}
    <footer className="cf-readout"><span>{t('hint')}</span><div><span>{t('delay')} <strong>{lag}ms</strong></span><span>{t('diameter')} <strong>{size}px</strong></span><span>{t('blend')} <strong>{blend}</strong></span></div></footer>
  </section>
}
