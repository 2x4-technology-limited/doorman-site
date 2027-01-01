import {memo,useState,type ReactNode} from 'react'
import {
  ArrowUpRight, BatteryFull, Bell, CalendarDays, Check, ChevronDown, CircleCheck,
  FileCheck2, Home, Nfc, Signal, UserRound, Wifi, type LucideIcon,
} from 'lucide-react'
import {Portrait,Wordmark,employeeName} from '../ui'
import type {Translate} from '../locale'
import type {Vars} from './Attendance'
import {devicePose,span} from './timeline'
import './device.css'

type Props = {t:Translate; p:number}

type PhoneShift = {
  person:string; avatar:ReactNode; place:string; start:string; end:string
  verification:string; Icon:LucideIcon
}

export const Phone = memo(function Phone({t,shift}:{t:Translate;shift?:PhoneShift}) {
  const start=shift?.start ?? '09:00'
  const ShiftIcon=shift?.Icon ?? CalendarDays
  return <div className="phone">
    <div className="phone-screen">
      <div className="notch-bar"><b>{start.replace(/^0/,'')}</b><i/><span><Signal/><Wifi/><BatteryFull/></span></div>
      <div className="mobile-brand"><Wordmark/><Bell/></div>
      <div className="profile">
        {shift?.avatar ?? <Portrait/>}
        <span><strong>{shift?.person ?? employeeName}</strong><small>{shift?.place ?? t('role')}</small></span>
        <ChevronDown/>
      </div>
      <div className="phone-body">
        <div className="phone-clock">
          <svg viewBox="0 0 180 180">
            {Array.from({length:60},(_,i)=><line key={i} transform={'rotate('+i*6+' 90 90)'} x1="90" x2="90" y1="4" y2={i%5?'8':'13'} stroke={i%5?'#c9dbdf':'#6a9aa9'} strokeWidth={i%5?1.7:2.5} strokeLinecap="round"/>)}
            <circle cx="90" cy="6" r="5" fill="#216d89"/>
          </svg>
          <strong>{start}</strong><span><CircleCheck/>{t('in')}</span>
        </div>
        <div className="phone-shift">
          <ShiftIcon/>
          <div><strong>{shift?.verification ?? t('shift')}</strong><small>{start} – {shift?.end ?? '18:00'}</small></div>
          <ArrowUpRight/>
        </div>
      </div>
      <div className="phone-tabs"><Home/><CalendarDays/><FileCheck2/><UserRound/></div>
      <div className="phone-handle"/>
    </div>
  </div>
})

function Reader({t,p}:Props) {
  const punch = span(p,.73,.88)
  const pulse = span(p,.72,1.05)
  return (
    <div className="reader" style={{'--punch':punch, '--pulse':pulse} as Vars}>
      <div className="reader-face">
        <Wifi className="reader-signal"/>
        {p<.57 && <div className="turning-time">09:00</div>}
        <div className="display">
          <span>{t('mon')}</span>
          <div className="punch-label">
            <span style={{opacity:1-punch}}>{t('tap')}</span>
            <span style={{opacity:punch}}><CircleCheck/>{t('in')}</span>
          </div>
        </div>
        <div className="reader-pad">
          <div className="scan-arcs"><i/><i/><i/><i/></div>
          <Nfc style={{opacity:1-punch}}/>
          <Check style={{opacity:punch,transform:'scale('+(punch*.55+.45)+')'}}/>
          <div className="halo"/><div className="halo halo-inner"/>
        </div>
      </div>
    </div>
  )
}

// Each corner is a quarter cylinder. The plates are tangent to the arc,
// with a small overlap for fractional CSS pixels on scaled displays.
const slices = 12
const step = 90 / slices
const plateHeight = 2 * Math.tan(Math.PI / (4*slices))
const Enclosure = memo(function Enclosure() {
  return <>
    <div className="rail rail-side power-side">
      <i className="side-button"/><i className="side-pin"/>
    </div>
    <div className="rail rail-side volume-side"><i className="side-button"/><i className="side-button"/></div>
    <div className="rail rail-end rail-top"/>
    <div className="rail rail-end rail-base"><i className="socket"/></div>
    {['ne','se','sw','nw'].map((corner,index)=>
      <div key={corner} className={'bend '+corner}>
        {Array.from({length:slices},(_,i)=>{
          const angle = (index-1)*90 + (i+.5)*step
          const normal = angle * Math.PI / 180
          const light = -Math.sin(normal)
          const gleam = .35 * Math.pow(Math.max(0,Math.cos(normal+.64)),18)
          return <i key={i} className="rail facet" style={{
            height:'calc('+plateHeight+' * var(--radius) + .85px)',
            transform:'translate(-50%,-50%) rotateZ('+angle+'deg) translateX(var(--radius)) rotateY(90deg)',
            '--shine':Math.max(0,light*.23 + gleam),
            '--shade':Math.max(0,-light*.42),
          } as Vars}/>
        })}
      </div>
    )}
  </>
})

export function Device({p,t}:Props) {
  const [entering] = useState(()=>p===0 && (!location.hash || location.hash==='#home'))
  const {yaw,pitch,roll,travel,shape,lift,scale,edge,leave}=devicePose(p)
  // WebKit can paint a mirrored back face. Keep both panels mounted through the turn.
  const phoneFacing = yaw > -90
  const style:Vars={
    '--travel':travel,'--morph':shape,'--edge-view':edge,
    '--yaw':yaw+'deg','--pitch':pitch+'deg','--roll':roll+'deg',
    '--reflection':(12+travel*73)+'%',
    '--intro-offset':1-span(p,0,.26),
    '--shadow-width':Math.abs(Math.cos(yaw*Math.PI/180))+.095*edge,
    '--glass':span(p,.035,.21)*(1-span(p,.355,.55)),
    opacity:1-span(p,1.1,1.32),
    transform:'translate(-50%, -50%) translate3d('+(-20*leave)+'em,'+(5*leave-lift)+'em,0) scale('+scale+')',
  }
  return <div className="device" style={style}>
    <div className={entering?'device-entry entering':'device-entry'}>
      <div className="device-shadow"/>
      <div className="chassis">
        <Enclosure/>
        <div className="panel phone-panel" style={{visibility:phoneFacing?'visible':'hidden'}}><Phone t={t}/></div>
        <div className="panel clock-panel" style={{visibility:phoneFacing?'hidden':'visible'}}><Reader t={t} p={p}/></div>
      </div>
    </div>
  </div>
}
