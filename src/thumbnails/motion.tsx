import type { CSSProperties, ReactNode } from 'react'
import type { ThumbnailProps } from './types'
import './motion.css'

const ink='var(--tm-ink)', paper='var(--tm-paper)', line='var(--tm-line)', soft='var(--tm-soft)', teal='#6e988e', blue='#738ea7', sand='#d9ab78', rust='#ae6c56'
const bars=(x:number,y:number,w:number,count=3,gap=9)=>Array.from({length:count},(_,i)=><rect key={i} x={x} y={y+i*gap} width={w*(i===count-1?.66:1)} height="3" rx="1.5" fill={line}/>)
function label(x:number,y:number,value:string,size=9,fill=ink){return <text x={x} y={y} fontSize={size} fill={fill} fontWeight="600">{value}</text>}
function coast({x=0,y=0,w=320,h=180,variant=0}:{x?:number;y?:number;w?:number;h?:number;variant?:number}){
 const palettes=[['#c6d6d5','#f8dfaf','#809e9b','#4b8182','#334e49'],['#e8c99b','#f6e6ba','#c58d5f','#af6949','#83523b'],['#c8d8e1','#f4e3c4','#849eaf','#456477','#3f4e5a']]
 const [sky,sun,far,water,front]=palettes[variant%3]
 return <svg aria-hidden="true" focusable="false" x={x} y={y} width={w} height={h} viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice"><rect width="320" height="180" fill={sky}/><circle cx="229" cy="42" r="23" fill={sun}/><path d="M0 87 62 55 104 77 163 43 223 78 280 59 320 78V120H0Z" fill={far}/><path d="M0 97Q80 91 164 98T320 96V180H0Z" fill={water}/><path d="M0 122q58-6 100 11t86 20L145 180H0ZM320 118q-32-5-64 17l-40 45h104Z" fill={front}/><path d="M113 112h78m-14 15h55m-80 19h47" stroke="#f2ead7" strokeWidth="1.4" opacity=".7"/><path d="M255 116v-42h9v42Z" fill="#f0e6d4"/><path d="M252 74h15l-7.5-8Z" fill={front}/><path d="M257 77h5v6h-5Z" fill={sun}/></svg>
}
function objectArt(i:number,x:number,y:number,w:number,h:number){
 const colors=[rust,teal,sand,blue]
 return <svg aria-hidden="true" focusable="false" x={x} y={y} width={w} height={h} viewBox="0 0 100 72" preserveAspectRatio="xMidYMid slice"><rect width="100" height="72" fill={['#ead7c3','#d7e0d6','#e9dab9','#d9dbe3'][i%4]}/><ellipse cx="50" cy="61" rx="27" ry="4" fill="#4e4739" opacity=".14"/>{i%4===0?<><path d="M27 19h43v36q-1 7-22 7t-21-7Z" fill={colors[i%4]}/><ellipse cx="48" cy="19" rx="21" ry="5" fill="#885446"/><path d="M69 29q21-5 18 10T69 49" stroke={colors[i%4]} strokeWidth="6" fill="none"/></>:i%4===1?<><path d="M44 8h14v15l17 13-6 26H32l-6-26 18-13Z" fill={teal}/><path d="m44 23 13 19 12 20M26 36l31 6 18-6" fill="none" stroke="#cfdfd2" opacity=".55"/></>:i%4===2?<><path d="M20 34 31 10h38l11 24Z" fill={sand}/><path d="M50 34v25" stroke="#665b44" strokeWidth="4"/><ellipse cx="50" cy="60" rx="25" ry="4" fill={sand}/></>:<><ellipse cx="50" cy="39" rx="36" ry="23" fill={blue}/><ellipse cx="50" cy="36" rx="29" ry="16" fill="#cfdbe2"/></>}</svg>
}
function product(i:number,x:number,y:number,w=74,h=92){
 return <g><rect x={x} y={y} width={w} height={h} rx="4" fill={paper} stroke={line}/>{objectArt(i,x+4,y+4,w-8,h-25)}<rect x={x+7} y={y+h-15} width={w*.53} height="4" rx="2" fill={ink}/><rect x={x+7} y={y+h-8} width={w*.29} height="2.4" rx="1" fill={line}/></g>
}
function scene(slug:string,zh:boolean):ReactNode {
 switch(slug){
 case 'parallax': return <>
  <rect width="320" height="180" fill="#c8d9d7"/><g className="tm-far"><circle cx="230" cy="41" r="24" fill="#eeddb0"/><path d="M-20 108 48 60 92 84 157 35 218 75 277 51 340 90V190H-20Z" fill="#8aa6a0"/></g>
  <g className="tm-middle"><path d="M-30 121 38 84l72 36 68-44 59 32 66-33 52 31v100H-30Z" fill="#53776c"/><path d="M139 127v-24h44v24" fill="#e5cfac"/><path d="m133 103 28-15 28 15Z" fill="#293f3a"/><path d="M161 127v-17" stroke="#5d6f61" strokeWidth="7"/><path d="M113 141q44-9 88 1" stroke="#bed5cc" strokeWidth="8" fill="none"/></g>
  <g className="tm-near"><path d="M-36 134Q34 100 96 148l35 81H-36ZM356 116q-73-10-128 41l-15 68h143Z" fill="#283f39"/>{[7,23,42,276,301,320].map((x,i)=><path key={x} d={`M${x} 164v-${42+i%3*11}m-13 21 13-25 13 25m-15 12 15-28 15 28`} stroke="#20352f" strokeWidth="4" fill="none"/>)}</g>
  <g fill="#f4e8d2">{[0,1,2].map(i=><rect key={i} x={16+i*20} y="159" width="13" height="2" opacity={i===0?1:.5}/>)}</g>
 </>;
 case 'cursor-follower': return <>
  <rect x="12" y="13" width="296" height="154" rx="4" fill={paper} stroke={line}/>{label(23,29,'GALLERY / 01',8)}<path d="M23 35h274" stroke={line}/><rect x="23" y="45" width="85" height="100" fill="#d9c9b7"/><path d="M22 113q24-40 43 1t43-18M22 99q24-40 43 1t43-18M22 85q24-40 43 1t43-18M22 125q24-40 43 1t43-18" stroke="#a27567" fill="none" strokeWidth="2"/><rect x="118" y="45" width="85" height="100" fill="#b6c5bd"/>{[0,1,2,3].map(i=><rect key={i} x={133+i*12} y={58+i*7} width="18" height="69" fill="#5a827b" opacity=".8"/>)}<rect x="213" y="45" width="84" height="100" fill="#263c4e"/><circle cx="255" cy="91" r="26" fill="#728fa9"/><circle cx="255" cy="91" r="16" fill="#f0ce9f"/><g className="tm-cursor-ring"><circle cx="91" cy="88" r="18" fill="none" stroke="#fff" strokeWidth="2"/><circle cx="91" cy="88" r="18" fill="none" stroke="#384c4e" strokeWidth="1" strokeDasharray="3 4"/></g><g className="tm-cursor-dot"><circle cx="98" cy="80" r="4" fill="#fff" stroke="#263a3a" strokeWidth="1.4"/></g>
 </>;
 case 'scroll-reveal': return <>
  <rect x="22" y="12" width="276" height="156" rx="3" fill={paper} stroke={line}/>{label(34,29,'MATERIAL STUDIES',9)}<path d="M34 36h252" stroke={line}/><g className="tm-reveal" style={{'--tm-i':0} as CSSProperties}>{objectArt(1,34,46,111,56)}{bars(154,56,115,4,9)}</g><g className="tm-reveal" style={{'--tm-i':1} as CSSProperties}>{objectArt(0,175,111,111,50)}{bars(34,120,129,4,9)}</g><path d="M12 109h296" stroke={rust} strokeDasharray="4 4" opacity=".8"/><path d="m301 102 7 7-7 7" stroke={rust} fill="none"/>
 </>;
 case 'scroll-progress': return <>
  <rect x="25" y="13" width="270" height="154" rx="4" fill={paper} stroke={line}/><svg aria-hidden="true" focusable="false" x="38" y="36" width="244" height="118" viewBox="0 0 244 118" overflow="hidden"><g className="tm-page">{label(0,12,'COASTAL NOTES / 01',10)}{coast({x:0,y:20,w:244,h:62})}{bars(0,93,230,4,9)}{label(0,146,zh?'02 / 海岸':'02 / THE COAST',10)}{coast({x:0,y:154,w:244,h:62,variant:2})}{bars(0,228,220,3,9)}</g></svg><rect x="25" y="13" width="270" height="22" rx="4" fill={paper}/>{label(38,27,zh?'阅读进度':'READING PROGRESS',8)}<rect x="170" y="23" width="110" height="4" rx="2" fill={line}/><rect className="tm-progress" x="170" y="23" width="110" height="4" rx="2" fill={teal}/>
 </>;
 case 'scroll-driven': return <>
  {label(16,22,'L–04 / OPTICAL MODULE',9)}<path d="M22 98h280" stroke={line} strokeDasharray="4 4"/><g transform="translate(54 62)"><rect width="62" height="72" rx="8" fill="#4b5a60"/><rect x="8" y="8" width="47" height="56" rx="5" fill="#859396"/><ellipse cx="54" cy="36" rx="17" ry="27" fill="#303d46"/><ellipse cx="54" cy="36" rx="11" ry="20" fill="#9ebbc0"/></g>
  {[0,1,2].map((i)=><g key={i} style={{'--tm-shift':`${-(i+1)*31}px` } as CSSProperties} transform={`translate(${141+i*50} 98)`}><g className="tm-lens"><ellipse rx={18+i*1.5} ry={32+i*2} fill={i===2?'#39494b':'#829396'} stroke="#45565d" strokeWidth="3"/><ellipse rx={10+i*1.5} ry={23+i*2} fill="#a8c9cd" stroke="#465e68" strokeWidth="2"/><path d="M-6-17q-8 15 0 30" stroke="#edf3e8" strokeWidth="2" fill="none"/></g></g>)}<rect x="28" y="153" width="264" height="5" rx="2" fill={line}/><rect className="tm-progress" x="28" y="153" width="264" height="5" rx="2" fill={teal}/>
 </>;
 case 'scroll-snap': return <>
  {label(15,22,'ATLAS / FIELD STUDIES',9)}<svg aria-hidden="true" focusable="false" x="12" y="33" width="296" height="121" viewBox="0 0 296 121" overflow="hidden"><g className="tm-snap">{[0,1,2].map((i)=><g key={i} transform={`translate(${i*242} 0)`}><rect width="230" height="121" rx="3" fill={['#f1e0bd','#cbded5','#d9e1e5'][i]}/><text x="12" y="28" fontSize="10" fill="#3c473e">0{i+1} / 03</text><text x="12" y="49" fontSize="14" fill="#3c473e" fontWeight="700">{['DUNE','ESTUARY','ALPINE'][i]}</text>{coast({x:87,y:0,w:143,h:121,variant:[1,0,2][i]})}</g>)}</g></svg><rect x="14" y="165" width="55" height="3" rx="1.5" fill={teal}/><rect x="76" y="165" width="55" height="3" rx="1.5" fill={line}/><rect x="138" y="165" width="55" height="3" rx="1.5" fill={line}/>
 </>;
 case 'sticky-header': return <>
  <rect x="18" y="12" width="284" height="156" rx="4" stroke={line} fill={paper}/><circle cx="27" cy="21" r="2" fill={rust}/><circle cx="34" cy="21" r="2" fill={sand}/><circle cx="41" cy="21" r="2" fill={teal}/><svg aria-hidden="true" focusable="false" x="19" y="29" width="282" height="138" viewBox="0 0 282 138" overflow="hidden"><g className="tm-page">{coast({x:0,y:0,w:282,h:99})}{label(14,119,'01 / ALONG THE COAST',10)}{bars(14,128,244,5,9)}{coast({x:14,y:179,w:254,h:80,variant:2})}</g><g><rect width="282" height="25" fill={paper} opacity=".96"/>{label(11,16,'ATLAS / JOURNAL',10)}<path d="M196 12h29m10 0h34" stroke={line} strokeWidth="3"/></g></svg>
 </>;
 case 'sticky-stack':return <>
  {label(16,22,'FIELD NOTES / 01—06',9)}{[0,1,2].map(i=><g key={i} transform={`translate(${24+i*16} ${34+i*18})`}><g className={'tm-stack tm-stack-'+i}><rect width={272-i*32} height="109" rx="6" fill={paper} stroke={line}/>{coast({x:5,y:5,w:139-i*16,h:99,variant:i})}{label(154-i*16,25,`0${i+1} / 06`,9)}{bars(154-i*16,38,98-i*16,4,10)}</g></g>)}
 </>;
 case 'virtual-scrolling':return <>
  <rect x="12" y="12" width="296" height="156" rx="4" stroke={line} fill={paper}/>{label(23,27,'◎ OBSERVATORY',9)}{label(23,46,'10,000',17)}{label(126,46,'12',17,teal)}{label(23,56,zh?'总行数':'TOTAL ROWS',7)}{label(126,56,'DOM ROWS',7)}<rect x="23" y="62" width="264" height="13" fill={soft}/>{label(30,71,'#          TIME            NODE           EVENT',8)}<svg aria-hidden="true" focusable="false" x="23" y="76" width="264" height="80" viewBox="0 0 264 80" overflow="hidden"><g className="tm-logs">{Array.from({length:10},(_,i)=><g key={i} transform={`translate(0 ${i*14})`}><rect width="264" height="14" fill={i%2?soft:paper}/>{label(7,10,String(1280+i),8)}{label(50,10,`12:04:${30+i}`,8)}{label(113,10,['edge','cache','worker'][i%3],8)}{label(180,10,i%4===3?'WARN':'OK',8,i%4===3?rust:teal)}</g>)}</g></svg><rect x="295" y="76" width="3" height="80" rx="1.5" fill={line}/><rect className="tm-scrollbar" x="295" y="95" width="3" height="16" rx="1.5" fill={teal}/>
 </>;
 case 'hover-lift':return <>
  {label(18,22,'OBJECT SHOP / A—B',9)}{product(0,24,41,84,105)}<g className="tm-lift"><rect x="117" y="47" width="86" height="107" rx="6" fill="#26362e" opacity=".17"/>{product(1,116,39,84,105)}</g>{product(2,208,41,84,105)}<g className="tm-pointer"><path d="m184 120 2 24 6-8 10-1Z" stroke="#fff" strokeWidth="1" fill="#31444a"/></g>
 </>;
 case 'magnetic-button':return <>
  <rect x="12" y="12" width="296" height="156" rx="4" fill={paper} stroke={line}/>{label(26,31,'INVITATION / RSVP',10)}<circle cx="160" cy="99" r="58" fill="none" stroke={line} strokeDasharray="3 4"/><circle cx="160" cy="99" r="39" fill="none" stroke={line} strokeDasharray="2 5"/><g className="tm-magnet"><rect x="93" y="80" width="134" height="38" rx="19" fill="#365e56"/><text x="160" y="103" textAnchor="middle" fontSize="11" fontWeight="650" fill="#f7f2e7">{zh?'确认参加 →':'RSVP NOW →'}</text></g><g className="tm-magnet-pointer"><circle cx="234" cy="78" r="3" fill={rust}/><path d="m234 78 9 20 3-8 9-3Z" fill={ink} stroke={paper}/></g>
 </>;
 case 'ripple':return <>
  {label(18,24,'FEEDBACK / 01',9)}<rect x="18" y="42" width="284" height="119" rx="5" fill={paper} stroke={line}/>
  <svg aria-hidden="true" focusable="false" x="34" y="56" width="160" height="42" viewBox="0 0 160 42" overflow="hidden"><rect width="160" height="42" rx="4" fill="#487c70"/><circle className="tm-wave" cx="24" cy="17" r="68" fill="#f8f7e9" opacity=".28" style={{transformOrigin:'24px 17px'}}/><text x="80" y="25" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="600">{zh?'保存':'SAVE CHANGES'}</text></svg>
  <circle cx="234" cy="77" r="22" fill="#e3ccb9"/><g className="tm-heart"><path d="M234 87q-16-10-10-17 5-5 10 2 5-7 10-2 6 7-10 17Z" fill={rust}/></g><rect x="34" y="112" width="252" height="31" rx="4" fill={soft}/>{label(44,131,zh?'项目详情':'PROJECT DETAILS',9)}{label(269,131,'→',13)}
 </>;
 case 'stagger':return <>
  {label(17,22,'OBJECT EDITION / ENTRANCE',9)}{Array.from({length:4},(_,i)=><g key={i} className="tm-stagger" style={{'--tm-i':i} as CSSProperties}>{product(i,18+i*74,38,65,90)}</g>)}{[0,1,2,3].map(i=><rect key={i} x={27+i*28} y={138+i*7} width="82" height="4" rx="2" fill={[rust,teal,sand,blue][i]}/>)}
 </>;
 case 'easing':return <>
  {label(17,23,'TRANSIT / MOTION TEST',9)}{['LINEAR','EASE-IN','EASE-OUT'].map((name,i)=><g key={name}>{label(18,52+i*43,name,9)}<path d={`M88 ${48+i*43}h210`} stroke={line} strokeWidth="2"/><circle className={'tm-ease tm-ease-'+i} cx="95" cy={48+i*43} r="9" fill={[blue,rust,teal][i]}/><path d={`M297 ${38+i*43}v20`} stroke={line} strokeWidth="1"/></g>)}
 </>;
 case 'spring':return <>
  {label(17,23,'SPRING / MASS–DAMPER',9)}{label(19,54,zh?'物理弹簧':'SPRING',9)}{label(19,114,'TWEEN',9)}{[62,123].map((y,i)=><g key={y}><path d={`M84 ${y}h203`} stroke={line} strokeWidth="2"/><path d={`M252 ${y-20}v40`} stroke={teal} strokeDasharray="3 3"/><g className={i===0?'tm-spring':'tm-tween'}><rect x="83" y={y-17} width="30" height="34" rx="5" fill={i===0?teal:blue}/><circle cx="98" cy={y} r="4" fill="#f4e9d8"/></g></g>)}<path d="M87 164q25-30 55-12t45 2 45-5 47 1" fill="none" stroke={rust} strokeWidth="2"/>
 </>;
 default:return null
 }
}
export function MotionThumbnail({slug,active,replayKey,locale,slowed}:ThumbnailProps){
 return <svg key={replayKey} className="thumb-motion" data-preview={slug} data-active={active?'true':'false'} data-slowed={slowed?'true':'false'} viewBox="0 0 320 180" preserveAspectRatio={slug==='parallax'?'xMidYMid slice':'xMidYMid meet'} aria-hidden="true" focusable="false"><rect width="320" height="180" fill={soft}/>{scene(slug,locale==='zh')}</svg>
}
