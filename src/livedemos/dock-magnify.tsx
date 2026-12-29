import {useRef,useState,type CSSProperties} from 'react'
import type {ControlValues} from '../data/types'
import {useLocale} from '../i18n'
import {usePrefersReducedMotion} from '../lib/motion'
import './dock-magnify.css'
const apps=[{id:'files',zh:'文件',en:'Files',color:'blue'},{id:'notes',zh:'笔记',en:'Notes',color:'ochre'},{id:'gallery',zh:'图集',en:'Gallery',color:'rose'},{id:'calendar',zh:'日历',en:'Calendar',color:'coral'},{id:'search',zh:'搜索',en:'Search',color:'mint'},{id:'settings',zh:'设置',en:'Settings',color:'grey'}] as const
function AppIcon({id}:{id:string}){return <svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">{id==='files'?<><path d="M7 13h13l4 5h17v20H7Z" fill="currentColor" fillOpacity=".25"/><path d="M7 18h34"/></>:id==='notes'?<><rect x="10" y="7" width="28" height="34" rx="5" fill="currentColor" fillOpacity=".18"/><path d="M16 17h16M16 24h16M16 31h10"/></>:id==='gallery'?<><rect x="7" y="9" width="34" height="30" rx="5"/><circle cx="30" cy="18" r="4" fill="currentColor" fillOpacity=".4"/><path d="m8 33 11-12 8 7 7-6 7 8"/></>:id==='calendar'?<><rect x="8" y="11" width="32" height="29" rx="5"/><path d="M8 19h32M16 7v9M32 7v9"/><path d="M17 28h2m5 0h2m5 0h2M17 34h2m5 0h2"/></>:id==='search'?<><circle cx="21" cy="21" r="12"/><path d="m30 30 10 10"/></>:<><circle cx="24" cy="24" r="7"/><path d="m24 6 3 5 6 1 2 6 5 3v6l-5 3-2 6-6 1-3 5-3-5-6-1-2-6-5-3v-6l5-3 2-6 6-1Z"/></>}</svg>}
export default function DockMagnifyLive({values={},paused=false}: {values?:ControlValues;paused?:boolean}={}){
 const zh=useLocale()==='zh'
 const reduced=usePrefersReducedMotion()
 const [pointer,setPointer]=useState<number|null>(null)
 const [chosen,setChosen]=useState(0)
 const [focus,setFocus]=useState<number|null>(null)
 const [touch,setTouch]=useState(false)
 const dock=useRef<HTMLDivElement>(null)
 const [centers,setCenters]=useState<number[]>([])
 const max=Math.min(2.2,Math.max(1.2,Number(values.maxScale??1.55)))
 const radius=Math.min(220,Math.max(40,Number(values.radius??120)))
 const labels=Boolean(values.labels??true)
 const measure=()=>{const wrap=dock.current;if(!wrap)return;setCenters([...wrap.querySelectorAll<HTMLElement>('.dm-cell')].map(el=>{const box=el.getBoundingClientRect();return box.left+box.width/2}))}
 const scales=apps.map((_,i)=>{
  if(reduced)return 1
  const center=centers[i]
  const source=focus!==null?centers[focus]:touch?centers[chosen]:pointer
  if(source===null||source===undefined||center===undefined)return 1
  const d=Math.min(1,Math.abs(center-source)/radius)
  return 1+(max-1)*Math.cos(d*Math.PI/2)**2
 })
 const current=apps[chosen]
 const content=[
  zh?['展览封面.fig','材料研究.md','空间草图.svg']:['Exhibition cover.fig','Material study.md','Spatial sketch.svg'],
  zh?['灯光设计：暖色照明','配色参考：白盒展厅','下次记录：空间比例']:['Lighting: warm illumination','Palette: white cube gallery','Next note: spatial proportion'],
  zh?['山谷 · 展馆','材料 · 光影','湖岸 · 日落']:['Valley · Pavilion','Material · Light','Lakeshore · Dusk'],
  zh?['周一 · 方案讨论','周三 · 展品布置','周五 · 开放日']:['Mon · Design review','Wed · Installation','Fri · Open day'],
  zh?['最近：视差滚动','最近：滚动揭示','最近：粘性堆叠']:['Recent: Parallax','Recent: Scroll reveal','Recent: Sticky stack'],
  zh?['窗口布局 · 居中','图标主题 · 默认','触控选择 · 已开启']:['Window layout · Centre','Icon theme · Default','Touch selection · On'],
 ][chosen]
 return <div className="dm-live"><header className="dm-head"><div><p className="dm-kicker">F-09 / {zh?'空间反馈':'SPATIAL FEEDBACK'}</p><h2>{zh?'靠近，就会回应':'Approach, and it responds'}</h2><p>{zh?'鼠标沿 Dock 横向移动，邻近图标逐渐放大。触屏上轻点即可启动应用。':'Move across the Dock and neighbouring icons grow smoothly. On touch, tap to launch an app.'}</p></div><div className="dm-readout"><span>{max.toFixed(2)}×</span><span>{radius}px</span><span>{reduced?(zh?'减少动态':'Reduced motion'):(zh?'固定外框':'Stable frame')}</span></div></header>
 <section className="dm-desktop" aria-label={zh?'桌面模拟':'Simulated desktop'}>
  <div className="dm-wallpaper" aria-hidden="true"><svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="dm-wall" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#bec9c6"/><stop offset="1" stopColor="#6c898f"/></linearGradient></defs><rect width="1200" height="700" fill="url(#dm-wall)"/><path d="M-100 610Q250 145 620 470T1330 125V800H-100Z" fill="#c7ac82"/><path d="M-80 760Q349 210 690 515T1300 260V800H-80Z" fill="#86a59d"/><path d="M-50 770Q320 510 680 650T1250 390V800H-50Z" fill="#436865"/><circle cx="880" cy="165" r="94" fill="#ead5af" opacity=".72"/></svg></div>
  <div className="dm-desktop-bar"><span>ATELIER OS</span><span>{zh?'演示桌面':'DEMO DESKTOP'} · 09:41</span></div>
  <div className="dm-window" key={current.id}><div className="dm-window-bar"><span><i/><i/><i/></span><strong>{zh?current.zh:current.en}</strong><span>⌘</span></div><div className="dm-window-content"><div className={`dm-app-preview dm-app-${current.color}`}><AppIcon id={current.id}/></div><div><p className="dm-kicker">{zh?'当前应用':'ACTIVE APPLICATION'}</p><h3>{zh?current.zh:current.en}</h3><ul>{content.map(item=><li key={item}>{item}</li>)}</ul></div></div></div>
  <div className="dm-dock-space"><div ref={dock} className="dm-dock" onPointerMove={event=>{if(event.pointerType==='touch'||paused)return;measure();setTouch(false);setFocus(null);setPointer(event.clientX)}} onPointerLeave={()=>{if(!paused)setPointer(null)}}>
   {apps.map((app,i)=><div className="dm-cell" key={app.id}><button type="button" className={`dm-icon dm-app-${app.color}`} aria-label={zh?app.zh:app.en} aria-pressed={chosen===i} style={{'--dm-scale':scales[i]} as CSSProperties} onFocus={()=>{measure();setFocus(i)}} onBlur={()=>setFocus(null)} onPointerDown={e=>{measure();if(e.pointerType==='touch'){setTouch(true);setPointer(null)}}} onClick={()=>{measure();setChosen(i)}}><AppIcon id={app.id}/></button>{labels&&<span className="dm-label">{zh?app.zh:app.en}</span>}<span className="dm-dot" data-selected={chosen===i}/></div>)}
  </div><span>{zh?'移动鼠标 / 触摸选择 / Tab 键聚焦':'Pointer / touch / Tab focus'}</span></div>
 </section><div className="dm-foot"><span>{zh?'图标只变换尺寸，槽位与 Dock 外框不移动。':'Only icons transform; slot positions and the Dock frame remain stable.'}</span><span>{zh?'当前应用：':'Active: '}{zh?current.zh:current.en}</span></div></div>
}
