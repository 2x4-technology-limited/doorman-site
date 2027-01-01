import {memo} from 'react'
import john from './assets/john.webp'
import johnCrm from './assets/johncrm.svg'
import doorman from '/doorman.svg?url'
import type {Translate} from './locale'

export function JohnLogo() {
  return <img className="john-logo" src={johnCrm} alt="JOHN CRM" width="370" height="50" draggable="false"/>
}

export const Wordmark = memo(function Wordmark() {
  return <img className="wordmark" src={doorman} alt="Doorman" width="338" height="48" draggable="false"/>
})

export const employeeName = 'John Doe'

export function Portrait() {
  return <img src={john} alt="" width="480" height="480" decoding="async" draggable="false" className="portrait"/>
}
export function Employee({t}:{t:Translate}) {
  return <div className="employee"><Portrait/><div><strong>{employeeName}</strong><span>{t('role')}</span></div></div>
}

export function FrameBar({t}:{t:Translate}) {
  return <div className="frame-bar"><div><i/><i/><i/></div><span>Doorman &nbsp;·&nbsp; {t('workspace')}</span></div>
}
