import {useEffect,useLayoutEffect,useRef,useState, type ReactNode} from 'react'
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUp, BadgeCheck, BookOpen, CalendarRange, Check, ChevronDown,
  CirclePlay, Clock3, FileText, Landmark, Menu, Pause, Play, X
} from 'lucide-react'
import {JohnLogo,Wordmark} from './ui'
import {chapters, languages, languageNames, shortNames, type Language, type Translate} from './locale'
import type {Tour} from './tour/useTour'
import {END} from './tour/timeline'

type NavProps={t:Translate; tour:Tour; language:Language; change:(language:Language)=>void}
type MenuId = 'features'|'how'|'language'|'mobile'|null
const sections = [
  ['attendance',Clock3],['timesheets',CalendarRange],['approvals',BadgeCheck],
  ['run',Landmark],['payslips',FileText],
] as const

function FAQ({t,join,dialog}:{t:Translate; join:()=>void; dialog:React.RefObject<HTMLDialogElement|null>}) {
  return <dialog ref={dialog} aria-labelledby="faq-title" onClick={e=>{if(e.currentTarget===e.target) dialog.current?.close()}}>
    <div className="faq-body">
      <div className="dialog-title"><h2 id="faq-title">{t('questions')}</h2>
        <button aria-label={t('close')} onClick={()=>dialog.current?.close()}><X/></button>
      </div>
      {([['q1','a1'],['q2','a2'],['q3','a3'],['q4','a4']] as const).map(([question,answer])=>
        <details key={question}>
          <summary>{t(question)}<ChevronDown/></summary><p>{t(answer)}</p>
        </details>)}
      <button className="solid" onClick={()=>{dialog.current?.close(); join()}}>{t('join')}<ArrowRight/></button>
    </div>
  </dialog>
}

export function Header({t,tour,language,change}:NavProps) {
  const [menu,setMenu] = useState<MenuId>(null)
  const header=useRef<HTMLElement>(null)
  const dialog=useRef<HTMLDialogElement>(null)
  const opener=useRef<HTMLButtonElement|null>(null)
  useEffect(()=>{
    const outside = (e:Event) => { if(!header.current?.contains(e.target as Node)) setMenu(null) }
    function key(e:KeyboardEvent) {
      if (e.key==='Escape' && menu) {
        setMenu(null)
        opener.current?.focus({preventScroll:true})
      }
    }
    document.addEventListener('pointerdown',outside)
    document.addEventListener('focusin',outside)
    document.addEventListener('keydown',key)
    return ()=>{
      document.removeEventListener('pointerdown',outside)
      document.removeEventListener('focusin',outside)
      document.removeEventListener('keydown',key)
    }
  },[menu])
  const jump = (n:number) => {setMenu(null);tour.go(n)}
  const faq = () => {setMenu(null);tour.pause();dialog.current?.showModal()}
  const start = () => {setMenu(null); if(tour.reading) tour.go(1); else { tour.go(0,true); tour.play() }}
  const mode = () => {setMenu(null);tour.setMode(!tour.reading)}
  const drop = (id:Exclude<MenuId,null>, label:ReactNode, items:ReactNode) => {
    const active = menu===id
    return <div className={'drop drop-'+id}>
      <button className="drop-trigger" aria-expanded={active} aria-controls={active?'menu-'+id:undefined}
        aria-label={id==='language'?t('language')+' · '+languageNames[languages.indexOf(language)]:
          id==='mobile'?t(active?'close':'openMenu'):undefined}
        onClick={e=>{
          opener.current=e.currentTarget
          if(!active && id!=='language') tour.pause()
          setMenu(active?null:id)
        }}>
        {label}{id!=='mobile'&&<ChevronDown/>}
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
  const featureLinks = sections.map(([key,Icon],i)=>
    <button key={key} onClick={()=>jump(i+1)}><Icon/>{t(key)}</button>)
  const tourChoices = <>
    <button onClick={start}><CirclePlay/>{t('start')}</button>
    <button onClick={mode}>{tour.reading?<Play/>:<BookOpen/>}{t(tour.reading?'animated':'reading')}</button>
  </>
  return <>
    <header ref={header} className="topbar">
      <button className="skip" onClick={()=>jump(END)}>{t('skip')}</button>
      <button aria-label={t('home')} className="brand" onClick={()=>jump(0)}><Wordmark/></button>
      <nav aria-label={t('nav')}>
        {drop('features',t('features'),featureLinks)}
        {drop('how',t('how'),tourChoices)}
        <button onClick={faq}>{t('questions')}</button>
      </nav>
      <div className="header-end">
        {drop('language',shortNames[languages.indexOf(language)],choose)}
        <button className="solid" onClick={()=>jump(END)}>{t('join')}</button>
      </div>
      {drop('mobile',menu==='mobile'?<X/>:<Menu/>,<>
        <div className="languages">{choose}</div>
        {tourChoices}
        <div className="menu-group">{featureLinks}</div>
        <button onClick={faq}>{t('questions')}</button>
        <button className="solid" onClick={()=>jump(END)}>{t('join')}<ArrowRight/></button>
      </>)}
    </header>
    <FAQ t={t} join={()=>jump(END)} dialog={dialog}/>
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
  const last = reading?chapter===END:p>END-.17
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
