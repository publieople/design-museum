import {useEffect,useRef,useState,type CSSProperties} from 'react'
import type {ControlValues} from '../data/types'
import {useLocale} from '../i18n'
import './masonry.css'
const clamp=(n:number,min:number,max:number)=>Math.min(max,Math.max(min,n))
const exhibits=[
 {zh:'城市的横截面',en:'A section of the city',category:'ARCHITECTURE',shape:1.55,palette:'stone',kind:0},
 {zh:'光与曲面',en:'Light and curve',category:'OBJECT',shape:1.03,palette:'sand',kind:1},
 {zh:'潮汐线',en:'The tidal line',category:'LANDSCAPE',shape:1.27,palette:'sea',kind:2},
 {zh:'三种材料',en:'Three materials',category:'TEXTURE',shape:1.64,palette:'rose',kind:3},
 {zh:'窗外的山',en:'Mountains outside',category:'LANDSCAPE',shape:.96,palette:'moss',kind:2},
 {zh:'弧线练习',en:'A study of arcs',category:'FORM',shape:1.14,palette:'violet',kind:1},
 {zh:'展厅朝向',en:'Gallery orientation',category:'ARCHITECTURE',shape:1.58,palette:'cream',kind:0},
 {zh:'晚霞的色阶',en:'Dusk gradients',category:'COLOUR',shape:1.05,palette:'ochre',kind:3},
 {zh:'河流的图谱',en:'Atlas of rivers',category:'GRAPHIC',shape:1.36,palette:'night',kind:2},
 {zh:'用纸的方式',en:'Ways of folding',category:'OBJECT',shape:1.12,palette:'moss',kind:1},
 {zh:'光影之间',en:'Between light and shade',category:'ARCHITECTURE',shape:1.42,palette:'sea',kind:0},
 {zh:'安静的颜色',en:'Quiet colours',category:'COLOUR',shape:.92,palette:'sand',kind:3},
] as const
function Art({i}:{i:number}){
 const a=exhibits[i], kind=a.kind
 return <svg className={`mw-art mw-art-${a.palette}`} viewBox="0 0 540 450" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <rect width="540" height="450" fill="var(--mw-bg)"/><circle cx={i%2?155:380} cy="108" r="78" fill="var(--mw-light)" opacity=".68"/>
  {kind===0?<><path d="M-40 393 282 78 560 229V480H-40Z" fill="var(--mw-mid)"/><path d="M57 444V182L282 80V450Z" fill="var(--mw-light)"/><path d="M282 80 480 199V452H282Z" fill="var(--mw-shadow)"/>
    <g fill="var(--mw-shadow)">{Array.from({length:9},(_,n)=><path key={n} d={`M${75+n*22} ${177-n*10}l13 -6V${427-n*3}h-13Z`}/>)}</g><g stroke="var(--mw-light)" opacity=".45" strokeWidth="2">{Array.from({length:10},(_,n)=><path key={n} d={`M282 ${135+n*32} 480 ${245+n*17}`}/>)}</g><path d="M0 436 540 395V450H0Z" fill="var(--mw-dark)"/></>:kind===1?<><ellipse cx="273" cy="392" rx="190" ry="28" fill="var(--mw-dark)" opacity=".4"/><path d="M107 369V216c0-111 64-151 164-151s160 68 160 173v131h-72V225c0-67-34-92-88-92s-92 38-92 92v144Z" fill="var(--mw-mid)"/>{Array.from({length:14},(_,n)=><path key={n} d={`M${115+n*4} 367V220q0 -${145-n*5} ${156-n*4} -${145-n*5}t${156-n*4} ${162-n*6}v143`} stroke="var(--mw-light)" strokeWidth="1.5" fill="none" opacity=".7"/>)}</>:kind===2?<><path d="M0 237 100 147 186 222 270 111 399 253 470 139 560 218V450H0Z" fill="var(--mw-mid)"/><path d="M0 292 100 214 216 293 360 242 540 295V450H0Z" fill="var(--mw-shadow)"/><path d="M0 323Q180 294 360 335T540 322V450H0Z" fill="var(--mw-light)" opacity=".75"/><g stroke="var(--mw-dark)" strokeWidth="1.4" opacity=".38">{Array.from({length:11},(_,n)=><path key={n} d={`M${24+n*13} ${344+n*9}h${460-n*19}`}/>)}</g></>:<>{Array.from({length:6},(_,n)=><g key={n} transform={`translate(${n*19} ${-n*23})`}><path d="M74 276 246 214 406 277 245 338Z" fill={n%2?'var(--mw-mid)':'var(--mw-light)'}/><path d="M74 276 245 338 406 277v24L245 362 74 300Z" fill="var(--mw-shadow)"/></g>)}<path d="M80 399h380" stroke="var(--mw-dark)" strokeWidth="2" opacity=".64"/></>}
  <g fill="none" stroke="var(--mw-light)" strokeWidth="1" opacity=".65"><path d="M22 41V22h19M499 22h19v19M22 409v19h19M518 409v19h-19"/></g>
 </svg>
}
export default function MasonryLive({values={},onChange}:{values?:ControlValues;onChange?:(id:string,value:number|string|boolean)=>void}={}){
 const zh=useLocale()==='zh'
 const [localMode,setLocalMode]=useState('masonry')
 const [maxColumns,setMaxColumns]=useState(4)
 const [selected,setSelected]=useState<number|null>(null)
 const [filter,setFilter]=useState<'all'|'architecture'|'landscape'|'object'>('all')
 const modal=useRef<HTMLDialogElement>(null)
 const returnFocus=useRef<HTMLElement|null>(null)
 const wall=useRef<HTMLDivElement>(null)
 const requested=Math.round(clamp(Number(values.columns??3),2,4))
 const columns=Math.min(maxColumns,requested)
 const gap=clamp(Number(values.gap??10),0,20)
 const base=clamp(Number(values.base??64),44,120)
 const mode=String(values.mode??localMode)
 useEffect(()=>{
  const el=wall.current
  if(!el)return
  const measure=()=>setMaxColumns(el.clientWidth<510?2:el.clientWidth<820?3:4)
  measure()
  const obs=new ResizeObserver(measure);obs.observe(el)
  return()=>obs.disconnect()
 },[])
 useEffect(()=>{if(selected!==null&&!modal.current?.open){modal.current?.showModal()}},[selected])
 const close=()=>{modal.current?.close();setSelected(null);returnFocus.current?.focus()}
 return <div className="mw-live"><header className="mw-head"><div><p className="mw-kicker">L-03 / {zh?'灵感档案':'INSPIRATION ARCHIVE'}</p><h2>{zh?'把不规则，排得井然':'An order for irregular things'}</h2><p>{zh?'浏览不同高度的设计图像，切换瀑布流和普通网格，观察空间如何重新排列。':'Browse design imagery of different heights. Switch between masonry and a regular grid to see the reflow.'}</p></div><div className="mw-tools"><div className="mw-segment" role="group" aria-label={zh?'布局方式':'Layout mode'}>{(['masonry','grid'] as const).map(m=><button type="button" aria-pressed={m===mode} key={m} onClick={()=>{setLocalMode(m);onChange?.('mode',m)}}>{m==='masonry'?(zh?'瀑布流':'Masonry'):(zh?'普通网格':'Grid')}</button>)}</div><span>{columns}{zh?' 列':' cols'} · {gap}px</span></div></header>
  <div className="mw-filter"><div><p className="mw-kicker">STUDIO COLLECTION / 012</p><h3>{zh?'精选灵感':'Selected inspiration'}</h3></div><div className="mw-filter-tabs" role="group" aria-label={zh?'作品分类':'Collection filters'}>{(['all','architecture','landscape','object'] as const).map(key=><button type="button" key={key} aria-pressed={filter===key} onClick={()=>setFilter(key)}>{key==='all'?(zh?'全部':'All'):key==='architecture'?(zh?'建筑':'Architecture'):key==='landscape'?(zh?'风景':'Landscape'):(zh?'物件':'Objects')}</button>)}</div></div>
  <div ref={wall} className="mw-wall" data-mode={mode} style={{'--mw-cols':columns,'--mw-gap':`${gap}px`,'--mw-base':`${base*2.7}px`} as CSSProperties}>
    {exhibits.map((a,i)=>({a,i})).filter(({a})=>filter==='all'||a.category.toLowerCase()===filter).map(({a,i})=><article className="mw-card" key={i} style={{'--mw-ratio':a.shape} as CSSProperties}><button type="button" onClick={e=>{returnFocus.current=e.currentTarget;setSelected(i)}}><div className="mw-picture"><Art i={i}/><span>0{String(i+1).padStart(2,'0')}</span></div><div className="mw-caption"><span>{zh?a.zh:a.en}</span><small>{a.category}</small></div></button></article>)}
  </div><div className="mw-footer"><span>{mode==='masonry'?(zh?'按列填充 · 保留作品原始高度':'Columns fill vertically · individual heights remain'):(zh?'按行对齐 · 统一画面高度':'Aligned rows · uniform image height')}</span><span>{base}px · {zh?'键盘顺序沿阅读列':'Keyboard order follows reading columns'}</span></div>
  <dialog className="mw-dialog" ref={modal} onCancel={()=>{setSelected(null);returnFocus.current?.focus()}} onClose={()=>{setSelected(null);returnFocus.current?.focus()}}>{selected!==null&&<><button type="button" onClick={close} aria-label={zh?'关闭作品':'Close artwork'}>×</button><div className="mw-detail-art"><Art i={selected}/></div><div className="mw-detail"><span className="mw-kicker">{exhibits[selected].category} / 0{String(selected+1).padStart(2,'0')}</span><h3>{zh?exhibits[selected].zh:exhibits[selected].en}</h3></div></>}</dialog>
 </div>
}
