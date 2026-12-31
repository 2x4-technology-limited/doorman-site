import {memo, type CSSProperties} from 'react'
import {
  ArrowDown, ArrowUpRight, BadgeCheck, BatteryFull, Bell, CalendarDays, CalendarRange,
  ChevronDown, ChevronLeft, ChevronRight, CircleCheck, Clock3, FileCheck2, FileText, Fingerprint,
  History, Home, Landmark, LayoutGrid, ListChecks, PanelLeft, Plus, ReceiptText, Search, Signal,
  SquareChartGantt, Timer, TreePalm, UserRound, Users, Wifi,
} from 'lucide-react'
import {Wordmark, Portrait, FrameBar} from '../ui'
import type {Key, Translate} from '../locale'
import {span, pose} from './timeline'
import './hero.css'

const functions = [
  [Fingerprint,'attendance'], [CalendarRange,'timesheets'], [Timer,'overtime'],
  [BadgeCheck,'approvals'], [Landmark,'run'], [ReceiptText,'payslips']
] as const

const Marquee = memo(function Marquee({t}:{t:Translate}) {
  return <div className="feature-strip" aria-hidden="true">
    <div className="conveyor">{[0,1].map(i =>
      <div key={i}>{functions.map(([Icon,label]) =>
        <span key={label}><Icon/>{t(label)}</span>
      )}</div>
    )}</div>
  </div>
})

const mainNav = [
  [LayoutGrid,'overview'], [Clock3,'attendance'], [CalendarDays,'shifts'],
  [SquareChartGantt,'timesheets'], [ListChecks,'approvals'], [Landmark,'run'],
  [TreePalm,'leave'], [Users,'people'], [FileText,'reports']
] as const

export const Sidebar = memo(function Sidebar({t,active}:{t:Translate; active:Key}) {
  return <div className="sidebar">
    <Wordmark/>
    <div className="side-team">
      <b>ST</b><span><strong>{t('staff')}</strong><small>{t('workspace')}</small></span><ChevronDown/>
    </div>
    {mainNav.map(([Icon,label]) =>
      <div key={label} className={'side-link ' + (label===active ? 'selected':'')}><Icon/>{t(label)}</div>)}
    <div className="side-team side-manager"><b>AL</b><span><strong>Alex Lam</strong><small>{t('manager')}</small></span></div>
  </div>
})

const team = [
  ['Chloe Chan', '', '09:00', 'onDuty', '#e4efed'],
  ['Jason Wong','JW','08:58','onDuty','#dce9ee'],
  ['Anna Lee','AL','08:56','onDuty','#ede4d8'],
  ['Ryan Chan','RC','08:54','onDuty','#e1e9e0'],
  ['Sophie Ho','SH','08:52','onDuty','#e7e2f1'],
  ['Sunny Lau','SL','08:49','onDuty','#f2e2de'],
] as const

const Workspace = memo(function Workspace({t}:{t:Translate}) {
  return <div className="desktop-app">
    <FrameBar t={t}/>
    <div className="desk-body">
      <Sidebar t={t} active="attendance"/>
      <div className="workspace">
        <div className="workspace-title"><strong>{t('attendance')}</strong><span><Search/><Bell/><Plus/></span></div>
        <div className="work-toolbar">
          <span><CalendarDays/>{t('mon')}<ChevronDown/></span>
          <ChevronLeft/><ChevronRight/><span>{t('today')}</span>
        </div>
        <div className="dashboard">
          <div className="head-count">
            <div><Users/>{t('onDuty')}</div><strong>18 <small>/ 20</small></strong>
            <div className="hashes">{Array.from({length:40},(_,i)=><i key={i}/>)}</div>
          </div>
          <div className="arrival-graph">
            <div><CircleCheck/>{t('onTime')}</div><strong>100<small>%</small></strong>
            <svg viewBox="0 0 172 38" preserveAspectRatio="none">
              <defs><linearGradient id="arrivals" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#478ea0" stopOpacity=".28"/><stop offset="1" stopColor="#478ea0" stopOpacity=".02"/></linearGradient></defs>
              <path d="M0 32C12 33 18 21 28 22S38 26 47 26 61 19 72 19 82 26 92 22 105 7 116 8 127 16 134 16 147 2 160 3L172 3V38H0Z" fill="url(#arrivals)"/>
              <path d="M0 32C12 33 18 21 28 22S38 26 47 26 61 19 72 19 82 26 92 22 105 7 116 8 127 16 134 16 147 2 160 3L172 3" fill="none" stroke="#28778f" strokeWidth="1.6"/>
            </svg>
          </div>
          <div><div><TreePalm/>{t('leave')}</div><strong>02</strong></div>
        </div>
        <div className="employees">
          <div className="row-headers"><span>{t('employee')}</span><span>{t('clockIn')}</span><span>{t('clockOut')}</span><span>{t('status')}</span><span>{t('worked')}</span></div>
          {team.map(([name,id,time,status,color])=><div key={name}>
            <span>{id?<b style={{backgroundColor:color}}>{id}</b>:<Portrait/>}{name}</span>
            <span>{time}</span><span>—</span><span><i/>{t(status)}</span><span>—</span>
          </div>)}
        </div>
      </div>
      <aside className="activity">
        <div><PanelLeft/>{t('activity')}</div>
        {team.map(([name,,time])=><div key={name}><History/><span>{name}<small>{t('in')}</small></span><b>{time}</b></div>)}
      </aside>
    </div>
  </div>
})

const Phone = memo(function Phone({t}:{t:Translate}) {
  return <div className="phone">
    <div className="phone-screen">
      <div className="notch-bar"><b>9:00</b><i/><span><Signal/><Wifi/><BatteryFull/></span></div>
      <div className="mobile-brand"><Wordmark/><Bell/></div>
      <div className="profile"><Portrait/><span><strong>Chloe Chan</strong><small>{t('role')}</small></span><ChevronDown/></div>
      <div className="phone-body">
        <div className="phone-clock">
          <svg viewBox="0 0 180 180">
            {Array.from({length:60},(_,i)=><line key={i} transform={'rotate('+i*6+' 90 90)'} x1="90" x2="90" y1="4" y2={i%5?'8':'13'} stroke={i%5?'#c9dbdf':'#6a9aa9'} strokeWidth={i%5?1.7:2.5} strokeLinecap="round"/>)}
            <circle cx="90" cy="6" r="5" fill="#216d89"/>
          </svg>
          <strong>09:00</strong><span><CircleCheck/>{t('in')}</span>
        </div>
        <div className="phone-shift"><CalendarDays/><div><strong>{t('shift')}</strong><small>09:00 – 18:00</small></div><ArrowUpRight/></div>
      </div>
      <div className="phone-tabs"><Home/><CalendarDays/><FileCheck2/><UserRound/></div>
      <div className="phone-handle"/>
    </div>
  </div>
})

export function Hero({p,t,start,reading=false}:{p:number; t:Translate; start:()=>void; reading?:boolean}) {
  const away = span(p,0,.51)
  const leaving = span(p,.1,.55)
  const turn = span(p,.08,.38)
  const exit = (i:number):CSSProperties => {
    const phase = span(p,.02*i,.38+.05*i)
    return {opacity:1-phase,transform:'translate3d('+ (-phase*(10+i*3))+'vw,'+(-phase*3)+'vh,0)'}
  }
  return <section className={'hero'+(reading?'':' showcase')} inert={p>.22} aria-label={t('introLabel')}>
    <h1 style={exit(0)}><span>{t('heading1')}</span> <span>{t('heading2')}</span></h1>
    <div className="marquee-band" style={exit(1)}><Marquee t={t}/></div>
    <div className="intro-action" style={exit(2)}>
      <p>{t('introA')}<br/>{t('introB')}</p>
      <button className="start" onClick={start}>{t('start')}<ArrowDown/></button>
    </div>
    <div className="desktop-host" aria-hidden="true" style={{
      opacity:1-leaving,
      transform:'translate3d('+(away*26)+'vw,'+(-away*6)+'vh,0) perspective(1450px) rotateY('+(-13*away)+'deg) scale('+(1-.15*away)+')'
    }}><Workspace t={t}/></div>
    <div className="phone-host" aria-hidden="true" style={{
      '--travel':span(p,0,.5), opacity:1-span(p,.30,.38),
      transform:'translate(-50%, -50%) perspective(1200px) rotateY('+(-92*turn)+'deg) rotateZ('+pose(p,[0,0],[.23,-6],[.38,0])+'deg)'
    } as CSSProperties}><Phone t={t}/></div>
    {reading && <span className="sr-only">{t('preview')}</span>}
  </section>
}
