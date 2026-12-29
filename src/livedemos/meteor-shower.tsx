import {useState,type CSSProperties} from 'react'
import type {LiveDemoProps} from './registry'
import {useLocale} from '../i18n'
import {usePrefersReducedMotion} from '../lib/motion'
import './meteor-shower.css'
export default function MeteorShower({values={},paused=false}:LiveDemoProps){
 const locale=useLocale(),l=(zh:string,en:string)=>locale==='zh'?zh:en,reduced=usePrefersReducedMotion()||paused
 const count=Math.max(3,Math.min(16,Number(values.count??8))),duration=Number(values.duration??3),angle=Number(values.angle??45)
 const [motion,setMotion]=useState(true),[trail,setTrail]=useState(100)
 const stars=Array.from({length:140},(_,i)=>({x:(i*73.37+7)%100,y:(i*31.19+13)%100,s:i%11===0?2.4:1.2}))
 return <section className="mt-stage"><header><div><p>V / CELESTIAL · 05</p><h2>{l('穿过夜空的短暂光迹','Brief trails across the night')}</h2><span>{l('流星穿过视口而非小框；调数量、速度和倾角，对比静止夜空。','Meteors cross the viewport, not a tiny box. Tune count, speed and angle against a still sky.')}</span></div><button type="button" aria-pressed={motion} onClick={()=>setMotion(v=>!v)}>{motion?l('暂停流星','Pause meteors'):l('继续流星','Resume meteors')}</button></header>
 <div className="mt-sky" data-motion={motion&&!reduced} style={{'--mt-angle':`${angle}deg`,'--mt-length':`${trail}px`} as CSSProperties}><svg className="mt-map" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{stars.map((s,i)=><circle key={i} cx={s.x} cy={s.y} r={s.s/10} fill={i%3===0?'#f5cfa3':'#dceaff'} opacity={.3+i%7*.1}/>)}</svg><div className="mt-trails">{Array.from({length:count},(_,i)=><div key={i} className="mt-meteor" style={{left:`${(i*29+8)%112-6}%`,top:`${(i*17)%74-8}%`,animationDuration:`${duration}s`,animationDelay:`-${duration*i/count}s`} as CSSProperties}><i/></div>)}</div><div className="mt-land"><svg width="100%" height="100%" viewBox="0 0 1000 160" preserveAspectRatio="none"><path d="M0 130L145 64 235 92 310 28 411 82 540 45 650 112 829 42 1000 110V160H0Z" fill="#233447"/><path d="M0 142L200 110 375 139 534 90 740 120 1000 100V160H0Z" fill="#101c2a"/></svg></div><div className="mt-copy"><p>CELESTIAL OBSERVATORY / 07</p><h3>{l('今夜的光，','The light')}<br/>{l('一瞬即逝。','that passes.')}</h3><span>{l('不同的速度、倾角与数量组成夜空的节奏。','Count, duration and angle give the night sky its rhythm.')}</span></div><div className="mt-info"><span>23:42 / OBSERVATION</span><span>{count} METEORS · {duration}s · {angle}°</span></div></div>
 <div className="mt-readout"><span>{l('尾巴长度','Trail length')} {trail}px</span><input type="range" min="40" max="220" value={trail} aria-label={l('尾巴长度','Trail length')} onChange={e=>setTrail(Number(e.target.value))}/><span>{reduced||!motion?l('静态轨迹','Still trails'):l('连续轨迹','Moving trails')}</span></div></section>
}
