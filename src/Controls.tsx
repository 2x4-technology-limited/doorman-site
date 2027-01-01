import {useEffect,useLayoutEffect,useRef,useState, type ReactNode} from 'react'
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUp, BadgeCheck, BookOpen, CalendarRange, Check, ChevronDown,
  Clock3, FileText, FingerprintPattern, IdCard, Landmark, MapPin, Pause, Play, ScanFace, Wifi, X,
  type LucideIcon
} from 'lucide-react'
import {MobileNav, MenuItems, type MenuGroup} from './MobileNav'
import {JohnLogo,Wordmark} from './ui'
import {chapters, languages, languageNames, shortNames, type Language, type Translate} from './locale'
import {menuTitle, methods, plannedLabel, type Slug} from './methods/data'
import type {Tour} from './tour/useTour'
import {chapterIds,END} from './tour/timeline'
import './navigation.css'

type NavProps={t:Translate; tour?:Tour; language:Language; change:(language:Language)=>void}
type MenuId = 'features'|'methods'|'language'|null
const sections = [
  ['attendance',Clock3],['timesheets',CalendarRange],['approvals',BadgeCheck],
  ['run',Landmark],['payslips',FileText],
] as const
const methodIcons:Record<Slug,LucideIcon> = {
  card:IdCard, 'face-recognition':ScanFace, fingerprint:FingerprintPattern, gps:MapPin, 'wi-fi':Wifi,
}

function FAQ({t,join,dialog}:{t:Translate; join:ReactNode; dialog:React.RefObject<HTMLDialogElement|null>}) {
  return <dialog ref={dialog} aria-labelledby="faq-title" onClick={e=>{if(e.currentTarget===e.target) dialog.current?.close()}}>
    <div className="faq-body">
      <div className="dialog-title"><h2 id="faq-title">{t('questions')}</h2>
        <button aria-label={t('close')} onClick={()=>dialog.current?.close()}><X/></button>
      </div>
      {([['q1','a1'],['q2','a2'],['q3','a3'],['q4','a4']] as const).map(([question,answer])=>
        <details key={question}>
          <summary>{t(question)}<ChevronDown/></summary><p>{t(answer)}</p>
        </details>)}
      {join}
    </div>
  </dialog>
}

export function Header({t,tour,language,change}:NavProps) {
  const [menu,setMenu] = useState<MenuId>(null)
  const dialog=useRef<HTMLDialogElement>(null)
  const opener=useRef<HTMLButtonElement|null>(null)
  const locale=languages.indexOf(language)
  useEffect(()=>{
    if (!menu) return
    const outside = (e:Event) => { if(!opener.current?.parentElement?.contains(e.target as Node)) setMenu(null) }
    const layout=matchMedia('(max-width:900px)')
    const close=()=>setMenu(null)
    function key(e:KeyboardEvent) {
      if (e.key==='Escape') {
        e.preventDefault()
        setMenu(null)
        opener.current?.focus({preventScroll:true})
      }
    }
    layout.addEventListener('change',close)
    document.addEventListener('pointerdown',outside)
    document.addEventListener('focusin',outside)
    document.addEventListener('keydown',key)
    return ()=>{
      layout.removeEventListener('change',close)
      document.removeEventListener('pointerdown',outside)
      document.removeEventListener('focusin',outside)
      document.removeEventListener('keydown',key)
    }
  },[menu])
  // Only the homepage owns the tour. Other pages link directly to its chapters.
  const homeLink = (n:number,children:ReactNode,className?:string,label?:string) => {
    const props={className,'aria-label':label,onClick:()=>{
      setMenu(null)
      if (dialog.current?.open) dialog.current.close()
      tour?.go(n)
    }}
    const key=className ?? chapterIds[n]
    return tour ? <button key={key} {...props}>{children}</button> :
      <a key={key} href={n===0?'/':'/#'+chapterIds[n]} {...props}>{children}</a>
  }
  const faq = () => {
    setMenu(null)
    tour?.pause()
    dialog.current?.showModal()
  }
  const mode = () => {
    setMenu(null)
    tour?.setMode(!tour.reading)
  }
  const drop = (id:Exclude<MenuId,null>, label:ReactNode, items:ReactNode) => {
    const active = menu===id
    const open=(trigger:HTMLButtonElement)=>{
      opener.current=trigger
      if(id!=='language') tour?.pause()
      setMenu(id)
    }
    return <div key={id} className={'drop drop-'+id} onKeyDown={e=>{
      if (active && (e.key==='ArrowLeft' || e.key==='ArrowRight')) e.stopPropagation()
      if (e.key!=='ArrowDown' && e.key!=='ArrowUp') return
      e.preventDefault()
      const down=e.key==='ArrowDown'
      const container=e.currentTarget
      if (!active && e.target instanceof HTMLButtonElement) open(e.target)
      requestAnimationFrame(()=>{
        const options=Array.from(container.querySelectorAll<HTMLElement>('.drop-items :is(a,button)'))
        if (!options.length) return
        const index=options.findIndex(option=>option===document.activeElement)
        const next=down?index+1:index<=0?options.length-1:index-1
        options[next % options.length]?.focus()
      })
    }}>
      <button className="drop-trigger" aria-expanded={active} aria-controls={active?'menu-'+id:undefined}
        aria-label={id==='language'?t('language')+' · '+languageNames[locale]:undefined}
        onClick={e=>active?setMenu(null):open(e.currentTarget)}>
        {label}<ChevronDown/>
      </button>
      {active && <div id={'menu-'+id} className="drop-items">{items}</div>}
    </div>
  }
  const choose = languages.map((l,i)=>
    <button key={l} lang={l} aria-pressed={l===language} onClick={()=>{
      change(l)
      setMenu(null)
      opener.current?.focus({preventScroll:true})
    }}>{languageNames[i]}{l===language&&<Check/>}</button>)

  const path=location.pathname.replace(/index\.html$/,'')
  const groups:MenuGroup[] = [
    {id:'features', title:t('features'), items:sections.map(([key,Icon],i)=>({
      label:t(key), Icon, ...(tour ? {action:()=>tour.go(i+1)} : {href:'/#'+chapterIds[i+1]})
    }))},
    {id:'methods', title:menuTitle[locale], items:methods.map(({slug,name,planned})=>{
      const href='/clock-in/'+slug+'/'
      return {href, label:name[locale], Icon:methodIcons[slug], current:path===href,
        badge:planned ? plannedLabel[locale] : undefined}
    })},
  ]
  const modeLabel=t(tour?.reading?'animated':'reading')
  const modeButton=tour && <button className="tour-mode" aria-label={modeLabel} title={modeLabel} onClick={mode}>
    {tour.reading?<Play/>:<BookOpen/>}<span>{modeLabel}</span>
  </button>
  const join=homeLink(END,<>{t('join')}<ArrowRight/></>,'solid')
  return <>
    <header className="topbar">
      {homeLink(END,t('skip'),'skip')}
      {homeLink(0,<Wordmark/>,'brand',t('home'))}
      <nav aria-label={t('nav')}>
        {groups.map(({id,title,items})=>drop(id,title,<MenuItems items={items} close={action=>{
          setMenu(null)
          action?.()
        }}/>))}
        <button onClick={faq}>{t('questions')}</button>
      </nav>
      <div className="header-end">
        <div className="header-tools">
          {modeButton}
          {drop('language',shortNames[locale],choose)}
        </div>
        {homeLink(END,t('join'),'solid')}
      </div>
      <MobileNav t={t} language={language} change={change} groups={groups} faq={faq}
        mode={tour && {label:modeLabel, Icon:tour.reading?Play:BookOpen, action:mode}}
        join={tour && (()=>tour.go(END))} setDrawerOpen={tour?.setDrawerOpen}/>
    </header>
    <FAQ t={t} join={join} dialog={dialog}/>
  </>
}

export function Footer({t}:{t:Translate}) {
  return <footer className="site-footer">
    <div>
      <a href="https://www.johncrm.com/"><JohnLogo/></a>
      <nav aria-label={t('footer')}>
        <a href="https://www.johncrm.com/referral-program/">{t('refer')}</a>
        <a href="https://www.johncrm.com/privacy-policy" aria-label={t('privacyPolicy')}>{t('privacy')}</a>
        <a href="https://www.johncrm.com/terms-of-service" aria-label={t('termsOfService')}>{t('terms')}</a>
        <a href="https://www.johncrm.com/docs">{t('docs')}</a>
        <a href="https://www.linkedin.com/company/johncrm/">LinkedIn</a>
      </nav>
      <div lang="en">© 2027 2x4 Technology Limited</div>
    </div>
  </footer>
}

function ChatLauncher({pause}:{pause:Tour['pause']}) {
  const slot=useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{
    const container=slot.current!
    // The async embed appends its host to body once it has fetched its settings.
    // Move it once so the launcher follows the sticky controls past the footer.
    const inserted=new MutationObserver(attach)
    const opened=new MutationObserver(([change])=>{
      if ((change.target as HTMLElement).hasAttribute('data-lenis-prevent')) pause()
    })
    const resized=new ResizeObserver(([entry])=>{
      container.style.setProperty('--chat-scale',String(entry.contentRect.width/56))
    })
    function attach() {
      const host=document.querySelector<HTMLElement>('[data-johncrm-chat]')
      if (!host) return
      inserted.disconnect()
      container.append(host)
      opened.observe(host,{attributeFilter:['data-lenis-prevent']})
      resized.observe(container)
    }
    inserted.observe(document.body,{childList:true})
    attach()
    return ()=>{
      inserted.disconnect()
      opened.disconnect()
      resized.disconnect()
      if (container.firstElementChild) document.body.append(container.firstElementChild)
    }
  },[pause])
  return <div ref={slot} className="chat-slot"/>
}

export function Controls({tour,t}:{tour:Tour;t:Translate}) {
  const {p,chapter,go,playback,reading}=tour
  const active = playback!=='idle'
  const paused = playback==='paused'
  const last = reading||tour.freeScroll?chapter===END:p>END-.17
  const title = t(active ? (paused?'resume':'pause') : last?'home':'next')
  const advance = () => {
    if (active) { if (paused) tour.resume(); else tour.pause() }
    else go(last?0:reading?chapter+1:Math.floor(p+.08)+1)
  }
  return <div className="tour-dock">
    <nav className="chapter-nav" aria-label={t('tour')}>
      <div className="fraction" aria-hidden="true"><span>0{chapter+1}</span><span>/ 0{chapters.length}</span></div>
      <div className="chapter-links">
        {chapters.map((name,i)=><button key={name} aria-label={t(name)}
          aria-current={chapter===i?'step':undefined} onClick={()=>go(i)}>
          <i/><span>{t(name)}</span>
        </button>)}
      </div>
    </nav>
    <div className="tour-buttons">
      <ChatLauncher pause={tour.pause}/>
      {paused && <button className="back-step" onClick={()=>go(chapter-1)} aria-label={t('prev')}><ArrowLeft/></button>}
      <button id="pause" className="advance" onClick={advance} aria-label={title}>
        {active ? paused?<Play fill="currentColor"/>:<Pause fill="currentColor"/> : last?<ArrowUp/>:<ArrowDown/>}
        <span>{title}</span>
      </button>
    </div>
    <div className="progress-line" style={{transform:'scaleX('+((reading?chapter:p)/END)+')'}}/>
  </div>
}
