import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type { LiveDemoProps } from './registry'
import { useLocale } from '../i18n'
import { useModal } from '../lib/useModal'
import { usePrefersReducedMotion } from '../lib/motion'
import './command-palette.css'

type Mode = 'home' | 'projects' | 'inbox' | 'settings' | 'archive'
type Command = {id:string; title:string; hint:string; icon:string; shortcut?:string; run:()=>void}
type Note = {id:number; title:[string,string]; desc:[string,string]; type:[string,string]; mark:string; active:boolean}
const ITEMS: Note[] = [
  {id:1,title:['光与秩序','Light & order'],desc:['建筑摄影系列 / 形态研究','Architecture photography / form study'],type:['研究','Research'],mark:'arch',active:true},
  {id:2,title:['海岸线','Coastline'],desc:['编辑排版 / 室内展览','Editorial system / interior exhibition'],type:['设计','Design'],mark:'line',active:true},
  {id:3,title:['第 04 号物件','Object No. 04'],desc:['材质、比例与日常之物','Material, proportion and daily objects'],type:['素材','Assets'],mark:'disc',active:true},
  {id:4,title:['字体观察','Type observations'],desc:['连续字重与节奏记录','Continuous weight & rhythm'],type:['笔记','Note'],mark:'type',active:false},
]
const MODES:Mode[]=['home','projects','inbox','settings','archive']

export default function CommandPalette({values={},paused=false}:LiveDemoProps) {
  const locale=useLocale()
  const reduced=usePrefersReducedMotion() || paused
  const l=(zh:string,en:string)=>locale==='zh'?zh:en
  const text=(pair:[string,string])=>pair[locale==='zh'?0:1]
  const names:Record<Mode,string>={home:l('总览','Overview'),projects:l('全部项目','Projects'),inbox:l('收件箱','Inbox'),settings:l('工作区设置','Settings'),archive:l('归档','Archive')}
  const [mode,setMode]=useState<Mode>('home')
  const [notes,setNotes]=useState(ITEMS)
  const [open,setOpen]=useState(false)
  const [query,setQuery]=useState('')
  const [index,setIndex]=useState(0)
  const [dense,setDense]=useState(false)
  const [sort,setSort]=useState(false)
  const [status,setStatus]=useState('')
  const trigger=useRef<HTMLButtonElement>(null)
  const input=useRef<HTMLInputElement>(null)
  const uid=useId()
  const limit=Math.max(3,Math.min(12,Number(values.results??6)))
  const fuzzy=values.fuzzy!==false
  const withShortcut=values.withShortcut!==false
  const close=useCallback(()=>setOpen(false),[])
  const modal=useModal(open,close)
  const show=useCallback(()=>{setQuery('');setIndex(0);setOpen(true)},[setQuery,setIndex,setOpen])
  useEffect(()=>{
    const keyboard=(event:KeyboardEvent)=>{
      if(event.defaultPrevented||document.querySelector('[role=dialog][aria-modal=true]'))return
      const key=event.key.toLowerCase()
      const editable=event.target instanceof HTMLElement && (['INPUT','TEXTAREA','SELECT'].includes(event.target.tagName)||event.target.isContentEditable)
      if(((event.ctrlKey||event.metaKey)&&key==='k')||(!editable&&key==='/'&&!event.ctrlKey&&!event.metaKey)){
        event.preventDefault()
        show()
      }
    }
    window.addEventListener('keydown',keyboard)
    return()=>window.removeEventListener('keydown',keyboard)
  },[show])
  useEffect(()=>{
    if(!open)return
    const frame=requestAnimationFrame(()=>input.current?.focus())
    return()=>cancelAnimationFrame(frame)
  },[open])
  const navigate=(dest:Mode)=>{setMode(dest);setStatus(names[dest])}
  const create=()=>{
    const id=Date.now()
    setNotes(items=>[{id,title:[`未命名项目 ${items.length+1}`,`Untitled project ${items.length+1}`],desc:['本地新建草稿','New local draft'],type:['草稿','Draft'],mark:'disc',active:true},...items])
    setMode('projects');setStatus(l('已创建草稿','Draft created'))
  }
  const commands:Command[]=[
    ...MODES.map((id,i)=>({id,title:names[id],hint:l('前往工作区','Go to workspace'),icon:['⌂','▤','✉','⚙','▣'][i],shortcut:`G ${i+1}`,run:()=>navigate(id)})),
    {id:'new',title:l('新建项目','New project'),hint:l('新增本地草稿','Create a local draft'),icon:'+',shortcut:'N',run:create},
    {id:'density',title:l('切换紧凑列表','Toggle compact list'),hint:l('更改展示密度','Change density'),icon:'☷',run:()=>{setDense(v=>!v);setStatus(l('已切换列表密度','List density changed'))}},
    {id:'sort',title:l('反转排序','Reverse sort'),hint:l('按最近顺序切换','Reverse recent order'),icon:'⇅',run:()=>{setSort(v=>!v);setMode('projects');setStatus(l('已反转排序','Sort reversed'))}},
    {id:'archive-latest',title:l('归档最近一个项目','Archive latest project'),hint:l('移动项目至归档','Move project to archive'),icon:'↳',run:()=>{setNotes(items=>{const first=items.find(v=>v.active);return items.map(v=>v.id===first?.id?{...v,active:false}:v)});setMode('archive');setStatus(l('最近项目已归档','Latest project archived'))}},
    {id:'clear',title:l('清空筛选','Clear filters'),hint:l('回到项目总览','Return to overview'),icon:'◌',run:()=>{setSort(false);setMode('home');setStatus(l('筛选已重置','Filters reset'))}},
  ]
  const filter=(c:Command)=>{
    const term=query.trim().toLowerCase()
    const hay=`${c.title} ${c.hint} ${c.id}`.toLowerCase()
    if(!term)return true
    return fuzzy?term.split(/\s+/).every(part=>hay.includes(part)):hay.startsWith(term)
  }
  const result=commands.filter(filter).slice(0,limit)
  const activeIndex=Math.max(0,Math.min(index,result.length-1))
  useEffect(()=>{
    if(open) document.getElementById(`${uid}-${result[activeIndex]?.id}`)?.scrollIntoView({block:'nearest'})
  },[open,uid,activeIndex,result])
  const execute=(command:Command)=>{command.run();close()}
  const visible=notes.filter(n=>mode==='archive'?!n.active:n.active)
  if(sort)visible.reverse()

  return <section className="cp-stage" data-reduced={reduced} aria-label={l('命令面板互动现场','Command palette interactive experience')}>
    <div className="cp-masthead">
      <div><p className="cp-eyebrow">FIELDNOTES / 01</p><h2>{l('把动作藏在一条指令里。','Everything, one command away.')}</h2><p>{l('按 Ctrl+K 或 ⌘K，搜索并执行工作区里的真实动作。','Press Ctrl+K or ⌘K to search and run real workspace actions.')}</p></div>
      <button type="button" className="cp-launch" ref={trigger} onClick={show}><span>⌕</span>{l('打开命令面板','Open command palette')}{withShortcut?<kbd>⌘ / Ctrl K</kbd>:null}</button>
    </div>
    <div className="cp-workspace">
      <aside className="cp-sidebar">
        <div className="cp-brand"><span className="cp-logo">F.</span><div><strong>Fieldnotes</strong><p>{l('创意工作区','Creative workspace')}</p></div></div>
        <span className="cp-side-caption">{l('工作区','WORKSPACE')}</span>
        <nav aria-label={l('工作区导航','Workspace navigation')}>{MODES.map((item,i)=><button type="button" key={item} aria-current={mode===item?'page':undefined} onClick={()=>navigate(item)}><span aria-hidden="true">{['⌂','▤','✉','⚙','▣'][i]}</span>{names[item]}</button>)}</nav>
        <div className="cp-side-foot"><span className="cp-avatar">M</span><div><strong>Museum Studio</strong><p>{l('本地演示','Local demo')}</p></div></div>
      </aside>
      <div className="cp-content">
        <div className="cp-breadcrumb"><span>Fieldnotes</span><span>/</span><strong>{names[mode]}</strong><button type="button" onClick={show} aria-label={l('搜索命令','Search commands')}>⌕</button></div>
        <div className="cp-content-heading"><div><span className="cp-eyebrow">{mode==='home'?'STUDIO / TODAY':'STUDIO / '+mode.toUpperCase()}</span><h3>{names[mode]}</h3><p>{mode==='home'?l('继续观察，继续记录。','Keep looking. Keep making.'):l('在面板或导航中切换内容。','Navigate here or through the palette.')}</p></div><button type="button" onClick={create}>+ {l('新建项目','New project')}</button></div>
        {mode==='settings'?<div className="cp-settings"><h4>{l('外观与布局','Appearance & layout')}</h4><button type="button" onClick={()=>setDense(v=>!v)} aria-pressed={dense}>{l('紧凑列表','Compact list')}<span>{dense?'ON':'OFF'}</span></button><button type="button" onClick={()=>setSort(v=>!v)} aria-pressed={sort}>{l('反转排序','Reverse sort')}<span>{sort?'ON':'OFF'}</span></button><p>{l('命令面板执行的动作会改变这些设置。','Palette commands update these settings.')}</p></div>:
        mode==='inbox'?<div className="cp-inbox"><span>✉</span><strong>{l('所有记录已阅读','You’re all caught up')}</strong><p>{l('新消息将在这里出现。','New messages will appear here.')}</p></div>:
        <div className={`cp-projects ${dense?'is-dense':''}`}>{visible.length?visible.map(n=><article key={n.id} className="cp-project"><div className={`cp-art cp-art-${n.mark}`} aria-hidden="true"><i/><span/><b/></div><div><span className="cp-project-type">{text(n.type)} · 0{n.id<10?n.id:notes.indexOf(n)+1}</span><h4>{text(n.title)}</h4><p>{text(n.desc)}</p></div></article>):<p>{l('暂无项目','No projects yet')}</p>}</div>}
        <div className="cp-foot"><span><i/> {l('本地状态已同步','Local state synced')}</span><span role="status">{status||l('试试从命令面板跳转','Try jumping via the command palette')}</span></div>
      </div>
    </div>
    <div className="cp-teaching"><span><kbd>↑</kbd><kbd>↓</kbd> {l('移动高亮','Move selection')}</span><span><kbd>Enter</kbd> {l('执行命令','Run command')}</span><span><kbd>Esc</kbd> {l('关闭并返回','Close & return')}</span><span>{l('参数：','Parameters: ')}{limit} {l('条结果','results')} · {fuzzy?l('模糊过滤','Fuzzy filter'):l('前缀过滤','Prefix filter')}</span></div>
    {open&&<div className="cp-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)close()}}>
      <div ref={modal} className="cp-dialog" role="dialog" aria-modal="true" aria-label={l('命令面板','Command palette')} onMouseDown={e=>e.stopPropagation()}>
        <div className="cp-inputrow"><span aria-hidden="true">⌕</span><input ref={input} role="combobox" aria-autocomplete="list" aria-expanded="true" aria-controls={`${uid}-results`} aria-activedescendant={result.length?`${uid}-${result[activeIndex].id}`:undefined} aria-label={l('搜索命令','Search commands')} value={query} placeholder={l('搜索动作或跳转到…','Search actions or jump to…')} onChange={e=>{setQuery(e.target.value);setIndex(0)}} onKeyDown={e=>{
          if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(result.length)setIndex((activeIndex+(e.key==='ArrowDown'?1:-1)+result.length)%result.length)}
          if(e.key==='Enter'&&result.length){e.preventDefault();execute(result[activeIndex])}
        }}/><button type="button" onClick={close} aria-label={l('关闭','Close')}>Esc</button></div>
        <p className="cp-result-header">{l('动作与导航','Actions and navigation')} <span>{result.length}/{commands.length}</span></p>
        <div role="listbox" id={`${uid}-results`} aria-label={l('命令结果','Command results')} className="cp-results">
          {result.map((cmd,i)=><div role="option" key={cmd.id} id={`${uid}-${cmd.id}`} aria-selected={i===activeIndex} tabIndex={-1} onMouseEnter={()=>setIndex(i)} onMouseDown={e=>e.preventDefault()} onClick={()=>execute(cmd)}><span className="cp-command-icon">{cmd.icon}</span><span><strong>{cmd.title}</strong><small>{cmd.hint}</small></span>{withShortcut&&i===activeIndex?<kbd>Enter</kbd>:null}</div>)}
          {!result.length&&<p className="cp-empty">{l('没有匹配的命令','No matching commands')}</p>}
        </div>
        <div className="cp-dialog-footer"><span>Fieldnotes</span><span>{l('↑↓ 移动 · 回车执行','↑↓ navigate · Enter run')}</span></div>
      </div>
    </div>}
  </section>
}
