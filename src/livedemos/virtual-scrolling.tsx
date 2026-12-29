import { useEffect, useMemo, useRef, useState } from 'react'
import type { LiveDemoProps } from './registry'
import { useLocale } from '../i18n'
import './virtual-scrolling.css'
const HOSTS=['edge-shanghai','worker-tokyo','cache-frankfurt','api-seoul','gateway-sydney','db-singapore']
const EVENTS=['CACHE_HIT','REQUEST_OK','JOB_DONE','SYNC_COMPLETE','RATE_CHECK','SESSION_OPEN']
const format=(n:number)=>n.toLocaleString('en-US')
export default function VirtualScrolling({values={},replayKey=0}:LiveDemoProps){
 const lang=useLocale(),l=(zh:string,en:string)=>lang==='zh'?zh:en
 const total=Math.max(1000,Math.min(50000,Number(values.total??10000))),height=Math.max(32,Math.min(80,Number(values.itemHeight??44))),overscan=Math.max(0,Math.min(8,Number(values.overscan??4)))
 const [mode,setMode]=useState<'virtual'|'normal'>('virtual'),[sample,setSample]=useState(false),[top,setTop]=useState(0),[viewport,setViewport]=useState(470),[jump,setJump]=useState('')
 const view=useRef<HTMLDivElement>(null),lastHeight=useRef(height)
 const count=sample?Math.min(total,1000):total
 const visibleStart=Math.max(0,Math.min(count-1,Math.floor(top/height)))
 const visibleEnd=Math.min(count,Math.ceil((top+viewport)/height))
 const start=mode==='normal'?0:Math.max(0,visibleStart-overscan)
 const end=mode==='normal'?count:Math.min(count,visibleEnd+overscan)
 const rows=useMemo(()=>Array.from({length:end-start},(_,i)=>start+i),[start,end])
 useEffect(()=>{const el=view.current;if(!el)return;const resize=new ResizeObserver(()=>setViewport(el.clientHeight));resize.observe(el);setViewport(el.clientHeight);return()=>resize.disconnect()},[])
 useEffect(()=>{const el=view.current;if(!el)return;let f=0;const scroll=()=>{if(!f)f=requestAnimationFrame(()=>{f=0;setTop(el.scrollTop)})};el.addEventListener('scroll',scroll,{passive:true});return()=>{el.removeEventListener('scroll',scroll);if(f)cancelAnimationFrame(f)}},[])
 useEffect(()=>{if(view.current){const ratio=view.current.scrollTop/lastHeight.current;view.current.scrollTop=Math.min(Math.max(0,count*height-viewport),ratio*height);setTop(view.current.scrollTop)}lastHeight.current=height},[height,count,viewport])
 useEffect(()=>{view.current?.scrollTo({top:0,behavior:'instant'});setTop(0)},[replayKey])
 const jumpTo=(n:number)=>{const el=view.current;if(!el)return;el.scrollTo({top:Math.min(Math.max(0,(n-1)*height),Math.max(0,count*height-viewport)),behavior:'instant'});setTop(el.scrollTop)}
 const ordinary=()=>{setSample(true);setMode('normal')}
 const virtual=()=>setMode('virtual')
 return <section className="vs-stage">
  <div className="vs-heading"><div><p className="vs-kicker">L / OBSERVATORY · {l('数据性能','DATA PERFORMANCE')}</p><h2>{l('万行日志，只渲染眼前。','Ten thousand rows. Only render what you see.')}</h2><p>{l('滚动真实的合成系统日志，观察已挂载的 DOM 行数。普通模式仅对照同样的 1,000 行样本，避免卡住浏览器。','Scroll the synthetic system log and inspect actual mounted DOM rows. Normal mode is limited to the same 1,000-row sample.')}</p></div></div>
  <div className="vs-app">
   <div className="vs-appbar"><div><span className="vs-logo">◎</span><strong>OBSERVATORY</strong><span className="vs-app-tag">/ synthetic logs</span></div><div className="vs-status"><i/>{l('本地数据','Local data')}</div></div>
   <div className="vs-metrics"><div><span>{l('总条数','Total rows')}</span><b>{format(count)}</b><small>{sample?l('同样本对照','Matched sample'):l('完整日志','Full log')}</small></div><div><span>{l('实际 DOM 行','Mounted DOM rows')}</span><b data-testid="vs-mounted">{format(end-start)}</b><small>{mode==='virtual'?l('随滚动更新','Updates with scroll'):l('全部挂载','All mounted')}</small></div><div><span>{l('当前可视区','Visible rows')}</span><b>{format(visibleStart+1)}–{format(visibleEnd)}</b><small>{height}px · overscan {overscan}</small></div></div>
   <div className="vs-tools"><div className="vs-switch" aria-label={l('渲染模式','Render mode')}><button type="button" aria-pressed={mode==='virtual'} onClick={virtual}>{l('虚拟滚动','Virtual')}</button><button type="button" aria-pressed={mode==='normal'} onClick={ordinary}>{l('普通 1000 行','Normal 1,000')}</button></div><button className="vs-sample" type="button" disabled={mode==='normal'} aria-pressed={sample} onClick={()=>setSample(v=>!v)}>{sample?l('切换完整数据','Restore full data'):l('同 1000 行对照','Matched 1,000 rows')}</button><form className="vs-jump" onSubmit={e=>{e.preventDefault();const n=Number(jump);if(Number.isFinite(n))jumpTo(Math.max(1,Math.min(count,n)))}}><label htmlFor="vs-jump-input">{l('定位行','Jump to row')}</label><input id="vs-jump-input" type="number" min={1} max={count} placeholder={String(Math.round(count/2))} value={jump} onChange={e=>setJump(e.target.value)}/><button type="submit">{l('跳转','Go')}</button></form></div>
   <div className="vs-table" role="table" aria-label={l('合成系统日志','Synthetic system log')} aria-rowcount={count+1}>
    <div className="vs-columns" role="row"><span role="columnheader">#</span><span role="columnheader">{l('时间','TIME')}</span><span role="columnheader">{l('节点','NODE')}</span><span role="columnheader">{l('事件','EVENT')}</span><span role="columnheader">{l('状态','STATUS')}</span><span role="columnheader">{l('耗时','LATENCY')}</span></div>
    <div ref={view} tabIndex={0} className="vs-scroll" aria-label={l('日志滚动区，可使用方向键、Home 和 End','Scrollable log, arrow keys, Home and End')} onKeyDown={e=>{if(['Home','End','PageDown','PageUp'].includes(e.key)){e.preventDefault();if(e.key==='Home')jumpTo(1);else if(e.key==='End')jumpTo(count);else jumpTo(visibleStart+1+Math.floor(viewport/height)*(e.key==='PageDown'?1:-1))}}}>
     <div className="vs-spacer" style={{height:count*height}} role="rowgroup">
      <div className="vs-window" style={{transform:`translateY(${start*height}px)`}}>
       {rows.map(i=>{const warn=i%19===7,stamp=`12:${String(Math.floor(i/60)%60).padStart(2,'0')}:${String(i%60).padStart(2,'0')}.${String(i*37%1000).padStart(3,'0')}`;return <div key={i} data-row-index={i} className="vs-row" role="row" aria-rowindex={i+2} style={{height}}><span role="cell">{String(i+1).padStart(5,'0')}</span><span role="cell">{stamp}</span><span role="cell">{HOSTS[i%HOSTS.length]}</span><span role="cell">{EVENTS[(i*3+Math.floor(i/7))%EVENTS.length]}</span><span role="cell"><i className={warn?'vs-warn':''}/>{warn?'WARN':'OK'}</span><span role="cell">{(i*47%213)+6}ms</span></div>})}
      </div>
     </div>
    </div>
   </div>
   <div className="vs-footer"><span><i/> {l('数据与请求均为虚构、本地生成','Synthetic data, generated locally')}</span><span>{l('占位高度','Spacer')} {format(count*height)}px · {l('挂载比例','Mounted')} {((end-start)/count*100).toFixed(2)}%</span></div>
  </div>
 </section>
}
