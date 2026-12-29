import {useEffect,useRef,useState,type CSSProperties} from 'react'
import type {LiveDemoProps} from '../livedemos/registry'
import type {ControlValues} from '../data/types'
import {useLocale} from '../i18n'
import {pick} from '../i18n/pick'
import {boolValue,numberValue,stringValue} from '../lib/controls'
import {usePrefersReducedMotion} from '../lib/motion'
import './mask-fade.css'

const T={
 kicker:{zh:'内容导航 / 溢出提示',en:'CONTENT NAVIGATION / OVERFLOW CUES'},title:{zh:'让边缘暗示，还有内容',en:'Let the edge hint at more.'},intro:{zh:'两组真实目录同步滚动。渐隐版只在有未显示内容的一边淡出，硬切换组始终保留原来的边界；方向可切换横向标签与纵向文章。',en:'Two working indexes scroll together. The faded version softens only edges with hidden content, while the hard clip keeps a sharp edge. Switch between horizontal tags and vertical articles.'},
 horizontal:{zh:'横向标签',en:'Horizontal tags'},vertical:{zh:'纵向文章',en:'Vertical articles'},fade:{zh:'渐隐长度',en:'FADE LENGTH'},mask:{zh:'边缘渐隐',en:'Mask fade'},hard:{zh:'硬切对照',en:'Hard clip'},start:{zh:'向前滚动',en:'Scroll backward'},end:{zh:'向后滚动',en:'Scroll forward'},selected:{zh:'当前选中',en:'CURRENT SELECTION'},hint:{zh:'滚动、触摸拖动或键盘聚焦列表项；箭头始终位于渐隐区域以外。',en:'Scroll, swipe or focus an item with the keyboard. Arrow controls always sit outside the faded region.'},library:{zh:'灵感资料库',en:'Inspiration library'},status:{zh:'滚动位置',en:'SCROLL POSITION'},compare:{zh:'同步对照',en:'SYNCED COMPARISON'},
}
const ITEMS=[
 {name:{zh:'空间与光线',en:'Space & light'},body:{zh:'从自然光、材料透视和立体关系中寻找空间的层次。',en:'Find spatial layers in natural light, materials and perspective.'}},
 {name:{zh:'编辑设计',en:'Editorial design'},body:{zh:'用标题、段落、节奏和留白组织一份舒适的阅读体验。',en:'Organize reading through headings, paragraphs, rhythm and negative space.'}},
 {name:{zh:'颜色系统',en:'Color systems'},body:{zh:'通过可读的对比、色彩比例和色阶保持信息清晰。',en:'Keep information legible through contrast, color proportions and scales.'}},
 {name:{zh:'交互动效',en:'Interaction motion'},body:{zh:'用连续的过渡连接反馈、位置与动作。',en:'Connect feedback, position and action through continuous transitions.'}},
 {name:{zh:'架构与布局',en:'Architecture & layout'},body:{zh:'内容结构先行，让页面适应不同尺寸和访问方式。',en:'Put content structure first, so layouts adapt to size and input.'}},
 {name:{zh:'界面质感',en:'Surface & texture'},body:{zh:'光泽、纹理与描边只能在真正必要的地方出现。',en:'Use sheen, texture and edges only where they serve a purpose.'}},
 {name:{zh:'品牌表达',en:'Brand expression'},body:{zh:'把一致的设计语言带进不同的应用场景。',en:'Carry a consistent design language into different settings.'}},
 {name:{zh:'数据与图形',en:'Data & graphics'},body:{zh:'以准确的图形表达数据关系，不用装饰替代信息。',en:'Show data relationships accurately instead of replacing information with decoration.'}},
 {name:{zh:'无障碍体验',en:'Accessibility'},body:{zh:'让键盘、触摸、减少动态与高对比模式都能使用。',en:'Support keyboard, touch, reduced motion and high-contrast modes.'}},
 {name:{zh:'设计研究',en:'Design research'},body:{zh:'观察真实问题，保留证据，再提出有依据的选择。',en:'Observe real problems, retain evidence and propose informed choices.'}},
]
function readEdges(el:HTMLElement,axis:'x'|'y'){const position=axis==='x'?el.scrollLeft:el.scrollTop,max=axis==='x'?el.scrollWidth-el.clientWidth:el.scrollHeight-el.clientHeight;return {left:position>1,right:position<max-1,percent:max>0?Math.round(position/max*100):100}}
export default function MaskFadeWorkbench({values={},onChange,paused=false}:LiveDemoProps){
 const locale=useLocale(),reduced=usePrefersReducedMotion(),t=(k:keyof typeof T)=>pick(T[k],locale)
 const [local,setLocal]=useState<ControlValues>({}),v={...local,...values}
 const axis=stringValue(v,'axis','x')==='y'?'y':'x',fade=numberValue(v,'fade',12),hard=boolValue(v,'hardEdge',false)
 const [selected,setSelected]=useState(0),[edges,setEdges]=useState({left:false,right:true,percent:0})
 const maskRef=useRef<HTMLDivElement>(null),hardRef=useRef<HTMLDivElement>(null)
 const expected=useRef<{element:HTMLDivElement;position:number}|null>(null)
 const set=(key:string,value:ControlValues[string])=>onChange?onChange(key,value):setLocal(old=>({...old,[key]:value}))
 function sync(el:HTMLDivElement){const position=axis==='x'?el.scrollLeft:el.scrollTop;if(expected.current?.element===el&&Math.abs(expected.current.position-position)<1.5){expected.current=null;return}const other=el===maskRef.current?hardRef.current:maskRef.current;if(other){if(axis==='x'&&Math.abs(other.scrollLeft-position)>1){expected.current={element:other,position};other.scrollLeft=position}if(axis==='y'&&Math.abs(other.scrollTop-position)>1){expected.current={element:other,position};other.scrollTop=position}}setEdges(old=>{const n=readEdges(el,axis);return old.left===n.left&&old.right===n.right&&old.percent===n.percent?old:n})}
 useEffect(()=>{
  const el=maskRef.current
  const other=hardRef.current
  if(!el||!other)return
  let frame=requestAnimationFrame(()=>{const n=readEdges(el,axis);setEdges(n)})
  const measure=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const n=readEdges(el,axis);setEdges(old=>old.left===n.left&&old.right===n.right&&old.percent===n.percent?old:n)})}
  const ro=typeof ResizeObserver==='function'?new ResizeObserver(measure):null;ro?.observe(el)
  window.addEventListener('resize',measure)
  return()=>{cancelAnimationFrame(frame);ro?.disconnect();window.removeEventListener('resize',measure)}
 },[axis,locale])
 const move=(direction:number)=>{const el=maskRef.current;if(!el)return;const delta=(axis==='x'?el.clientWidth:el.clientHeight)*.65*direction;el.scrollBy({left:axis==='x'?delta:0,top:axis==='y'?delta:0,behavior:reduced||paused?'instant':'smooth'})}
 const mask=hard||(!edges.left&&!edges.right)?undefined:`linear-gradient(${axis==='x'?90:180}deg, ${edges.left?`transparent 0%, black ${fade}%`:'black 0%'}, ${edges.right?`black ${100-fade}%, transparent 100%`:'black 100%'})`
 const maskStyle=mask?{maskImage:mask,WebkitMaskImage:mask}as CSSProperties:undefined
 const panel=(kind:'mask'|'hard')=><article className="mf-panel" data-mf-panel={kind}><header><div><span className="mf-kicker">{t('library')}</span><h3>{t(kind==='mask'?'mask':'hard')}</h3></div><span className="mf-tag">{kind==='mask'?(mask?`${fade}%`:'0%'):'0%'}</span></header><div className={'mf-list '+(axis==='x'?'mf-horizontal':'mf-vertical')} key={`${kind}-${axis}`} ref={kind==='mask'?maskRef:hardRef} data-mf-scroll={kind} style={kind==='mask'?maskStyle:undefined} onScroll={e=>sync(e.currentTarget)} tabIndex={0} aria-label={t(kind==='mask'?'mask':'hard')}><div className="mf-items">{ITEMS.map((item,i)=><button key={i} data-mf-item={i} aria-pressed={selected===i} onClick={()=>setSelected(i)} onFocus={e=>{if(e.currentTarget.matches(':focus-visible')){e.currentTarget.scrollIntoView({inline:'center',block:'nearest',behavior:'instant'})}}}><span className="mf-number">{String(i+1).padStart(2,'0')}</span><span><strong>{pick(item.name,locale)}</strong>{axis==='y'&&<small>{pick(item.body,locale)}</small>}</span><span className="mf-arrow" aria-hidden="true">↗</span></button>)}</div></div><div className="mf-panel-foot"><span>{t('status')}</span><strong>{edges.percent}%</strong></div></article>
 return <section className="mf-workbench" data-hall="visual" data-mf-axis={axis} data-mf-left={edges.left} data-mf-right={edges.right}><header className="mf-hero"><div><span className="mf-kicker">{t('kicker')}</span><h2>{t('title')}</h2></div><p>{t('intro')}</p></header><div className="mf-controls"><div className="mf-axis" role="group" aria-label={t('compare')}><button data-mf-axis-option="x" aria-pressed={axis==='x'} onClick={()=>set('axis','x')}>{t('horizontal')}</button><button data-mf-axis-option="y" aria-pressed={axis==='y'} onClick={()=>set('axis','y')}>{t('vertical')}</button></div><label><span>{t('fade')} <strong>{fade}%</strong></span><input data-mf-fade type="range" min={4} max={30} step={2} value={fade} onChange={e=>set('fade',Number(e.currentTarget.value))}/></label><button className="mf-hard-toggle" data-mf-hard aria-pressed={hard} onClick={()=>set('hardEdge',!hard)}>{t('hard')} {hard?'●':'○'}</button><div className="mf-arrows"><button data-mf-back disabled={!edges.left} aria-label={t('start')} onClick={()=>move(-1)}>{axis==='x'?'←':'↑'}</button><button data-mf-next disabled={!edges.right} aria-label={t('end')} onClick={()=>move(1)}>{axis==='x'?'→':'↓'}</button></div></div><div className="mf-compare">{panel('mask')}{panel('hard')}</div><div className="mf-selection"><div className="mf-chapter">0{selected+1}</div><div><span className="mf-kicker">{t('selected')}</span><h3>{pick(ITEMS[selected].name,locale)}</h3><p>{pick(ITEMS[selected].body,locale)}</p></div></div><p className="mf-note">{t('hint')}</p></section>
}
