import {useEffect, useLayoutEffect, useRef, useState} from 'react'
import {
  ArrowDown, ArrowRight, BadgeCheck, Check, ChevronDown, CircleCheck, FingerprintPattern,
  IdCard, MapPin, Minus, Plus, ScanFace, Wifi,
} from 'lucide-react'
import {Footer, Header} from '../Controls'
import {Phone} from '../tour/Device'
import {initialLanguage, saveLanguage, translator, type Language} from '../locale'
import {localize, menuTitle, methods, plannedLabel, words as w, type Method, type Slug} from './data'
import {stories} from './stories'
import {shifts} from './shifts'
import {PayExample} from './PayExample'
import './methods.css'

const pictures=import.meta.glob<string>('../assets/methods/*.webp',{eager:true,import:'default'})
const icons={card:IdCard, 'face-recognition':ScanFace, fingerprint:FingerprintPattern, gps:MapPin, 'wi-fi':Wifi}
type Props = {method:Method; language:Language}

function Photo({slug,scene,alt='',priority=false}:{slug:Slug;scene:'photo'|'room'|'detail';alt?:string;priority?:boolean}) {
  const base='../assets/methods/'+slug+'-'+scene
  return <picture>
    <source media="(max-width: 700px)" srcSet={pictures[base+'-mobile.webp']}/>
    <img src={pictures[base+'.webp']} alt={alt} decoding="async" loading={priority?'eager':'lazy'} fetchPriority={priority?'high':'auto'}/>
  </picture>
}

function Hero({method,language}:Props) {
  const {slug,planned}=method
  const story=stories[slug], shift=shifts[slug]
  const l=localize(language), t=translator(language)
  return <section className="method-hero" aria-labelledby="method-title">
    <div className="method-back"><Photo slug={slug} scene="room" priority/></div>
    <div className="method-inset"><Photo slug={slug} scene="photo" alt={l(story.alt)} priority/></div>
    <h1 id="method-title"><span>{l(story.title[0])}</span>{' '}{l(story.title[1])}</h1>
    <div className="method-intro">
      {planned&&<span className="method-planned">{l(plannedLabel)}</span>}
      <p>{l(story.intro)}</p>
      <a className="method-action" href="#shift">{l(w('Follow the shift','看看這一更','查看这次班次'))}<ArrowDown/></a>
    </div>
    <a className="method-summary" href="#pay">
      <strong>{l(story.place)}</strong>
      <span>{t('clockIn')}<b>{shift.start}</b></span>
      <span>{slug==='gps'?l(w('Corrected','補打下班卡','补下班卡')):t('clockOut')}<b>{shift.end}</b></span>
      <strong>{l(w('See pay','查看薪酬','查看工资'))}<ChevronDown/></strong>
    </a>
  </section>
}

function Chapters({method:{slug},language}:Props) {
  const [active,setActive]=useState(0)
  const s=stories[slug], l=localize(language), t=translator(language)
  return <section id="shift" className="method-section method-chapters" aria-labelledby="shift-title">
    <div className="method-stack" aria-hidden="true">
      {s.chapters.map((_,i)=><div key={i} className="method-layer" data-show={i<=active}>
        <Photo slug={slug} scene={i===0?'detail':i===1?'room':'photo'}/>
        {i===2&&<div className="method-stamp">
          <CircleCheck/> {slug==='gps'?l(w('Correction requested','已申請補打卡','已申请补卡')):t('out')}
          <strong>{shifts[slug].end}</strong>
        </div>}
      </div>)}
      <span className="method-count">0{active+1} / 03</span>
    </div>
    <div className="method-copy">
      <div className="method-label"><span>01</span>{t('employee')} · {shifts[slug].person}</div>
      <h2 id="shift-title">{l(s.chapterTitle)}</h2>
      {s.chapters.map(([heading,body],i)=><div className="method-step" key={i}>
        <h3>
          <button type="button" aria-expanded={active===i} aria-disabled={active===i}
            aria-controls={'step-'+i} onClick={()=>setActive(i)}>
            <span>0{i+1}</span>{l(heading)}{active===i?<Minus/>:<Plus/>}
          </button>
        </h3>
        <div id={'step-'+i} hidden={active!==i}><p>{l(body)}</p></div>
      </div>)}
    </div>
  </section>
}

function Perspectives({method:{slug},language}:Props) {
  const l=localize(language), t=translator(language), s=stories[slug], shift=shifts[slug]
  const Icon=icons[slug]
  const mobile=slug==='gps' || slug==='wi-fi'
  const art=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const panel=art.current!
    if(!window.IntersectionObserver||matchMedia('(prefers-reduced-motion:reduce)').matches) return
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)){
        panel.classList.add('method-arrived')
        observer.disconnect()
      }
    },{threshold:.15})
    observer.observe(panel)
    return ()=>observer.disconnect()
  },[])
  return <section className="method-section method-review" aria-labelledby="review-title">
    <div className="method-copy">
      <div className="method-label"><span>02</span>{t('manager')}</div>
      <h2 id="review-title">{l(s.reviewTitle)}</h2>
      <p>{l(s.review)}</p>
      <p>{l(s.outcome)}</p>
    </div>
    <div className="method-art" ref={art}>
      <div className="method-detail"><Photo slug={slug} scene="room"/></div>
      <div className={'method-device '+(mobile?'method-phone':'method-reader')}>
        {mobile ? <Phone t={t} shift={{
          person:shift.person, start:shift.start, end:shift.end, place:l(s.place),
          verification:l(s.verification), Icon,
          avatar:<span className="portrait method-avatar"><Photo slug={slug} scene="photo"/></span>,
        }}/> : <div className="method-screen">
          <div className="method-screen-head">{l(s.place)}</div>
          <Icon className="method-sensor" strokeWidth={1.35}/>
          <strong>{shift.start}</strong>
          <span>{shift.person}</span>
          <div className="method-confirm"><Check/>{l(s.verification)}</div>
        </div>}
      </div>
      <svg className="method-connection" viewBox="0 0 100 100" aria-hidden="true" preserveAspectRatio="none">
        <path d="M 10 18 V 54 Q 10 85 42 85 H 98" vectorEffect="non-scaling-stroke"/>
      </svg>
      <div className="method-record">
        <div className="method-record-head"><BadgeCheck/><span>{t('timesheets')}</span></div>
        <strong>{shift.person}</strong>
        <div className="method-row"><span>{t('clockIn')}</span><b>{shift.start}</b></div>
        <div className="method-row"><span>{t('clockOut')}</span><b>{shift.end}</b></div>
        <div className="method-row">{t('unpaid')}</div>
        <div className="method-confirm"><CircleCheck/>{l(s.approval)}</div>
      </div>
    </div>
  </section>
}

function Closing({method,language}:Props) {
  const next=methods[(methods.indexOf(method)+1)%methods.length]
  const l=localize(language)
  return <section className="method-close">
    <div>
      <span>{l(w('Next clock-in method','下一種打卡方式','下一种打卡方式'))}</span>
      <h2><a href={'/clock-in/'+next.slug+'/'}>{l(next.name)} <ArrowRight/>
        {next.planned&&<small>{l(plannedLabel)}</small>}
      </a></h2>
    </div>
    <a href="/#waitlist" className="method-action">{translator(language)('join')}<ArrowRight/></a>
  </section>
}

export default function MethodPage({method}:{method:Method}) {
  const [language,setLanguage]=useState(initialLanguage)
  const t=translator(language), l=localize(language)
  useLayoutEffect(()=>{
    document.documentElement.lang=language
    document.title=l(method.name)+' · '+l(menuTitle)+(method.planned?' · '+l(plannedLabel):'')+' · Doorman'
  },[language,method])
  useEffect(()=>{
    // A direct visit can reach the anchor before the method bundle loads.
    const id=location.hash.slice(1)
    if(id==='shift'||id==='pay') document.getElementById(id)?.scrollIntoView()
  },[])
  return <div className="site method-site" data-method={method.slug}>
    <Header t={t} language={language} change={value=>{saveLanguage(value);setLanguage(value)}}/>
    <main>
      <Hero method={method} language={language}/>
      <Chapters method={method} language={language}/>
      <Perspectives method={method} language={language}/>
      <PayExample slug={method.slug} language={language}/>
      <Closing method={method} language={language}/>
    </main>
    <Footer t={t}/>
  </div>
}
