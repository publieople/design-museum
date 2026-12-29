import {useState,type CSSProperties} from 'react'
import type {ControlValues} from '../data/types'
import {useLocale} from '../i18n'
import {pick} from '../i18n/pick'
import {boolValue,numberValue,stringValue} from '../lib/controls'
import './variable-font.css'

const T={
 kicker:{zh:'字体铸造厂 / 字重轴',en:'TYPE FOUNDRY / WEIGHT AXIS'},title:{zh:'一套字体，无数个重量',en:'One font. Many weights.'},intro:{zh:'拖动 wght 轴，观察同一组字形的笔画连续变粗。右侧 400 与 700 是固定参照，不随滑块变化。',en:'Drag the wght axis to see the strokes thicken continuously. The 400 and 700 specimens stay fixed for comparison.'},weight:{zh:'指定字重',en:'REQUESTED WEIGHT'},applied:{zh:'实际字重',en:'APPLIED WEIGHT'},continuous:{zh:'连续轴',en:'Continuous axis'},steps:{zh:'模拟固定档位',en:'Emulated fixed steps'},ruler:{zh:'字重对照尺',en:'WEIGHT RULER'},font:{zh:'字体家族',en:'FONT FAMILY'},regular:{zh:'常规字重',en:'Regular'},bold:{zh:'粗字重',en:'Bold'},note:{zh:'示例字形使用真正加载的拉丁可变字体，中文标题不伪装成字体轴变化。',en:'The specimen uses the loaded Latin variable font, not a simulated change to unsupported Chinese glyphs.'},digits:{zh:'数字与正文',en:'NUMERALS & BODY'},
}
const RULER=[300,400,500,600,700]
function quantize(value:number,steps:number){if(steps<=1)return Math.round(value);const n=400/(steps-1);return Math.round(300+Math.round((value-300)/n)*n)}
export default function VariableFontLive({values={},onChange}:{values?:ControlValues;onChange?:(id:string,v:ControlValues[string])=>void}){
 const locale=useLocale(),t=(k:keyof typeof T)=>pick(T[k],locale)
 const [local,setLocal]=useState<ControlValues>({}),v={...local,...values}
 const weight=Math.min(700,Math.max(300,numberValue(v,'wght',450))),steps=Math.min(9,Math.max(1,numberValue(v,'steps',1))),family=stringValue(v,'family','display')==='mono'?'mono':'display',ruler=boolValue(v,'ruler',true)
 const applied=quantize(weight,steps)
 const set=(id:string,value:ControlValues[string])=>onChange?onChange(id,value):setLocal(old=>({...old,[id]:value}))
 const style=(w:number)=>({fontFamily:family==='mono'?'var(--font-mono)':'var(--font-specimen)',fontWeight:w,fontVariationSettings:`"wght" ${w}`}as CSSProperties)
 return <section className="vf-studio" data-hall="type" data-vf-family={family} data-vf-weight={applied}><header className="vf-hero"><div><span className="vf-kicker">{t('kicker')}</span><h2>{t('title')}</h2></div><p>{t('intro')}</p></header><div className="vf-controls"><label><span>{t('weight')} <strong>{weight}</strong></span><input data-vf-axis type="range" min={300} max={700} step={1} value={weight} onChange={e=>set('wght',Number(e.currentTarget.value))}/></label><div className="vf-families" role="group" aria-label={t('font')}><button data-vf-family-button="display" aria-pressed={family==='display'} onClick={()=>set('family','display')}>Space Grotesk</button><button data-vf-family-button="mono" aria-pressed={family==='mono'} onClick={()=>set('family','mono')}>JetBrains Mono</button></div><button className="vf-step" data-vf-steps aria-pressed={steps>1} onClick={()=>set('steps',steps>1?1:3)}>{steps>1?`${t('steps')} · ${steps}`:t('continuous')}</button></div>
 <div className="vf-wall"><article className="vf-main"><div className="vf-main-label"><span>{t('applied')}</span><strong data-vf-applied>{applied}</strong></div><div className="vf-large" data-vf-glyph style={style(applied)} aria-label="Aa">Aa.</div><p className="vf-phrase" style={style(applied)}>Form follows feeling.</p><div className="vf-baseline"><span>ABCDEFGHIJKLMNOPQRSTUVWXYZ</span><span>0123456789</span></div></article><div className="vf-comparison">{[400,700].map(w=><article className="vf-reference" key={w}><div><span>{w===400?t('regular'):t('bold')}</span><strong>{w}</strong></div><p data-vf-fixed={w} style={style(w)}>Aa.</p><span style={style(w)}>Form follows feeling.</span></article>)}</div></div>
 {ruler&&<div className="vf-ruler"><div className="vf-ruler-top"><span className="vf-kicker">{t('ruler')}</span><button onClick={()=>set('ruler',false)} aria-label={t('ruler')}>−</button></div><div className="vf-ruler-cells">{RULER.map(w=><div key={w}><span style={style(w)}>Ag</span><small>{w}</small></div>)}</div></div>}
 {!ruler&&<button className="vf-toggle-ruler" onClick={()=>set('ruler',true)}>+ {t('ruler')}</button>}
 <footer className="vf-note"><code>font-variation-settings: "wght" {applied}</code><p>{t('note')}</p></footer></section>
}
