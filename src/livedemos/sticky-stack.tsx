import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import type { ControlValues } from '../data/types'
import { useLocale } from '../i18n'
import { usePrefersReducedMotion } from '../lib/motion'
import './sticky-stack.css'

const clamp = (n:number, min:number,max:number)=>Math.min(max,Math.max(min,n))
const cards = [
  { zh:'启程',en:'Departure', areaZh:'山脊 · 07:10',areaEn:'RIDGE · 07:10',copyZh:'晨光照亮石径，群山从薄雾中缓缓浮现。',copyEn:'Morning light finds the stone path as the mountains emerge from the mist.', coord:'46° 51′ N' },
  { zh:'穿过森林',en:'Into the forest',areaZh:'松林 · 09:30',areaEn:'FOREST · 09:30',copyZh:'松针、枝叶与交错的光线，构成沉静的绿色空间。', copyEn:'Pines, branches and crossing beams of light create a quiet green room.',coord:'47° 03′ N'},
  { zh:'临水',en:'By the water',areaZh:'湖畔 · 12:20',areaEn:'LAKE · 12:20',copyZh:'水面倒映天空，远处的色彩在光线中慢慢溶解。',copyEn:'The water holds the sky while distant colours dissolve in the light.',coord:'47° 17′ N'},
  { zh:'越过岩谷',en:'Through the canyon',areaZh:'岩谷 · 15:05',areaEn:'CANYON · 15:05',copyZh:'岩层露出一条条纹理，记录风与时间共同留下的印记。',copyEn:'Bands of stone record the marks left by wind and time.',coord:'47° 28′ N'},
  { zh:'等一场日落',en:'Waiting for dusk',areaZh:'旷野 · 18:40',areaEn:'WILDS · 18:40',copyZh:'温暖的余晖在地平线停留，晚风把一天收进了口袋。',copyEn:'The last warm light settles on the horizon, and the day folds away.',coord:'47° 42′ N'},
  { zh:'星下归途',en:'Beneath the stars',areaZh:'夜空 · 21:15',areaEn:'NIGHT · 21:15',copyZh:'山路在星光下延伸。旅途的六个片段，一层层留下。',copyEn:'The trail extends beneath the stars. Six fragments of the journey remain, one on top of another.',coord:'47° 58′ N'},
] as const

function ScenicPoster({ index }: { index:number }) {
  const id=useId()
  const colors=(name:string)=>`url(#${id}-${name})`
  return <svg viewBox="0 0 880 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={`ss-art ss-art-${index}`}>
    <defs><linearGradient id={`${id}-sky`} x1="0" y1="0" x2=".15" y2="1"><stop stopColor="var(--ss-sky)"/><stop offset="1" stopColor="var(--ss-haze)"/></linearGradient><linearGradient id={`${id}-ground`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="var(--ss-mid)"/><stop offset="1" stopColor="var(--ss-dark)"/></linearGradient><pattern id={`${id}-dots`} width="7" height="7" patternUnits="userSpaceOnUse"><path d="M1 2h.8M5 6h.5" stroke="var(--ss-light)" strokeWidth=".5" opacity=".17"/></pattern></defs>
    <rect width="880" height="560" fill={colors('sky')}/>
    <circle cx={index%2===0?635:270} cy={index===5?108:130} r={index===5?31:69} fill="var(--ss-sun)"/>
    {index===1 ? <>
      <path d="M0 346 121 204 270 329 434 180 678 334 880 158V560H0Z" fill="var(--ss-far)"/>
      <path d="M0 436 206 350 406 427 632 366 880 432V560H0Z" fill="var(--ss-mid)"/>
      {Array.from({length:16},(_,n)=>{
        const x=n*64-35,base=525-(n%3)*24,h=160+(n*17)%220
        return <g key={n} fill={n%2===0?'var(--ss-dark)':'var(--ss-near)'}><path d={`M${x} ${base-h}l${h*.15} ${h*.4}h-${h*.08}l${h*.2} ${h*.34}h-${h*.1}l${h*.13} ${h*.26}h-${h*.5}l${h*.13} -${h*.26}h-${h*.1}l${h*.2} -${h*.34}h-${h*.08}Z`}/><path d={`M${x-4} ${base}h8v45h-8Z`}/></g>
      })}
      <path d="M366 560 441 452 465 452 581 560Z" fill="var(--ss-light)" opacity=".42"/>
    </>:index===2 ? <>
      <path d="M0 290 122 258 257 111 367 269 491 180 624 291 754 176 880 292V560H0Z" fill="var(--ss-far)"/>
      <path d="M0 338 160 279 308 317 490 278 689 317 880 276V560H0Z" fill="var(--ss-mid)"/>
      <path d="M0 342Q224 325 440 345T880 340V560H0Z" fill="var(--ss-haze)"/>
      <path d="M0 398 122 435 257 532 367 412 491 490 624 407 754 480 880 405V342H0Z" fill="var(--ss-mid)" opacity=".38"/>
      <g stroke="var(--ss-light)" strokeWidth="2" opacity=".53">{Array.from({length:14},(_,n)=><path key={n} d={`M${130+n*21} ${365+n*12}h${620-n*34}`}/>)}</g>
      <path d="M0 484 206 460 305 502 489 560H0ZM880 467 752 456 619 502 528 560H880Z" fill="var(--ss-dark)"/>
    </>:index===3 ? <>
      <path d="M0 166 178 301 298 229 464 357 574 194 702 267 880 92V560H0Z" fill="var(--ss-far)"/>
      <path d="M0 55H194L244 143 251 260 330 354 218 560H0Z" fill="var(--ss-mid)"/>
      <path d="M880 0H743L689 179 621 240 582 407 705 560H880Z" fill="var(--ss-near)"/>
      <g fill="none" stroke="var(--ss-light)" strokeWidth="2.4" opacity=".48">{Array.from({length:8},(_,n)=><g key={n}><path d={`M0 ${75+n*51} ${185+n*13} ${104+n*50} ${255+n*5} ${178+n*34}`}/><path d={`M880 ${40+n*62} ${740-n*13} ${90+n*56} ${690-n*10} ${169+n*40}`}/></g>)}</g>
      <path d="M0 560 326 411 484 397 582 422 880 560Z" fill="var(--ss-dark)"/>
      <path d="M365 560 455 414 470 409 532 560Z" fill="var(--ss-light)" opacity=".45"/>
    </>:index===4 ? <>
      <path d="M0 340 137 294 266 323 413 267 563 315 734 263 880 318V560H0Z" fill="var(--ss-far)"/>
      <path d="M0 410 139 363 305 409 500 379 678 404 880 345V560H0Z" fill="var(--ss-mid)"/>
      <path d="M0 479Q183 388 337 484T625 457 880 432V560H0Z" fill="var(--ss-dark)"/>
      <g stroke="var(--ss-light)" strokeWidth="1.5" fill="none" opacity=".65">{Array.from({length:30},(_,n)=><path key={n} d={`M${n*31} 560q-16 -${45+(n*13)%65} -4 -${105+(n*11)%70}`}/>)}</g>
    </>:<>
      {index===5&&<g fill="var(--ss-light)" opacity=".85">{Array.from({length:44},(_,n)=><circle key={n} cx={(n*193+51)%860} cy={(n*73+17)%265} r={n%7===0?2:0.8}/>)}</g>}
      <path d="M0 331 141 192 228 247 354 108 444 285 543 222 660 310 755 157 880 269V560H0Z" fill="var(--ss-far)"/>
      <path d="m297 187 57-79 84 165-71-62-31 19Z M716 215l39-58 61 70-47-26-15 18Z" fill="var(--ss-light)" opacity=".8"/>
      <path d="M0 395 145 278 263 358 427 318 583 407 742 298 880 360V560H0Z" fill="var(--ss-mid)"/>
      <path d="M0 447 160 400 323 465 519 411 673 450 880 407V560H0Z" fill={colors('ground')}/>
      <path d="M281 560 440 444 495 437 607 560Z" fill="var(--ss-light)" opacity=".55"/>
      <path d="M0 522 177 501 281 560H0ZM880 483 695 486 598 560H880Z" fill="var(--ss-dark)"/>
    </>}
    <rect width="880" height="560" fill={colors('dots')}/>
    <g fill="none" stroke="var(--ss-light)" strokeWidth="1" opacity=".55"><path d="M30 43V30h13M837 30h13v13M30 517v13h13M850 517v13h-13"/></g>
  </svg>
}

export default function StickyStackLive({values={},paused=false}: {values?:ControlValues;paused?:boolean} = {}) {
  const locale=useLocale()
  const zh=locale==='zh'
  const reduced=usePrefersReducedMotion()
  const [flat,setFlat]=useState(false)
  const [active,setActive]=useState(0)
  const [markers,setMarkers]=useState(false)
  const container=useRef<HTMLDivElement>(null)
  const count=Math.round(clamp(Number(values.count??6),3,6))
  const offset=clamp(Number(values.offset??18),0,44)
  const shrink=clamp(Number(values.shrink??5),0,12)
  const radius=clamp(Number(values.radius??14),0,24)
  const visible=cards.slice(0,count)
  useEffect(()=>{
    if (paused) return
    let pending=0
    const sync=()=>{
      pending=0
      const root=container.current
      if(!root)return
      const top=(Number.parseFloat(getComputedStyle(root).getPropertyValue('--experience-toolbar-offset'))||0)+16
      const nodes=[...root.querySelectorAll<HTMLElement>('.ss-sentinel')]
      let reached=0
      nodes.forEach((node,i)=>{if(node.getBoundingClientRect().top<=top+(flat?0:i*offset)+1)reached=i})
      setActive(reached)
    }
    const listen=()=>{if(!pending)pending=requestAnimationFrame(sync)}
    sync()
    window.addEventListener('scroll',listen,{passive:true});window.addEventListener('resize',listen)
    return()=>{window.removeEventListener('scroll',listen);window.removeEventListener('resize',listen);if(pending)cancelAnimationFrame(pending)}
  },[offset,count,flat,paused])
  const jump=(index:number)=>{
    const root=container.current
    if(!root)return
    const sentinel=root.querySelectorAll<HTMLElement>('.ss-sentinel')[index]
    if(!sentinel)return
    const top=(Number.parseFloat(getComputedStyle(root).getPropertyValue('--experience-toolbar-offset'))||0)+16
    window.scrollTo({top:window.scrollY+sentinel.getBoundingClientRect().top-top-(flat?0:index*offset),behavior:'auto'})
  }
  return <div className="ss-live" data-flat={flat} data-reduced={reduced} data-markers={markers} style={{'--ss-offset':`${offset}px`,'--ss-total-peek':`${offset*(count-1)}px`,'--ss-radius':`${radius}px`} as CSSProperties}>
    <header className="ss-head">
      <div><p className="ss-kicker">L-02 / {zh?'旅行手记':'FIELD NOTES'}</p><h2>{zh?'把旅程叠起来':'A journey, in layers'}</h2><p>{zh?'向下滚动，下一张卡片覆盖上一张，旅途的痕迹仍留在顶部。':'Scroll down. The next card covers the last, leaving a trace of the journey at the top.'}</p></div>
      <div className="ss-tools"><div className="ss-segment" role="group" aria-label={zh?'卡片布局':'Card layout'}><button type="button" aria-pressed={!flat} onClick={()=>setFlat(false)}>{zh?'粘性堆叠':'Sticky stack'}</button><button type="button" aria-pressed={flat} onClick={()=>setFlat(true)}>{zh?'普通列表':'Normal list'}</button></div><button type="button" aria-pressed={markers} onClick={()=>setMarkers(!markers)}>{zh?'层级标记':'Layer guides'}</button></div>
    </header>
    <div className="ss-stage">
      <aside className="ss-rail" aria-label={zh?'旅程章节':'Journey chapters'}>
        <div><p className="ss-kicker">CHAPTER / {String(Math.min(active,count-1)+1).padStart(2,'0')}—{String(count).padStart(2,'0')}</p><div className="ss-rail-title">{zh?'一路风景':'A trail of scenes'}</div></div>
        <ol>{visible.map((item,index)=><li key={item.en}><button type="button" onClick={()=>jump(index)} aria-current={Math.min(active,count-1)===index?'step':undefined}><span>{String(index+1).padStart(2,'0')}</span>{zh?item.zh:item.en}</button></li>)}</ol>
        <div className="ss-stats"><span>{offset}px <small>{zh?'露头':'peek'}</small></span><span>{reduced||flat?100:100-shrink}% <small>{zh?'后层缩放':'scale'}</small></span></div>
      </aside>
      <div ref={container} className="ss-cards">
        {visible.map((item,index)=><div key={item.en} className="ss-card-wrap" style={{display:'contents'}}>
          <span className="ss-sentinel" aria-hidden="true" />
          <article className={`ss-card ss-card-${index}`} data-index={index} style={{'--ss-index':index,'--ss-scale':!flat&&!reduced&&index<active?(100-shrink)/100:1} as CSSProperties}>
            <div className="ss-card-inner">
              <div className="ss-card-edge"><span>FIELD NOTES / {String(index+1).padStart(2,'0')}</span><span>{item.coord}</span></div>
              <div className="ss-card-content"><div className="ss-card-copy"><p>{zh?item.areaZh:item.areaEn}</p><h3>{zh?item.zh:item.en}</h3><p>{zh?item.copyZh:item.copyEn}</p><div>{String(index+1).padStart(2,'0')} / {String(count).padStart(2,'0')}</div></div><div className="ss-card-art"><ScenicPoster index={index}/></div></div>
            </div>
            {markers&&<span className="ss-card-guide">TOP {index*offset}px / Z {index+1}</span>}
          </article>
        </div>)}
        {!flat&&<div aria-hidden="true" className="ss-dwell"/>}
      </div>
    </div>
    <div className="ss-end"><span>END / {String(count).padStart(2,'0')}</span><h3>{zh?'这一摞，是旅程留下的记录。':'The stack is a record of the journey.'}</h3><p>{reduced?(zh?'减少动态时保留吸附，取消后层缩放。':'Reduced motion keeps sticky positioning and removes scale.'):(zh?'切换普通列表，同样的内容就不再覆盖。':'Switch to the normal list and the same content no longer overlaps.')}</p><button type="button" onClick={()=>jump(0)}>{zh?'回到第一张 ↑':'Back to the first card ↑'}</button></div>
  </div>
}
