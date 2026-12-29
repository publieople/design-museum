import { useRef, useState, type CSSProperties } from 'react'
import type { LiveDemoProps } from './registry'
import { useLocale } from '../i18n'
import { usePrefersReducedMotion } from '../lib/motion'
import './mesh-gradient.css'
const INITIAL=[{x:14,y:18,c:'#ff976f'},{x:82,y:13,c:'#e96f99'},{x:15,y:88,c:'#586bd6'},{x:80,y:82,c:'#46c2c0'},{x:48,y:50,c:'#efd2a1'}]
export default function MeshGradient({values={},paused=false}:LiveDemoProps){
 const locale=useLocale(),l=(zh:string,en:string)=>locale==='zh'?zh:en,reduced=usePrefersReducedMotion()||paused
 const spread=Number(values.spread??55),soft=Number(values.softness??0),hue=Number(values.hue??0),drift=values.drift!==false
 const [points,setPoints]=useState(INITIAL),[mode,setMode]=useState<'mesh'|'linear'>('mesh'),[show,setShow]=useState(true),[drag,setDrag]=useState<number|null>(null)
 const cover=useRef<HTMLDivElement>(null)
 const update=(i:number,x:number,y:number)=>setPoints(p=>p.map((v,j)=>j===i?{...v,x:Math.max(2,Math.min(98,x)),y:Math.max(2,Math.min(98,y))}:v))
 const mesh=points.map(p=>`radial-gradient(ellipse at ${p.x}% ${p.y}%,${p.c} 0%,transparent ${spread}%)`).join(',')
 return <section className="mg-stage"><div className="mg-heading"><div><p>V / COLOR FIELD · 01</p><h2>{l('把颜色铺成一片空间','Spread color into a space')}</h2><span>{l('拖动五个色锚点。网格渐变不是只有一个方向的渐变。','Drag the five color anchors. Mesh gradients are not a single-direction gradient.')}</span></div><div className="mg-buttons"><button type="button" aria-pressed={mode==='mesh'} onClick={()=>setMode('mesh')}>{l('多点网格','Mesh')}</button><button type="button" aria-pressed={mode==='linear'} onClick={()=>setMode('linear')}>{l('线性渐变','Linear')}</button><button type="button" aria-pressed={show} onClick={()=>setShow(v=>!v)}>{l('锚点','Anchors')}</button><button type="button" onClick={()=>setPoints(INITIAL)}>{l('复位','Reset')}</button></div></div>
 <div className="mg-cover" ref={cover} data-mode={mode} onPointerMove={e=>{if(drag===null||!cover.current)return;const r=cover.current.getBoundingClientRect();update(drag,(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100)}} onPointerUp={()=>setDrag(null)} onPointerCancel={()=>setDrag(null)}><div className="mg-field" data-drift={String(drift&&!reduced&&drag===null&&mode==='mesh')} style={{background:mode==='mesh'?`${mesh},#6459a2`:'linear-gradient(125deg,#ff976f,#e96f99,#586bd6,#46c2c0)',filter:`blur(${soft}px) hue-rotate(${hue}deg)`} as CSSProperties}/><div className="mg-cover-text"><span>CHROMATIC / VOL. 05</span><div>COLOR<br/>IN<br/>MOTION<span className="mg-orbit">◉</span></div><p>{l('五个色标 · 一个连续色场','Five anchors · One continuous field')}</p></div>{mode==='mesh'&&show&&points.map((p,i)=><button type="button" key={i} className="mg-anchor" aria-label={l(`色锚点 ${i+1}`,`Color anchor ${i+1}`)} style={{left:`${p.x}%`,top:`${p.y}%`,background:p.c}} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);setDrag(i)}} onKeyDown={e=>{const d:Record<string,[number,number]>={ArrowLeft:[-3,0],ArrowRight:[3,0],ArrowUp:[0,-3],ArrowDown:[0,3]};if(d[e.key]){e.preventDefault();update(i,p.x+d[e.key][0],p.y+d[e.key][1])}}}>{i+1}</button>)}</div>
 <div className="mg-readout"><span>{mode==='mesh'?'radial-gradient × 5':'linear-gradient × 1'}</span><span>{l('扩散','Spread')} {spread}%</span><span>blur {soft}px</span><span>hue {hue}°</span></div>
 </section>
}
