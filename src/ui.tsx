import {memo} from 'react'
import chloe from './assets/chloe.webp'
import johnCrm from './assets/johncrm.svg'
import type {Translate} from './locale'

export function JohnLogo() {
  return <img className="john-logo" src={johnCrm} alt="JOHN CRM" width="370" height="50" draggable="false"/>
}

// Inter Black 3.019, using the same 50-unit cap grid as the JOHN lettering.
// The door sits inside the D so it keeps the same outer profile as the type.
const roundLetter='M47.3 24.98Q47.3 33.1 44.14 38.67Q40.98 44.24 35.62 47.1Q30.25 49.96 23.65 49.96Q17 49.96 11.65 47.07Q6.29 44.19 3.15 38.62Q0 33.05 0 24.98Q0 16.86 3.15 11.29Q6.29 5.72 11.65 2.86Q17 0 23.65 0Q30.25 0 35.62 2.86Q40.98 5.72 44.14 11.29Q47.3 16.86 47.3 24.98ZM33.72 24.98Q33.72 20.61 32.57 17.61Q31.41 14.6 29.17 13.05Q26.93 11.49 23.65 11.49Q20.37 11.49 18.13 13.05Q15.89 14.6 14.73 17.61Q13.58 20.61 13.58 24.98Q13.58 29.35 14.73 32.35Q15.89 35.36 18.13 36.91Q20.37 38.47 23.65 38.47Q26.93 38.47 29.17 36.91Q31.41 35.36 32.57 32.35Q33.72 29.35 33.72 24.98Z'

export const Wordmark = memo(function Wordmark() {
  return <svg className="wordmark" viewBox="0 0 357.6 50" role="img" aria-label="Doorman" fill="currentColor">
    <path fillRule="evenodd" d="M18.71 49.29H0V0.66H18.52Q26.02 0.66 31.5 3.57Q36.97 6.48 39.95 11.93Q42.93 17.38 42.93 24.98Q42.93 32.58 39.96 38.03Q36.99 43.48 31.56 46.39Q26.12 49.29 18.71 49.29Z M10.6 10.9H18.5Q23.4 10.9 26.1 13.08L15.8 15.6V39.1H10.6Z M20.1 19.2L29.1 17Q31 20.5 31 25T29.25 33.2Q26.4 38.7 20.1 39.1Z"/>
    <circle cx="23.6" cy="29" r="1.9"/>
    <path transform="translate(48.82)" d={roundLetter}/>
    <path transform="translate(102.01)" d={roundLetter}/>
    <path transform="translate(155.39)" d="M0 49.29V0.66H20.99Q26.4 0.66 30.46 2.64Q34.53 4.61 36.78 8.31Q39.04 12.01 39.04 17.19Q39.04 22.42 36.72 26Q34.41 29.59 30.24 31.41Q26.07 33.24 20.52 33.24H7.98V22.99H17.86Q20.18 22.99 21.83 22.4Q23.48 21.82 24.37 20.54Q25.26 19.26 25.26 17.19Q25.26 15.1 24.37 13.78Q23.48 12.47 21.83 11.84Q20.18 11.21 17.86 11.21H13.2V49.29ZM28.49 26.97 40.65 49.29H26.31L14.44 26.97Z"/>
    <path transform="translate(200.03)" d="M0 0.66H16.43L27.73 28.21H28.3L39.61 0.66H56.04V49.29H43.12V21.18H42.74L31.91 48.91H24.12L13.3 20.99H12.92V49.29H0Z"/>
    <path transform="translate(260.72)" d="M14.25 49.29H0L16.05 0.66H34.1L50.15 49.29H35.9L25.26 14.06H24.88ZM11.59 30.11H38.37V39.99H11.59Z"/>
    <path transform="translate(315.52)" d="M42.08 0.66V49.29H31.06L13.49 23.74H13.2V49.29H0V0.66H11.21L28.49 26.12H28.87V0.66Z"/>
  </svg>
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
