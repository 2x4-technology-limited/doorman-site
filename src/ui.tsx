import {memo} from 'react'
import chloe from './assets/chloe.webp'
import type {Translate} from './locale'

export const Wordmark = memo(function Wordmark() {
  return <span className="wordmark" role="img" aria-label="Doorman">
    <svg viewBox="0 0 31 29" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M0 0h13.4C24.6 0 30 5.2 30 14.4S24.5 29 13.4 29H0ZM7 5.8v17.4h3V8.5l8.2-1.9Q16 5.8 13.4 5.8Zm6.6 5.5v11.9c6.1 0 9.1-2.9 9.1-8.8q0-2.9-1.3-4.9Z"/>
      <circle cx="16.1" cy="17" r="1.3"/>
    </svg><span>OORMAN</span>
  </span>
})

export function Portrait() {
  return <img src={chloe} alt="" width="480" height="480" decoding="async" draggable="false" className="portrait"/>
}
export function Employee({t}:{t:Translate}) {
  return <div className="employee"><Portrait/><div><strong>Chloe Chan</strong><span>{t('role')}</span></div></div>
}

export function FrameBar({t}:{t:Translate}) {
  return <div className="frame-bar"><div><i/><i/><i/></div><span>Doorman &nbsp;·&nbsp; {t('workspace')}</span></div>
}
