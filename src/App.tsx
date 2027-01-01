import {useEffect, useMemo, useState} from 'react'
import {chapters, initialLanguage, saveLanguage, translator} from './locale'
import {Header, Controls, Footer} from './Controls'
import {Hero} from './tour/Hero'
import {Scenes, darkness, stageColors} from './tour/Scenes'
import {useTour} from './tour/useTour'
import {END} from './tour/timeline'
import {Waitlist, useSignup} from './Waitlist'

export function App() {
  const tour = useTour()
  const {p,reading,chapter,playback,freeScroll}=tour
  const [language, setLanguage] = useState(initialLanguage)
  const t = useMemo(()=>translator(language),[language])
  const form=useSignup()
  const tone=darkness(reading?chapter:p)
  const dark=tone>.59
  const changing=tone>.075&&tone<.9

  useEffect(()=>{
    document.documentElement.lang=language
    document.title='Doorman · '+t('heading1')+(language==='en'?' ':'')+t('heading2').replace(/[.。]$/,'')
  },[language,t])
  useEffect(()=>{
    document.querySelector('meta[name=theme-color]')?.setAttribute('content',dark?'#102a32':'#f7f5f0')
  },[dark])
  function start() {
    if (reading) tour.go(1)
    else tour.play()
  }
  const scene = (position:number) => <>
    {position<.58 && <Hero p={position} t={t} start={start} reading={reading} freeScroll={freeScroll}/>}
    {(freeScroll ? chapter!==END : position<5.97) &&
      <Scenes p={position} t={t} caption={freeScroll?chapter:undefined}/>}
    {(freeScroll ? chapter===END : position>5.36) &&
      <Waitlist p={freeScroll?END:position} t={t} form={form}/>}
  </>
  return <div className={'site'+(dark?' dark':'')+(changing?' changing-theme':'')+(reading?' reading':'')} data-playback={playback} data-chapter={chapter}>
    <Header t={t} tour={tour} language={language} change={value=>{saveLanguage(value);setLanguage(value)}}/>
    {reading ?
      <main id="stage">
        {chapters.map((name,i)=><div key={name} className="stage reader-stage" id={'read-'+i} tabIndex={-1}
          style={stageColors(i)}>{scene(i)}</div>)}
      </main> :
      <main className={tour.mobileLayout?'runway free-scroll':'runway'}>
        <div className="stage" id="stage" style={stageColors(p)}>{scene(p)}</div>
      </main>}
    <Controls tour={tour} t={t}/>
    <Footer t={t}/>
    <div role="status" className="sr-only" aria-live="polite" aria-atomic="true">
      {!reading && (chapter+1)+' / '+(END+1)+' '+t(chapters[chapter])}
    </div>
  </div>
}
