import { useEffect, useRef, useState } from 'react'
import type { LiveDemoProps } from './registry'
import { useLocale } from '../i18n'
import { usePrefersReducedMotion } from '../lib/motion'
import './sticky-header.css'
type Mode='sticky'|'fixed'|'static'
const SECTIONS=[
 {id:'01',zh:'抵达海岸',en:'Arrive at the coast',zhBody:'沿着海岸走进这座小镇。入口的石墙、步道和灯塔把视线引向远方。导航记录每一站，却不抢走阅读的空间。',enBody:'Follow the coast into town. Stone walls, paths and the lighthouse draw the eye toward the horizon. Navigation follows each stop without taking space from the story.',theme:'coast'},
 {id:'02',zh:'穿过旧城',en:'Through the old town',zhBody:'在街道转角处停留，沿着高低错落的窗户观察光线。向上轻轻滚动，即可再次找到导航。',enBody:'Pause on a street corner and watch the light between staggered windows. Scroll gently upward to bring navigation back.',theme:'town'},
 {id:'03',zh:'走向灯塔',en:'Toward the lighthouse',zhBody:'山坡尽头的塔楼是此行的最后一站。将粘性、固定和普通头部切换比较，理解它们各自对文档流的影响。',enBody:'The tower marks the last stop. Compare sticky, fixed and static headers to see how each participates in document flow.',theme:'tower'},
]
function Illustration({theme}:{theme:string}){
 if(theme==='town')return <svg viewBox="0 0 800 380" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="800" height="380" fill="#e6d2b8"/><circle cx="630" cy="73" r="50" fill="#f3e4c1"/><path d="M0 270L160 145 300 250 430 120 800 245V380H0Z" fill="#93867b"/><g fill="#a87059"><path d="M40 160h190v220H40zM280 185h130v195H280zM480 125h205v255H480z"/></g><g fill="#735341"><path d="M40 160l95-72 95 72zM280 185l65-55 65 55zM480 125l102-85 103 85z"/></g><g fill="#f3e4c1"><path d="M85 208h35v55H85zM151 208h35v55h-35zM320 221h35v55h-35zM522 172h38v68h-38zM602 172h38v68h-38z"/></g><path d="M0 330L800 280V380H0Z" fill="#c5b4a0"/></svg>
 if(theme==='tower')return <svg viewBox="0 0 800 380" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="800" height="380" fill="#c7d2d5"/><circle cx="600" cy="65" r="48" fill="#f5dfb7"/><path d="M0 243L185 156 360 248 540 175 800 230V380H0Z" fill="#759299"/><path d="M0 295L325 223 615 258 800 206V380H0Z" fill="#3e6366"/><path d="M302 248l35-160h50l35 160z" fill="#f2e9d3"/><path d="M330 119h63l-7-34h-49zM309 236h106l-8-35h-91z" fill="#c36c4e"/><path d="M328 85h68l-34-32z" fill="#8b5745"/><rect x="352" y="75" width="21" height="20" fill="#374d54"/><path d="M0 348L333 248 418 248 800 332V380H0Z" fill="#c8b6a2"/></svg>
 return <svg viewBox="0 0 800 380" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="800" height="380" fill="#bed4d5"/><circle cx="615" cy="92" r="56" fill="#f7e4b5"/><path d="M0 190L150 95 310 185 420 110 620 185 800 130V380H0Z" fill="#87a7a9"/><path d="M0 214Q180 130 360 235T800 185V380H0Z" fill="#54868d"/><path d="M0 272Q190 180 385 270T800 245V380H0Z" fill="#d2d9c8"/><path d="M0 313Q180 243 360 314T800 285V380H0Z" fill="#b69b7d"/><path d="M0 365Q190 292 410 330T800 315V380H0Z" fill="#8b745d"/><g fill="#314b50"><path d="M65 325l20-82 20 82zM100 337l30-125 30 125zM710 315l27-112 27 112z"/></g></svg>
}
export default function StickyHeader({values={},paused=false,replayKey=0}:LiveDemoProps){
 const locale=useLocale(), l=(zh:string,en:string)=>locale==='zh'?zh:en
 const reduced=usePrefersReducedMotion()||paused
 const threshold=Number(values.threshold??60), hide=values.hide!==false, blur=Number(values.blur??8)
 const [mode,setMode]=useState<Mode>('sticky'),[top,setTop]=useState(0),[direction,setDirection]=useState<'up'|'down'|'still'>('still'),[hidden,setHidden]=useState(false),[chapter,setChapter]=useState(0)
 const scroll=useRef<HTMLDivElement>(null), last=useRef(0), sectionRefs=useRef<(HTMLElement|null)[]>([])
 useEffect(()=>{
  const el=scroll.current;if(!el)return;let frame=0
  const update=()=>{frame=0;const y=Math.max(0,el.scrollTop);const delta=y-last.current;setTop(y)
   if(Math.abs(delta)>1){setDirection(delta>0?'down':'up');setHidden(!reduced&&hide&&mode!=='static'&&y>threshold&&delta>0)}
   else if(y<=threshold)setHidden(false)
   last.current=y;const current=sectionRefs.current.findLastIndex(x=>x!==null&&x.offsetTop<=y+130);setChapter(Math.max(0,current))
  }
  const onScroll=()=>{if(!frame)frame=requestAnimationFrame(update)}
  el.addEventListener('scroll',onScroll,{passive:true});update()
  return()=>{el.removeEventListener('scroll',onScroll);if(frame)cancelAnimationFrame(frame)}
 },[threshold,hide,reduced,mode])
 useEffect(()=>{scroll.current?.scrollTo({top:0,behavior:'instant'});last.current=0;setTop(0);setHidden(false);setDirection('still')},[replayKey])
 const jump=(i:number)=>{const target=sectionRefs.current[i];if(target)scroll.current?.scrollTo({top:Math.max(0,target.offsetTop-67),behavior:reduced?'instant':'smooth'})}
 const bar=<div className={`sh-sitebar ${hidden&&hide&&!reduced&&mode!=='static'?'sh-hidden':''} ${top>threshold?'sh-stuck':''}`} style={{backdropFilter:top>threshold?`blur(${blur}px)`:undefined}}><strong>ATLAS<span> / JOURNAL</span></strong><nav aria-label={l('文章章节','Article chapters')}>{SECTIONS.map((item,i)=><button key={item.id} type="button" aria-current={chapter===i?'location':undefined} onClick={()=>jump(i)}>{item.id}<span>{l(item.zh,item.en)}</span></button>)}</nav><button className="sh-to-top" type="button" onClick={()=>scroll.current?.scrollTo({top:0,behavior:reduced?'instant':'smooth'})} aria-label={l('回到顶部','Back to top')}>↑</button></div>
 return <section className="sh-stage" data-reduced={reduced}>
  <div className="sh-heading"><div><p className="sh-kicker">L / ATLAS · {l('页面导航','NAVIGATION')}</p><h2>{l('跟随阅读的导航。','Navigation that follows the story.')}</h2><p>{l('向下滚动这篇完整游记，再向上滚动。比较三种头部定位方式。','Scroll down through this travel journal, then up. Compare the three header positions.')}</p></div><div className="sh-modes" aria-label={l('定位方式','Position comparison')}>{(['sticky','fixed','static'] as Mode[]).map(m=><button key={m} type="button" aria-pressed={mode===m} onClick={()=>{setMode(m);setHidden(false)}}>{m}</button>)}</div></div>
  <div className="sh-browser">
   <div className="sh-browser-chrome"><span><i/><i/><i/></span><span>atlas.local / journal</span><span>{l('可滚动网页','Scrollable page')}</span></div>
   <div className="sh-viewport" data-mode={mode}>
    {mode==='fixed'&&bar}
    <div ref={scroll} className="sh-webpage" tabIndex={0} aria-label={l('游记滚动区域','Scrollable journal')}>
     {mode!=='fixed'&&bar}
     <div className="sh-hero"><Illustration theme="coast"/><div><p>ATLAS FIELD SERIES / 03</p><h3>{l('沿岸而行','Along the coast')}</h3><p>{l('三个章节 · 一次慢旅行','Three chapters · One slow journey')}</p></div></div>
     <div className="sh-body">{SECTIONS.map((s,i)=><article key={s.id} ref={el=>{sectionRefs.current[i]=el}}><div className="sh-chapter"><span>{s.id} / 03</span><h4>{l(s.zh,s.en)}</h4><p>{l(s.zhBody,s.enBody)}</p></div><Illustration theme={s.theme}/></article>)}</div>
    </div>
   </div>
  </div>
  <div className="sh-readout"><div><small>position</small><b>{mode}</b></div><div><small>scrollTop</small><b>{Math.round(top)}px</b></div><div><small>{l('方向','Direction')}</small><b>{direction==='down'?'↓':direction==='up'?'↑':'—'}</b></div><div><small>{l('头部','Header')}</small><b>{hidden&&hide&&!reduced&&mode!=='static'?l('已收起','Hidden'):l('可见','Visible')}</b></div><p>{l('吸顶阈值','Threshold')} {threshold}px · blur {blur}px{reduced?` · ${l('减少动态：不隐藏','Reduced: stays visible')}`:''}</p></div>
 </section>
}
