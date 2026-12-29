import { useState, type CSSProperties } from 'react'
import type { LiveDemoProps } from '../livedemos/registry'
import { useLocale } from '../i18n'
import { pick } from '../i18n/pick'
import { usePrefersReducedMotion } from '../lib/motion'
import './stagger.css'

const T={
  eyebrow:{zh:'动效实验 / 物件商店',en:'MOTION STUDY / OBJECT SHOP'},
  title:{zh:'同一批物件，两种出场顺序',en:'Same objects, two entrances.'},
  intro:{zh:'点击重播，两组商品从同一个时间点开始。左侧齐步出现，右侧逐件入场。',en:'Replay both product lists from the same moment. Everything enters together on the left; each item follows the previous one on the right.'},
  replay:{zh:'重播对照',en:'Replay both'},
  slow:{zh:'慢放 3×',en:'3× slower'},
  count:{zh:'商品数量',en:'Item count'},
  simultaneous:{zh:'同时进入',en:'Simultaneous entrance'},
  staggered:{zh:'交错进场',en:'Staggered entrance'},
  total:{zh:'总时长',en:'Total time'},
  interval:{zh:'项间隔',en:'Interval'},
  moment:{zh:'开始',en:'Starts'},
  reduced:{zh:'减少动态：展示顺序与时间，不播放位移动画。',en:'Reduced motion: shows sequence and timing without playing movement.'},
  note:{zh:'交错只改变每项开始的时刻，不改变单项时长与缓动。调到 0ms，两种进场完全相同。',en:'Stagger changes when each item starts, not its own duration or easing. At 0ms, the two entrances are identical.'},
} as const
const ITEMS=[
  {name:{zh:'环形陶杯',en:'Ring cup'},price:'¥128',kind:'cup',color:'#bd8069',bg:'#ead8c1'},
  {name:{zh:'折线花器',en:'Fold vase'},price:'¥198',kind:'vase',color:'#718c80',bg:'#d7e0d6'},
  {name:{zh:'侘寂台灯',en:'Quiet lamp'},price:'¥369',kind:'lamp',color:'#bd9561',bg:'#e9dab9'},
  {name:{zh:'月面托盘',en:'Moon tray'},price:'¥98',kind:'tray',color:'#8b8a9a',bg:'#e0dbe3'},
  {name:{zh:'浮石香插',en:'Pebble holder'},price:'¥88',kind:'stone',color:'#8e9a74',bg:'#e3e7cc'},
  {name:{zh:'方格靠垫',en:'Grid cushion'},price:'¥159',kind:'cushion',color:'#b66c54',bg:'#edcbb4'},
  {name:{zh:'线性书挡',en:'Line bookend'},price:'¥118',kind:'book',color:'#657b91',bg:'#cadbe0'},
  {name:{zh:'弧形时钟',en:'Curve clock'},price:'¥258',kind:'clock',color:'#877459',bg:'#d9cbb8'},
] as const
function ItemArt({item}:{item:typeof ITEMS[number]}){
  return <svg viewBox="0 0 160 110" aria-hidden="true" style={{'--st-color':item.color,'--st-bg':item.bg} as CSSProperties}>
    <rect width="160" height="110" fill="var(--st-bg)"/><ellipse cx="80" cy="94" rx="43" ry="6" fill="#41352f" opacity=".13"/>
    {item.kind==='cup'&&<><path d="M48 29h57v58q0 9-28 9T48 87Z" fill="var(--st-color)"/><ellipse cx="76.5" cy="29" rx="28.5" ry="8" fill="#473c36" opacity=".58"/><ellipse cx="111" cy="57" rx="14" ry="19" fill="none" stroke="var(--st-color)" strokeWidth="10"/><path d="M50 69h53" stroke="#fff" opacity=".22"/></>}
    {item.kind==='vase'&&<><path d="M67 17h25v21l23 19-9 38H54l-10-38 23-19Z" fill="var(--st-color)"/><path d="M67 38 87 64 106 95M44 57 87 64 115 57" stroke="#fff" strokeWidth="2" opacity=".28" fill="none"/><ellipse cx="79.5" cy="17" rx="12.5" ry="3.8" fill="#3d4c45"/></>}
    {item.kind==='lamp'&&<><path d="M39 48 53 14h54l14 34Z" fill="var(--st-color)"/><path d="M80 48v42" stroke="#62513e" strokeWidth="6"/><ellipse cx="80" cy="91" rx="34" ry="6" fill="var(--st-color)"/><path d="M54 48h52" stroke="#fff" opacity=".45" strokeWidth="2"/></>}
    {item.kind==='tray'&&<><ellipse cx="80" cy="61" rx="57" ry="28" fill="var(--st-color)"/><ellipse cx="80" cy="57" rx="50" ry="21" fill="#e9e2e5" opacity=".52"/><circle cx="61" cy="56" r="9" fill="var(--st-color)"/><path d="M103 43q15 11 8 23" fill="none" stroke="#fff" opacity=".5" strokeWidth="2"/></>}
    {item.kind==='stone'&&<><path d="M36 81Q30 58 56 49T100 38 126 62 126 85Q78 102 36 81Z" fill="var(--st-color)"/><path d="m84 62 13-43" stroke="#5d5040" strokeWidth="2.5"/><path d="M97 19q10-12-2-15" stroke="#857c72" fill="none" opacity=".65"/><circle cx="83" cy="63" r="3" fill="#4b5145"/></>}
    {item.kind==='cushion'&&<><rect x="40" y="25" width="80" height="65" rx="13" fill="var(--st-color)"/><g stroke="#fff" opacity=".35" strokeWidth="1.7"><path d="M55 25v65m17-65v65m17-65v65m17-65v65M40 40h80M40 56h80M40 73h80"/></g></>}
    {item.kind==='book'&&<><path d="M43 92H116v-17H89V24H72v51H43Z" fill="var(--st-color)"/><path d="M72 24v51h17" stroke="#fff" opacity=".5" fill="none"/><path d="M48 73h18V36H48z" fill="#e6d3a2"/><path d="M52 41h10m-10 5h10" stroke="#7b6c50"/></>}
    {item.kind==='clock'&&<><circle cx="80" cy="57" r="38" fill="var(--st-color)"/><circle cx="80" cy="57" r="31" fill="#f1ead7"/><path d="M80 36v22l16 8" stroke="#67583e" strokeWidth="3" strokeLinecap="round" fill="none"/><circle cx="80" cy="57" r="3" fill="#67583e"/></>}
  </svg>
}
export default function StaggerWorkbench({values,paused=false,replayKey=0}:LiveDemoProps){
  const locale=useLocale(), reduced=usePrefersReducedMotion()
  const duration=Number(values?.duration??420), interval=Number(values?.stagger??80), distance=Number(values?.distance??16), easing=String(values?.easing??'cubic-bezier(0.22, 1, 0.36, 1)')
  const [run,setRun]=useState(0),[slow,setSlow]=useState(false),[count,setCount]=useState(6)
  const factor=slow?3:1
  const style={'--st-duration':`${duration*factor}ms`,'--st-distance':`${distance}px`,'--st-easing':easing,'--st-play':paused?'paused':'running'} as CSSProperties
  return <section className="st-experience" style={style}>
    <header className="st-header"><div><p className="st-kicker">M–01 / {pick(T.eyebrow,locale)}</p><h2>{pick(T.title,locale)}</h2><p>{pick(T.intro,locale)}</p></div><div className="st-controls"><button type="button" onClick={()=>setRun(n=>n+1)}>↻ {pick(T.replay,locale)}</button><button type="button" aria-pressed={slow} onClick={()=>setSlow(s=>!s)}>{pick(T.slow,locale)}</button><label>{pick(T.count,locale)} <select value={count} onChange={e=>setCount(Number(e.target.value))}>{[4,6,8].map(n=><option key={n} value={n}>{n}</option>)}</select></label></div></header>
    {reduced&&<p className="st-reduced">{pick(T.reduced,locale)}</p>}
    <div className="st-comparison" key={`${replayKey}-${run}`}>
      {[false,true].map(stagger=><article className="st-shop" key={String(stagger)} data-stagger={stagger?'true':'false'}>
        <header><div><span>{stagger?'B':'A'} / OBJECT EDITION</span><h3>{pick(stagger?T.staggered:T.simultaneous,locale)}</h3></div><div><p>{pick(T.total,locale)} <b>{(duration+(stagger?(count-1)*interval:0))*factor}ms</b></p><p>{pick(T.interval,locale)} <b>{stagger?interval*factor:0}ms</b></p></div></header>
        <div className="st-products">
          {ITEMS.slice(0,count).map((item,i)=><div key={item.kind} className={'st-product'+((run>0||replayKey>0)&&!reduced?' st-animate':'')} style={{'--st-delay':`${(stagger?i*interval:0)*factor}ms`} as CSSProperties}>
            <div className="st-art"><ItemArt item={item}/><span>0{i+1}</span></div>
            <div className="st-product-label"><b>{pick(item.name,locale)}</b><span>{item.price}</span></div>
            <small>{pick(T.moment,locale)}: {stagger?i*interval*factor:0}ms</small>
          </div>)}
        </div>
        <div className="st-sequence" aria-hidden="true">{ITEMS.slice(0,count).map((_,i)=><div key={i}><span>{i+1}</span><i style={{marginLeft:`${(stagger?i*interval:0)/Math.max(1,duration+(count-1)*interval)*100}%`,width:`${duration/Math.max(1,duration+(count-1)*interval)*100}%`}}/></div>)}</div>
      </article>)}
    </div>
    <p className="st-note">{pick(T.note,locale)}</p>
  </section>
}
