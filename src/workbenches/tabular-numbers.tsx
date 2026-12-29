import {useEffect,useState} from 'react'
import type {LiveDemoProps} from '../livedemos/registry'
import {useLocale} from '../i18n'
import {usePrefersReducedMotion} from '../lib/motion'
import './tabular-numbers.css'
const VALUES=['11,111.11','88,888.88','99,999.99','22,222.22','17,711.37','70,008.31','55,555.55']
export default function TabularNumbers({values={},paused=false}:LiveDemoProps){
 const locale=useLocale(),l=(zh:string,en:string)=>locale==='zh'?zh:en
 const reduced=usePrefersReducedMotion()||paused,tabular=values.tabular!==false,compare=values.compare!==false,interval=Number(values.interval??700)
 const [step,setStep]=useState(0),[play,setPlay]=useState(true)
 useEffect(()=>{if(reduced||!play)return;const id=window.setInterval(()=>setStep(v=>(v+1)%VALUES.length),interval);return()=>window.clearInterval(id)},[reduced,play,interval])
 const data=VALUES[step],cards=[{title:l('实际数值','Live figure'),nums:tabular?'tabular-nums':'proportional-nums'},...(compare?[{title:l('比例数字对照','Proportional comparison'),nums:'proportional-nums'}]:[])]
 return <section className="tn-stage"><header><div><p>T / MARKET DATA · 08</p><h2>{l('变化的是数字，不该是位置','The figures change. Their positions shouldn’t.')}</h2><span>{l('两列播放同一个虚构价格流。等宽数字保持每个数字的字宽一致，参考线固定。','Both panes use the same synthetic price stream. Tabular figures make each digit the same width.')}</span></div><div><button type="button" onClick={()=>setPlay(v=>!v)} aria-pressed={play&&!reduced}>{play&&!reduced?l('暂停','Pause'):l('播放','Play')}</button><button type="button" onClick={()=>setStep(v=>(v+1)%VALUES.length)}>{l('下一帧','Next frame')} →</button></div></header>
 <div className="tn-comparison" data-compare={compare}>{cards.map((card,i)=><article key={i} className="tn-terminal" style={{fontVariantNumeric:card.nums}}><div className="tn-bar"><span>MARKET / MONITOR</span><span>{card.nums}</span></div><div className="tn-body"><span className="tn-caption">{card.title} · SYNTHETIC</span><div className="tn-number-wrap"><div className="tn-ruler" aria-hidden="true"/><div className="tn-number" data-tn-number={i}>{data}</div></div><div className="tn-unit"><span>DEMO INDEX / USD</span><span>+ 2.18%</span></div><svg viewBox="0 0 500 110" aria-hidden="true"><path d="M0 85L40 70 80 77 120 45 160 52 200 62 240 31 280 42 320 29 360 39 410 14 460 24 500 5" fill="none" stroke="currentColor" strokeWidth="3"/></svg><div className="tn-data"><span>{l('买入','Bid')} <b>{data}</b></span><span>{l('卖出','Ask')} <b>{VALUES[(step+1)%VALUES.length]}</b></span><span>{l('参考','Reference')} <b>10,000.00</b></span></div></div></article>)}</div><footer><span>{l('同位数模拟行情','Synthetic equal-length figures')} · {step+1}/{VALUES.length}</span><span>font-variant-numeric · {interval}ms</span></footer></section>
}
