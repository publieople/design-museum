import {useEffect,useRef,useState,type CSSProperties} from 'react'
import type {ControlValues} from '../data/types'
import {useLocale} from '../i18n'
import {usePrefersReducedMotion} from '../lib/motion'
import './toast.css'
type Task={id:number;zh:string;en:string;done:boolean}
type Notice={id:number;kind:'save'|'copy'|'delete'|'undo'|'error';task:Task;index?:number}
const initial:Task[]=[{id:1,zh:'整理展览封面',en:'Prepare exhibition cover',done:true},{id:2,zh:'确认展品编号与说明',en:'Review artwork captions',done:false},{id:3,zh:'更新空间平面图',en:'Update gallery floor plan',done:false},{id:4,zh:'归档设计过程图',en:'Archive design process',done:false}]
function ToastItem({notice,zh,duration,paused,close,undo}:{notice:Notice;zh:boolean;duration:number;paused:boolean;close:()=>void;undo:()=>void}){
 const remaining=useRef(duration)
 const dismiss=useRef(close)
 const [hover,setHover]=useState(false)
 const [focus,setFocus]=useState(false)
 useEffect(()=>{dismiss.current=close},[close])
 useEffect(()=>{remaining.current=duration},[duration])
 useEffect(()=>{
  if(hover||focus||paused)return
  const start=performance.now()
  const timer=window.setTimeout(()=>dismiss.current(),Math.max(0,remaining.current))
  return()=>{clearTimeout(timer);remaining.current=Math.max(0,remaining.current-(performance.now()-start))}
 },[hover,focus,paused,duration])
 const messages={save:zh?'已保存任务':'Task saved',copy:zh?'已复制到剪贴板':'Copied to clipboard',delete:zh?'已删除任务':'Task deleted',undo:zh?'已恢复任务':'Task restored',error:zh?'复制失败，请手动复制':'Copy failed — select text manually'}
 return <div className="to-toast" data-kind={notice.kind} onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)} onFocusCapture={()=>setFocus(true)} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget))setFocus(false)}}>
  <span className="to-notice-icon" aria-hidden="true">{notice.kind==='delete'?'−':notice.kind==='error'?'!':'✓'}</span>
  <div className="to-message" role="status" aria-live="polite"><strong>{messages[notice.kind]}</strong><span>{zh?notice.task.zh:notice.task.en}</span></div>
  {notice.kind==='delete'&&<button type="button" onClick={undo}>{zh?'撤销':'Undo'}</button>}
  <button type="button" onClick={close} aria-label={zh?'关闭提示':'Dismiss notification'}>×</button>
 </div>
}
export default function ToastLive({values={},paused=false,onChange}:{values?:ControlValues;paused?:boolean;onChange?:(id:string,value:number|string|boolean)=>void}={}){
 const zh=useLocale()==='zh'
 const reduced=usePrefersReducedMotion()
 const [tasks,setTasks]=useState<Task[]>(initial)
 const [notices,setNotices]=useState<Notice[]>([])
 const [localPos,setLocalPos]=useState('bottom')
 const [draft,setDraft]=useState('')
 const [filter,setFilter]=useState<'all'|'open'|'done'>('all')
 const [last,setLast]=useState<Notice['kind']|null>(null)
 const next=useRef(10)
 const duration=Math.max(1500,Math.min(6000,Number(values.duration??3000)))
 const distance=Math.max(0,Math.min(24,Number(values.distance??12)))
 const position=String(values.position??localPos)
 const announce=(kind:Notice['kind'],task:Task,index?:number)=>{
  const id=next.current++;setLast(kind);setNotices(old=>[...old,{id,kind,task,index}].slice(-3))
 }
 const close=(id:number)=>setNotices(old=>old.filter(n=>n.id!==id))
 const undo=(notice:Notice)=>{setTasks(old=>{if(old.some(x=>x.id===notice.task.id))return old;const copy=[...old];copy.splice(Math.min(notice.index??copy.length,copy.length),0,notice.task);return copy});close(notice.id);announce('undo',notice.task)}
 const toggle=(task:Task)=>{const updated={...task,done:!task.done};setTasks(old=>old.map(x=>x.id===task.id?updated:x));announce('save',updated)}
 const remove=(task:Task)=>{const index=tasks.findIndex(x=>x.id===task.id);setTasks(old=>old.filter(x=>x.id!==task.id));announce('delete',task,index)}
 const copy=async(task:Task)=>{try{if(!navigator.clipboard)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(zh?task.zh:task.en);announce('copy',task)}catch{announce('error',task)}}
 const add=()=>{const text=draft.trim();if(!text)return;const task={id:next.current++,zh:text,en:text,done:false};setTasks(old=>[...old,task]);setDraft('');announce('save',task)}
 const visible=tasks.filter(task=>filter==='all'||(filter==='done'?task.done:!task.done))
 return <div className="to-live" style={{'--to-distance':`${distance}px`} as CSSProperties}><header className="to-head"><div><p className="to-kicker">F-06 / {zh?'非阻塞反馈':'NON-BLOCKING FEEDBACK'}</p><h2>{zh?'不打断你的确认':'Feedback that stays out of the way'}</h2><p>{zh?'编辑任务、复制或删除，真实提示会在视口边缘出现。':'Edit, copy or delete a task. Real notifications appear at the edge of the viewport.'}</p></div><div className="to-position"><span>{zh?'提示位置':'Position'}</span><div role="group" aria-label={zh?'提示位置':'Notification position'}>{(['bottom','top','corner'] as const).map(key=><button key={key} type="button" aria-pressed={position===key} onClick={()=>{setLocalPos(key);onChange?.('position',key)}}>{key==='bottom'?(zh?'底部':'Bottom'):key==='top'?(zh?'顶部':'Top'):(zh?'右上':'Corner')}</button>)}</div></div></header>
  <div className="to-workspace"><aside className="to-sidebar"><p className="to-kicker">ATELIER / 026</p><h3>{zh?'展览筹备':'Exhibition plan'}</h3><p>{zh?'任务工作台':'Task workspace'}</p><nav aria-label={zh?'任务筛选':'Task filters'}>{(['all','open','done'] as const).map(key=><button type="button" key={key} aria-pressed={filter===key} onClick={()=>setFilter(key)}><span>{key==='all'?'☷':key==='open'?'○':'✓'}</span>{key==='all'?(zh?'全部任务':'All tasks'):key==='open'?(zh?'进行中':'To do'):(zh?'已完成':'Completed')}<b>{key==='all'?tasks.length:tasks.filter(t=>key==='done'?t.done:!t.done).length}</b></button>)}</nav><div className="to-sidebar-status"><span>{zh?'本地工作区':'Local workspace'}</span><strong>{tasks.filter(t=>t.done).length}/{tasks.length}</strong></div></aside>
  <section className="to-board" aria-label={zh?"任务列表":"Task list"}><div className="to-board-head"><div><p className="to-kicker">{zh?'项目 · 当代设计展':'PROJECT · CONTEMPORARY DESIGN'}</p><h3>{zh?'本周计划':'Weekly plan'}</h3></div><span>{tasks.filter(x=>x.done).length} / {tasks.length} {zh?'已完成':'complete'}</span></div><form className="to-new" onSubmit={e=>{e.preventDefault();add()}}><label className="sr-only" htmlFor="to-draft">{zh?'新任务':'New task'}</label><input id="to-draft" value={draft} onChange={e=>setDraft(e.target.value)} placeholder={zh?'添加一项任务…':'Add a task…'}/><button type="submit" disabled={!draft.trim()}>{zh?'添加任务':'Add task'} +</button></form>
  <div className="to-list">{visible.map(task=><div className="to-row" key={task.id}><label><input type="checkbox" checked={task.done} onChange={()=>toggle(task)}/><span data-done={task.done}>{zh?task.zh:task.en}</span></label><div><button type="button" onClick={()=>copy(task)}>{zh?'复制':'Copy'}</button><button type="button" onClick={()=>remove(task)}>{zh?'删除':'Delete'}</button></div></div>)}{visible.length===0&&<p className="to-empty">{zh?'这个列表暂时没有任务。':'There are no tasks in this view.'}</p>}</div>
  <div className="to-board-foot"><span>{zh?'操作结果会留在列表中，不依赖轻提示。':'The task list retains action outcomes independently of notifications.'}</span><span>{last?`${zh?'最近操作':'Last action'}: ${last==='save'?(zh?'保存':'Save'):last==='copy'?(zh?'复制':'Copy'):last==='delete'?(zh?'删除':'Delete'):last==='undo'?(zh?'恢复':'Restore'):(zh?'失败':'Failed')}`:''}</span></div></section></div>
  <div className="to-spec"><span>{duration/1000}s · {distance}px · {zh?'最多 3 条':'max 3 visible'}</span><span>{reduced?(zh?'减少动态 · 直接显示':'Reduced motion · no entrance movement'):(zh?'悬停或键盘焦点暂停倒计时':'Hover or focus pauses countdown')}</span></div>
  <div className={`to-queue to-${position}`} data-reduced={reduced} aria-label={zh?'通知列表':'Notification queue'}>{notices.map(notice=><ToastItem key={notice.id} notice={notice} zh={zh} duration={duration} paused={paused} close={()=>close(notice.id)} undo={()=>undo(notice)}/>)}</div>
 </div>
}
