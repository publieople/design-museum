import {useState,type CSSProperties} from 'react'
import type {ControlValues} from '../data/types'
import {useLocale} from '../i18n'
import {pick} from '../i18n/pick'
import {boolValue,numberValue} from '../lib/controls'
import './text-stroke.css'

const T={
 kicker:{zh:'轮廓字体 / 海报实验',en:'OUTLINE TYPE / POSTER STUDY'},title:{zh:'保留轮廓，拿掉填充',en:'Keep the edge. Lose the fill.'},intro:{zh:'两个展板使用同一个描边宽度、字号与文字，分别放在浅底和深底。切换实心填充，观察笔画内部是否消失。',en:'Both posters use the same stroke width, size, and text on light and dark grounds. Toggle the fill to see what happens inside the letterforms.'},
 light:{zh:'浅色展板',en:'LIGHT POSTER'},dark:{zh:'深色展板',en:'DARK POSTER'},width:{zh:'描边宽度',en:'STROKE WIDTH'},size:{zh:'字号',en:'TYPE SIZE'},hollow:{zh:'空心',en:'Outline'},solid:{zh:'实心填充',en:'Filled'},baseline:{zh:'无描边实色对照',en:'SOLID TYPE WITHOUT STROKE'},note:{zh:'描边文字用 -webkit-text-stroke 控制边缘，实色填充独立控制。标题适合粗轮廓，正文仍应保持高对比度。',en:'Use -webkit-text-stroke for the edge and control the fill independently. Large headlines suit an outline; body copy still needs high contrast.'},
 lines:{zh:['轮廓','形态','线条'],en:['FORM','LINE','TYPE']},poster:{zh:'设计展 / 第 04 期',en:'DESIGN EXHIBITION / 04'},
}
export default function TextStrokeLive({values={},onChange}:{values?:ControlValues;onChange?:(id:string,v:ControlValues[string])=>void}){
 const locale=useLocale(),t=(k:Exclude<keyof typeof T,'lines'>)=>pick(T[k],locale)
 const [local,setLocal]=useState<ControlValues>({}),v={...local,...values}
 const width=numberValue(v,'width',2),size=numberValue(v,'size',56),fill=boolValue(v,'fill',false)
 const set=(id:string,value:ControlValues[string])=>onChange?onChange(id,value):setLocal(old=>({...old,[id]:value}))
 const css={'--ts-width':`${width}px`,'--ts-size':`${size}px`}as CSSProperties
 const poster=(dark:boolean)=><article className={'ts-poster '+(dark?'ts-dark':'ts-light')} data-ts-poster={dark?'dark':'light'}><div className="ts-poster-head"><span>LINE STUDY / 04</span><span>2026</span></div><div className="ts-poster-grid"><div className="ts-type" data-ts-text aria-label={T.lines[locale].join(' ')}>{T.lines[locale].map((line,index)=><span aria-hidden="true" key={index}>{line}</span>)}</div><svg viewBox="0 0 180 220" aria-hidden="true" className="ts-art"><g fill="none" stroke="currentColor" strokeWidth={width}><path d="M90 9V210M13 110H167"/>{Array.from({length:5},(_,i)=><ellipse key={i} cx="90" cy="110" rx={14+i*16} ry={26+i*16}/>)}<path d="M18 18L160 200M160 18L18 200" strokeDasharray="4 7"/></g></svg></div><div className="ts-poster-foot"><span>{t('poster')}</span><span>02 / 04</span></div></article>
 return <section className="ts-studio" data-hall="type" data-ts-fill={fill} style={css}><header className="ts-hero"><div><span className="ts-kicker">{t('kicker')}</span><h2>{t('title')}</h2></div><p>{t('intro')}</p></header><div className="ts-controls"><label><span>{t('width')} <strong>{width}px</strong></span><input data-ts-width type="range" min={.5} max={4} step={.5} value={width} onChange={e=>set('width',Number(e.currentTarget.value))}/></label><label><span>{t('size')} <strong>{size}px</strong></span><input data-ts-size type="range" min={24} max={96} step={4} value={size} onChange={e=>set('size',Number(e.currentTarget.value))}/></label><div className="ts-fill" role="group" aria-label={t('solid')}><button data-ts-fill-option="outline" aria-pressed={!fill} onClick={()=>set('fill',false)}>{t('hollow')}</button><button data-ts-fill-option="solid" aria-pressed={fill} onClick={()=>set('fill',true)}>{t('solid')}</button></div></div><div className="ts-compare"><div><div className="ts-label">{t('light')}<span>{width}px</span></div>{poster(false)}</div><div><div className="ts-label">{t('dark')}<span>{width}px</span></div>{poster(true)}</div></div><div className="ts-baseline"><div><span className="ts-kicker">{t('baseline')}</span><p>{t('note')}</p></div><strong aria-label={T.lines[locale][0]}>{T.lines[locale][0]}</strong></div></section>
}
