import { useEffect, useRef, useState } from 'react'
import type { LiveDemoProps } from '../livedemos/registry'
import { useLocale } from '../i18n'
import { pick } from '../i18n/pick'
import './optimistic-ui.css'

const T = {
  eyebrow:{zh:'反馈实验 / 灵感收藏夹',en:'FEEDBACK STUDY / SAVED INSPIRATION'},
  title:{zh:'先呈现结果，还是先等回应？',en:'Show the result, or wait for the response?'},
  intro:{zh:'同一组收藏，两种更新策略。点击同步操作，观察延迟、失败回滚与撤销的区别。所有请求均为本地模拟。',en:'The same collection, two update strategies. Trigger both sides together, observe latency, rollback, and undo. All requests are simulated locally.'},
  optimistic:{zh:'乐观更新',en:'Optimistic'}, pessimistic:{zh:'等待确认',en:'Wait for confirmation'},
  optimisticNote:{zh:'立即改变显示，失败后回滚',en:'Update immediately, roll back on failure'},
  pessimisticNote:{zh:'先等待服务器，成功才改变显示',en:'Wait for response, then update on success'},
  sync:{zh:'同时切换第一项',en:'Toggle first item on both'},
  latency:{zh:'模拟延迟',en:'Simulated latency'},failure:{zh:'失败概率',en:'Failure chance'},
  local:{zh:'仅本地模拟 · 不发送网络请求',en:'Local simulation / no network requests'},
  saved:{zh:'已收藏',en:'Saved'},unsaved:{zh:'未收藏',en:'Not saved'},
  pending:{zh:'发送中…',en:'Sending…'},success:{zh:'服务器已确认',en:'Confirmed by server'},
  failed:{zh:'请求失败 · 已回滚',en:'Request failed / rolled back'},
  unchanged:{zh:'请求失败 · 状态未变',en:'Request failed / unchanged'},
  cancelled:{zh:'已撤销请求',en:'Request undone'},
  undo:{zh:'撤销',en:'Undo'},retry:{zh:'重试',en:'Retry'},
  stored:{zh:'确认状态',en:'Confirmed state'},visible:{zh:'显示状态',en:'Visible state'},
  count:{zh:'件收藏',en:'saved items'},
  note:{zh:'两侧的收藏状态相互独立。同步按钮使用同一次随机结果与相同延迟；失败时，乐观侧恢复此前已确认的数据。发送中撤销会取消本地模拟请求，成功后的撤销则是一条新的模拟反向请求。',en:'Each collection is independent. The paired action uses the same sampled outcome and latency. On failure, the optimistic side restores the last confirmed value. Undo cancels a pending simulation; after confirmation it becomes a new simulated reverse request.'},
} as const
const ITEMS=[
  {title:{zh:'海边的日出',en:'Coastal sunrise'},tag:{zh:'海报 · 色彩研究',en:'Poster / color study'},kind:0},
  {title:{zh:'几何建筑档案',en:'Geometric archive'},tag:{zh:'建筑 · 形状',en:'Architecture / form'},kind:1},
  {title:{zh:'茶室的一角',en:'Tea room corner'},tag:{zh:'室内 · 材质',en:'Interior / material'},kind:2},
  {title:{zh:'远山与折线',en:'Ridges and lines'},tag:{zh:'插画 · 空间',en:'Illustration / space'},kind:3},
] as const
type Status='idle'|'pending'|'success'|'failed'|'unchanged'|'cancelled'
type ItemState={committed:boolean;visible:boolean;status:Status;target:boolean}
type Sides=[ItemState[],ItemState[]]
const initial=():Sides=>[0,1].map(()=>ITEMS.map((_,i)=>({committed:i===2,visible:i===2,status:'idle' as Status,target:i===2}))) as Sides
function Cover({kind}:{kind:number}){
  return <svg viewBox="0 0 108 76" aria-hidden="true">
    {kind===0&&<><rect width="108" height="76" fill="#eaca9e"/><circle cx="77" cy="23" r="18" fill="#c87e56"/><path d="M0 43 24 30l24 14 26-9 34 10v31H0z" fill="#789b90"/><path d="M0 56q20-9 39 0t38 0 31 0v20H0Z" fill="#466b69"/><path d="M0 64q20-6 39 0t38 0 31 0" stroke="#b9c6ae" fill="none"/></>}
    {kind===1&&<><rect width="108" height="76" fill="#ccd8d1"/><path d="M20 70V25l34-18 34 18v45Z" fill="#6c8888"/><path d="M54 7v63H20V25z" fill="#9fbbb0"/><path d="M31 32h13v12H31zm0 22h13v12H31zm35-22h12v12H66zm0 22h12v12H66z" fill="#e8e0c4"/><path d="M17 70h74" stroke="#4a6967" strokeWidth="2"/></>}
    {kind===2&&<><rect width="108" height="76" fill="#e8d6b8"/><rect x="64" y="5" width="35" height="50" fill="#bed1b3"/><path d="M82 5v50M64 26h35" stroke="#87745d" fill="none"/><path d="M14 58h78v8H14zM21 66v10m64-10v10" stroke="#94764f" strokeWidth="4" fill="#94764f"/><path d="M38 49h18v9H38zm18 0q12 4 0 8" fill="#b56c52" stroke="#b56c52"/><path d="M27 56v-31m0 0q-14-12-11 2m11 0q11-13 12 0" stroke="#557b56" strokeWidth="2" fill="none"/></>}
    {kind===3&&<><rect width="108" height="76" fill="#d6dce2"/><path d="M0 59 33 14l23 30 22-19 30 34v17H0Z" fill="#658098"/><path d="M33 14 26 29l11-4 6 11 13 8-12 13L0 59zM78 25 69 37l12-5 27 27H59z" fill="#e6e5d8"/><circle cx="89" cy="13" r="8" fill="#deb47c"/></>}
  </svg>
}

export default function OptimisticWorkbench(props:LiveDemoProps){
  return <OptimisticCollection key={props.replayKey??0} {...props}/>
}

function OptimisticCollection({values}:LiveDemoProps){
  const locale=useLocale()
  const latency=Number(values?.latency??1200), failure=Number(values?.failureRate??30), firstOptimistic=values?.optimistic!==false
  const [sides,setSides]=useState<Sides>(initial)
  const current=useRef<Sides>(sides)
  const timers=useRef(new Map<string,number>())
  const setItem=(side:number,index:number,change:(item:ItemState)=>ItemState)=>{
    const next=current.current.map((items,s)=>s===side?items.map((item,i)=>i===index?change(item):item):items) as Sides
    current.current=next;setSides(next)
  }
  const optimisticFor=(side:number)=>side===0?firstOptimistic:!firstOptimistic
  const start=(side:number,index:number,outcome?:boolean)=>{
    const id=`${side}:${index}`, item=current.current[side][index]
    if(item.status==='pending')return
    const target=!item.committed, optimistic=optimisticFor(side), failed=outcome??Math.random()<failure/100
    setItem(side,index,old=>({...old,target,visible:optimistic?target:old.committed,status:'pending'}))
    const timer=window.setTimeout(()=>{
      timers.current.delete(id)
      setItem(side,index,old=>failed?{...old,visible:old.committed,status:optimistic?'failed':'unchanged'}:{...old,committed:target,visible:target,status:'success'})
    },latency)
    timers.current.set(id,timer)
  }
  const undo=(side:number,index:number)=>{
    const item=current.current[side][index],id=`${side}:${index}`
    if(item.status==='pending'){
      const timer=timers.current.get(id)
      if(timer!==undefined)window.clearTimeout(timer)
      timers.current.delete(id)
      setItem(side,index,old=>({...old,visible:old.committed,target:old.committed,status:'cancelled'}))
    } else if(item.status==='success')start(side,index)
  }
  const sync=()=>{
    const failed=Math.random()<failure/100
    start(0,0,failed);start(1,0,failed)
  }
  useEffect(()=>{
    const active=timers.current
    return ()=>{active.forEach(timer=>window.clearTimeout(timer));active.clear()}
  },[])
  const busy=sides.some(side=>side[0].status==='pending')
  return <section className="op-experience">
    <header className="op-header"><div><p className="op-kicker">F–05 / {pick(T.eyebrow,locale)}</p><h2>{pick(T.title,locale)}</h2><p>{pick(T.intro,locale)}</p></div><div className="op-controls"><div><span>{pick(T.latency,locale)} <b>{latency}ms</b></span><span>{pick(T.failure,locale)} <b>{failure}%</b></span></div><button type="button" disabled={busy} onClick={sync}>↔ {pick(T.sync,locale)}</button></div></header>
    <div className="op-comparison">
      {sides.map((items,side)=>{
        const optimistic=optimisticFor(side)
        return <article key={side} className="op-collection" data-optimistic={optimistic?'true':'false'}>
          <header><div><span>{side===0?'A':'B'} / COLLECTION</span><h3>{pick(optimistic?T.optimistic:T.pessimistic,locale)}</h3><p>{pick(optimistic?T.optimisticNote:T.pessimisticNote,locale)}</p></div><div className="op-saved"><b>{items.filter(item=>item.visible).length}</b><span>{pick(T.count,locale)}</span></div></header>
          <div className="op-list">
            {items.map((item,index)=><div className="op-row" key={index} data-status={item.status}>
              <div className="op-cover"><Cover kind={ITEMS[index].kind}/></div>
              <div className="op-info"><b>{pick(ITEMS[index].title,locale)}</b><small>{pick(ITEMS[index].tag,locale)}</small><div className="op-state-read"><span>{pick(T.visible,locale)}: {item.visible?'♥':'♡'}</span><span>{pick(T.stored,locale)}: {item.committed?'♥':'♡'}</span></div>
                {item.status!=='idle'&&<p className="op-message" aria-live="polite">{pick(T[item.status],locale)}</p>}
              </div>
              <div className="op-actions">
                <button type="button" className="op-heart" aria-pressed={item.visible} aria-label={pick(item.visible?T.saved:T.unsaved,locale)+ ' · '+pick(ITEMS[index].title,locale)} disabled={item.status==='pending'} onClick={()=>start(side,index)}>{item.visible?'♥':'♡'}</button>
                {(item.status==='success'||item.status==='pending')&&<button type="button" className="op-secondary" onClick={()=>undo(side,index)}>{pick(T.undo,locale)}</button>}
                {(item.status==='failed'||item.status==='unchanged')&&<button type="button" className="op-secondary" onClick={()=>start(side,index)}>{pick(T.retry,locale)}</button>}
              </div>
            </div>)}
          </div>
        </article>
      })}
    </div>
    <p className="op-note"><b>{pick(T.local,locale)}</b> · {pick(T.note,locale)}</p>
  </section>
}
