import {useEffect,useRef,useState,type CSSProperties} from 'react'
import type {LiveDemoProps} from '../livedemos/registry'
import {useLocale} from '../i18n'
import {usePrefersReducedMotion} from '../lib/motion'
import './magnetic-button.css'
const clamp=(n:number,low:number,high:number)=>Math.min(high,Math.max(low,n))
export default function MagneticButtonWorkbench({values={},paused=false}:LiveDemoProps={}){
 const zh=useLocale()==='zh'
 const reduced=usePrefersReducedMotion()
 const [offset,setOffset]=useState([0,0])
 const [near,setNear]=useState(false)
 const [guide,setGuide]=useState(true)
 const [activated,setActivated]=useState(false)
 const [small,setSmall]=useState(false)
 useEffect(()=>{const media=window.matchMedia('(max-width:640px)');const sync=()=>setSmall(media.matches);sync();media.addEventListener('change',sync);return()=>media.removeEventListener('change',sync)},[])
 const anchor=useRef<HTMLDivElement>(null)
 const strength=clamp(Number(values.strength??.3),0,.6)
 const maximum=clamp(Number(values.maxDistance??12),0,24)
 const radius=clamp(Number(values.radius??1.6),1,3)
 const duration=clamp(Number(values.duration??350),150,600)
 const reset=()=>{setNear(false);setOffset([0,0])}
 const move=(x:number,y:number)=>{
  if(paused||reduced||!anchor.current)return
  const rect=anchor.current.getBoundingClientRect()
  const dx=x-(rect.left+rect.width/2),dy=y-(rect.top+rect.height/2)
  const inside=Math.hypot(dx/(rect.width*radius/2),dy/(rect.height*radius/2))<=1
  setNear(inside)
  if(!inside){setOffset([0,0]);return}
  const travel=Math.hypot(dx,dy)*strength,ratio=travel>maximum?maximum/Math.max(travel,1):1
  setOffset([dx*strength*ratio,dy*strength*ratio])
 }
 const trigger=()=>setActivated(old=>!old)
 const art=(i:number)=><svg viewBox="0 0 600 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="mb-art"><rect width="600" height="440" fill="var(--mb-bg)"/><g stroke="var(--mb-line)" fill="none" opacity=".7">{Array.from({length:13},(_,n)=><ellipse key={n} cx="300" cy="220" rx={50+n*25} ry={20+n*17} transform={`rotate(${i?-25:25} 300 220)`} />)}</g><circle cx={i?410:190} cy="109" r="5" fill="var(--mb-accent)"/><circle cx={i?190:410} cy="335" r="4" fill="var(--mb-accent)"/></svg>
 return <div className="mb-workbench" data-reduced={reduced} style={{'--mb-radius':radius,'--mb-duration':`${duration}ms`,'--mb-x':`${offset[0]}px`,'--mb-y':`${offset[1]}px`} as CSSProperties}>
  <header className="mb-head"><div><p className="mb-kicker">F-03 / {zh?'动作 · 吸附感':'ACTION · MAGNETISM'}</p><h2>{zh?'按钮会迎向你':'A button that meets you halfway'}</h2><p>{zh?'在磁吸按钮附近移动鼠标：按钮向落点轻移，离开后回正。触屏则使用按压反馈。':'Move near the magnetic button. It follows gently, then returns when you leave. Touch uses press feedback.'}</p></div><button type="button" className="mb-guide-toggle" aria-pressed={guide} onClick={()=>setGuide(!guide)}>{zh?'吸附范围':'Influence guide'}</button></header>
  <div className="mb-panes">{(small?[true,false]:[false,true]).map((magnetic)=><section className="mb-pane" key={String(magnetic)}><div className="mb-pane-label"><span>{magnetic?'B /':'A /'} {magnetic?(zh?'磁吸按钮':'Magnetic button'):(zh?'普通按钮':'Static button')}</span><span>{magnetic?`${Math.round(Math.hypot(...offset))}px`:'0px'}</span></div><div className="mb-stage" data-magnetic={magnetic} data-near={magnetic&&near} onPointerMove={e=>{if(magnetic&&e.pointerType!=='touch')move(e.clientX,e.clientY)}} onPointerLeave={()=>{if(magnetic&&!paused)reset()}}>{art(magnetic?1:0)}<div className="mb-stage-caption"><span>ATELIER / INVITATION</span><h3>{zh?'加入下一次开放日':'Join the next open day'}</h3><p>{zh?'探索设计工作室与材料实验。':'Explore the design studio and material studies.'}</p></div><div className="mb-anchor" ref={magnetic?anchor:undefined}>{magnetic&&guide&&<div className="mb-radius" aria-hidden="true" />}<button type="button" aria-pressed={activated} className="mb-cta" onClick={trigger} onPointerDown={e=>{if(e.pointerType==='touch')reset()}}><span>{activated?(zh?'已加入':'Joined'):(zh?'预约体验':'Reserve a visit')}</span><span>{activated?'✓':'↗'}</span></button></div><div className="mb-stage-foot">{magnetic?(near?(zh?'已进入吸附范围':'Inside influence radius'):(small?(zh?'轻点按钮，观察按压反馈':'Tap for press feedback'):(zh?'移动鼠标靠近按钮':'Move the pointer near the button'))):(zh?'按钮固定不移动':'The button stays in place')}</div></div></section>)}</div>
  <div className="mb-result" role="status"><span>{activated?(zh?'本地预约状态已切换为已加入':'Local reservation state: joined'):(zh?'可真实点击，两组按钮共享预约状态':'Both buttons share a real local reservation state')}</span><span>{strength.toFixed(2)} · {maximum}px · {radius.toFixed(1)}× · {duration}ms</span></div>
 </div>
}
