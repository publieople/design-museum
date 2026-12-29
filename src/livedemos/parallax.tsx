import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import type { ControlValues } from '../data/types'
import { useLocale } from '../i18n'
import { usePrefersReducedMotion } from '../lib/motion'
import './parallax.css'

type Mode = 'depth' | 'flat' | 'compare'
type LayerOffset = [number, number, number]

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** The same artwork is drawn in all comparison panes, with only its transforms changed. */
function Valley({ offsets, markers, label }: { offsets: LayerOffset; markers: boolean; label: string }) {
  const id = useId()
  const paint = (name: string) => `url(#${id}-${name})`
  const position = (layer: number) => ({ transform: `translate3d(${offsets[layer]*.55}px, ${offsets[layer]}px, 0)` })
  return (
    <div className="px-valley" role="img" aria-label={label}>
      <svg className="px-layer" data-layer="back" style={position(0)} viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2=".25" y2="1">
            <stop stopColor="var(--px-sky-top)" />
            <stop offset=".66" stopColor="var(--px-sky-low)" />
            <stop offset="1" stopColor="var(--px-haze)" />
          </linearGradient>
          <radialGradient id={`${id}-halo`}>
            <stop stopColor="var(--px-sun)" stopOpacity=".54" />
            <stop offset="1" stopColor="var(--px-sun)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="-700" y="-650" width="2600" height="2100" fill={paint('sky')} />
        <circle cx="824" cy="214" r="190" fill={paint('halo')} />
        <circle cx="824" cy="214" r="61" fill="var(--px-sun)" />
        <path d="M-80 416 80 267 173 328 264 179 344 316 421 248 544 396 650 273 717 345 859 222 957 328 1087 187 1800 368V1600H-700Z" fill="var(--px-far)" />
        <g opacity=".23" fill="var(--px-snow)"><path d="m264 179 24 175 56-38-71-56Z"/><path d="m1087 187 17 163 74-76-69-33Z"/><path d="m859 222 24 138 74-32-72-56Z"/></g>
        <path d="m173 328 91-149 80 137-71-56-20 24-25-22Zm686-106 98 106-72-56-22 18-24-18Zm228-35 91 87-69-33-20 11-26-21Z" fill="var(--px-snow)" opacity=".88" />
        <path d="M-80 524 97 344 209 388 313 295 440 410 548 353 681 459 790 369 904 433 1045 332 1800 450V1600H-700Z" fill="var(--px-ridge)" />
        <g fill="none" stroke="var(--px-snow)" strokeWidth=".95" opacity=".24"><path d="m-15 451 104-87 56 24M241 439l72-92 67 64M657 447l62-62 31 32M973 435l67-67 86 45"/><path d="m-26 475 115-92 39 26M244 460l69-92 56 55M665 464l54-60 21 24M980 457l60-68 71 43"/></g>
        <path d="M-80 555 230 461 432 499 615 463 864 493 1140 436 1800 496V1600H-700Z" fill="var(--px-haze)" opacity=".72"/>
        <path d="M-80 566Q234 516 425 545T833 534 1800 549V1600H-700Z" fill="var(--px-water)" />
        <g stroke="var(--px-water-light)" strokeWidth="1.25" opacity=".6">
          {[0, 1, 2, 3, 4, 5, 6].map(n => <path key={n} d={`M${190 + n * 28} ${576 + n * 11}h${480 - n * 49}`} />)}
        </g>
      </svg>
      <svg className="px-layer" data-layer="mid" style={position(1)} viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}-land`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="var(--px-mid-light)"/>
            <stop offset="1" stopColor="var(--px-mid-dark)" />
          </linearGradient>
        </defs>
        <path d="M-100 528 78 433 162 462 277 531 393 546 523 594 700 609 822 552 968 489 1092 511 1800 396V1600H-700Z" fill={paint('land')} />
        <path d="M-100 637 62 569 214 562 421 617 680 621 870 589 1094 564 1800 518V1600H-700Z" fill="var(--px-mid-dark)" opacity=".52"/>
        {/* A modern lakeside pavilion: glazed colonnade, folded roof and reflected light. */}
        <g transform="translate(535 405)">
          <path d="M-42 113 224 113 293 149 16 149Z" fill="var(--px-building-shadow)" />
          <path d="M-5 32 214 32 261 59 261 129 40 129-5 99Z" fill="var(--px-building)" />
          <path d="M-5 32 214 32 261 59 40 59Z" fill="var(--px-snow)" opacity=".84"/>
          <path d="M40 65H250V120H40Z" fill="var(--px-glass)" />
          {[0, 1, 2, 3, 4, 5].map(n => (
            <g key={n}>
              <path d={`M${43 + n * 40} 59v70`} stroke="var(--px-building)" strokeWidth="7" />
              <path d={`M${52 + n * 40} 70l24 36`} stroke="var(--px-water-light)" strokeWidth="1" opacity=".35" />
            </g>
          ))}
          <path d="M-67 29 164-14 283 40 42 79Z" fill="var(--px-building-shadow)" />
          <path d="M-67 21 164-21 283 32 42 70Z" fill="var(--px-building)" />
          <path d="M-56 23 164-17 269 32 44 65Z" fill="var(--px-building-top)" />
          <g stroke="var(--px-building)" strokeWidth="1.4" opacity=".5" fill="none">{[0,1,2,3,4].map(n => <path key={n} d={`M${-41+n*19} ${25+n*8} ${169+n*19} ${-13+n*9}`} />)}</g>
          <path d="M66 130h184l16 12H80Z" fill="var(--px-building-top)" />
          <path d="M80 142h186l15 10H92Z" fill="var(--px-building)" />
          <g opacity=".55" stroke="var(--px-water-light)" strokeWidth="1.25"><path d="M94 156h126M110 161h118M126 166h63"/></g>
        </g>
        <g fill="var(--px-mid-dark)">
          {[[-23, 541, 42], [39, 514, 50], [96, 528, 31], [174, 553, 25], [949, 543, 45], [996, 525, 55], [1053, 536, 37], [1124, 491, 65], [1190, 509, 52]].map(([x, y, r], n) => (
            <path key={n} d={`M${x} ${y-r*1.7}l${r*.32} ${r*.7}h-${r*.17}l${r*.3} ${r*.51}h-${r*.2}l${r*.28} ${r*.49}h-${r*.49}v${r*.24}h-${r*.12}v-${r*.24}h-${r*.49}l${r*.28} -${r*.49}h-${r*.2}l${r*.3} -${r*.51}h-${r*.17}Z`} />
          ))}
        </g>
      </svg>
      <svg className="px-layer" data-layer="front" style={position(2)} viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g transform="translate(0 -92)">
        <path d="M-120 694 113 592 282 631 438 705 609 730 761 666 1019 595 1800 655V1500H-700Z" fill="var(--px-near)" />
        <path d="M-100 774 342 683 723 693 1800 625V1500H-700Z" fill="var(--px-near-dark)" />
        <path d="M-160 1200 553 720 647 710 1560 1200Z" fill="var(--px-walk)" />
        <path d="M80 1200 577 724 600 721 280 1200Z" fill="var(--px-walk-light)" opacity=".55"/>
        <g stroke="var(--px-railing)" strokeWidth="5" fill="none" strokeLinecap="round">
          <path d="M-550 718 553 687M647 687 1750 620" />
          <path d="M-550 752 553 710M647 710 1750 651" strokeWidth="2.5" opacity=".8"/>
          {[[-420, 713],[-280,710],[-145,704],[-20, 700], [102, 697], [228, 692], [358, 691], [486, 688], [647, 686], [775, 677], [913, 667], [1048, 658], [1180, 649],[1340,644],[1500,635],[1660,628]].map(([x,y], n) => <path key={n} d={`M${x} ${y}v${n > 5 ? 81 : 92}`} />)}
        </g>
        <g stroke="var(--px-near-dark)" strokeLinecap="round" fill="none">
          <path d="M-20 745Q20 515 126 296" strokeWidth="20"/>
          <path d="M4 602Q83 528 165 494M40 485Q114 437 192 435M82 384Q155 348 218 357M13 583Q-13 516 -68 484" strokeWidth="9"/>
          {[[-4, 601], [48, 548], [93, 503], [142, 446], [172, 363], [86, 418]].map(([x,y], n) => <path key={n} d={`M${x-22} ${y+11}q49 -32 101 -29M${x+4} ${y-5}l67 -52M${x+17} ${y-11}l69 -6`} strokeWidth="3.3" />)}
        </g>
        <g fill="var(--px-plant)">
          {Array.from({length: 11}, (_, n) => <path key={n} d={`M${1034+n*17} 776q${-22+n*5} -${93+(n%3)*21} ${26-n*3} -${142+(n%4)*13}q${-2+n*4} ${73} 0 ${142+(n%4)*13}Z`} />)}
        </g>
        </g>
      </svg>
      {markers && (
        <div className="px-marker-set" aria-hidden="true">
          {([['01', 0], ['02', 1], ['03', 2]] as const).map(([name, index]) => (
            <span key={name} className={`px-marker px-marker-${index}`} style={{ transform: `translate(${offsets[index]*.55}px, ${offsets[index]}px)` }}>{name} · {Math.round(offsets[index])}px</span>
          ))}
        </div>
      )}
    </div>
  )
}

function Passage({ offsets, markers, label, lake }: { offsets: LayerOffset; markers: boolean; label: string; lake: boolean }) {
  const id=useId()
  const shift=(i:number)=>({transform:`translate3d(${offsets[i]*.55}px,${offsets[i]}px,0)`})
  const tree=(x:number,y:number,h:number,w:number,index:number)=><g key={index} transform={`translate(${x} ${y})`}><path d={`M${-w/2} 0Q-4 ${-h*.5} ${-w*.17} ${-h}H${w*.1}Q${w*.12} ${-h*.5} ${w/2} 0Z`} fill="var(--px-near-dark)"/><path d={`M0 ${-h*.72}q-${w*1.3} -${h*.09} -${w*2.2} -${h*.22}M0 ${-h*.5}q${w*1.8} -${h*.17} ${w*3} -${h*.38}M0 ${-h*.9}l${w*2.4} -${h*.15}`} stroke="var(--px-near-dark)" strokeWidth={w*.28} strokeLinecap="round" fill="none"/></g>
  return <div className={`px-valley px-passage ${lake?'px-lake':'px-forest'}`} role="img" aria-label={label}>
    <svg className="px-layer" data-layer="back" style={shift(0)} viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id={`${id}-sky`} x2=".2" y2="1"><stop stopColor="var(--px-sky-top)"/><stop offset="1" stopColor="var(--px-sky-low)"/></linearGradient></defs>
      <rect x="-750" y="-650" width="2700" height="2300" fill={`url(#${id}-sky)`}/>
      <circle cx={lake?830:530} cy={lake?195:135} r={lake?76:115} fill="var(--px-sun)" opacity={lake?.94:.32}/>
      <path d="M-700 520-100 355 112 255 246 362 412 202 553 337 739 220 847 331 1045 194 1280 335 1900 455V1600H-700Z" fill="var(--px-far)"/>
      {lake?<><path d="m412 202 141 135-94-62-31 34-50-43Zm633-8 235 141-168-75-43 18-50-45Z" fill="var(--px-snow)" opacity=".8"/><path d="M-700 444 90 391 249 440 415 390 648 435 913 390 1200 430 1900 441V1600H-700Z" fill="var(--px-ridge)"/></>:<g fill="var(--px-ridge)" opacity=".9">{Array.from({length:32},(_,i)=>{const x=-500+i*76,h=140+((i*79)%190),y=490+(i%4)*15;return <path key={i} d={`M${x} ${y-h}l${h*.21} ${h*.53}h-${h*.11}l${h*.22} ${h*.47}h-${h*.64}l${h*.22} -${h*.47}h-${h*.11}Z`}/>})}</g>}
      <path d="M-700 528Q100 460 430 509T960 501 1900 530V1600H-700Z" fill="var(--px-water)"/>
      <g stroke="var(--px-water-light)" strokeWidth="1.3" opacity=".58">{Array.from({length:16},(_,i)=><path key={i} d={`M${-85+i*22} ${530+i*13}h${820-i*21}m80 0h${500+i*12}`}/>)}</g>
    </svg>
    <svg className="px-layer" data-layer="mid" style={shift(1)} viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {lake?<><path d="M-700 596-120 538 100 504 300 549 498 585 698 548 900 499 1160 541 1900 500V1600H-700Z" fill="var(--px-mid-light)"/><path d="M-700 658 211 590 500 622 877 571 1900 610V1600H-700Z" fill="var(--px-mid-dark)"/><g transform="translate(720 398)"><path d="M-72 151H145l60 29H-40Z" fill="var(--px-building-shadow)"/><path d="M0 117 22-79H96l29 196Z" fill="var(--px-building)"/><path d="M22-79H96l14 20H7Z" fill="var(--px-building-shadow)"/><path d="M30-100h55v24H30Z" fill="var(--px-sun)"/><path d="m24-100 34-38 37 38Z" fill="var(--px-building-shadow)"/><path d="M58-138v-16" stroke="var(--px-building)" strokeWidth="4"/><path d="M49 34h28v40H49Z" fill="var(--px-glass)"/><path d="M44 117V85H82v32Z" fill="var(--px-building-shadow)"/><path d="M-49 116-49 43 0 3 63 43v73Z" fill="var(--px-building-top)"/><path d="M-60 43 0-8 74 43Z" fill="var(--px-building-shadow)"/><path d="M-34 68h22v20h-22Z" fill="var(--px-sun)"/></g></>:<><path d="M-700 535-100 488 183 414 300 520 456 567 700 566 877 486 1045 444 1900 485V1600H-700Z" fill="var(--px-mid-light)"/><path d="M-700 665 168 552 440 619 755 609 1200 541 1900 584V1600H-700Z" fill="var(--px-mid-dark)"/><g fill="none" stroke="var(--px-building-shadow)" strokeWidth="8" strokeLinecap="round"><path d="M144 528Q380 407 603 483T1040 520"/><path d="M145 490Q380 369 603 445T1040 482"/></g><path d="M140 529Q380 418 603 493T1050 530l-8 31Q810 515 603 523T140 559Z" fill="var(--px-building-top)"/><g stroke="var(--px-building)" strokeWidth="4">{Array.from({length:13},(_,i)=>{const x=160+i*67,y=490-54*Math.sin(i/12*Math.PI); return <path key={i} d={`M${x} ${y}v65`}/>})}</g><g fill="var(--px-mid-dark)">{Array.from({length:8},(_,i)=>{const x=80+i*150,y=551+(i%3)*18,h=116+(i%4)*36;return <path key={i} d={`M${x} ${y-h}l${h*.29} ${h*.6}h-${h*.18}l${h*.25} ${h*.4}h-${h*.72}l${h*.25} -${h*.4}h-${h*.18}Z`}/>})}</g></>}
    </svg>
    <svg className="px-layer" data-layer="front" style={shift(2)} viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {lake?<><path d="M-700 685-100 608 141 629 301 728 487 774 700 717 910 645 1200 642 1900 677V1600H-700Z" fill="var(--px-near-dark)"/><path d="M-140 1500 474 714 637 707 1620 1500Z" fill="var(--px-walk)"/><g stroke="var(--px-near-dark)" opacity=".7" strokeWidth="3">{Array.from({length:18},(_,i)=><path key={i} d={`M${454-i*30} ${730+i*28}h${215+i*52}`}/>)}</g><g stroke="var(--px-railing)" strokeWidth="7" fill="none"><path d="M-700 671 466 701M641 696 1900 648"/>{Array.from({length:13},(_,i)=><path key={i} d={`M${-300+i*140} ${671+(i%3)*9}v165`}/>)}</g><g fill="var(--px-plant)">{Array.from({length:28},(_,i)=>{const x=-250+i*60,y=920,h=160+(i*41)%260;return <path key={i} d={`M${x} ${y}q-43 -${h*.5} -22 -${h}q48 ${h*.4} 22 ${h}Z`}/>})}</g></>:<><path d="M-700 716-100 602 150 575 350 689 598 724 810 660 1043 560 1900 660V1600H-700Z" fill="var(--px-near)"/><path d="M-350 1600 513 674 641 666 1740 1600Z" fill="var(--px-walk)"/><g stroke="var(--px-railing)" strokeWidth="3" opacity=".68">{Array.from({length:20},(_,i)=><path key={i} d={`M${490-i*28} ${700+i*29}h${190+i*56}`}/>)}</g>{[-430,-110,60,310,948,1190,1570].map((x,i)=>tree(x,970,840+(i%3)*130,48+(i%3)*21,i))}<g fill="var(--px-plant)">{Array.from({length:20},(_,i)=>{const x=-300+i*85;return <path key={i} d={`M${x} 880q-25 -85 -7 -150q29 81 7 150Z`}/>})}</g></>}
    </svg>
    {markers&&<div className="px-marker-set" aria-hidden="true">{offsets.map((off,i)=><span key={i} className={`px-marker px-marker-${i}`} style={{transform:`translate(${off*.55}px,${off}px)`}}>0{i+1} · {Math.round(off)}px</span>)}</div>}
  </div>
}
function JourneyArt({ scene, offsets, markers, label }: { scene:number; offsets:LayerOffset;markers:boolean;label:string }) {
  return scene===0?<Valley offsets={offsets} markers={markers} label={label}/>:<Passage offsets={offsets} markers={markers} label={label} lake={scene===2}/>
}
const scenes=[
  {zh:'山谷 · 临水展馆',en:'VALLEY · WATERSIDE PAVILION',layersZh:['远山','展馆','栏杆'],layersEn:['Mountains','Pavilion','Rail']},
  {zh:'松林 · 悬桥穿行',en:'FOREST · BRIDGE CROSSING',layersZh:['山峦','吊桥','树干'],layersEn:['Hills','Bridge','Trunks']},
  {zh:'湖岸 · 落日灯塔',en:'LAKESHORE · DUSK BEACON',layersZh:['远山','灯塔','栈道'],layersEn:['Mountains','Beacon','Pier']},
] as const

const pages = [
  {
    number: '01', title: { zh: '抵达', en: 'Arrival' },
    subtitle: { zh: '山谷入口', en: 'At the valley' },
    body: { zh: '远方的光先进入视野，近处的栏杆随后离开。', en: 'Distant light arrives first; the rail in front moves out of view.' },
  },
  {
    number: '02', title: { zh: '穿行', en: 'Passage' },
    subtitle: { zh: '临水展馆', en: 'Waterside pavilion' },
    body: { zh: '文字与图像在同一个方向上移动，却保持不同的速度。', en: 'Text and imagery travel in the same direction, at different speeds.' },
  },
  {
    number: '03', title: { zh: '停留', en: 'Stillness' },
    subtitle: { zh: '远山回望', en: 'A final look' },
    body: { zh: '返回时方向也倒过来，空间关系因而保持连续。', en: 'Go back and the direction reverses, preserving a continuous sense of space.' },
  },
] as const

function Horizontal({ locale, reduced, speed, reverse }: { locale: 'zh' | 'en'; reduced: boolean; speed: number; reverse: boolean }) {
  const [page, setPage] = useState(0)
  const go = (index: number) => setPage(clamp(index, 0, pages.length - 1))
  return (
    <section className="px-horizontal" aria-labelledby="px-horizontal-title">
      <div className="px-horizontal-heading">
        <div>
          <p className="px-eyebrow">02 / {locale === 'zh' ? '横向视差' : 'HORIZONTAL PARALLAX'}</p>
          <h3 id="px-horizontal-title">{locale === 'zh' ? '同样的速度差，换一个方向' : 'The same depth, in another direction'}</h3>
        </div>
        <p>{locale === 'zh' ? '切换页面，观察标题、正文与画面如何以不同距离滑动。' : 'Turn a page. Watch the title, copy and image travel at different rates.'}</p>
      </div>
      <div className="px-chapters" data-reduced={reduced} tabIndex={0} onKeyDown={event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
        event.preventDefault()
        go(page + (event.key === 'ArrowRight' ? 1 : -1))
      }} aria-label={locale === 'zh' ? '横向换页，使用左右方向键' : 'Horizontal pagination, use arrow keys'}>
        {pages.map((item,index) => (
          <div key={item.number} className={`px-chapter px-chapter-${index}`} data-active={index === page} aria-hidden={index !== page}
            style={{ '--shift': (index-page) * (reverse ? -1 : 1), '--motion': speed * 1.8 } as CSSProperties}>
            <div className="px-chapter-title"><span>{item.number}</span><h4>{item.title[locale]}</h4></div>
            <div className="px-chapter-copy"><span>{item.subtitle[locale]}</span><p>{item.body[locale]}</p></div>
            <div className="px-chapter-picture" aria-hidden="true">
              <JourneyArt scene={index} offsets={[-8 + index * 12, index * 18, index * 32]} markers={false} label="" />
            </div>
          </div>
        ))}
        <div className="px-chapter-nav">
          <span aria-live="polite" className="px-count">{String(page+1).padStart(2,'0')} / 03</span>
          <div>
            <button type="button" disabled={page === 0} onClick={() => go(page-1)} aria-label={locale === 'zh' ? '上一页' : 'Previous page'}>←</button>
            <button type="button" disabled={page === pages.length-1} onClick={() => go(page+1)} aria-label={locale === 'zh' ? '下一页' : 'Next page'}>→</button>
          </div>
        </div>
      </div>
    </section>
  )
}

/**
 * A real sticky scroll region owns one progress value, shared by every layer and by
 * the ordinary-scroll comparison. The artwork never depends on animation support.
 */
export default function ParallaxLive({ values = {}, replayKey = 0, paused = false }: { values?: ControlValues; replayKey?: number; paused?: boolean } = {}) {
  const locale = useLocale()
  const zh = locale === 'zh'
  const reduced = usePrefersReducedMotion()
  const section = useRef<HTMLElement>(null)
  const sticky = useRef<HTMLDivElement>(null)
  const lastReplay = useRef(replayKey)
  const [mode, setMode] = useState<Mode>('depth')
  const [markers, setMarkers] = useState(false)
  const [progress, setProgress] = useState(0)
  const [staticFrame, setStaticFrame] = useState(0)
  const [small, setSmall] = useState(false)
  const speed = clamp(Number(values.speed ?? 0.45), 0, 1)
  const distance = clamp(Number(values.distance ?? 60), 0, 120)
  const reverse = Boolean(values.reverse)
  useEffect(() => {
    if (!window.matchMedia) return
    const media = window.matchMedia('(max-width: 640px), (pointer: coarse)')
    const sync = () => setSmall(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])
  useEffect(() => {
    if (reduced || paused) return
    let frame = 0
    const sync = () => {
      frame = 0
      const region = section.current
      const panel = sticky.current
      if (!region || !panel) return
      const rect = region.getBoundingClientRect()
      const travel = rect.height - panel.offsetHeight
      const offset = Number.parseFloat(getComputedStyle(panel).top) || 0
      setProgress(clamp((offset - rect.top) / Math.max(1, travel), 0, 1))
    }
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(sync)
    }
    sync()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [reduced, mode, paused])
  useEffect(() => {
    if (lastReplay.current !== replayKey) {
      lastReplay.current = replayKey
      section.current?.scrollIntoView({ behavior: 'auto' })
      setStaticFrame(0)
    }
  }, [replayKey])

  const p = reduced ? staticFrame : progress
  // A long scroll journey is split into three equally long scenic paths.
  // At the original 0.45 default, the relative speeds are precisely .2/.5/1.
  // Strength=0 keeps all layers moving together; higher strength increases travel.
  const scene = Math.min(2,Math.floor(p*3))
  const inScene=p*3-scene
  const travel=Math.min(small?180:360,distance*(3.2+2*speed)*(small?.58:1))*inScene*(reverse?1:-1)
  const contrast=clamp(speed/.45,0,1)
  const flat: LayerOffset=[travel,travel,travel]
  const depth: LayerOffset=[travel*(1-.8*contrast),travel*(1-.5*contrast),travel]
  const offsets=mode==='flat'?flat:depth
  const blend=scene<2&&!reduced?clamp((inScene-.79)/.21,0,1):0
  const art=(ofs:LayerOffset)=> <div className="px-journey-art"><JourneyArt scene={scene} offsets={ofs} markers={markers} label={detail}/>{blend>0&&<div className="px-journey-next" style={{opacity:blend}} aria-hidden="true"><JourneyArt scene={scene+1} offsets={[0,0,0]} markers={false} label=""/></div>}</div>
  const jumpProgress = (next: number) => {
    if (reduced) { setStaticFrame(next); return }
    const region = section.current
    const panel = sticky.current
    if (!region || !panel) return
    const offset = Number.parseFloat(getComputedStyle(panel).top) || 0
    setProgress(next)
    window.scrollTo({ top: window.scrollY + region.getBoundingClientRect().top - offset + next * (region.offsetHeight - panel.offsetHeight), behavior: 'auto' })
  }
  const labels = {
    flat: zh ? '普通滚动' : 'Ordinary scroll',
    depth: zh ? '视差滚动' : 'Parallax',
    compare: zh ? '同步对照' : 'Compare',
  }
  const detail = zh ? '山谷、森林和湖岸的三层插画：远景、中景、近景随滚动产生不同位移。' : 'Three layered landscapes: valley, forest and lakeshore. Distant, middle and foreground objects travel at different speeds.'
  return (
    <div className="px-live">
      <section ref={section} className="px-scroll-region" data-static={reduced} aria-labelledby="px-title">
        <div className="px-sticky" ref={sticky}>
          <div className="px-head">
            <div>
              <p className="px-eyebrow"><span className="px-lamp" /> M-05 / {zh ? '空间 · 滚动' : 'SPACE · SCROLL'}</p>
              <h2 id="px-title">{zh ? '穿过一座三层空间' : 'Through three layers of space'}</h2>
              <p className="px-hint">{reduced ? (zh ? '减少动态模式：选择静态帧观察位移' : 'Reduced motion: choose a still frame') : (zh ? '向下滚动，穿过山谷、松林，最终抵达落日湖岸。' : 'Scroll through the valley and forest to arrive at the lakeshore at dusk.')}</p>
            </div>
            <div className="px-options">
              <div className="px-segment" role="group" aria-label={zh ? '滚动模式' : 'Scroll mode'}>
                {(['depth', 'flat', 'compare'] as const).map(item => (
                  <button type="button" key={item} aria-pressed={mode === item} onClick={() => setMode(item)}>{labels[item]}</button>
                ))}
              </div>
              <button type="button" className="px-mark-toggle" aria-pressed={markers} onClick={() => setMarkers(!markers)}>{zh ? '图层标记' : 'Layer markers'}</button>
            </div>
          </div>
          <div className={`px-composition ${mode === 'compare' ? 'px-comparison' : ''}`}>
            {mode === 'compare' ? (
              <>
                <figure><figcaption>A / {labels.flat}</figcaption>{art(flat)}</figure>
                <figure><figcaption>B / {labels.depth}</figcaption>{art(depth)}</figure>
              </>
            ) : (
              <>{art(offsets)}
              <div className="px-image-caption"><span>{zh?scenes[scene].zh:scenes[scene].en}</span><span>{String(scene+1).padStart(2,'0')} / 03</span></div></>
            )}
            <div className="px-progress-bar" aria-hidden="true"><span style={{ width: `${p * 100}%` }} /></div>
          </div>
          <div className="px-instruments">
            <div className="px-readouts" aria-label={zh ? '当前图层位移' : 'Current layer displacements'}>
              {(zh?scenes[scene].layersZh:scenes[scene].layersEn).map((label,index) => (
                <div className="px-readout" key={index}><span className={`px-swatch px-swatch-${index}`}/><span>{label}</span><strong>{Math.round(offsets[index])} <small>px</small></strong></div>
              ))}
            </div>
            <div className="px-frame">
              <span className="px-progress-number">{Math.round(p*100)}%</span><span className="px-scene-indicator" aria-hidden="true">{String(scene+1).padStart(2,'0')}/03</span>
              {reduced ? (
                <div className="px-segment" role="group" aria-label={zh ? '静态帧' : 'Still frames'}>
                  {[0, .5, 1].map(value => <button type="button" key={value} aria-pressed={p === value} onClick={() => jumpProgress(value)}>{Math.round(value*100)}%</button>)}
                </div>
              ) : (
                <input type="range" min="0" max="100" value={Math.round(p*100)} onChange={event => jumpProgress(Number(event.currentTarget.value)/100)} aria-label={zh ? '场景滚动进度' : 'Scene scroll progress'} />
              )}
            </div>
          </div>
        </div>
      </section>
      <Horizontal locale={locale} reduced={reduced} speed={speed} reverse={reverse} />
    </div>
  )
}
