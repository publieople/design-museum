import {useId,useState,type CSSProperties} from 'react'
import type {LiveDemoProps} from './registry'
import {useLocale} from '../i18n'
import {usePrefersReducedMotion} from '../lib/motion'
import './grain-noise.css'
export default function GrainNoise({values={},paused=false}:LiveDemoProps){
 const locale=useLocale(),l=(zh:string,en:string)=>locale==='zh'?zh:en
 const reduced=usePrefersReducedMotion()||paused,grain=Number(values.grain??1.5),opacity=Number(values.opacity??10),blend=String(values.blend??'overlay'),flicker=values.flicker!==false
 const [split,setSplit]=useState(50),[zoom,setZoom]=useState(false)
 const filter=useId().replace(/:/g,'')
 const texture=<svg className="gn-texture" width="100%" height="100%" aria-hidden="true"><filter id={filter}><feTurbulence type="fractalNoise" baseFrequency={1/grain} numOctaves="3" seed="12"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter={`url(#${filter})`}/></svg>
 return <section className="gn-stage"><header><div><p>V / PRINT ROOM · 02</p><h2>{l('印刷与屏幕之间','Between print and screen')}</h2><span>{l('滑动分割线，比较同一张海报的纯色与胶片颗粒。','Drag the divider across the same poster to compare smooth color and film grain.')}</span></div><button type="button" aria-pressed={zoom} onClick={()=>setZoom(v=>!v)}>{zoom?l('原始比例','Original scale'):l('放大纹理 ×3','Magnify texture ×3')}</button></header>
 <div className="gn-poster" data-zoom={zoom} style={{'--gn-split':`${split}%`,'--gn-opacity':opacity/100,'--gn-blend':blend} as CSSProperties}>
  <div className="gn-art"><div className="gn-sun"/><div className="gn-strata"><i/><i/><i/><i/></div><div className="gn-print"><span>PRINT ARCHIVE / 012</span><strong>DESERT<br/>LIGHT</strong><p>FILM STUDY — 03</p></div></div>
  <div className="gn-grain-side" data-flicker={flicker&&!reduced}>{texture}</div><div className="gn-line"/><div className="gn-labels"><span>{l('纯色','SMOOTH')}</span><span>{l('颗粒','GRAIN')}</span></div>
  <input type="range" className="gn-split" min="0" max="100" aria-label={l('对照分割线','Comparison divider')} value={split} onChange={e=>setSplit(Number(e.target.value))}/>
 </div><div className="gn-footer"><span>{l('拖动分割线','Drag the divider')} · {split}%</span><span>grain {grain}px</span><span>{opacity}% · {blend}</span><span>{flicker&&!reduced?l('轻微抖动','Subtle jitter'):l('静态纹理','Static texture')}</span></div></section>
}
