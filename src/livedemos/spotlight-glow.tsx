import {useRef,useState,type CSSProperties} from 'react'
import type {LiveDemoProps} from './registry'
import {useLocale} from '../i18n'
import {usePrefersReducedMotion} from '../lib/motion'
import './spotlight-glow.css'
const SCULPTURES=['ring','prism','wave'] as const
export default function SpotlightGlow({values={},paused=false}:LiveDemoProps){
 const locale=useLocale(),l=(zh:string,en:string)=>locale==='zh'?zh:en,reduced=usePrefersReducedMotion()||paused
 const radius=Number(values.radius??220),intensity=Number(values.intensity??22),hue=Number(values.hue??40),follow=values.follow!==false
 const [lit,setLit]=useState(true),[border,setBorder]=useState(false),[point,setPoint]=useState({x:50,y:52}),[selected,setSelected]=useState(0)
 const room=useRef<HTMLDivElement>(null)
 const names=[l('环形装置','Orbit'),l('三面体','Trihedron'),l('波面','Folded wave')]
 const locate=(x:number,y:number)=>{const r=room.current?.getBoundingClientRect();if(r&&follow)setPoint({x:(x-r.left)/r.width*100,y:(y-r.top)/r.height*100})}
 const focus=(i:number)=>{setSelected(i);const r=room.current?.getBoundingClientRect(),card=room.current?.querySelectorAll('.sg-card')[i]?.getBoundingClientRect();if(r&&card)setPoint({x:(card.left+card.width/2-r.left)/r.width*100,y:(card.top+card.height/2-r.top)/r.height*100})}
 const glow={ '--sg-x':`${point.x}%`,'--sg-y':`${point.y}%`,'--sg-radius':`${radius}px`,'--sg-power':lit?intensity/100:0,'--sg-hue':hue} as CSSProperties
 return <section className="sg-stage" data-reduced={reduced}><header><div><p>V / NIGHT GALLERY · 03</p><h2>{l('光在展品之间游走','Light moves through the gallery')}</h2><span>{l('移动指针、触摸展品或用键盘聚焦。观察光斑如何照亮真实结构。','Move the pointer, touch an exhibit or focus it by keyboard. See how the light reveals actual forms.')}</span></div><div><button type="button" aria-pressed={lit} onClick={()=>setLit(v=>!v)}>{lit?l('光斑开启','Glow on'):l('光斑关闭','Glow off')}</button><button type="button" aria-pressed={border} onClick={()=>setBorder(v=>!v)}>{l('边缘聚光','Edge glow')}</button></div></header>
 <div className="sg-room" ref={room} style={glow} data-border={border} onPointerMove={e=>locate(e.clientX,e.clientY)} onPointerDown={e=>locate(e.clientX,e.clientY)}><div className="sg-room-top"><span>THE NIGHT ROOM / 03</span><span>{follow?l('跟随指针','Pointer follows'):l('固定光斑','Fixed glow')}</span></div><div className="sg-exhibits">{SCULPTURES.map((s,i)=><button type="button" className="sg-card" key={s} aria-pressed={selected===i} onFocus={()=>focus(i)} onClick={()=>focus(i)}><div className={'sg-sculpture sg-'+s}><i/><i/><i/><i/></div><div><small>OBJECT 0{i+1}</small><h3>{names[i]}</h3></div></button>)}</div><div className="sg-room-foot"><span>03 / 03 · MATERIAL & LIGHT</span><span>{l('当前展品：','Selected: ')}{names[selected]}</span></div></div>
 <div className="sg-readout"><span>radius {radius}px</span><span>intensity {intensity}%</span><span>hue {hue}°</span><span>position {Math.round(point.x)} / {Math.round(point.y)}%</span></div></section>
}
