import {useRef,useState, type FormEvent} from 'react'
import {ArrowRight,Check,LoaderCircle,RotateCcw} from 'lucide-react'
import {JohnLogo,Wordmark} from './ui'
import {signup} from './signup'
import {span} from './tour/timeline'
import type {Translate} from './locale'

type Status = 'idle'|'sending'|'invalid'|'failure'|'saved'

export function useSignup() {
  const [email,setEmail] = useState('')
  const [status,setStatus] = useState<Status>('idle')
  const busy = useRef(false)
  const submit = async (e:FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (busy.current || status==='saved') return
    const fields = new FormData(e.currentTarget)
    busy.current = true
    setStatus('sending')
    const result = await signup(email,String(fields.get('website') || ''))
    busy.current = false
    setStatus(result)
    if (result==='saved') setEmail('')
    if (result==='invalid') document.getElementById('email')?.focus({preventScroll:true})
  }
  function edit(value:string) {
    if (!busy.current) { setStatus('idle'); setEmail(value) }
  }
  return {email,status,edit,submit}
}

type Props = {t:Translate; p:number; form:ReturnType<typeof useSignup>; replay:()=>void}
export function Waitlist({t,p,form,replay}:Props) {
  const {email,status,edit,submit} = form
  const sending = status==='sending'
  const error = status==='failure' || status==='invalid'
  const rise = span(p,5.53,5.88)
  const reveal = span(p,5.43,5.835)
  const show = span(p,5.62,5.97)
  return <section className="launch" inert={p<5.82} aria-labelledby="launch-title">
    <div className="launch-mark">
      <div style={{clipPath:'inset(0 '+(100-100*reveal)+'% 0 0)'}}><Wordmark/></div>
      <span lang="en" className="by-john" style={{opacity:rise,transform:'translateY('+(1-rise)*8+'px)'}}>
        by <JohnLogo/>
      </span>
    </div>
    <div style={{opacity:rise,transform:'translateY('+(1-rise)*26+'px)'}}>
      <h2 id="launch-title" tabIndex={-1}>{t('coming')}</h2>
      <p>{t('invite')}</p>
    </div>
    <div style={{opacity:show,transform:'translateY('+(1-show)*26+'px)'}}>
      <div className="signup" aria-live="polite">
        {status==='saved' ?
          <div role="status" className="success">
            <strong><Check/>{t('saved')}</strong><p>{t('savedNote')}</p>
          </div> :
          <form noValidate onSubmit={submit}>
            <label htmlFor="email" className="sr-only">{t('email')}</label>
            <div className="email-row">
              <input type="email" name="email" id="email" required autoComplete="email" inputMode="email" autoCapitalize="none" spellCheck={false}
                placeholder={t('email')} value={email} onChange={e=>edit(e.currentTarget.value)}
                readOnly={sending} aria-invalid={status==='invalid'} aria-describedby={error?'signup-error purpose':'purpose'}/>
              <input aria-hidden="true" className="website-check" tabIndex={-1} type="text" name="website" autoComplete="off" defaultValue=""/>
              <button className="solid" type="submit" disabled={sending}>
                {t(sending?'sending':status==='failure'?'retry':'join')}
                {sending?<LoaderCircle className="spin"/>:<ArrowRight/>}
              </button>
            </div>
            {error && <p id="signup-error" role="alert">{t(status)}</p>}
            <p id="purpose">{t('purpose')}</p>
          </form>}
      </div>
      <button className="replay" onClick={replay}><RotateCcw/>{t('replay')}</button>
    </div>
  </section>
}
