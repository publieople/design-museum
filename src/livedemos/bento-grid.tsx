import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { ControlValues } from '../data/types'
import { useLocale } from '../i18n'
import { pick } from '../i18n/pick'
import './bento-grid.css'

const T = {
  eyebrow: { zh: '布局实验 / 家庭能量仪表盘', en: 'LAYOUT STUDY / HOME ENERGY DASHBOARD' },
  title: { zh: '主次有别，一目了然', en: 'Hierarchy at a glance.' },
  intro: { zh: '同一组家庭数据，换一种格子关系。切换 Bento 和等宽网格，再改变模拟屏幕宽度。', en: 'Same home data, different tile hierarchy. Switch between Bento and uniform grids, then resize the simulated dashboard.' },
  bento: { zh: 'Bento 网格', en: 'Bento grid' }, uniform: { zh: '等宽网格', en: 'Uniform grid' },
  width: { zh: '画布宽度', en: 'Canvas width' }, columns: { zh: '实际列数', en: 'Actual columns' },
  dashboard: { zh: '澄明之家', en: 'Clearhouse' }, today: { zh: '今天 · 能量概览', en: 'Today / energy overview' },
  sample: { zh: '虚构样例', en: 'Sample data' },
  energy: { zh: '今日用电', en: 'Energy today' }, compared: { zh: '比昨日少 18%', en: '18% less than yesterday' },
  solar: { zh: '太阳能', en: 'Solar' }, producing: { zh: '当前发电', en: 'Generating now' },
  battery: { zh: '家庭储能', en: 'Home battery' }, capacity: { zh: '剩余储能', en: 'Charge remaining' },
  timeline: { zh: '能量曲线', en: 'Energy curve' }, use: { zh: '用电', en: 'Usage' }, generate: { zh: '发电', en: 'Generation' },
  comfort: { zh: '室内环境', en: 'Indoor climate' }, indoor: { zh: '室温', en: 'Temperature' }, humid: { zh: '湿度', en: 'Humidity' },
  devices: { zh: '在线设备', en: 'Connected devices' }, active: { zh: '当前运行', en: 'Running now' },
  lights: { zh: '客厅照明', en: 'Living room lights' }, pump: { zh: '热泵', en: 'Heat pump' }, charging: { zh: '电动车充电', en: 'EV charging' },
  source: { zh: '主要能源', en: 'Power source' }, renewable: { zh: '来自太阳能', en: 'From solar' },
  footer: { zh: '采用同一份内容，Bento 通过不同跨格强化层级；等宽网格则给予每个模块相同的面积。', en: 'The content is unchanged. Bento emphasizes hierarchy through different spans; uniform grids give each module equal space.' },
} as const

export default function BentoGridLive({ values }: { values?: ControlValues } = {}) {
  const locale = useLocale()
  const columns = Number(values?.columns ?? 4)
  const gap = Number(values?.gap ?? 8)
  const rowHeight = Number(values?.rowHeight ?? 46)
  const radius = Number(values?.radius ?? 14)
  const [layout, setLayout] = useState<'bento' | 'uniform'>('bento')
  const [width, setWidth] = useState(1120)
  const [actual, setActual] = useState(columns)
  const [actualWidth, setActualWidth] = useState(1120)
  const canvas = useRef<HTMLDivElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const measure = () => {
      setActualWidth(Math.round(el.getBoundingClientRect().width))
      const computed = grid.current && getComputedStyle(grid.current).gridTemplateColumns
      if (computed) setActual(computed.split(' ').filter(Boolean).length)
    }
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    if (grid.current) ro.observe(grid.current)
    measure()
    return () => ro.disconnect()
  }, [columns, layout, width])
  const style = { '--be-cols': columns, '--be-gap': `${gap}px`, '--be-row': `${rowHeight}px`, '--be-radius': `${radius}px`, '--be-width': `${width}px` } as CSSProperties
  return (
    <section className="be-experience" style={style}>
      <header className="be-head">
        <div><p className="be-kicker">L–04 / {pick(T.eyebrow, locale)}</p><h2>{pick(T.title, locale)}</h2><p className="be-intro">{pick(T.intro, locale)}</p></div>
        <div className="be-dial">
          <div role="group" aria-label={pick(T.bento, locale)} className="be-segment">
            <button type="button" aria-pressed={layout === 'bento'} onClick={() => setLayout('bento')}>{pick(T.bento, locale)}</button>
            <button type="button" aria-pressed={layout === 'uniform'} onClick={() => setLayout('uniform')}>{pick(T.uniform, locale)}</button>
          </div>
          <div className="be-width">
            <label htmlFor="be-width">{pick(T.width, locale)} <output data-testid="bento-width">{actualWidth}px</output></label>
            <input id="be-width" type="range" min={320} max={1280} step={20} value={width} onChange={e => setWidth(Number(e.target.value))}/>
            <div><button type="button" onClick={() => setWidth(360)}>360</button><button type="button" onClick={() => setWidth(768)}>768</button><button type="button" onClick={() => setWidth(1120)}>1120</button></div>
          </div>
        </div>
      </header>
      <div className="be-window" ref={canvas}>
        <div className="be-window-head">
          <div className="be-wordmark"><span aria-hidden="true">◒</span><div><b>{pick(T.dashboard, locale)}</b><small>{pick(T.today, locale)}</small></div></div>
          <div className="be-actual"><b>{actual}</b> {pick(T.columns, locale)} <span>· {pick(T.sample, locale)}</span></div>
        </div>
        <div ref={grid} className="be-grid" data-layout={layout}>
          <article className="be-card be-energy">
            <div className="be-card-label"><span>◷</span>{pick(T.energy, locale)}</div>
            <div className="be-energy-main"><p><b>12.4</b><small> kWh</small></p><div className="be-saving">↘ {pick(T.compared, locale)}</div></div>
            <svg viewBox="0 0 220 140" aria-hidden="true"><defs><linearGradient id="be-energy-fill" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#c8e58d"/><stop offset="1" stopColor="#7baa66"/></linearGradient></defs><path d="M10 115a100 100 0 0 1 200 0" fill="none" stroke="#ffffff25" strokeWidth="14" strokeLinecap="round"/><path d="M10 115a100 100 0 0 1 160-80" fill="none" stroke="url(#be-energy-fill)" strokeWidth="14" strokeLinecap="round"/><g stroke="#f4f4e1" strokeWidth="1.5" opacity=".5">{Array.from({length:11},(_,i)=><line key={i} x1={110+82*Math.cos(Math.PI+i*Math.PI/10)} y1={115+82*Math.sin(Math.PI+i*Math.PI/10)} x2={110+89*Math.cos(Math.PI+i*Math.PI/10)} y2={115+89*Math.sin(Math.PI+i*Math.PI/10)}/>)}</g><circle cx="110" cy="108" r="11" fill="#c7e58b"/><path d="M110 108 160 51" stroke="#c7e58b" strokeWidth="5" strokeLinecap="round"/></svg>
          </article>
          <article className="be-card be-solar"><div className="be-card-label"><span>☀</span>{pick(T.solar, locale)}</div><p className="be-value">3.8<small> kW</small></p><small>{pick(T.producing, locale)}</small><svg viewBox="0 0 90 44" aria-hidden="true"><path d="M0 41Q12 40 24 28T48 6T72 20L90 39" stroke="currentColor" fill="none" strokeWidth="2.5"/><path d="M0 41Q12 40 24 28T48 6T72 20L90 39V44H0Z" fill="currentColor" opacity=".15"/></svg></article>
          <article className="be-card be-battery"><div className="be-card-label"><span>▣</span>{pick(T.battery, locale)}</div><p className="be-value">82<small>%</small></p><small>{pick(T.capacity, locale)}</small><div className="be-battery-meter"><span/><span/><span/><span/><span/><span className="be-off"/></div></article>
          <article className="be-card be-chart">
            <div className="be-card-label">{pick(T.timeline, locale)} <span className="be-chart-key"><i/> {pick(T.generate, locale)} <i/> {pick(T.use, locale)}</span></div>
            <svg viewBox="0 0 360 130" preserveAspectRatio="none" aria-label={pick(T.timeline, locale)}>
              <g stroke="var(--be-gridline)" strokeWidth="1" strokeDasharray="4 4"><path d="M0 16h360M0 44h360M0 72h360M0 100h360"/></g>
              <path d="M0 110 30 108 60 104 90 72 120 45 150 29 180 19 210 27 240 51 270 78 300 104 330 108 360 111V130H0Z" fill="#a4be8d" opacity=".4"/>
              <path d="M0 110 30 108 60 104 90 72 120 45 150 29 180 19 210 27 240 51 270 78 300 104 330 108 360 111" fill="none" stroke="#65854d" strokeWidth="2.7" strokeLinejoin="round"/>
              <path d="M0 83 30 91 60 95 90 59 120 55 150 62 180 75 210 71 240 58 270 48 300 33 330 65 360 80" fill="none" stroke="#c37b46" strokeWidth="2.7" strokeLinejoin="round"/>
            </svg>
            <div className="be-chart-hours"><span>00</span><span>06</span><span>12</span><span>18</span><span>24h</span></div>
          </article>
          <article className="be-card be-climate"><div className="be-card-label">{pick(T.comfort, locale)}</div><div className="be-climate-values"><p><small>{pick(T.indoor, locale)}</small><b>23.5°</b></p><p><small>{pick(T.humid, locale)}</small><b>46%</b></p></div><span className="be-weather-art" aria-hidden="true">☀</span></article>
          <article className="be-card be-devices"><div className="be-card-label">{pick(T.devices, locale)} <b>3</b></div>{[T.lights,T.pump,T.charging].map((item,i)=><div className="be-device" key={i}><span>{['◉','≈','⌁'][i]}</span><span>{pick(item, locale)}</span><i/></div>)}</article>
          <article className="be-card be-source"><div className="be-card-label">{pick(T.source, locale)}</div><div className="be-ring" aria-hidden="true"><b>72%</b></div><small>{pick(T.renewable, locale)}</small></article>
        </div>
      </div>
      <p className="be-note">{pick(T.footer, locale)} <code>grid-template-columns: repeat({actual}, 1fr); gap: {gap}px;</code></p>
    </section>
  )
}
