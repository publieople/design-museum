import {useRef,useState,type CSSProperties,type MouseEvent,type ReactNode} from 'react'
import type {LiveDemoProps} from '../livedemos/registry'
import {useLocale} from '../i18n'
import {usePrefersReducedMotion} from '../lib/motion'
import './ripple.css'
type Wave={id:number;x:number;y:number;diameter:number;originX:number;originY:number}
function RippleButton({children,onActivate,active,className='',enabled,fromPoint,reduced,paused,onOrigin}:{children:ReactNode;onActivate:()=>void;active?:boolean;className?:string;enabled:boolean;fromPoint:boolean;reduced:boolean;paused:boolean;onOrigin:(x:number,y:number)=>void}){
 const [waves,setWaves]=useState<Wave[]>([])
 const next=useRef(0)
 const click=(event:MouseEvent<HTMLButtonElement>)=>{
  const rect=event.currentTarget.getBoundingClientRect()
  const x=fromPoint&&event.detail!==0?Math.min(rect.width,Math.max(0,event.clientX-rect.left)):rect.width/2
  const y=fromPoint&&event.detail!==0?Math.min(rect.height,Math.max(0,event.clientY-rect.top)):rect.height/2
  const diameter=2*Math.hypot(Math.max(x,rect.width-x),Math.max(y,rect.height-y))
  onOrigin(Math.round(x),Math.round(y))
  if(enabled&&!reduced&&!paused)setWaves(old=>[...old.slice(-5),{id:next.current++,x,y,diameter,originX:x,originY:y}])
  onActivate()
 }
 return <button type="button" aria-pressed={active} className={`rp-button ${className}`} data-active={active} onClick={click}>{children}{waves.map(w=><span key={w.id} className="rp-wave" aria-hidden="true" onAnimationEnd={()=>setWaves(old=>old.filter(item=>item.id!==w.id))} style={{left:w.x-w.diameter/2,top:w.y-w.diameter/2,width:w.diameter,height:w.diameter} as CSSProperties}/>)}</button>
}
export default function RippleWorkbench({values={},paused=false}:LiveDemoProps={}){
 const zh=useLocale()==='zh'
 const reduced=usePrefersReducedMotion()
 const duration=Math.max(200,Math.min(800,Number(values.duration??450)))
 const opacity=Math.max(10,Math.min(50,Number(values.opacity??30)))
 const fromPoint=Boolean(values.fromPoint??true)
 const [enabled,setEnabled]=useState(true)
 const [chosen,setChosen]=useState(0)
 const [liked,setLiked]=useState(false)
 const [saved,setSaved]=useState(false)
 const [origin,setOrigin]=useState([0,0])
 const names=zh?['木纹与石材','光与曲线','湖岸与松林']:['Wood and stone','Light and curves','Lakeshore and pines']
 const originRead=(x:number,y:number)=>setOrigin([x,y])
 const common={enabled,fromPoint,reduced,paused,onOrigin:originRead}
 return <div className="rp-workbench" data-reduced={reduced} data-paused={paused} data-enabled={enabled} style={{'--rp-duration':`${duration}ms`,'--rp-opacity':opacity/100} as CSSProperties}><header className="rp-head"><div><p className="rp-kicker">F-07 / {zh?'触发 · 波纹反馈':'TRIGGER · RIPPLE FEEDBACK'}</p><h2>{zh?'触点处，产生回声':'An echo from the point of touch'}</h2><p>{zh?'点击不同位置，比较圆形、矩形和列表行，波纹均被限制在真实控件边界内。':'Click different positions. Circles, rectangles and rows all clip the ripple to their actual boundary.'}</p></div><div className="rp-segment" role="group" aria-label={zh?'波纹效果开关':'Ripple mode'}><button type="button" aria-pressed={enabled} onClick={()=>setEnabled(true)}>{zh?'涟漪反馈':'Ripple'}</button><button type="button" aria-pressed={!enabled} onClick={()=>setEnabled(false)}>{zh?'普通反馈':'Plain'}</button></div></header>
  <div className="rp-panel"><div className="rp-showcase"><div className="rp-visual" aria-hidden="true"><svg viewBox="0 0 580 440" preserveAspectRatio="xMidYMid slice"><rect width="580" height="440" fill="#385b61"/><circle cx="290" cy="220" r="145" fill="none" stroke="#a9c1b5" strokeWidth="2"/><circle cx="290" cy="220" r="98" fill="none" stroke="#a9c1b5" strokeWidth="2" opacity=".8"/><circle cx="290" cy="220" r="51" fill="none" stroke="#a9c1b5" strokeWidth="2" opacity=".7"/><circle cx="290" cy="220" r="14" fill="#e4c38c"/><g fill="none" stroke="#a9c1b5" opacity=".4"><path d="M290 32V408M100 220H480"/></g><circle cx="366" cy="98" r="7" fill="#e4c38c"/><circle cx="163" cy="292" r="5" fill="#e4c38c"/></svg><span>FIELD STUDIES / {String(chosen+1).padStart(2,'0')}</span></div><div className="rp-showcase-copy"><span className="rp-kicker">{zh?'灵感合集':'COLLECTION'}</span><h3>{names[chosen]}</h3><p>{zh?'把这件作品保存到你的本地灵感档案。':'Save this work to your local inspiration archive.'}</p><div className="rp-actions"><RippleButton {...common} active={saved} className="rp-primary" onActivate={()=>setSaved(v=>!v)}>{saved?(zh?'已保存':'Saved'):(zh?'保存至档案':'Save to archive')} <span>{saved?'✓':'+'}</span></RippleButton><RippleButton {...common} active={liked} className="rp-circle" onActivate={()=>setLiked(v=>!v)}><span aria-hidden="true">{liked?'♥':'♡'}</span><span className="sr-only">{zh?'收藏作品':'Favourite work'}</span></RippleButton></div><div className="rp-origin" role="status">{zh?'最近触点':'Last origin'} · X {origin[0]} / Y {origin[1]}</div></div></div>
   <div className="rp-list"><h4>{zh?'浏览系列':'Browse series'}</h4>{names.map((name,i)=><RippleButton key={i} {...common} active={chosen===i} className="rp-row" onActivate={()=>{setChosen(i);setSaved(false);setLiked(false)}}><span className={`rp-swatch rp-swatch-${i}`}/><strong>{name}</strong><span>0{i+1} / 03</span><span>{chosen===i?'✓':'→'}</span></RippleButton>)}</div>
  </div><div className="rp-footer"><span>{fromPoint?(zh?'实际按压点扩散，键盘从中心扩散':'Press-point origin; keyboard starts at centre'):(zh?'从中心扩散':'Centre origin')}</span><span>{duration}ms · {opacity}%{reduced?(zh?' · 减少动态':' · Reduced motion'):''}</span></div>
 </div>
}
