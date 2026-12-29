import {useState,type CSSProperties} from 'react'
import type {LiveDemoProps} from '../livedemos/registry'
import type {ControlValues} from '../data/types'
import {ringStops} from '../data/palettes'
import {useLocale} from '../i18n'
import {pick} from '../i18n/pick'
import {numberValue} from '../lib/controls'
import {usePrefersReducedMotion} from '../lib/motion'
import './gradient-border.css'

const T={
 kicker:{zh:'会员工作台 / 描边实验',en:'MEMBERSHIP WORKBENCH / BORDER STUDY'},title:{zh:'让颜色只停在边缘',en:'Keep color at the edge.'},intro:{zh:'同一张账户卡片使用普通单色描边、静态渐变和旋转渐变。调整宽度、色相、角度与圆角，正文和按钮的位置保持一致。',en:'The same account card uses a plain border, static gradient, and rotating gradient. Adjust width, hue, angle and radius without changing the content or button placement.'},
 plain:{zh:'单色描边',en:'Plain'},static:{zh:'静态渐变',en:'Static gradient'},spin:{zh:'旋转渐变',en:'Rotating gradient'},width:{zh:'描边宽度',en:'WIDTH'},hue:{zh:'起始色相',en:'HUE'},angle:{zh:'渐变角度',en:'ANGLE'},radius:{zh:'圆角',en:'RADIUS'},speed:{zh:'对照速度',en:'COMPARE SPEED'},account:{zh:'创作工作室',en:'Creative Studio'},plan:{zh:'专业会员',en:'Professional member'},label:{zh:'会员权益',en:'MEMBER BENEFITS'},storage:{zh:'作品存储',en:'Project storage'},projects:{zh:'团队项目',en:'Team projects'},exports:{zh:'导出权限',en:'Export access'},all:{zh:'全部格式',en:'All formats'},button:{zh:'查看权益',en:'View benefits'},close:{zh:'收起详情',en:'Hide benefits'},detail:{zh:'可创建项目、保存样本和导出设计文件。此卡片仅为本地演示，不会发起付费操作。',en:'Create projects, save specimens and export design files. This card is a local demonstration and never starts a payment.'},note:{zh:'内层实色背景覆盖 padding-box，外层渐变绘制在 border-box。旋转速度是现场对照值，不改变现有提示词参数。',en:'The solid interior covers the padding box, while the gradient fills the border box. Rotation speed is a local comparison setting, not an entry prompt parameter.'},
}
export default function GradientBorderWorkbench({values={},onChange,paused=false}:LiveDemoProps){
 const locale=useLocale(),reduced=usePrefersReducedMotion(),t=(k:keyof typeof T)=>pick(T[k],locale)
 const [local,setLocal]=useState<ControlValues>({}),v={...local,...values}
 const width=numberValue(v,'width',2),hue=numberValue(v,'hue',14),angle=numberValue(v,'angle',135),radius=numberValue(v,'radius',14)
 const [speed,setSpeed]=useState(6),[details,setDetails]=useState<string[]>([])
 const colors=ringStops(hue)
 const set=(key:string,value:ControlValues[string])=>onChange?onChange(key,value):setLocal(old=>({...old,[key]:value}))
 const style={'--gb-width':`${width}px`,'--gb-angle':`${angle}deg`,'--gb-radius':`${radius}px`,'--gb-color-1':colors[0],'--gb-color-2':colors[1],'--gb-color-3':colors[2],'--gb-speed':`${speed}s`,'--gb-play':paused||reduced?'paused':'running'}as CSSProperties
 const slider=(key:'width'|'angle'|'hue'|'radius',value:number,min:number,max:number,step:number,unit:string)=><label key={key}><span>{t(key)} <strong>{value}{unit}</strong></span><input data-gb-control={key} type="range" value={value} min={min} max={max} step={step} onChange={e=>set(key,Number(e.currentTarget.value))}/></label>
 return <section className="gb-workbench" data-hall="visual" style={style} data-gb-paused={paused||reduced}><header className="gb-hero"><div><span className="gb-kicker">{t('kicker')}</span><h2>{t('title')}</h2></div><p>{t('intro')}</p></header><div className="gb-controls">{slider('width',width,1,6,1,'px')}{slider('hue',hue,0,360,5,'°')}{slider('angle',angle,0,360,5,'°')}{slider('radius',radius,0,28,1,'px')}<label><span>{t('speed')} <strong>{speed}s</strong></span><input data-gb-speed type="range" min={2} max={12} step={1} value={speed} onChange={e=>setSpeed(Number(e.currentTarget.value))}/></label></div><div className="gb-comparison">{(['plain','static','spin']as const).map((mode,i)=>{const open=details.includes(mode);return <div key={mode} className="gb-column"><div className="gb-method">{t(mode)} <span>0{i+1}</span></div><article className={'gb-card gb-'+mode} data-gb-card={mode}><header><span className="gb-avatar" aria-hidden="true">CS</span><div><h3>{t('account')}</h3><span>{t('plan')}</span></div></header><div className="gb-card-divider"/><span className="gb-kicker">{t('label')}</span><dl><div><dt>{t('storage')}</dt><dd>100 GB</dd></div><div><dt>{t('projects')}</dt><dd>12</dd></div><div><dt>{t('exports')}</dt><dd>{t('all')}</dd></div></dl><button data-gb-open={mode} aria-expanded={open} onClick={()=>setDetails(old=>open?old.filter(k=>k!==mode):[...old,mode])}>{open?t('close'):t('button')} <span aria-hidden="true">{open?'−':'↗'}</span></button>{open&&<p className="gb-detail">{t('detail')}</p>}</article></div>})}</div><div className="gb-note"><div className="gb-swatch" aria-hidden="true"/><p>{t('note')}</p></div></section>
}
