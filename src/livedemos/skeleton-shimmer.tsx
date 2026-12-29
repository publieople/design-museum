import {useEffect,useState,type CSSProperties} from 'react'
import type {ControlValues} from '../data/types'
import {useLocale} from '../i18n'
import {usePrefersReducedMotion} from '../lib/motion'
import './skeleton-shimmer.css'

const feed=[
 {zh:'晨光中的陶器',en:'Ceramics in morning light',noteZh:'工作室观察 · 材料研究',noteEn:'Studio notes · Material study',color:'ochre'},
 {zh:'折叠纸的轮廓',en:'Contours in folded paper',noteZh:'形态实验 · 纸艺',noteEn:'Form study · Paper',color:'blue'},
 {zh:'玻璃里的时间',en:'Time held in glass',noteZh:'展览记录 · 光线',noteEn:'Exhibition · Light',color:'green'},
 {zh:'岩石的切片',en:'A slice of stone',noteZh:'自然纹理 · 采集',noteEn:'Natural textures · Archive',color:'rose'},
 {zh:'织物的节奏',en:'The rhythm of textiles',noteZh:'工艺研究 · 纹理',noteEn:'Craft study · Texture',color:'violet'},
 {zh:'无声的结构',en:'A quiet structure',noteZh:'建筑观察 · 空间',noteEn:'Architecture · Space',color:'sand'},
] as const
function Artwork({i}:{i:number}){return <svg viewBox="0 0 520 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={`sk-art sk-art-${feed[i].color}`}><rect width="520" height="300" fill="var(--sk-bg)"/><circle cx={i%2?165:345} cy="86" r="65" fill="var(--sk-light)" opacity=".7"/><path d="M0 253 126 174 273 229 389 149 520 212V300H0Z" fill="var(--sk-shadow)" opacity=".6"/>{i%3===0?<><path d="M172 234v-90c0-65 36-103 91-103s91 38 91 103v90h-44v-92c0-36-15-56-47-56s-47 20-47 56v92Z" fill="var(--sk-tone)"/>{Array.from({length:9},(_,n)=><path key={n} d={`M${175+n*4} 233v-90q0 -${97-n*5} ${88-n*4} -${97-n*5}t${88-n*4} ${97-n*5}v90`} stroke="var(--sk-light)" strokeWidth="1" fill="none" opacity=".65"/>)}</>:i%3===1?<>{Array.from({length:8},(_,n)=><path key={n} d={`M${116+n*18} ${235-n*14}Q${230+n*6} ${34+n*8} ${408+n*4} ${127+n*8}Q274 257 ${116+n*18} ${235-n*14}Z`} stroke="var(--sk-light)" strokeWidth="2" fill="var(--sk-tone)" fillOpacity=".1"/>)}</>:<>{[0,1,2,3].map(n=><g key={n} transform={`translate(${n*17} ${-n*24})`}><path d="M128 202 247 152 391 214 267 264Z" fill="var(--sk-tone)"/><path d="m128 202 139 62 124-50v14l-124 51-139-63Z" fill="var(--sk-shadow)"/></g>)}</>}<path d="M18 34V18h16M486 18h16v16M18 266v16h16M502 266v16h-16" stroke="var(--sk-light)" fill="none" opacity=".6"/></svg>}
type State='loading'|'loaded'|'error'
function Feed({state,rows,shimmer,paused,zh,small=false}:{state:State;rows:number;shimmer:boolean;paused:boolean;zh:boolean;small?:boolean}){
 return <div className={`sk-feed ${small?'sk-feed-compact':''}`} data-loading={state==='loading'} data-shimmer={shimmer} data-paused={paused} aria-busy={state==='loading'} aria-label={zh?'案例信息流':'Case study feed'}>
  {feed.map((item,i)=><article key={i} className="sk-card">
   <div className="sk-cover">{state==='loaded'?<Artwork i={i}/>:<div className="sk-placeholder sk-cover-ghost"/>}{state==='loaded'&&<span>0{i+1} / FIELD NOTES</span>}</div>
   <div className="sk-card-info"><div className="sk-avatar">{state==='loaded'?<span>{item.en.charAt(0)}</span>:<div className="sk-placeholder"/>}</div><div className="sk-lines">{Array.from({length:rows},(_,r)=><div key={r} className="sk-line" style={{'--line-width':`${r===0?85:r%2?62:93}%`} as CSSProperties}>{state==='loaded'?<span>{r===0?(zh?item.zh:item.en):r===1?(zh?item.noteZh:item.noteEn):r===2?(zh?'已收录于灵感档案':'Collected in the archive'):''}</span>:<div className="sk-placeholder"/>}</div>)}</div></div>
  </article>)}
 </div>
}
export default function SkeletonShimmerLive({values={},paused=false}:{values?:ControlValues;paused?:boolean}={}){
 const zh=useLocale()==='zh'
 const reduced=usePrefersReducedMotion()
 const [state,setState]=useState<State>('loading')
 const [mode,setMode]=useState<'shimmer'|'static'|'compare'>('shimmer')
 const [lag,setLag]=useState(4500)
 const [failure,setFailure]=useState(false)
 const [attempt,setAttempt]=useState(0)
 const duration=Math.min(2600,Math.max(800,Number(values.duration??1400)))
 const highlight=Math.min(60,Math.max(10,Number(values.highlight??32)))
 const rows=Math.round(Math.min(6,Math.max(2,Number(values.rows??3))))
 useEffect(()=>{if(state!=='loading')return;const timer=window.setTimeout(()=>setState(failure?'error':'loaded'),lag);return()=>clearTimeout(timer)},[state,attempt,lag,failure])
 const reload=(nextFailure=failure)=>{setFailure(nextFailure);setState('loading');setAttempt(v=>v+1)}
 return <div className="sk-live" style={{'--sk-duration':`${duration}ms`,'--sk-highlight':`${highlight}%`,'--sk-rows':rows} as CSSProperties}>
  <header className="sk-head"><div><p className="sk-kicker">F-04 / {zh?'信息加载':'LOADING STATES'}</p><h2>{zh?'在内容到来之前':'Before content arrives'}</h2><p>{zh?'模拟慢网络，观察占位和正式内容如何保持完全相同的布局。':'Simulate a slow network. Notice how the placeholder and finished content keep the same layout.'}</p></div><div className="sk-actions"><button type="button" onClick={()=>reload(false)}>{zh?'重新加载':'Reload feed'} ↻</button><button type="button" onClick={()=>reload(true)}>{zh?'模拟失败':'Simulate failure'}</button></div></header>
  <div className="sk-workspace"><div className="sk-feed-head"><div><span className="sk-kicker">ATELIER / {zh?'灵感档案':'INSPIRATION ARCHIVE'}</span><h3>{zh?'材料与光线':'Materials & light'}</h3></div><div className="sk-status" role="status"><i data-state={state}/>{state==='loading'?(zh?'正在获取内容':'Fetching content'):state==='loaded'?(zh?'已加载 6 件作品':'6 works loaded'):(zh?'模拟请求失败':'Simulated request failed')}</div></div>
   <div className="sk-tools"><div className="sk-segment" role="group" aria-label={zh?'加载占位类型':'Loading placeholder type'}>{(['shimmer','static','compare'] as const).map(key=><button key={key} type="button" aria-pressed={mode===key} onClick={()=>setMode(key)}>{key==='shimmer'?(zh?'微光':'Shimmer'):key==='static'?(zh?'普通骨架':'Static'):(zh?'同步对照':'Compare')}</button>)}</div><label>{zh?'模拟网络延迟':'Simulated latency'} <select value={lag} onChange={e=>{setLag(Number(e.currentTarget.value));setAttempt(v=>v+1);setState('loading')}}><option value={1200}>1.2 s</option><option value={4500}>4.5 s</option><option value={6500}>6.5 s</option></select></label><span>{zh?'本地模拟 · 无网络请求':'Local simulation · no network request'}</span></div>
   <div className="sk-body">{mode==='compare'?<div className="sk-compare"><section><h4>A / {zh?'普通骨架':'Static skeleton'}</h4><Feed state={state} rows={rows} shimmer={false} paused={paused} zh={zh} small/></section><section><h4>B / {zh?'微光骨架':'Shimmer skeleton'}</h4><Feed state={state} rows={rows} shimmer={!reduced} paused={paused} zh={zh} small/></section></div>:<Feed state={state} rows={rows} shimmer={mode==='shimmer'&&!reduced} paused={paused} zh={zh}/>}
    {state==='error'&&<div className="sk-error" role="status"><span>!</span><strong>{zh?'加载失败，原布局已保留。':'Loading failed. The original layout is preserved.'}</strong><button type="button" onClick={()=>reload(false)}>{zh?'重试':'Retry'}</button></div>}
   </div>
   <div className="sk-footer"><span>{zh?'同尺寸占位 → 无布局跳动':'Same-size placeholders → no layout jump'}</span><span>{reduced?(zh?'减少动态 · 静态占位':'Reduced motion · static placeholders'):`${duration}ms / ${highlight}% / ${rows} ${zh?'行':'rows'}`}</span></div>
  </div></div>
}
