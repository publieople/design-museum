import {useState,type CSSProperties} from 'react'
import type { ControlValues } from '../data/types'
import { TEXT_PALETTES,TEXT_PALETTE_FALLBACK } from '../data/palettes'
import {useLocale} from '../i18n'
import {pick} from '../i18n/pick'
import {boolValue,numberValue,stringValue} from '../lib/controls'
import {usePrefersReducedMotion} from '../lib/motion'
import './gradient-text.css'

const T={
 label:{zh:'视觉文字 / 色彩实验',en:'TYPE IN COLOR / COLOR STUDY'},title:{zh:'让颜色穿过字形',en:'Color through letterforms.'},
 intro:{zh:'同一份海报，左侧把一整条渐变裁进文字，右侧保留实色。转动角度，观察颜色如何跨越每一行。',en:'The same poster, with one gradient clipped into its letters on the left and solid type on the right. Rotate the angle and watch color move across each line.'},
 gradient:{zh:'整块渐变',en:'ONE SHARED GRADIENT'},solid:{zh:'实色对照',en:'SOLID COMPARISON'},
 lines:{zh:['雨后','色光','漫游'],en:['AFTER','THE','RAIN']},
 caption:{zh:'一场关于天气与视觉的实验展览',en:'An exhibition on weather and perception'}, date:{zh:'2026 / 色彩研究 03',en:'2026 / COLOR STUDY 03'},
 angle:{zh:'方向',en:'ANGLE'},palette:{zh:'色组',en:'PALETTE'},start:{zh:'首色位置',en:'FIRST STOP'},hue:{zh:'色相流动',en:'HUE FLOW'},
 sunset:{zh:'朱红 · 赭金',en:'Red / ochre'},ocean:{zh:'墨 · 朱红',en:'Ink / red'},acid:{zh:'松绿 · 陶土',en:'Pine / clay'},
 note:{zh:'整段标题的背景连续，换行不会重启渐变。',en:'The title shares one background: wrapping never restarts the gradient.'},
}
export default function GradientTextLive({values={},onChange,paused=false}:{values?:ControlValues;onChange?:(id:string,v:ControlValues[string])=>void;paused?:boolean}){
 const locale=useLocale(),reduced=usePrefersReducedMotion()
 const [local,setLocal]=useState<ControlValues>({}),v={...local,...values}
 const t=(key:Exclude<keyof typeof T,'lines'>)=>pick(T[key],locale)
 const angle=numberValue(v,'angle',120),start=numberValue(v,'startStop',0),palette=stringValue(v,'palette','sunset'),hue=boolValue(v,'hue',false)
 const colors=TEXT_PALETTES[palette]??TEXT_PALETTES[TEXT_PALETTE_FALLBACK]
 const set=(id:string,value:ControlValues[string])=>onChange?onChange(id,value):setLocal(old=>({...old,[id]:value}))
 const formula=`linear-gradient(${angle}deg, ${colors[0]} ${start}%, ${colors[1]} 100%)`
 const poster=(gradient:boolean)=><article className="gt-poster" data-gt-poster={gradient?'gradient':'solid'}><div className="gt-poster-top"><span>CHROMA / 03</span><span>2026</span></div><div className={'gt-type '+(gradient?'gt-type-gradient':'')+(gradient&&hue&&!reduced&&!paused?' gt-hue':'')} data-gt-title={gradient?'gradient':'solid'} style={gradient?{'--gt-gradient':formula}as CSSProperties:undefined} aria-label={T.lines[locale].join(' ')}>{T.lines[locale].map((line,index)=><span key={index} aria-hidden="true">{line}</span>)}</div><div className="gt-poster-bottom"><span>{t('caption')}</span><span aria-hidden="true">↘</span></div></article>
 return <section className="gt-studio" data-hall="type"><header className="gt-hero"><div><span className="gt-kicker">{t('label')}</span><h2>{t('title')}</h2></div><p>{t('intro')}</p></header><div className="gt-controls"><label><span>{t('angle')} <strong>{angle}°</strong></span><input data-gt-angle type="range" min={0} max={360} step={5} value={angle} onChange={e=>set('angle',Number(e.currentTarget.value))}/></label><label><span>{t('start')} <strong>{start}%</strong></span><input data-gt-stop type="range" min={0} max={100} step={5} value={start} onChange={e=>set('startStop',Number(e.currentTarget.value))}/></label><div className="gt-palettes" role="group" aria-label={t('palette')}>{(['sunset','ocean','acid']as const).map(key=><button key={key} aria-pressed={palette===key} data-gt-palette={key} title={t(key)} aria-label={t(key)} onClick={()=>set('palette',key)} style={{background:`linear-gradient(135deg,${TEXT_PALETTES[key][0]},${TEXT_PALETTES[key][1]})`}}/>)}</div><button className="gt-toggle" aria-pressed={hue} onClick={()=>set('hue',!hue)}>{t('hue')} {hue?'●':'○'}</button></div><div className="gt-compare"><div><div className="gt-name">{t('gradient')} <span>{angle}°</span></div>{poster(true)}</div><div><div className="gt-name">{t('solid')} <span>01</span></div>{poster(false)}</div></div><footer className="gt-note"><code>{formula}</code><p>{t('note')}</p></footer></section>
}
