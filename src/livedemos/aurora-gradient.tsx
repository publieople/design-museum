import {useState,type CSSProperties} from 'react'
import type {LiveDemoProps} from './registry'
import {useLocale} from '../i18n'
import {usePrefersReducedMotion} from '../lib/motion'
import './aurora-gradient.css'
const GREEN=['#5ae7a8','#835ce9','#2ed5d9','#5978ed','#cb6fff','#46cc9b'],SUNSET=['#ff9868','#e76c9b','#e1aa65','#a444c7','#e34d7a','#f7c07a']
export default function AuroraGradient({values={},paused=false,onChange}:LiveDemoProps){
 const locale=useLocale(),l=(zh:string,en:string)=>locale==='zh'?zh:en
 const reduced=usePrefersReducedMotion()||paused,blobs=Number(values.blobs??4),blur=Number(values.blur??80),duration=Number(values.duration??30),palette=String(values.palette??'aurora'),colors=palette==='sunset'?SUNSET:GREEN
 const [motion,setMotion]=useState(true),[size,setSize]=useState(100),[active,setActive]=useState(false)
 return <section className="au-stage"><header><div><p>V / ATMOSPHERE · 04</p><h2>{l('光在夜空缓慢流动','Light drifts across the night')}</h2><span>{l('动态极光和平静的静态色场对照，背景移动时正文保持不动。','Compare drifting aurora with a still color field while the foreground stays anchored.')}</span></div><div><button type="button" aria-pressed={motion} onClick={()=>setMotion(v=>!v)}>{motion?l('动态极光','Moving aurora'):l('静态色场','Still field')}</button><button type="button" onClick={()=>onChange?.('palette',palette==='aurora'?'sunset':'aurora')}>{palette==='aurora'?l('换晚霞色','Sunset palette'):l('换极光色','Aurora palette')}</button></div></header>
 <div className="au-hero" data-motion={motion&&!reduced&&!active} data-quiet={active} data-palette={palette}><div className="au-glow" style={{filter:`blur(${blur}px)`}}>{Array.from({length:blobs},(_,i)=><i key={i} style={{'--au-color':colors[i],left:`${(i*47+4)%82}%`,top:`${(i*29+8)%72}%`,width:`${size*.42}%`,animationDuration:`${duration}s`,animationDelay:`-${duration*i/blobs}s` } as CSSProperties}/>)}</div><div className="au-dots"/><div className="au-copy"><p>HORIZON / 2026</p><h3>{l('把更远的光，','Make room for')}<br/>{l('带到身边。','distant light.')}</h3><span>{l('渐变不必有固定方向，空气也可以成为界面。','Gradients need no fixed direction. Atmosphere can be part of an interface.')}</span><button type="button" aria-pressed={active} onClick={()=>setActive(v=>!v)}>{active?l('已开启静心模式','Quiet mode enabled'):l('开启静心模式','Enter quiet mode')} <span>↗</span></button></div><div className="au-bottom"><span>HORIZON — NIGHT COLLECTION</span><span>{blobs} LIGHT SOURCES / {duration}S</span></div></div>
 <div className="au-params"><span>{l('光斑大小','Blob size')} {size}%</span><input type="range" min="65" max="150" value={size} aria-label={l('光斑大小','Blob size')} onChange={e=>setSize(Number(e.target.value))}/><span>blur {blur}px · {duration}s · {reduced||!motion?l('静态','Still'):l('运动','Motion')}</span></div></section>
}
