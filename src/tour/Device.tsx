import {memo,useState} from 'react'
import {
  ArrowUpRight, BatteryFull, Bell, CalendarDays, Check, ChevronDown, CircleCheck,
  FileCheck2, Home, Nfc, Signal, UserRound, Wifi,
} from 'lucide-react'
import {Portrait,Wordmark} from '../ui'
import type {Translate} from '../locale'
import type {Vars} from './Attendance'
import {devicePose,span} from './timeline'
import './device.css'

type Props = {t:Translate; p:number}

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

function Reader({t,p}:Props) {
  const punch = span(p,.73,.88)
  const pulse = span(p,.72,1.05)
  return (
    <div className="reader" style={{'--punch':punch, '--pulse':pulse} as Vars}>
      <div className="reader-face">
        <div className="reader-caption"><Wordmark/><Wifi/></div>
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
        <div className="vents"/>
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
      <span className="heat-vents">{Array.from({length:5},(_,i)=><i key={i}/>)}</span>
    </div>
    <div className="rail rail-side volume-side"><i className="side-button"/><i className="side-button"/></div>
    <div className="rail rail-end rail-top"/>
    <div className="rail rail-end rail-base"><i className="socket"/><i className="speaker"/></div>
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
  const {yaw,pitch,roll,travel,shape,depth,lift,scale,edge,leave}=devicePose(p)
  const style:Vars={
    '--travel':travel,'--morph':shape,'--depth':depth,'--edge-view':edge,
    '--yaw':yaw+'deg','--pitch':pitch+'deg','--roll':roll+'deg',
    '--reflection':(12+travel*73)+'%',
    '--shadow-width':Math.abs(Math.cos(yaw*Math.PI/180))+.18*edge,
    '--glass':span(p,.035,.21)*(1-span(p,.355,.55)),
    opacity:1-span(p,1.1,1.32),
    transform:'translate(-50%, -50%) translate3d('+(-20*leave)+'em,'+(5*leave-lift)+'em,0) scale('+scale+')',
  }
  return <div className="device" style={style}>
    <div className={entering?'device-entry entering':'device-entry'}>
      <div className="device-shadow"/>
      <div className="chassis">
        <Enclosure/>
        <div className="panel phone-panel"><Phone t={t}/></div>
        <div className="panel clock-panel"><Reader t={t} p={p}/></div>
      </div>
    </div>
  </div>
}
