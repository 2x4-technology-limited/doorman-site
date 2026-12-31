import {memo, type CSSProperties} from 'react'
import {CalendarDays, Check, ChevronDown, CircleCheck, Clock3, Nfc, Hourglass,
  MousePointer2, ScanLine, Wifi, X} from 'lucide-react'
import type {Translate} from '../locale'
import {FrameBar, Employee, Portrait, Wordmark} from '../ui'
import {Sidebar} from './Hero'
import {envelope, pose, span} from './timeline'
import './attendance.css'

type StepProps = {p:number; t:Translate}
export type Vars = CSSProperties & {[key:`--${string}`]:string|number}

const Badge = memo(function Badge({t}:{t:Translate}) {
  return <div className="staff-card">
    <div className="card-top"><Wordmark/><span>{t('id')}</span></div>
    <div className="card-id">
      <Portrait/>
      <div><strong>Chloe Chan</strong><span>{t('role')}</span><small>DM 0024</small></div>
    </div>
    <div className="barcode"/><Nfc/><i className="badge-glint"/>
  </div>
})

export function Reader({p,t}:StepProps) {
  const reveal = span(p,.31,.57)
  const punch = span(p,.73,.88)
  const leave = span(p,1.05,1.4)
  const pulse = span(p,.72,1.05)
  return <>
    <div className="reader" style={{
      '--punch':punch, '--pulse':pulse,
      opacity:envelope(p,.32,.4,1.1,1.32),
      transform:'translate(-50%,-50%) perspective(95em) translate3d('+
        (pose(p,[.3,13],[.55,0],[1.05,0],[1.5,-20]))+'em,'+
        ((1-reveal)*-2+leave*5)+'em,0) rotateY('+((1-reveal)*89-leave*22)+'deg) scale('+
        pose(p,[.3,.86],[.55,1],[.72,.98],[.88,1.008],[1,1],[1.55,.78])+')',
    } as Vars}>
      <div className="reader-face">
        <div className="reader-caption"><Wordmark/><Wifi/></div>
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
    <div className="pass" style={{
      '--glint':span(p,.52,.93),
      opacity:envelope(p,.37,.52,1.07,1.3),
      transform:'translate(-50%,-50%) perspective(100em) translate3d('+
        pose(p,[.35,48],[.53,15],[.735,-5.5],[1,0],[1.54,-18])+'em,'+
        pose(p,[.35,20],[.6,2],[.735,-1],[1,0],[1.5,-12])+'em,0) rotateX('+
        pose(p,[.38,25],[.735,4],[1,0],[1.48,15])+'deg) rotateZ('+
        pose(p,[.4,23],[.74,-11],[1,-7],[1.51,0])+'deg) scale('+
        pose(p,[.42,1.1],[.73,.93],[1,1],[1.22,.8],[1.51,.18])+')',
    } as Vars}><Badge t={t}/></div>
  </>
}

// Keep the exact same time on screen as the reader becomes the first timesheet entry.
export function TimeStamp({p}:{p:number}) {
  return <div className="shared-time" style={{
    '--to-sheet':span(p,1.05,1.56), '--carry':envelope(p,1.04,1.22,1.36,1.55),
    opacity:envelope(p,.464,.563,3.065,3.16),
  } as Vars}><span>09:00</span></div>
}

const Ruler = memo(function Ruler({t}:{t:Translate}) {
  return <div className="ruler">
    <div className="ruler-ticks">{Array.from({length:81},(_,i)=><i key={i}/>)}</div>
    <div className="hourmarks">{['09','11','13','15','17','19'].map(h=><span key={h}>{h}:00</span>)}</div>
    <div className="day-line">
      <div className="standard-time"/>
      <div className="break-time"/>
      <div className="late-time"/>
      <div className="line-cursor"/>
      <div className="finish-time">18:00</div>
    </div>
    <div className="shift-foot"><span><i/>{t('regularHours')}</span>
      <span><i/>{t('unpaid')}</span><span><i/>{t('overtime')}</span>
    </div>
  </div>
})

export function Timesheet({p,t}:StepProps) {
  const entered=span(p,1.28,1.56)
  const out=span(p,1.73,1.94)
  const approved=span(p,2.72,2.88)
  const m=span(p,2.1,2.67)
  const ready=span(p,2.35,2.62)
  const approach = span(p,2.48,2.71)
  const press = envelope(p,2.68,2.73,2.74,2.81)
  const away = span(p,3.08,3.42)
  const click = span(p,2.725,2.93)
  return <>
    <div className="approval-window" style={{
      opacity:envelope(p,2.14,2.49,3.08,3.31),
      clipPath:'inset('+(1-m)*12+'% '+(1-m)*12+'% round 1.25em)',
      transform:'translate(-50%,-50%) perspective(110em) rotateX('+((1-m)*-9)+'deg) rotateY('+(away*35)+'deg) translate3d('+(-away*30)+'em,0,0)'
    }}>
      <div className="review-frame">
        <FrameBar t={t}/><div className="desk-body">
          <Sidebar t={t} active="approvals"/>
          <div className="review-head"><strong>{t('reviewTitle')}</strong><div><CalendarDays/>{t('month')}<ChevronDown/></div></div>
        </div>
      </div>
    </div>
    <div className="timesheet" style={{
      '--in':entered, '--out':out,'--is-approved':approved,'--ready':ready,
      '--standard':span(p,1.55,1.765), '--extra':span(p,1.765,1.96),
      opacity:envelope(p,1.29,1.53,3.075,3.32),
      transform:'translate(-50%,-50%) perspective(110em) translate3d('+((1-entered)*18-away*31)+'em,'+
        (1-entered)*3+'em,0) rotateY('+((1-entered)*-18+away*29)+'deg) scale('+(1-.13*away)+')',
    } as Vars}>
      <div className="time-header">
        <Employee t={t}/>
        <span><CalendarDays/>{t('shortDate')}</span>
        <div className="approval-state">
          {approved>.55?<><Check/>{t('approved')}</>:<><Hourglass/>{t('pending')}</>}
        </div>
      </div>
      <div className="time-columns">
        <div><span>{t('clockIn')}</span></div>
        <div><span>{t('clockOut')}</span><strong style={{opacity:out}}>18:45</strong></div>
        <div><span>{t('worked')}</span><strong style={{opacity:out}}>{t('hours')}</strong></div>
        <div><span>{t('overtime')}</span></div>
      </div>
      <Ruler t={t}/>
      <div className="time-footer">
        <div><Clock3/>{t('scheduled')}<strong>09:00 – 18:00</strong></div>
        <span className="time-confirm">{approved>.55?<><Check/>{t('checked')}</>:<><ScanLine/>{t('out')}</>}</span>
      </div>
      <div className="approve-buttons">
        <span style={{opacity:1-approved}}><X/></span>
        <strong style={{transform:'scale('+(1-.085*press)+')'}}><Check/>{t(approved>.55?'checked':'approve')}</strong>
        <i style={{opacity:Math.sin(click*Math.PI),transform:'translate(-50%,-50%) scale('+(.22+click)+')'}}/>
        <MousePointer2 style={{opacity:envelope(p,2.44,2.61,2.82,3),transform:'translate('+
          (1-approach)*6+'em,'+(1-approach)*2+'em) scale('+(1-.16*press)+')'}}/>
      </div>
    </div>
  </>
}

// The minutes cross the gap between the timesheet and the earnings row.
export function Minutes({t,p}:StepProps) {
  const lift = span(p,3.07,3.62)
  return <div className="minutes" style={{
    '--lift':lift,'--arc':Math.sin(lift*Math.PI),
    opacity:envelope(p,1.77,1.94,5.02,5.24),
    transform:'translate(-50%, -50%) scale('+pose(p,[1.75,.55],[1.915,1.09],[2,1],[3.04,1],[3.32,1.32],[3.62,.79],[5,.79],[5.43,.45])+')'
  } as Vars}><strong>{t('minutes')}</strong></div>
}
