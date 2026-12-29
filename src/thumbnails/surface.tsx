import type { CSSProperties, ReactNode } from 'react'
import type { ThumbnailProps } from './types'
import './surface.css'

const colors = ['#5c79b6','#d7a45a','#d184a0','#d37d69','#85bca6','#9b9e99']

function Weather({sun=false}:{sun?:boolean}){
  return <svg viewBox="0 0 40 32" aria-hidden="true"><circle cx="21" cy="12" r="9" fill="#efd08c"/>{!sun&&<path d="M5 27a6 6 0 0 1 0-12 10 10 0 0 1 18-3 8 8 0 0 1 13 7q0 8-9 8z" fill="#edf3eb"/>}</svg>
}
function Greenhouse(){
  return <svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMid slice" className="ts-art" aria-hidden="true">
    <rect width="320" height="220" fill="#ecdfc2"/><path d="M12 22h296v168H12Z" fill="#9bbca8"/>
    <circle cx="206" cy="61" r="25" fill="#e2ab63"/><path fill="#839676" d="M12 145q40-17 98 0t95 1 103-7v51H12Z"/>
    <g stroke="#665c48" strokeWidth="2.4">{[12,45,78,111,144,177,210,243,276,308].map(x=><path key={x} d={`M${x} 22v168`}/>)}{[22,58,94,130,166,190].map(y=><path key={y} d={`M12 ${y}h296`}/>)}</g>
    <path d="M12 190h296v30H12z" fill="#d7b78f"/>
    {[72,157,251].map((x,i)=><g key={i} transform={`translate(${x} 185)`}>
      <path d="M-21 0h42l-6 27h-30z" fill={['#c87558','#e3a862','#a96250'][i]}/>
      <path d="M0 0v-93" stroke="#41684b" strokeWidth="3"/>
      {[-40,40,-27,32,-8].map((angle,j)=><ellipse key={j} cx={0} cy={-34-j*8} rx={12+(j%3)} ry={35-j*3} transform={`rotate(${angle} 0 -${16+j*4})`} fill={j%2?'#446c49':i===1?'#e2a15c':'#80a060'} stroke="#d6ca95" strokeWidth=".8"/>)}
    </g>)}
  </svg>
}
function Bay(){
  return <svg className="ts-art" viewBox="0 0 320 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="320" height="220" fill="#344a70"/><circle cx="247" cy="52" r="35" fill="#d18d7b" opacity=".8"/>
    <path d="M0 67q65 56 134 26t186-36" fill="none" stroke="#75b4a6" strokeWidth="16" opacity=".27"/>
    <path d="M0 115 42 72 91 116 138 64 199 114 254 84 320 126V220H0Z" fill="#233e59"/>
    <path d="M0 141 51 105 109 138 180 98 234 139 280 111 320 143V220H0Z" fill="#2c5964"/>
    <path d="M0 163q75-15 160 0t160 0v57H0Z" fill="#35837b"/>
    {[170,181,192,203,214].map(y=><path key={y} d={`M0 ${y}q80-9 160 0t160 0`} fill="none" stroke="#a6c3aa" opacity=".35"/>)}
  </svg>
}
function MiniLogo({i}:{i:number}){
  return <svg viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
    {i===0&&<path d="M5 34 20 5 35 34 20 25Z" fill="currentColor"/>}
    {i===1&&<path d="M5 12 20 5l15 7-15 7zm0 8 15 7 15-7M5 28l15 7 15-7"/>}
    {i===2&&<><ellipse cx="20" cy="20" rx="14" ry="8" transform="rotate(33 20 20)"/><ellipse cx="20" cy="20" rx="14" ry="8" transform="rotate(-33 20 20)"/><circle cx="20" cy="20" r="3" fill="currentColor"/></>}
    {i===3&&<>{[7,17,27].flatMap(x=>[7,17,27].map(y=><rect key={x+':'+y} x={x} y={y} width="6" height="6" strokeWidth="1.5"/>))}</>}
    {i===4&&<path d="M3 15q9-8 17 0t17 0M3 22q9-8 17 0t17 0M3 29q9-8 17 0t17 0"/>}
  </svg>
}
function AppIcon({i}:{i:number}){
  return <svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
    {i===0&&<><path d="M4 9h10l3 4h11v13H4Z"/><path d="M4 13h24"/></>}
    {i===1&&<><rect x="7" y="4" width="18" height="24" rx="3"/><path d="M11 10h10m-10 5h10m-10 5h10"/></>}
    {i===2&&<><rect x="4" y="6" width="24" height="20" rx="4"/><circle cx="21" cy="12" r="3"/><path d="m4 23 9-9 6 7 4-4 5 6"/></>}
    {i===3&&<><rect x="5" y="7" width="22" height="21" rx="3"/><path d="M5 13h22M11 3v7m10-7v7m-9 10h8"/></>}
    {i===4&&<><circle cx="12" cy="12" r="8"/><path d="m18 18 9 9"/></>}
    {i===5&&<><circle cx="16" cy="16" r="5"/><path d="m16 3 3 4 5 1 2 5 3 3-3 3-2 5-5 1-3 4-3-4-5-1-2-5-3-3 3-3 2-5 5-1Z"/></>}
  </svg>
}
function SmallChart(){
  return <svg viewBox="0 0 110 38" preserveAspectRatio="none" aria-hidden="true"><path d="M0 32 14 28 28 30 43 12 58 8 74 18 90 11 110 24v14H0Z" fill="#afc5a0" opacity=".75"/><path d="M0 32 14 28 28 30 43 12 58 8 74 18 90 11 110 24" fill="none" stroke="#62834a" strokeWidth="1.7"/><path d="M0 25 11 24 25 19 40 26 57 23 74 27 95 15 110 16" fill="none" stroke="#c68148" strokeWidth="1.4"/></svg>
}

export function SurfaceThumbnail({slug,active,replayKey,locale,stage,slowed}:ThumbnailProps) {
  const zh=locale==='zh'
  const root=(body:ReactNode)=> <div key={replayKey} className={'thumb-surface ts-'+slug} data-active={active?'true':'false'} data-slowed={slowed?'true':'false'} data-stage={stage} data-preview={slug} aria-hidden="true">{body}</div>
  switch (slug) {
    case 'aurora-gradient':
      return root(<><div className="ts-aurora-light"><i/><i/><i/><i/></div><div className="ts-aurora-stars"/><div className="ts-cover-copy"><small>HORIZON / 2026</small><strong>{zh?'把更远的光，':'Make room for'}<br/>{zh?'带到身边。':'distant light.'}</strong><span>◦ &nbsp; {zh?'夜色系列':'Night collection'}</span></div></>)
    case 'mesh-gradient':
      return root(<><div className="ts-mesh-field"><i/><i/><i/><i/><i/></div><div className="ts-mesh-copy"><small>CHROMATIC / VOL. 05</small><strong>COLOR<br/>IN<br/>MOTION</strong><span>◉</span></div></>)
    case 'grain-noise':
      return root(<><div className="ts-desert"><i/><i/><i/><i/></div><div className="ts-desert-copy"><small>PRINT ARCHIVE / 012</small><strong>DESERT<br/>LIGHT</strong><span>FILM STUDY — 03</span></div><div className="ts-grain-split"><i/><b/></div><div className="ts-grain-label"><span>{zh?'纯色':'SMOOTH'}</span><span>{zh?'颗粒':'GRAIN'}</span></div></>)
    case 'spotlight-glow':
      return root(<><div className="ts-night-heading">THE NIGHT ROOM / 03</div><div className="ts-sculptures">{['ring','prism','wave'].map((kind,i)=><div key={kind} className={'ts-sculpture ts-sculpture-'+kind}><svg viewBox="0 0 70 72" aria-hidden="true">{i===0?<><ellipse cx="35" cy="33" rx="22" ry="25" fill="none" stroke="#a5b5ab" strokeWidth="9" transform="rotate(-24 35 33)"/><ellipse cx="37" cy="31" rx="20" ry="23" fill="none" stroke="#d5dbcb" strokeWidth="1.3" transform="rotate(-24 37 31)"/></>:i===1?<><path d="M35 6 64 57 8 57Z" fill="#687e8b" stroke="#aebbb9"/><path d="M35 6 35 57 8 57Z" fill="#aab9b4"/><path d="M35 6 64 57 35 40Z" fill="#475c70"/></>:<><path d="M9 52Q25 4 40 34T65 20L65 45Q48 66 36 45T9 67Z" fill="#7b918c" stroke="#c6d6c7"/><path d="M9 52Q25 4 40 34T65 20" fill="none" stroke="#dcece0" strokeWidth="1.7"/></>}</svg><span>{['ORBIT','TRIHEDRON','FOLD'][i]}</span></div>)}</div><div className="ts-spot-beam"/></>)
    case 'meteor-shower':
      return root(<><div className="ts-stars">{Array.from({length:22},(_,i)=><i key={i} style={{left:`${(i*37+7)%97}%`,top:`${(i*19+8)%83}%`,opacity:.35+(i%5)*.12} as CSSProperties}/>)}</div><div className="ts-meteor-land"/><div className="ts-meteors">{[0,1,2].map(i=><i key={i} style={{'--ts-i':i} as CSSProperties}/>)}</div><div className="ts-sky-copy"><small>CELESTIAL / 05</small><strong>{zh?'穿过夜空':'Across the sky'}</strong></div></>)
    case 'frosted-glass':
      return root(<><Greenhouse/><div className="ts-frost-ui"><div>•••• <span>↔</span></div><b>{zh?'展厅导览':'Gallery guide'}</b><small>{zh?'植物温室 / 01':'Conservatory / 01'}</small><div>← <span>01 / 02</span> →</div></div></>)
    case 'glassmorphism':
      return root(<><Bay/><div className="ts-weather"><div className="ts-weather-main"><small>{zh?'北湾 · 07':'NORTH BAY · 07'}</small><div><strong>21°</strong><Weather/></div><span>↑ 24° &nbsp; ↓ 17°</span><i/></div><div className="ts-weather-hour"><small>{zh?'未来 6 小时':'NEXT HOURS'}</small><div><Weather/><Weather/><Weather sun/></div><span>21° &nbsp; 23° &nbsp; 24°</span></div><div className="ts-weather-stat"><small>{zh?'海风':'WIND'}</small><strong>14</strong><small>km/h</small></div><div className="ts-weather-stat"><small>AQI</small><strong>24</strong><i/></div><div className="ts-weather-sunset"><small>{zh?'日落':'SUNSET'}</small><span>◒ &nbsp; 18:42</span></div></div></>)
    case 'gradient-border':
      return root(<div className="ts-memberships">{[0,1,2].map(i=><div key={i} className={'ts-member ts-member-'+i}><div className="ts-member-edge"/><div className="ts-member-inner"><div><b>CS</b><span>{zh?'创作工作室':'Creative Studio'}<small>PRO / 01</small></span></div><i/><p>100 GB <span>12</span></p><p><span>EXPORT</span><span>ALL</span></p><em>{zh?'查看权益':'Benefits'} &nbsp; ↗</em></div></div>)}</div>)
    case 'mask-fade':
      return root(<div className="ts-mask-area">{[true,false].map(fade=><div key={String(fade)} className="ts-mask-card"><header>{zh?'灵感资料库':'Inspiration library'}<small>{fade?(zh?'渐隐':'Fade'):(zh?'硬切':'Clip')}</small></header><div className={'ts-mask-window'+(fade?' ts-is-fade':'')}><div className="ts-mask-list">{(zh?['空间与光线','编辑设计','颜色系统','交互动效','布局','质感']:['Space & light','Editorial design','Color systems','Interaction','Layout','Texture']).map((name,i)=><i key={i}>{name}</i>)}</div></div><span className="ts-mask-foot">← <i/> →</span></div>)}</div>)
    case 'bento-grid':
      return root(<><div className="ts-bento-shell"><header><b>◒</b><div>{zh?'澄明之家':'Clearhouse'}<small>HOME ENERGY</small></div><span>04</span></header><div className="ts-bento-grid"><div className="ts-bento-energy"><small>{zh?'今日用电':'ENERGY'}</small><strong>12.4<small> kWh</small></strong><svg viewBox="0 0 100 65" aria-hidden="true"><path d="M7 54a43 43 0 0 1 86 0" stroke="#fff3" fill="none" strokeWidth="6"/><path d="M7 54a43 43 0 0 1 69-34" stroke="#c4df8e" fill="none" strokeWidth="6" strokeLinecap="round"/><path d="M50 53 72 22" stroke="#c4df8e" strokeWidth="3"/></svg></div><div className="ts-bento-solar"><small>SOLAR</small><b>3.8</b></div><div className="ts-bento-battery"><small>BATTERY</small><b>82%</b></div><div className="ts-bento-chart"><SmallChart/></div><div className="ts-bento-climate">23.5° <small>46%</small></div><div className="ts-bento-devices"><i/><i/></div><div className="ts-bento-source"><b>72%</b></div></div></div><div className="ts-bento-uniform"><header>◒ &nbsp; {zh?'等宽网格':'UNIFORM GRID'}</header><div>{['12.4','3.8','82%','23.5°','46%','72%'].map((t,i)=><span key={i} style={{background:['#28463b','#e9d7a5','#dbe6d2','#c7d9de','#e8ebe1','#ebebe0'][i],color:i===0?'#f8f6e7':'#243d32'}}>{t}</span>)}</div></div></>)
    case 'masonry':
      return root(<div className="ts-masonry-shell"><header>{zh?'灵感展墙':'INSPIRATION WALL'}<small>12 / 3</small></header><div className="ts-masonry-wall">{[[0,1,2],[3,4,5],[6,7,8]].map((col,i)=><div key={i}>{col.map(n=><figure key={n} style={{flex:[45,64,39,58,40,51,36,62,50][n]}}><svg viewBox="0 0 90 75" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="90" height="75" fill={['#c8d0c3','#d5bb8d','#8faea9','#d6b1a1','#a9b297','#c0b9d0','#e0d2ab','#d09f70','#6f8790'][n]}/>{n%3===0?<><path d="M8 69 8 27 45 5 81 27v42Z" fill="#53665e"/><path d="M45 5v64H8V27Z" fill="#a7b8a7"/><path d="M20 34h15v16H20zm35 0h14v16H55z" fill="#e4dcc0"/></>:n%3===1?<><circle cx="46" cy="34" r="25" fill="#885d49"/><circle cx="56" cy="25" r="16" fill="#d6c1a5"/><path d="M0 69h90" stroke="#594636" strokeWidth="2"/></>:<><circle cx="65" cy="18" r="12" fill="#e5c185"/><path d="M0 57 30 15l24 34 15-22 21 22v26H0Z" fill="#597b75"/><path d="M0 66q22-10 44 0t46 0" fill="none" stroke="#b8cabb" strokeWidth="2"/></>}</svg><figcaption>0{n+1}</figcaption></figure>)}</div>)}</div></div>)
    case 'dock-magnify':
      return root(<><div className="ts-dock-mountain"/><div className="ts-dock-window"><header><i/><i/><i/><span>{zh?'文件':'Files'}</span></header><div><AppIcon i={0}/><span><i/><i/><i/></span></div></div><div className="ts-dock-row">{colors.map((color,i)=><div key={i} className="ts-dock-cell" style={{'--ts-app':color,'--ts-i':i} as CSSProperties}><AppIcon i={i}/></div>)}</div></>)
    case 'marquee':
      return root(<><header className="ts-marquee-head"><small>STUDIO EXCHANGE / 08</small><b>{zh?'让设计相遇':'Good design keeps moving.'}</b></header><div className="ts-marquee-brands"><div>{[0,1].flatMap(copy=>['NORTH','FOLD','OVAL','GRID 08','LOWTIDE'].map((name,i)=><div key={copy+':'+name}><MiniLogo i={i}/><b>{name}</b></div>))}</div></div><div className="ts-marquee-news"><div>{[0,1].map(i=><span key={i}>✳ &nbsp; {zh?'开放工作室 · 设计手稿交换 · 视觉联合':'OPEN STUDIOS · PRINT EXCHANGE · VISUAL COLLECTIVE'} &nbsp; </span>)}</div></div><footer>← &nbsp; 40 px/s &nbsp; Ⅱ</footer></>)
    case 'press-feedback':
      return root(<div className="ts-press-pair">{[false,true].map((feedback,i)=><div key={i} className="ts-press-phone"><small>{feedback?(zh?'按压反馈':'Feedback'):(zh?'无反馈':'No feedback')}</small><div className="ts-press-device"><header>9:41 <span>◉ ▰</span></header><span>{zh?'专注计时':'Focus timer'}</span><div className="ts-press-clock"><strong>25:00</strong></div><div className={feedback?'ts-press-button ts-press-active':'ts-press-button'}>▶ &nbsp; {zh?'开始专注':'Start focus'}</div><i/></div><span>{feedback?'1.00 → 0.96':'1.00 → 1.00'}</span></div>)}</div>)
    default: return null
  }
}
