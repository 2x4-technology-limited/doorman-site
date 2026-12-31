import {type Translate, scenes} from '../locale'
import {span, envelope, clamp} from './timeline'
import {Minutes, StaffPass, Timesheet, TimeStamp, type Vars} from './Attendance'
import {Pay,ClosingStroke} from './Pay'
import {Device} from './Device'
import './compact.css'

export function darkness(p:number) {
  return envelope(p,2.12,2.86,4.1,4.88)
}

export function Scenes({p,t}:{p:number;t:Translate}) {
  return <>
    {scenes.map(([title,body],index)=>{
      const i = index+1
      if(p<i-.61 || p>i+.57) return null
      const r = p-i
      const fade = span(r,-.574,-.32) * (1-span(r,.19,.44))
      const y = (1-span(r,-.57,-.32)) * 28-span(r,.2,.44)*32
      return <section key={title} className="caption" aria-hidden={Math.round(p)!==i}
        style={{opacity:fade,transform:'translate3d(0,'+y+'%,0)'}}>
        <h2>{t(title)}</h2>
        <p style={{transform:'translateY('+(y*.34)+'%)'}}>{t(body)}</p>
        <p className="sr-only">{t('preview')} {i===2 && (t('hours')+', '+t('unpaid'))}
          {i>=4 && (t('base')+' HK$24,000. '+t('extra')+' HK$135. '+t('deductions')+' HK$1,206.75. '+t('net')+' HK$22,928.25.')}
        </p>
      </section>
    })}
    <div className="scene-model" aria-hidden="true" style={{'--review':span(p,2.1,2.67)} as Vars}>
      {p<1.33 && <Device t={t} p={p}/>}
      {p>.37 && p<1.3 && <StaffPass t={t} p={p}/>}
      {p>=.57 && p<3.47 && <TimeStamp p={p}/>}
      {p>1.12 && p<3.61 && <Timesheet t={t} p={p}/>}
      {p>3.12 && p<5.64 && <Pay t={t} p={p}/>}
      {p>1.72 && p<5.44 && <Minutes p={p} t={t}/>}
      {p>5.02 && <ClosingStroke p={p}/>}
    </div>
  </>
}

export function stageColors(p:number) {
  const mix = darkness(p)
  const blend = (light:number[],dark:number[]) => 'rgb('+
    light.map((value,i)=>Math.round(value + (dark[i]-value)*mix)).join(',')+')'
  const inverse = mix > .59
  return {
    backgroundColor:blend([247,245,240],[16,42,50]),
    color:inverse?'#f7f5f0':'#102128',
    '--support':mix>.075&&mix<.9?'currentColor':inverse?'#bdd0d4':'#617076',
    '--dim':clamp(1-Math.sin(mix*Math.PI)*.61),
  }
}
