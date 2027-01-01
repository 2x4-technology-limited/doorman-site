import {useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent} from 'react'
import {ArrowRight, ArrowUpRight, ChevronDown, Menu, X, type LucideIcon} from 'lucide-react'
import {languages, languageNames, type Language, type Translate} from './locale'
import './mobile-nav.css'

type MenuAction = {label:string; Icon:LucideIcon; action:()=>void}
type MenuLink = {label:string; Icon:LucideIcon; href:string; current?:boolean; badge?:string}
export type MenuGroup = {
  id:'features'|'methods'
  title:string
  items:(MenuAction|MenuLink)[]
}
export function MenuItems({items,close}:{items:MenuGroup['items'];close:(action?:()=>void)=>void}) {
  return items.map(item=>{
    const {label,Icon}=item
    const content=<><Icon size={18} strokeWidth={1.6}/>{label}</>
    return 'action' in item
      ? <button key={label} onClick={()=>close(item.action)}>{content}</button>
      : <a key={item.href} href={item.href} aria-current={item.current?'page':undefined} onClick={()=>close()}>
          {content}{item.badge && <span className="planned-label">{item.badge}</span>}
        </a>
  })
}
type Props = {
  t:Translate
  language:Language
  change:(value:Language)=>void
  groups:MenuGroup[]
  faq:()=>void
  mode?:MenuAction
  join?:()=>void
  setDrawerOpen?:(open:boolean)=>void
}
const options = [['en','EN'],['zh-CN','简中'],['zh-HK','繁中']] as const
type Drag = {
  id:number; startX:number; startY:number; lastX:number; time:number
  velocity:number; locked:boolean
}

export function MobileNav({t,language,change,groups,mode,faq,join,setDrawerOpen}:Props) {
  const [phase,setPhase] = useState<'closed'|'opening'|'open'|'closing'>('closed')
  const [expanded,setExpanded] = useState<MenuGroup['id']|null>(null)
  const mounted = phase!=='closed'
  const shown = phase==='open'
  const trigger = useRef<HTMLButtonElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const pending = useRef<(()=>void)|undefined>(undefined)
  const drag = useRef<Drag|null>(null)
  const suppressClick = useRef(false)

  // Keep the native modal, page scroll lock and tour pause together through exit.
  // Run a destination only after the dialog releases focus and scroll ownership.
  useLayoutEffect(()=>{
    if (!mounted) {
      const action = pending.current
      pending.current = undefined
      action?.()
      return
    }
    const modal = dialog.current!
    const opener = trigger.current!
    const mobile = matchMedia('(max-width:900px)')
    const resize = () => { if(!mobile.matches) setPhase('closed') }
    mobile.addEventListener('change',resize)
    setDrawerOpen?.(true)
    modal.showModal()
    modal.querySelector<HTMLButtonElement>('.mobile-nav-languages button')?.focus({preventScroll:true})
    // Paint the off-screen position before transitioning to the open state.
    let frame = requestAnimationFrame(()=>{
      frame = requestAnimationFrame(()=>setPhase(state=>state==='opening'?'open':state))
    })
    return ()=>{
      cancelAnimationFrame(frame)
      mobile.removeEventListener('change',resize)
      modal.close()
      setDrawerOpen?.(false)
      opener.focus({preventScroll:true})
    }
  },[mounted,setDrawerOpen])

  useLayoutEffect(()=>{
    if (phase!=='closing') return
    // A cancelled transition (e.g. a rotation) may never fire transitionend.
    const timer = window.setTimeout(()=>setPhase('closed'),340)
    return ()=>window.clearTimeout(timer)
  },[phase])

  function close(action?:()=>void) {
    if (phase==='closing') return
    pending.current=action
    setPhase(!shown || matchMedia('(prefers-reduced-motion: reduce)').matches?'closed':'closing')
  }

  function begin(e:PointerEvent<HTMLDivElement>) {
    suppressClick.current=false
    if (e.pointerType==='mouse' || drag.current || !shown) return
    drag.current={id:e.pointerId,startX:e.clientX,startY:e.clientY,lastX:e.clientX,
      time:performance.now(),velocity:0,locked:false}
  }
  function move(e:PointerEvent<HTMLDivElement>) {
    const d=drag.current
    if (!d || d.id!==e.pointerId || !shown) return
    const dx=e.clientX-d.startX
    if (!d.locked) {
      const dy=Math.abs(e.clientY-d.startY)
      if (Math.abs(dx)<10 && dy<10) return
      if (Math.abs(dx)<=dy) { drag.current=null; return }
      d.locked=true
      // Events that have already lost capture can still arrive on touchscreens.
      try { e.currentTarget.setPointerCapture(d.id) } catch { /* Track within the panel. */ }
    }
    const now=performance.now()
    if (now>d.time) d.velocity=(e.clientX-d.lastX)/(now-d.time)
    d.time=now
    d.lastX=e.clientX
    const modal=dialog.current!
    const width=e.currentTarget.offsetWidth
    const pan=Math.max(0,dx)
    modal.dataset.dragging='true'
    modal.style.setProperty('--pan',Math.min(width,pan)+Math.max(0,pan-width)*.15+'px')
    modal.style.setProperty('--shade',String(Math.max(0,1-pan/width)))
  }
  function release(e:PointerEvent<HTMLDivElement>) {
    const d=drag.current
    if (!d || d.id!==e.pointerId) return
    drag.current=null
    if (!d.locked) return
    delete dialog.current!.dataset.dragging
    if (e.type!=='pointerup') return
    suppressClick.current=true
    const dx=d.lastX-d.startX
    const flick=dx>24 && d.velocity>.45 && performance.now()-d.time<100
    if (dx>e.currentTarget.offsetWidth*.3 || dx>72 || flick) close()
  }

  return <>
    <button ref={trigger} className="mobile-nav-toggle" aria-label={t('openMenu')}
      aria-haspopup="dialog" aria-expanded={mounted} aria-controls={mounted?'mobile-navigation':undefined}
      onClick={()=>{
        drag.current=null
        suppressClick.current=false
        setExpanded(null)
        setPhase('opening')
      }}><Menu/></button>
    {mounted && <dialog ref={dialog} className="mobile-nav-modal" aria-modal="true" aria-label={t('nav')}
      onCancel={e=>{e.preventDefault();close()}}
      onKeyDown={e=>{
        if (e.key!=='Tab') return
        const first=e.currentTarget.querySelector<HTMLButtonElement>('.mobile-nav-close')!
        const last=e.currentTarget.querySelector<HTMLElement>('.solid')!
        if (e.shiftKey && e.target===first) { e.preventDefault(); last.focus() }
        if (!e.shiftKey && e.target===last) { e.preventDefault(); first.focus() }
      }}>
      <button className="mobile-nav-close" aria-label={t('closeMenu')} onClick={()=>close()}><X/></button>
      <div id="mobile-navigation-backdrop" className="mobile-nav-backdrop" data-open={shown}
        aria-hidden="true" onClick={()=>close()}/>
      <div id="mobile-navigation" className="mobile-nav-drawer" data-open={shown}
        onPointerDown={begin} onPointerMove={move} onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={e=>{
          // A swipe over a button transfers its implicit capture to the drawer.
          if (e.target===e.currentTarget) release(e)
        }}
        onClickCapture={e=>{
          if (phase==='closing' || (suppressClick.current && e.detail>0)) {
            suppressClick.current=false
            e.preventDefault()
            e.stopPropagation()
          }
        }}
        onTransitionEnd={e=>{
          if (phase==='closing' && e.target===e.currentTarget && e.propertyName==='transform') setPhase('closed')
        }}>
        <div className="mobile-nav-item mobile-nav-languages" role="group" aria-label={t('language')}
          style={{'--index':options.findIndex(([code])=>code===language)} as CSSProperties}>
          {options.map(([code,label])=><button key={code} lang={code}
            aria-label={languageNames[languages.indexOf(code)]} aria-pressed={language===code}
            onClick={()=>change(code)}>{label}</button>)}
        </div>
        {groups.map(({id,title,items},index)=>
          <div key={id} className="mobile-nav-item mobile-nav-group" style={{'--i':index+1} as CSSProperties}>
            <button aria-expanded={expanded===id} aria-controls={'mobile-'+id}
              onClick={()=>setExpanded(expanded===id?null:id)}>{title}<ChevronDown size={13}/></button>
            <div id={'mobile-'+id} hidden={expanded!==id}>
              <MenuItems items={items} close={close}/>
            </div>
          </div>)}
        {mode && <button className="mobile-nav-item mobile-nav-mode" onClick={()=>close(mode.action)}>
          {mode.label}<mode.Icon size={17} strokeWidth={1.6}/>
        </button>}
        <button className="mobile-nav-item mobile-nav-faq" onClick={()=>close(faq)}>{t('questions')}</button>
        <a className="mobile-nav-item mobile-nav-visit" href="https://www.johncrm.com/"
          target="_blank" rel="noopener noreferrer" onClick={()=>close()}>
          {t('visitJohn')}<ArrowUpRight size={16} aria-hidden="true"/>
        </a>
        {join ? <button className="mobile-nav-item solid" onClick={()=>close(join)}>{t('join')}<ArrowRight/></button>
          : <a className="mobile-nav-item solid" href="/#waitlist" onClick={()=>close()}>{t('join')}<ArrowRight/></a>}
      </div>
    </dialog>}
  </>
}
