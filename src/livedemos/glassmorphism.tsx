import { useState, type CSSProperties } from 'react'
import { useLocale } from '../i18n'
import { pick } from '../i18n/pick'
import type { ControlValues } from '../data/types'
import './glassmorphism.css'

const T = {
  eyebrow: { zh: '材质实验 / 海湾天气工作台', en: 'MATERIAL STUDY / BAY WEATHER DASHBOARD' },
  title: { zh: '把玻璃的边缘照亮', en: 'Light up the edges of glass.' },
  intro: { zh: '同一个真实界面，用毛玻璃打底，再独立控制描边、高光、投影和透明度。切换纯毛玻璃与完整玻璃拟态，比较材质的空间感。', en: 'Start with backdrop blur. Independently control edge highlights, shadows and translucency on the same real interface. Compare frosted glass with full glassmorphism.' },
  full: { zh: '玻璃拟态', en: 'Glassmorphism' }, plain: { zh: '纯毛玻璃', en: 'Frosted only' },
  location: { zh: '北湾 · 观察站 07', en: 'North Bay / station 07' }, sample: { zh: '模拟天气 · 本地样例', en: 'Simulated weather / local sample' },
  today: { zh: '今天', en: 'Today' }, next: { zh: '明天', en: 'Tomorrow' }, weekend: { zh: '周末', en: 'Weekend' },
  clear: { zh: '晴间多云', en: 'Partly cloudy' }, rain: { zh: '短时阵雨', en: 'Passing showers' }, sun: { zh: '天气晴朗', en: 'Clear skies' },
  chance: { zh: '降雨概率', en: 'Rain chance' }, humidity: { zh: '相对湿度', en: 'Humidity' },
  wind: { zh: '海风', en: 'Sea breeze' }, windLabel: { zh: '西北风', en: 'NW wind' },
  visibility: { zh: '能见度', en: 'Visibility' }, hours: { zh: '未来 6 小时', en: 'Next 6 hours' }, now: { zh: '现在', en: 'Now' },
  air: { zh: '空气质量', en: 'Air quality' }, good: { zh: '优', en: 'Good' },
  sunSet: { zh: '日落', en: 'Sunset' }, sunLabel: { zh: '海平面日落', en: 'Horizon sunset' },
  opacity: { zh: '面板填充透明度', en: 'Panel fill opacity' }, edge: { zh: '描边 / 高光', en: 'Border / highlight' }, shadow: { zh: '投影', en: 'Shadow' }, blur: { zh: '模糊', en: 'Backdrop blur' }, radius: { zh: '圆角', en: 'Radius' },
  note: { zh: '纯毛玻璃仍然保留底色透明度和模糊。玻璃拟态额外增加高光描边和投影，放大了悬浮的层次感。透明度是本现场额外的观察变量。', en: 'Frosted-only retains the translucent fill and blur. Glassmorphism adds highlighted edges and shadow to strengthen depth. Fill opacity is an extra observation variable in this live scene.' },
} as const
const FORECASTS = [
  { temp: 21, hi:24, lo:17, rain:12, humidity:63, wind:14, visibility:18, air:24,sunset:'18:42',weather:'clear' as const,temps:[21,23,24,23,20,18] },
  { temp: 18, hi:20, lo:15, rain:68, humidity:82, wind:22, visibility:8, air:19,sunset:'18:41',weather:'rain' as const,temps:[18,19,20,18,17,16] },
  { temp: 23, hi:26, lo:19, rain:4, humidity:50, wind:8, visibility:24, air:21,sunset:'18:39',weather:'sun' as const,temps:[23,24,26,25,22,20] },
]
function WeatherIcon({ type = 'clear' }: { type?: 'clear'|'rain'|'sun' }) {
  return <svg viewBox="0 0 100 82" aria-hidden="true">
    {type!=='rain'&&<><circle cx="51" cy="31" r="19" fill="#f6d27e"/>{Array.from({length:8},(_,i)=><path key={i} d="M51 4v-3" stroke="#ffe2a2" strokeWidth="2.4" strokeLinecap="round" transform={`rotate(${i*45} 51 31)`}/>)}</>}
    {type!=='sun'&&<path d="M19 67c-10 0-15-8-15-16s7-18 17-18c2-14 13-23 26-23 15 0 25 9 28 24h4c12 0 20 8 20 17s-7 16-18 16Z" fill="#e9efeb" stroke="#f6fbf5" strokeWidth="1.5"/>}
    {type==='rain'&&<g stroke="#9fd5ef" strokeWidth="3.5" strokeLinecap="round"><path d="m25 73-4 7m20-7-4 7m20-7-4 7m20-7-4 7"/></g>}
  </svg>
}
function BayScene() {
  return <svg className="gm-scene" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="gm-sky" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#182e52"/><stop offset=".45" stopColor="#3f5481"/><stop offset="1" stopColor="#794b66"/></linearGradient>
      <linearGradient id="gm-wave" x1="0" y1="0" x2="1" y2=".6"><stop stopColor="#28495b"/><stop offset=".45" stopColor="#39867b"/><stop offset="1" stopColor="#192d4d"/></linearGradient>
      <radialGradient id="gm-sunset"><stop stopColor="#e5ab76" stopOpacity=".8"/><stop offset="1" stopColor="#d18b80" stopOpacity="0"/></radialGradient>
      <pattern id="gm-grain" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".4" fill="#fff" opacity=".2"/><circle cx="7" cy="6" r=".4" fill="#fff" opacity=".15"/></pattern>
    </defs>
    <rect width="1200" height="700" fill="url(#gm-sky)"/>
    <circle cx="890" cy="170" r="245" fill="url(#gm-sunset)"/>
    <circle cx="900" cy="169" r="62" fill="#d5a47b" opacity=".46"/>
    <path d="M0 0q206 160 408 140T802 45 1200 40" fill="none" stroke="#7ec3bc" strokeWidth="55" opacity=".15"/>
    <path d="M0 45q206 160 408 140T802 90 1200 85" fill="none" stroke="#a4cfb4" strokeWidth="18" opacity=".14"/>
    {[0,1,2,3,4,5,6,7,8,9,10,11].map(i=><g key={i}><circle cx={84+i*87} cy={55+((i*67)%190)} r={i%3===0?2.1:1.25} fill="#f0eddb" opacity=".5"/><path d={`M${82+i*87} ${55+((i*67)%190)}h4`} stroke="#f6e8c9" opacity=".35"/></g>)}
    <path d="M0 342 120 264 238 330 378 216 519 332 699 258 841 335 976 260 1200 331V700H0Z" fill="#1f3a58"/>
    <path d="M0 390 178 313 296 384 448 291 596 383 743 331 895 393 1033 319 1200 406V700H0Z" fill="#203d51"/>
    <path d="M0 430q200-38 400 0t400 0 400 0v270H0Z" fill="url(#gm-wave)"/>
    {Array.from({length:9},(_,i)=><path key={i} d={`M-30 ${460+30*i}q190-25 370 0t370 0 520 0`} stroke="#b0c8b8" opacity={.25-i*.018} fill="none" strokeWidth="2"/>)}
    <path d="M0 600 205 534 385 561 495 670 900 700H0Z" fill="#253b4a"/>
    <path d="M37 599 190 548l154 22" fill="none" stroke="#90b5a4" opacity=".44" strokeWidth="3"/>
    {[48,85,128,176,237,287,326].map((x,i)=><g key={i} transform={`translate(${x} ${565-((i*19)%45)})`}><rect width="21" height="16" fill="#132a39"/><path d="M-2 0 11-10l12 10Z" fill="#172d3f"/><rect x="5" y="6" width="5" height="5" fill="#d0aa77"/></g>)}
    <rect width="1200" height="700" fill="url(#gm-grain)"/>
  </svg>
}

export default function GlassmorphismLive({ values }: { values?: ControlValues } = {}) {
  const locale = useLocale()
  const blur = Number(values?.blur ?? 16)
  const border = Number(values?.border ?? 30)
  const shadow = Number(values?.shadow ?? 30)
  const radius = Number(values?.radius ?? 18)
  const [fill, setFill] = useState(13)
  const [mode, setMode] = useState<'full'|'plain'>('full')
  const [day, setDay] = useState(0)
  const forecast = FORECASTS[day]
  const edge = mode === 'full' ? border : 0
  const depth = mode === 'full' ? shadow : 0
  const style = {'--gm-blur':`${blur}px`, '--gm-edge':`${edge}%`, '--gm-shadow':`${depth}%`, '--gm-fill':`${fill}%`, '--gm-radius':`${radius}px`} as CSSProperties
  return (
    <section className="gm-experience" style={style}>
      <header className="gm-header"><div><p className="gm-kicker">V–02 / {pick(T.eyebrow,locale)}</p><h2>{pick(T.title,locale)}</h2><p>{pick(T.intro,locale)}</p></div><div className="gm-mode" role="group" aria-label={pick(T.full,locale)}><button type="button" aria-pressed={mode==='plain'} onClick={()=>setMode('plain')}>{pick(T.plain,locale)}</button><button type="button" aria-pressed={mode==='full'} onClick={()=>setMode('full')}>{pick(T.full,locale)}</button></div></header>
      <div className="gm-weather" data-mode={mode}>
        <BayScene/>
        <div className="gm-top"><div><span className="gm-logo" aria-hidden="true">◒</span><span>{pick(T.location,locale)}</span></div><span>{pick(T.sample,locale)}</span></div>
        <div className="gm-layout">
          <div className="gm-panel gm-primary">
            <nav className="gm-days" aria-label={pick(T.today,locale)}>
              {[T.today,T.next,T.weekend].map((d,i)=><button type="button" key={i} aria-pressed={day===i} onClick={()=>setDay(i)}>{pick(d,locale)}</button>)}
            </nav>
            <div className="gm-hero-weather"><div><p className="gm-condition">{pick(T[forecast.weather],locale)}</p><output data-testid="glass-weather-temp" className="gm-temperature">{forecast.temp}<span>°</span></output><p className="gm-highlow">↑ {forecast.hi}° <span>↓ {forecast.lo}°</span></p></div><WeatherIcon type={forecast.weather}/></div>
            <div className="gm-mini"><div><span>{pick(T.chance,locale)}</span><b>{forecast.rain}%</b></div><div><span>{pick(T.humidity,locale)}</span><b>{forecast.humidity}%</b></div><div><span>{pick(T.visibility,locale)}</span><b>{forecast.visibility} km</b></div></div>
          </div>
          <div className="gm-panel gm-hourly"><h3>{pick(T.hours,locale)}</h3><div>{forecast.temps.map((t,i)=><div className="gm-hour" key={i}><small>{i===0?pick(T.now,locale):`${String(14+i).padStart(2,'0')}:00`}</small><WeatherIcon type={i>3&&day!==1?'sun':forecast.weather}/><b>{t}°</b></div>)}</div></div>
          <div className="gm-panel gm-wind"><h3>{pick(T.wind,locale)}</h3><div className="gm-compass" aria-hidden="true"><span>N</span><span>E</span><span>S</span><span>W</span><i/></div><b>{forecast.wind}<small> km/h</small></b><span>{pick(T.windLabel,locale)}</span></div>
          <div className="gm-panel gm-air"><h3>{pick(T.air,locale)}</h3><p><b>{forecast.air}</b> AQI</p><div className="gm-air-track"><span/></div><span>{pick(T.good,locale)}</span></div>
          <div className="gm-panel gm-sunset"><h3>{pick(T.sunSet,locale)}</h3><svg viewBox="0 0 120 54" aria-hidden="true"><path d="M8 46a52 52 0 0 1 104 0" fill="none" stroke="#e8dcbb" strokeWidth="1.4" strokeDasharray="3 3"/><path d="M8 46h104" stroke="#e8dcbb" strokeWidth="1.4"/><circle cx="95" cy="14" r="7" fill="#f4cc83"/></svg><b>{forecast.sunset}</b><span>{pick(T.sunLabel,locale)}</span></div>
        </div>
      </div>
      <div className="gm-instrument"><label htmlFor="gm-fill" className="gm-fill">{pick(T.opacity,locale)}<output>{fill}%</output><input id="gm-fill" type="range" min={0} max={35} step={1} value={fill} onChange={e=>setFill(Number(e.target.value))}/></label><div className="gm-values"><span>{pick(T.edge,locale)} <b>{edge}%</b></span><span>{pick(T.shadow,locale)} <b>{depth}%</b></span><span>{pick(T.blur,locale)} <b>{blur}px</b></span><span>{pick(T.radius,locale)} <b>{radius}px</b></span></div></div>
      <p className="gm-note">{pick(T.note,locale)}</p>
    </section>
  )
}
