import {CalendarDays, Check, ChevronDown, FileText, UserRound} from 'lucide-react'
import {Employee,Wordmark} from '../ui'
import type {Translate} from '../locale'
import {amountAt, envelope, money, pose, span} from './timeline'
import type {Vars} from './Attendance'
import './pay.css'

export function Pay({t,p}:{t:Translate; p:number}) {
  const fold = span(p,4.1,4.8)
  const isSlip = p>4.42
  const lift = span(p,3.31,3.64)
  const paid = span(p,3.63,3.97)
  const leave = span(p,5.05,5.39)
  const amounts = amountAt(p)
  const styles:Vars = {
    '--fold':fold, '--paid':paid, '--crease':Math.sin(fold*Math.PI),
    '--exit':leave,
    opacity:envelope(p,3.32,3.56,5.21,5.37),
    transform:'translate(-50%, -50%) perspective(130em) translate3d('+
      (1-lift)*26+'em,'+(pose(p,[3.2,7],[3.65,0],[4.1,0],[4.44,-1.38],[4.8,0])-leave)+'em,0) rotateY('+
      (lift-1)*25+'deg) rotateX('+(Math.sin(fold*Math.PI)*-10+leave*88)+'deg) scale('+
      (1-(1-lift)*.12)+')',
  }
  return <div className="pay-sheet" style={styles}>
    <div className="pay-shadow"/>
    <aside className="leaf left-leaf">
      <Wordmark/>
      <div><UserRound/>{t('employee')}</div>
      <div><CalendarDays/>{t('payPeriod')}</div>
      <div><FileText/>{t('breakdown')}</div>
    </aside>
    <aside className="leaf right-leaf">
      <b>{t('overtime')}</b>
      <span><Check/>{t('approved')}</span>
      <div><small>{t('time')}</small>{t('date')}</div>
      <div><small>{t('worked')}</small>{t('hours')}</div>
      <div><small>{t('hourly')}</small>{t('rate')}</div>
    </aside>
    <div className="pay-paper">
      <div className="paper-head">
        <div><strong>{t(isSlip?'payslip':'breakdown')}</strong>
          <span>{t('month')}{!isSlip && <ChevronDown/>}</span>
        </div>
        <div><Employee t={t}/><span>{t('datePaid')}<b>{t('lastDay')}</b></span></div>
      </div>
      <div className="pay-line pay-base"><div>{t('base')}<small>{t('baseCalc')}</small></div><span>HK$</span><strong>{money(amounts.base)}</strong></div>
      <div className="pay-line pay-ot"><div>{t('extra')}</div><span>+</span><strong>{money(amounts.overtime)}</strong></div>
      <div className="pay-line pay-gross"><div>{t('gross')}</div><strong>{money(amounts.gross)}</strong></div>
      <div className="pay-line pay-deduction"><div>{t('employeeMpf')}</div><strong>−{money(amounts.deductions)}</strong></div>
      <div className="pay-total"><span>{t('net')}</span><div>HK$ <strong>{money(amounts.net)}</strong></div></div>
      <div className="paid-stamp"><Check/>{t('ready')}</div>
      <div className="fold-light"/>
    </div>
  </div>
}

export function ClosingStroke({p}:{p:number}) {
  // Trace the overtime row up into the last upright of the wordmark.
  const arrive = span(p,5.08,5.29)
  const leave = span(p,5.31,5.84)
  return <div className="closing-stroke" style={{
    '--a':arrive, '--b':leave, '--shorten':span(p,5.32,5.52),
    '--turn':span(p,5.46,5.81),
    opacity:envelope(p,5.09,5.29,5.8,5.95),
  } as Vars}/>
}
