import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type KeyboardEvent, type MouseEvent } from 'react'
import type { LiveDemoProps } from '../livedemos/registry'
import { useLocale } from '../i18n'
import { pick } from '../i18n/pick'
import { usePrefersReducedMotion } from '../lib/motion'
import './press-feedback.css'

const T={
  eyebrow:{zh:'反馈实验 / 专注计时器',en:'FEEDBACK STUDY / FOCUS TIMER'},
  title:{zh:'手指按下去，界面该有回音',en:'A press deserves a response.'},
  intro:{zh:'长按两台计时器的按钮，观察按下、保持、松手。移出按钮再松手可取消；键盘空格和回车同样可操作。',en:'Press and hold the buttons on the two timers. Observe down, hold and release. Release outside to cancel; Space and Enter work too.'},
  normal:{zh:'无缩放反馈',en:'No scale feedback'}, feedback:{zh:'按压反馈',en:'Press feedback'},
  timer:{zh:'开始一段专注时间',en:'Start a focus session'}, session:{zh:'专注计时',en:'Focus timer'},
  start:{zh:'开始专注',en:'Start focus'}, stop:{zh:'结束专注',en:'End focus'}, running:{zh:'专注进行中',en:'Focus in progress'}, ready:{zh:'准备就绪',en:'Ready'},
  held:{zh:'按下 · 保持中',en:'Pressed / holding'}, idle:{zh:'等待按压',en:'Waiting for press'}, released:{zh:'松手 · 已触发',en:'Released / activated'}, canceled:{zh:'已取消 · 未触发',en:'Canceled / not activated'}, count:{zh:'已触发次数',en:'Activations'}, actual:{zh:'当前缩放',en:'Current scale'},
  target:{zh:'按下缩放',en:'Press scale'}, timing:{zh:'过渡时长',en:'Transition duration'}, rebound:{zh:'松开回弹',en:'Release spring'}, on:{zh:'开',en:'On'}, off:{zh:'关',en:'Off'},
  reduced:{zh:'减少动态效果：保留状态与触发反馈，不执行缩放。',en:'Reduced motion: states and activation remain, without scaling.'},
  note:{zh:'按下立即产生视觉反馈，松手才确认动作。取消不会触发操作；反馈不能取代焦点和按钮语义。',en:'Press down for immediate visual feedback; only release confirms the action. Cancellation activates nothing. Feedback does not replace focus or button semantics.'},
} as const
type State='idle'|'held'|'released'|'canceled'
function Phone({feedback,scale,duration,spring,reduced}:{feedback:boolean;scale:number;duration:number;spring:boolean;reduced:boolean}){
  const locale=useLocale()
  const [held,setHeld]=useState(false),[status,setStatus]=useState<State>('idle'),[running,setRunning]=useState(false),[count,setCount]=useState(0)
  const [seconds,setSeconds]=useState(25*60)
  useEffect(()=>{if(!running)return; const id=window.setInterval(()=>setSeconds(v=>Math.max(0,v-1)),1000);return ()=>window.clearInterval(id)},[running])
  const pointer=useRef<number|null>(null),keyboard=useRef<string|null>(null)
  const activate=()=>{setCount(n=>n+1);setRunning(v=>!v);setStatus('released')}
  const begin=()=>{setHeld(true);setStatus('held')}
  const cancel=()=>{pointer.current=null;keyboard.current=null;setHeld(false);setStatus('canceled')}
  const down=(e:PointerEvent<HTMLButtonElement>)=>{
    if(e.button!==0||pointer.current!==null||keyboard.current!==null)return
    pointer.current=e.pointerId;begin();e.currentTarget.setPointerCapture(e.pointerId)
  }
  const up=(e:PointerEvent<HTMLButtonElement>)=>{
    if(pointer.current!==e.pointerId)return
    const rect=e.currentTarget.getBoundingClientRect()
    const inside=e.clientX>=rect.left&&e.clientX<=rect.right&&e.clientY>=rect.top&&e.clientY<=rect.bottom
    pointer.current=null;setHeld(false)
    if(inside)activate();else setStatus('canceled')
  }
  const keydown=(e:KeyboardEvent<HTMLButtonElement>)=>{
    if(e.key!==' '&&e.key!=='Enter')return
    e.preventDefault()
    if(e.repeat||keyboard.current!==null||pointer.current!==null)return
    keyboard.current=e.key;begin()
  }
  const keyup=(e:KeyboardEvent<HTMLButtonElement>)=>{
    if(e.key!==' '&&e.key!=='Enter')return
    e.preventDefault()
    if(keyboard.current!==e.key)return
    keyboard.current=null;setHeld(false);activate()
  }
  const click=(e:MouseEvent<HTMLButtonElement>)=>{if(e.detail===0&&pointer.current===null&&keyboard.current===null){activate()}}
  const actual=held&&feedback&&!reduced?scale:1
  const style={'--pf-scale':actual,'--pf-duration':`${reduced?0:duration}ms`,'--pf-ease':!held&&spring?'cubic-bezier(.34,1.56,.64,1)':'cubic-bezier(.22,1,.36,1)'} as CSSProperties
  return <article className="pf-comparison" data-feedback={feedback?'true':'false'}>
    <div className="pf-comparison-head"><span>{feedback?'B':'A'} / FOCUS</span><h3>{pick(feedback?T.feedback:T.normal,locale)}</h3></div>
    <div className="pf-phone">
      <div className="pf-top"><span>9:41</span><span>◉ ▰</span></div>
      <div className="pf-app"><span className="pf-app-label"><i/> {pick(T.session,locale)}</span>
        <div className="pf-clock" style={{'--pf-clock-progress': `${seconds/1500*100}%`} as CSSProperties}><div className="pf-clock-ring"><span aria-hidden="true">✳</span><b>{String(Math.floor(seconds/60)).padStart(2,'0')}:{String(seconds%60).padStart(2,'0')}</b><span>{pick(running?T.running:T.ready,locale)}</span></div></div>
        <p className="pf-prompt">{pick(T.timer,locale)}</p>
        <button type="button" className="pf-target" style={style} data-held={held?'true':'false'} onPointerDown={down} onPointerUp={up} onPointerCancel={cancel} onLostPointerCapture={()=>{if(pointer.current!==null)cancel()}} onKeyDown={keydown} onKeyUp={keyup} onBlur={()=>{if(keyboard.current!==null)cancel()}} onClick={click}><span>{running?'■':'▶'}</span>{pick(running?T.stop:T.start,locale)}</button>
        <div className="pf-home-indicator" aria-hidden="true"/>
      </div>
    </div>
    <div className="pf-status"><p aria-live="polite" data-testid="press-state"><i/>{pick(T[status],locale)}</p><div><span>{pick(T.actual,locale)} <b data-testid="press-scale">{actual.toFixed(2)}×</b></span><span>{pick(T.count,locale)} <b data-testid="press-count">{count}</b></span></div></div>
    <div className="pf-curve" aria-hidden="true"><svg viewBox="0 0 300 40" preserveAspectRatio="none"><path d="M0 10H300" stroke="var(--line-strong)" strokeDasharray="3 5"/><path d={feedback&&!reduced?`M0 10H50Q64 10 80 ${10+(1-scale)*170}H210Q235 ${10+(1-scale)*170} 250 10H300`:'M0 10H300'} fill="none" stroke="var(--accent)" strokeWidth="2"/></svg></div>
  </article>
}
export default function PressWorkbench({values,replayKey=0}:LiveDemoProps){
  const locale=useLocale(),reduced=usePrefersReducedMotion()
  const scale=Number(values?.scale??.96),duration=Number(values?.duration??110),spring=values?.spring!==false
  return <section className="pf-experience"><header className="pf-header"><div><p className="pf-kicker">F–02 / {pick(T.eyebrow,locale)}</p><h2>{pick(T.title,locale)}</h2><p>{pick(T.intro,locale)}</p></div><div className="pf-spec"><span>{pick(T.target,locale)}<b>{scale.toFixed(2)}×</b></span><span>{pick(T.timing,locale)}<b>{duration}ms</b></span><span>{pick(T.rebound,locale)}<b>{pick(spring?T.on:T.off,locale)}</b></span></div></header>
    {reduced&&<p className="pf-note">{pick(T.reduced,locale)}</p>}
    <div className="pf-pair" key={replayKey}><Phone feedback={false} scale={scale} duration={duration} spring={spring} reduced={reduced}/><Phone feedback scale={scale} duration={duration} spring={spring} reduced={reduced}/></div>
    <p className="pf-note">{pick(T.note,locale)}</p>
  </section>
}
