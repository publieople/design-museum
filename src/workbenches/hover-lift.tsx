import {useEffect,useState,type CSSProperties} from 'react'
import type {LiveDemoProps} from '../livedemos/registry'
import {useLocale} from '../i18n'
import {usePrefersReducedMotion} from '../lib/motion'
import './hover-lift.css'
const cards=[
 {zh:'弧形烛台',en:'Arc candle holder',label:'CERAMIC · 018',theme:'clay',price:'¥128'},
 {zh:'折纸台灯',en:'Folded lamp',label:'LIGHTING · 024',theme:'sage',price:'¥296'},
 {zh:'石纹小碟',en:'Stone tray',label:'STONE · 031',theme:'slate',price:'¥86'},
] as const
function ObjectArt({index}:{index:number}){
 return <svg viewBox="0 0 380 270" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={`hl-art hl-${cards[index].theme}`}><rect width="380" height="270" fill="var(--hl-bg)"/><circle cx="295" cy="70" r="54" fill="var(--hl-light)" opacity=".7"/><ellipse cx="190" cy="232" rx="111" ry="18" fill="var(--hl-shadow)" opacity=".39"/>{index===0?<><path d="M117 225v-87q0-67 73-67t73 67v87h-35v-86q0-35-38-35t-38 35v86Z" fill="var(--hl-tone)"/>{Array.from({length:8},(_,n)=><path key={n} d={`M${120+n*4} 225v-85q0-${66-n*4} ${70-n*4} -${66-n*4}t${70-n*4} ${66-n*4}v85`} fill="none" stroke="var(--hl-light)" strokeWidth="1.3"/>)}</>:index===1?<><path d="M185 81h10v133h-10Z" fill="var(--hl-shadow)"/><ellipse cx="190" cy="218" rx="48" ry="9" fill="var(--hl-shadow)"/><path d="M121 137 158 48h65l38 89Z" fill="var(--hl-tone)"/>{Array.from({length:15},(_,n)=><path key={n} d={`M${160+n*4} 50 ${126+n*9} 137`} stroke="var(--hl-light)" strokeWidth="1.3"/>)}</>:<><ellipse cx="190" cy="164" rx="114" ry="70" fill="var(--hl-shadow)"/><ellipse cx="190" cy="153" rx="114" ry="70" fill="var(--hl-tone)"/><ellipse cx="190" cy="151" rx="90" ry="53" fill="none" stroke="var(--hl-light)" strokeWidth="3"/><path d="M112 171q74-65 155-18M125 184q65-44 118-35" fill="none" stroke="var(--hl-light)" strokeWidth="1.4"/></>}</svg>
}
export default function HoverLiftWorkbench({values={},paused=false}:LiveDemoProps={}){
 const zh=useLocale()==='zh'
 const reduced=usePrefersReducedMotion()
 const [selected,setSelected]=useState<number|null>(null)
 const [comparison,setComparison]=useState<'both'|'lift'|'flat'>('both')
 const [small,setSmall]=useState(false)
 useEffect(()=>{const media=window.matchMedia('(max-width:640px)');const sync=()=>setSmall(media.matches);sync();media.addEventListener('change',sync);return()=>media.removeEventListener('change',sync)},[])
 const lift=Math.max(0,Math.min(16,Number(values.lift??6)))
 const duration=Math.max(100,Math.min(500,Number(values.duration??200)))
 const shadow=Math.max(0,Math.min(100,Number(values.shadow??45)))
 const easing=String(values.easing??'cubic-bezier(0.22, 1, 0.36, 1)')
 const grid=(enabled:boolean)=><div className="hl-panel" data-lift={enabled&&!paused&&!reduced}><div className="hl-panel-title"><span>{enabled?'B /':'A /'} {enabled?(zh?'悬停抬升':'Hover lift'):(zh?'普通卡片':'Static cards')}</span><span>{enabled?`−${lift}px`:'0px'}</span></div><div className="hl-grid">{cards.map((card,i)=><button type="button" className="hl-card" key={i} aria-pressed={selected===i} onClick={()=>setSelected(i)}><div className="hl-image"><ObjectArt index={i}/><span>{card.label}</span></div><div className="hl-card-copy"><strong>{zh?card.zh:card.en}</strong><span>{card.price}</span></div></button>)}</div></div>
 return <div className="hl-workbench" data-reduced={reduced} style={{'--hl-lift':`${lift}px`,'--hl-duration':`${duration}ms`,'--hl-shadow':`${shadow*.38}%`,'--hl-easing':easing} as CSSProperties}><header className="hl-head"><div><p className="hl-kicker">F-01 / {zh?'界面 · 商品探索':'INTERFACE · PRODUCT DISCOVERY'}</p><h2>{zh?'一点距离，更多层次':'A little lift, more depth'}</h2><p>{zh?'用鼠标移入或 Tab 聚焦卡片，与没有抬升的同款商品比较。':'Hover or focus a card with Tab. Compare it to the same product without lift.'}</p></div><div className="hl-segment" role="group" aria-label={zh?'比较方式':'Comparison mode'}>{(['both','lift','flat'] as const).map(mode=><button type="button" aria-pressed={mode===comparison} key={mode} onClick={()=>setComparison(mode)}>{mode==='both'?(zh?'并排对照':'Compare'):mode==='lift'?(zh?'抬升':'Lift'):(zh?'普通':'Static')}</button>)}</div></header><div className="hl-store"><div className="hl-store-top"><div><span className="hl-kicker">FORM & OBJECT / 025</span><h3>{zh?'日常之物':'Objects for every day'}</h3></div><span>{zh?'精选 · 3 件':'Curated · 3 objects'}</span></div><div className={`hl-panes ${comparison==='both'?'hl-both':''}`}>{(small?[true,false]:[false,true]).filter(enabled=>comparison==='both'||(enabled?comparison==='lift':comparison==='flat')).map(enabled=><div key={String(enabled)}>{grid(enabled)}</div>)}</div><div className="hl-result" role="status"><span>{selected!==null?`${zh?'已选择':'Selected'} · ${zh?cards[selected].zh:cards[selected].en}`:(zh?'选择商品，进入真实选中状态':'Select a product to see its chosen state')}</span><span>{lift}px · {duration}ms · {shadow}%</span></div></div></div>
}
