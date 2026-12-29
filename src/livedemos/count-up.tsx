import {useEffect,useRef,useState} from 'react'
import type {ControlValues} from '../data/types'
import {useLocale} from '../i18n'
import {pick} from '../i18n/pick'
import {boolValue,numberValue,stringValue} from '../lib/controls'
import {usePrefersReducedMotion} from '../lib/motion'
import './count-up.css'

const T={
 kicker:{zh:'数据仪表盘 / 动效实验',en:'DATA DASHBOARD / MOTION STUDY'},title:{zh:'数字，不只是结果',en:'Numbers in the making.'},intro:{zh:'观察指标从零走向终值。滚动离开仪表盘再进入，比较只触发一次与每次进入重播。',en:'Watch each metric rise from zero. Leave the dashboard by scrolling, then return to compare a one-time run with replay on re-entry.'},
 synthetic:{zh:'演示数据 · 本地计算',en:'DEMO DATA · LOCAL CALCULATION'},range:{zh:'本期概览',en:'PERIOD OVERVIEW'},visitors:{zh:'到访人数',en:'Visitors'},views:{zh:'页面访问',en:'Page views'},engaged:{zh:'深入访问',en:'Engaged visits'},signups:{zh:'活动报名',en:'Sign-ups'},trend:{zh:'到访趋势 · 演示分布',en:'VISITOR TREND · SAMPLE DISTRIBUTION'},
 once:{zh:'仅首次进入',en:'Once on enter'},repeat:{zh:'再次进入重播',en:'Replay on re-entry'},restart:{zh:'重播指标',en:'Replay metrics'},target:{zh:'目标人数',en:'TARGET VISITORS'},duration:{zh:'动画时长',en:'DURATION'},progress:{zh:'时间进度',en:'TIME PROGRESS'},status:{zh:'滚动测试',en:'SCROLL TEST'},test:{zh:'继续往下，离开仪表盘。',en:'Keep scrolling until the dashboard is out of view.'},return:{zh:'回到仪表盘，观察数字是否再次计数。',en:'Return to the dashboard and see whether the numbers count again.'},up:{zh:'返回仪表盘',en:'Return to dashboard'},note:{zh:'这些指标按照设定目标派生，不代表真实业务数据。时间曲线决定数字变化速度，而非改变终值。',en:'All metrics are derived from the target and are not live business data. Easing changes the speed of counting, never the final values.'},reduced:{zh:'减少动态：直接显示最终值。',en:'Reduced motion: final values appear immediately.'},
}
const EASINGS:Record<string,(p:number)=>number>={linear:p=>p,easeOutCubic:p=>1-Math.pow(1-p,3),easeOutExpo:p=>p>=1?1:1-Math.pow(2,-10*p)}
const RATIOS=[1,2.35,.42,.085] as const
const DISTRIBUTION=[.32,.48,.39,.61,.53,.72,.66,.87,.76,.92,.84,1]
export default function CountUpLive({values={},onChange,replayKey=0,paused=false}:{values?:ControlValues;onChange?:(id:string,v:ControlValues[string])=>void;replayKey?:number;paused?:boolean}){
 const locale=useLocale(),reduced=usePrefersReducedMotion(),t=(k:keyof typeof T)=>pick(T[k],locale)
 const [local,setLocal]=useState<ControlValues>({}),v={...local,...values}
 const target=numberValue(v,'target',12800),duration=Math.max(1,numberValue(v,'duration',1200)),easing=stringValue(v,'easing','easeOutExpo'),grouping=boolValue(v,'grouping',true)
 const [repeat,setRepeat]=useState(false),[run,setRun]=useState(0)
 const dashboard=useRef<HTMLDivElement>(null),nodes=useRef<(HTMLElement|null)[]>([]),progress=useRef<HTMLSpanElement>(null),percent=useRef<HTMLElement>(null),bars=useRef<(HTMLElement|null)[]>([])
 const visibleRef=useRef(false),pausedRef=useRef(paused),resumeRef=useRef<(()=>void)|null>(null)
 const set=(id:string,value:ControlValues[string])=>onChange?onChange(id,value):setLocal(old=>({...old,[id]:value}))
 const format=(n:number)=>grouping?Math.round(n).toLocaleString(locale==='en'?'en-US':'zh-CN'):String(Math.round(n))
 const formatInitial=(n:number)=>reduced?format(n):format(0)
 const goBack=()=>dashboard.current?.scrollIntoView({block:'start',behavior:'instant'})
 useEffect(()=>{pausedRef.current=paused;resumeRef.current?.()},[paused])
 useEffect(()=>{
   const field=dashboard.current
   if(!field)return
   let elapsed=0,frame=0,last=0,visible=false,played=false,entered=false
   const ease=EASINGS[easing]??EASINGS.easeOutExpo
   const formatter=(n:number)=>grouping?Math.round(n).toLocaleString(locale==='en'?'en-US':'zh-CN'):String(Math.round(n))
   const paint=(p:number)=>{
     const amount=ease(p)
     nodes.current.forEach((node,i)=>{if(node)node.textContent=formatter(target*RATIOS[i]*amount)})
     bars.current.forEach((bar,i)=>{if(bar)bar.style.transform=`scaleY(${Math.max(.02,DISTRIBUTION[i]*amount)})`})
     if(progress.current)progress.current.style.transform=`scaleX(${p})`
     if(percent.current)percent.current.textContent=`${Math.round(p*100)}%`
     field.dataset.cuProgress=String(Math.round(p*100))
   }
   const stop=()=>{if(frame)cancelAnimationFrame(frame);frame=0;last=0}
   const tick=(now:number)=>{
     frame=0
     if(!visible||pausedRef.current||played)return
     if(last)elapsed+=Math.min(100,now-last);last=now
     const p=Math.min(1,elapsed/duration)
     paint(p)
     if(p>=1){played=true;last=0;return}
     frame=requestAnimationFrame(tick)
   }
   const start=()=>{if(visible&&!pausedRef.current&&!played&&!frame){last=0;frame=requestAnimationFrame(tick)}}
   const update=()=>{if(pausedRef.current)stop();else start()}
   resumeRef.current=update
   paint(reduced?1:0)
   if(reduced){played=true;return()=>{resumeRef.current=null;stop()}}
   const change=(next:boolean)=>{
     if(next===visible)return
     visible=next;visibleRef.current=next
     if(!next){stop();return}
     if(repeat&&entered){elapsed=0;played=false;paint(0)}
     entered=true;start()
   }
   const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>change(entries[0]?.isIntersecting??false),{threshold:.15}):null
   if(observer)observer.observe(field);else change(true)
   return()=>{observer?.disconnect();stop();resumeRef.current=null}
 },[target,duration,easing,grouping,reduced,replayKey,run,repeat,locale])
 const labels=['visitors','views','engaged','signups']as const
 return <section className="cu-studio" data-hall="type"><header className="cu-hero"><div><span className="cu-kicker">{t('kicker')}</span><h2>{t('title')}</h2></div><p>{t('intro')}</p></header><div className="cu-controls"><div className="cu-trigger" role="group" aria-label={t('status')}><button data-cu-trigger="once" aria-pressed={!repeat} onClick={()=>setRepeat(false)}>{t('once')}</button><button data-cu-trigger="repeat" aria-pressed={repeat} onClick={()=>setRepeat(true)}>{t('repeat')}</button></div><button className="cu-replay" data-cu-replay onClick={()=>setRun(n=>n+1)}>↻ {t('restart')}</button><label><span>{t('duration')} <strong>{duration}ms</strong></span><input type="range" data-cu-duration min={300} max={3000} step={100} value={duration} onChange={e=>set('duration',Number(e.currentTarget.value))}/></label></div>
 <div className="cu-dashboard" ref={dashboard} data-cu-progress={reduced?'100':'0'}><div className="cu-dashboard-head"><div><span className="cu-kicker">{t('synthetic')}</span><h3>{t('range')}</h3></div><div className="cu-period"><span>DEC / 2026</span><span>{t('target')} <strong>{format(target)}</strong></span></div></div><div className="cu-metrics">{labels.map((label,i)=><article key={label} className="cu-metric" data-cu-card={label}><div><span className="cu-kicker">{t(label)}</span><span className="cu-index">0{i+1}</span></div><strong data-cu-metric={label} aria-label={`${t(label)}: ${format(target*RATIOS[i])}`} ref={el=>{nodes.current[i]=el}}>{formatInitial(target*RATIOS[i])}</strong><span className="cu-ratio">{Math.round(RATIOS[i]*100)}% · {t('target')}</span></article>)}</div><div className="cu-trend"><div className="cu-trend-title"><span className="cu-kicker">{t('trend')}</span><span>{format(target)} ↑</span></div><div className="cu-chart" aria-hidden="true">{DISTRIBUTION.map((_,index)=><div key={index} className="cu-chart-col"><span ref={e=>{bars.current[index]=e}} style={{transform:`scaleY(${reduced?DISTRIBUTION[index]:.02})`}}/><small>{index+1}</small></div>)}</div></div><div className="cu-progress-label"><span>{t('progress')}</span><strong ref={percent}>{reduced?'100%':'0%'}</strong></div><div className="cu-progress"><span ref={progress} style={{transform:`scaleX(${reduced?1:0})`}}/></div></div>
 <div className="cu-note"><span>{t('note')}</span>{reduced&&<strong>{t('reduced')}</strong>}</div><article className="cu-scroll-test"><div><span className="cu-kicker">{t('status')} / 02</span><h3>{t('test')}</h3><p>{t('return')}</p><button data-cu-return onClick={goBack}>↑ {t('up')}</button></div><div className="cu-scroll-graphic" aria-hidden="true"><span>0</span><span>→</span><span>{format(target)}</span></div></article></section>
}
