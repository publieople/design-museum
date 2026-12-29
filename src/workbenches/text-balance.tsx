import {useEffect,useRef,useState,type CSSProperties} from 'react'
import type {LiveDemoProps} from '../livedemos/registry'
import type {ControlValues} from '../data/types'
import {useLocale} from '../i18n'
import {pick} from '../i18n/pick'
import {numberValue,stringValue} from '../lib/controls'
import './text-balance.css'

const T={
 kicker:{zh:'新闻编辑器 / 标题折行',en:'NEWS EDITOR / LINE BREAKS'},title:{zh:'让标题的每一行更均衡',en:'Give each line its share.'},intro:{zh:'编辑一段标题并拖动宽度。两列保持相同字体与字号，唯一差异是折行策略；下方显示浏览器实际排出的每行宽度。',en:'Edit a headline and drag its width. Both columns use the same font and size; only line wrapping changes. The measured widths below come from the browser’s actual lines.'},editor:{zh:'标题编辑',en:'HEADLINE EDITOR'},width:{zh:'标题宽度',en:'CONTAINER WIDTH'},sample:{zh:'示例文字',en:'SAMPLE TEXT'},enHeading:{zh:'英文标题',en:'English headline'},zhHeading:{zh:'中文标题',en:'Chinese headline'},enLong:{zh:'英文长句',en:'Long English text'},normal:{zh:'普通折行',en:'Normal wrap'},balance:{zh:'均衡折行',en:'Balanced wrap'},pretty:{zh:'防孤字',en:'Pretty wrap'},measure:{zh:'实际行长',en:'MEASURED LINE LENGTHS'},brief:{zh:'城市周刊 / 文化观察',en:'CITY REVIEW / CULTURE'},edition:{zh:'第 04 期',en:'ISSUE 04'},short:{zh:'末行偏短',en:'Short final line'},even:{zh:'末行不明显偏短',en:'No notably short final line'},note:{zh:'balance 不改变字号或容器宽度，而是重新分配行内的文字；长段正文通常不需要强制均衡。',en:'Balance does not change the font size or container width; it redistributes text between lines. Long body copy usually needs ordinary wrapping.'},
}
const SAMPLES:Record<string,string>={'en-heading':'A small city garden brings neighbors together each morning','zh-heading':'一座小小的城市花园让附近的邻居每天早晨相聚','en-long':'Public spaces create a sense of connection through a careful balance between welcoming entrances, shaded gathering areas and places to sit quietly with a good book.'}
type Line={text:string;width:number}
function measuredLines(el:HTMLElement):Line[]{
 const node=el.firstChild
 if(!node||node.nodeType!==Node.TEXT_NODE)return []
 const lines:{text:string;left:number;right:number;top:number}[]=[]
 let offset=0
 for(const c of Array.from(node.textContent??'')){
  const range=document.createRange();range.setStart(node,offset);offset+=c.length;range.setEnd(node,offset)
  const rect=range.getBoundingClientRect()
  if(rect.height===0)continue
  const last=lines.at(-1)
  if(last&&Math.abs(last.top-rect.top)<1.5){last.text+=c;last.left=Math.min(last.left,rect.left);last.right=Math.max(last.right,rect.right)}
  else lines.push({text:c,left:rect.left,right:rect.right,top:rect.top})
 }
 return lines.map(l=>({text:l.text.trim(),width:Math.round(l.right-l.left)})).filter(l=>l.text)
}
export default function TextBalanceWorkbench({values={},onChange}:LiveDemoProps){
 const locale=useLocale(),t=(k:keyof typeof T)=>pick(T[k],locale)
 const [local,setLocal]=useState<ControlValues>({}),v={...local,...values}
 const width=numberValue(v,'width',16),sample=stringValue(v,'sample','en-heading'),raw=stringValue(v,'mode','balance'),mode=['wrap','balance','pretty'].includes(raw)?raw:'balance'
 const [edit,setEdit]=useState<{sample:string;text:string}|null>(null),text=edit?.sample===sample?edit.text:SAMPLES[sample]??SAMPLES['en-heading']
 const [lines,setLines]=useState<[Line[],Line[]]>([[],[]])
 const normal=useRef<HTMLHeadingElement>(null),other=useRef<HTMLHeadingElement>(null)
 const set=(key:string,value:ControlValues[string])=>onChange?onChange(key,value):setLocal(old=>({...old,[key]:value}))
 useEffect(()=>{
  let frame=0,disposed=false
  const measure=()=>{frame=0;if(disposed||!normal.current||!other.current)return;const next:[Line[],Line[]]=[measuredLines(normal.current),measuredLines(other.current)];setLines(old=>JSON.stringify(old)===JSON.stringify(next)?old:next)}
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(measure)}
  schedule();const observer=typeof ResizeObserver==='function'?new ResizeObserver(schedule):null
  if(normal.current)observer?.observe(normal.current);if(other.current)observer?.observe(other.current)
  document.fonts?.ready.then(schedule).catch(()=>{})
  window.addEventListener('resize',schedule)
  return()=>{disposed=true;observer?.disconnect();window.removeEventListener('resize',schedule);if(frame)cancelAnimationFrame(frame)}
 },[width,text,mode,locale])
 const summary=(rows:Line[])=>{const max=Math.max(1,...rows.map(l=>l.width)),last=rows.at(-1)?.width??max;return rows.length>1&&last/max<.45?t('short'):t('even')}
 const panel=(variant:'normal'|'compare',rows:Line[])=>{
 const selectedMode=variant==='normal'?'wrap':mode,actual=selectedMode==='wrap'?'wrap':selectedMode as 'pretty'|'balance'
 return <article className="tb-panel" data-tb-panel={variant}><header><div><span className="tb-kicker">text-wrap: {selectedMode}</span><h3>{t(selectedMode==='wrap'?'normal':selectedMode==='balance'?'balance':'pretty')}</h3></div><strong>{width}ch</strong></header><div className="tb-paper"><div className="tb-magazine"><span>{t('brief')}</span><span>{t('edition')}</span></div><div className="tb-preview" style={{'--tb-width':`${width}ch`}as CSSProperties}><h4 ref={variant==='normal'?normal:other} data-tb-text={variant} style={{textWrap:actual}}>{text}</h4></div><div className="tb-paper-image" aria-hidden="true"><svg viewBox="0 0 600 145" preserveAspectRatio="xMidYMid slice"><rect width="600" height="145" fill="#d6dab9"/><path d="M0 145 119 40 215 118 333 14 455 122 600 35V145Z" fill="#91a575"/><path d="M0 145 127 112 255 130 347 88 447 133 600 104V145Z" fill="#536e4a"/><circle cx="492" cy="40" r="22" fill="#faf0c6"/></svg></div></div><div className="tb-measure"><span className="tb-kicker">{t('measure')} · {rows.length}</span><div className="tb-lines">{rows.map((line,i)=><div key={i}><div><span>{line.text}</span><strong>{line.width}px</strong></div><i style={{width:`${line.width/Math.max(1,...rows.map(l=>l.width))*100}%`}}/></div>)}</div><span className="tb-summary">{summary(rows)}</span></div></article>
 }
 return <section className="tb-workbench" data-hall="type" data-tb-mode={mode}><header className="tb-hero"><div><span className="tb-kicker">{t('kicker')}</span><h2>{t('title')}</h2></div><p>{t('intro')}</p></header><div className="tb-editor"><label className="tb-title-label"><span>{t('editor')}</span><textarea rows={2} value={text} maxLength={220} data-tb-editor onChange={e=>setEdit({sample,text:e.currentTarget.value})}/></label><div className="tb-editor-controls"><div className="tb-samples" role="group" aria-label={t('sample')}>{(['en-heading','zh-heading','en-long']as const).map(key=><button key={key} data-tb-sample={key} aria-pressed={sample===key} onClick={()=>{setEdit(null);set('sample',key)}}>{t(key==='en-heading'?'enHeading':key==='zh-heading'?'zhHeading':'enLong')}</button>)}</div><div className="tb-mode" role="group" aria-label={t('balance')}>{(['wrap','pretty','balance']as const).map(key=><button key={key} data-tb-mode-option={key} aria-pressed={mode===key} onClick={()=>set('mode',key)}>{t(key==='wrap'?'normal':key)}</button>)}</div><label className="tb-range"><span>{t('width')} <strong>{width}ch</strong></span><input data-tb-width type="range" min={10} max={26} step={1} value={width} onChange={e=>set('width',Number(e.currentTarget.value))}/></label></div></div><div className="tb-comparison">{panel('normal',lines[0])}{panel('compare',lines[1])}</div><p className="tb-note">{t('note')}</p></section>
}
