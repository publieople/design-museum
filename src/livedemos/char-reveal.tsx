import {useState,type CSSProperties} from 'react'
import type {ControlValues} from '../data/types'
import {useLocale} from '../i18n'
import {pick} from '../i18n/pick'
import {numberValue,stringValue} from '../lib/controls'
import {usePrefersReducedMotion} from '../lib/motion'
import './char-reveal.css'

const T={
 kicker:{zh:'文字时间线 / 编辑实验',en:'TEXT TIMELINE / EDITORIAL STUDY'},
 title:{zh:'让一句话，按自己的节奏出现',en:'A sentence arrives at its own pace.'},
 desc:{zh:'同一个标题可以逐字、反向或同时出现。重播就能看到字与字之间的时间差，而标题位置没有发生跳变。',en:'The same title can appear in sequence, in reverse, or all at once. Replay to see the delay between characters, without moving the heading’s layout.'},
 phrase:{zh:['清晨的光','落在纸上'],en:['Morning light','lands on paper']},
 body:{zh:'文字不是用来填满一个版面。停顿、距离和节奏，也可以让读者在一句话里感受到时间。',en:'Words do not merely fill a page. Pauses, distance and rhythm can make time perceptible inside a single sentence.'},
 forward:{zh:'正向逐字',en:'Forward'},reverse:{zh:'反向逐字',en:'Reverse'},all:{zh:'整句同时',en:'Together'},
 replay:{zh:'重播文字',en:'Replay text'},time:{zh:'总时长',en:'TOTAL TIME'},duration:{zh:'单字',en:'CHAR DURATION'},stagger:{zh:'间隔',en:'STAGGER'},timeline:{zh:'每个字的入场时刻',en:'CHARACTER TIMELINE'},reduced:{zh:'减少动态：完整文字即时显示。',en:'Reduced motion: the complete phrase is shown instantly.'},
}
type Order='forward'|'reverse'|'all'
const EASINGS=['linear','ease-out','cubic-bezier(0.22, 1, 0.36, 1)','cubic-bezier(0.34, 1.56, 0.64, 1)']
export default function CharRevealLive({values={},replayKey=0,paused=false,onChange}:{values?:ControlValues;replayKey?:number;paused?:boolean;onChange?:(id:string,v:ControlValues[string])=>void}){
 const locale=useLocale(),reduced=usePrefersReducedMotion()
 const [local,setLocal]=useState<ControlValues>({}),v={...local,...values}
 const [order,setOrder]=useState<Order>('forward'),[run,setRun]=useState(0)
 const t=(key:Exclude<keyof typeof T,'phrase'>)=>pick(T[key],locale)
 const duration=numberValue(v,'duration',480),stagger=numberValue(v,'stagger',45),distance=numberValue(v,'distance',14)
 const raw=stringValue(v,'easing',EASINGS[2]),easing=EASINGS.includes(raw)?raw:EASINGS[2]
 const set=(id:string,value:ControlValues[string])=>onChange?onChange(id,value):setLocal(old=>({...old,[id]:value}))
 const lines=T.phrase[locale],characters=lines.flatMap(line=>Array.from(line).filter(c=>c!==' '))
 const interval=order==='all'?0:stagger,total=duration+Math.max(0,characters.length-1)*interval
 const delay=(i:number)=>(order==='reverse'?characters.length-1-i:i)*interval
 const key=[run,replayKey,order,locale,duration,stagger,distance,easing].join('-')
 const css={'--cr-duration':`${duration}ms`,'--cr-distance':`${distance}px`,'--cr-easing':easing,'--cr-total':`${total}ms`,'--cr-play':paused?'paused':'running'}as CSSProperties
 let index=0
 return <section className="cr-stage" data-hall="type" style={css} data-cr-order={order} data-cr-paused={paused}><header className="cr-top"><div><span className="cr-kicker">{t('kicker')}</span><h2>{t('title')}</h2></div><p>{t('desc')}</p></header><div className="cr-controls"><div className="cr-orders" role="group" aria-label={t('timeline')}>{(['forward','reverse','all']as const).map(mode=><button data-cr-order-button={mode} key={mode} aria-pressed={order===mode} onClick={()=>{setOrder(mode);setRun(n=>n+1)}}>{t(mode)}</button>)}</div><button className="cr-replay" data-cr-replay onClick={()=>setRun(n=>n+1)}><span aria-hidden="true">↻</span> {t('replay')}</button><label><span>{t('stagger')} <strong>{stagger}ms</strong></span><input data-cr-stagger type="range" min={0} max={120} step={5} value={stagger} onChange={e=>set('stagger',Number(e.currentTarget.value))}/></label><div className="cr-time"><span>{t('time')}</span><strong>{reduced?'0':total}ms</strong></div></div>
 <article className="cr-poster" key={key} data-cr-reveal><div className="cr-poster-top"><span>PAPER / LIGHT</span><span>ISSUE 02</span></div><div className="cr-poster-grid"><div className="cr-copy"><h3 aria-label={lines.join(' ')} data-cr-phrase>{lines.map((line,lineIndex)=><span className="cr-line" aria-hidden="true" key={lineIndex}>{line.split(' ').map((word,wordIndex)=><span className="cr-word" key={wordIndex}>{Array.from(word).map((char,i)=>{const n=index++;return <span className="cr-char" data-cr-char={n} key={i} style={{animationDelay:reduced?'0ms':`${delay(n)}ms`}}>{char}</span>})}{wordIndex<line.split(' ').length-1&&' '}</span>)}</span>)}</h3><p className="cr-body" style={{animationDelay:reduced?'0ms':`${Math.max(0,total-duration)}ms`}}>{t('body')}</p></div><div className="cr-art" aria-hidden="true"><svg viewBox="0 0 340 400"><defs><linearGradient id="cr-paper" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#d7d0bc"/><stop offset="1" stopColor="#f4ebd4"/></linearGradient></defs><rect width="340" height="400" fill="#bdb59f"/><circle cx="239" cy="85" r="55" fill="#f4d994"/><path d="M24 25L313 106 270 373 6 294Z" fill="#766f60" opacity=".4"/><path d="M26 16L312 98 271 363 8 283Z" fill="url(#cr-paper)"/>{Array.from({length:13},(_,i)=><path key={i} d={`M${41-i*1.1} ${80+i*15}l222 63`} stroke="#938a74" strokeWidth="1.3" opacity=".68"/>)}<path d="M26 16L154 53 125 293 8 283Z" fill="#efe6cb" opacity=".28"/><path d="M205 67L312 98 295 214 180 189Z" fill="#fdf3d2" opacity=".5"/></svg></div></div><div className="cr-poster-foot"><span>THE SPACE BETWEEN WORDS</span><span>02 — 07</span></div><div className="cr-progress" aria-hidden="true"><i/></div></article>
 <div className="cr-timeline"><div><span className="cr-kicker">{t('timeline')}</span><p>{t('duration')} {duration}ms · {t('stagger')} {interval}ms</p></div><div className="cr-bars" aria-label={t('timeline')}>{characters.map((char,i)=><div key={i} title={`${char} · ${delay(i)}ms`}><span>{char}</span><i style={{marginLeft:`${delay(i)/Math.max(1,total)*100}%`,width:`${duration/Math.max(1,total)*100}%`}}/></div>)}</div></div>{reduced&&<p className="cr-reduced">{t('reduced')}</p>}</section>
}
