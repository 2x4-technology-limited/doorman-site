import {test} from 'node:test'
import assert from 'node:assert/strict'
import {chapters, languages, scenes, translator, initialLanguage} from '../src/locale.ts'
import {END, track, amountAt, chapterIds, devicePose, money, pose, restingChapter, span} from '../src/tour/timeline.ts'

test('the guide follows the same chapters and includes time to read each example', () => {
  assert.equal(chapters.length,END+1)
  assert.equal(chapterIds.length,chapters.length)
  assert.equal(new Set(chapterIds).size,chapters.length)
  assert.equal(scenes.length,END-1)
  assert.deepEqual(track.filter(([position,ms],i) =>
    position===track[i-1]?.[0] && ms>=1500
  ).map(([p])=>p),[1,2,3,4,5])
  assert.ok(track.every(([p,ms],i)=>ms>0 && p>=(track[i-1]?.[0]||0)))
  assert.equal(track.at(-1)[0],END)
  const duration=track.reduce((sum,[,t])=>sum+t,0)
  assert.ok(duration>=28000 && duration<=38000)
})

test('a single half-turn carries the phone through a solid edge to the reader',()=>{
  const front=devicePose(0), edge=devicePose(.3), back=devicePose(.565)
  assert.equal(Math.abs(front.yaw),0)
  assert.ok(Math.abs(edge.yaw+90)<1e-8)
  assert.equal(edge.edge,1)
  assert.equal(back.yaw,-180)
  assert.equal(back.shape,1)
  assert.equal(back.travel,1)
  for(let i=1;i<=565;i++) {
    const current=devicePose(i/1000), last=devicePose((i-1)/1000)
    assert.ok(current.yaw<=last.yaw && last.yaw-current.yaw<1)
    assert.ok(current.travel>=last.travel && current.shape>=last.shape)
  }
})

test('the example preserves all 45 minutes from the timesheet to payday', () => {
  const minutes=(18*60+45)-(9*60)-60
  assert.equal(minutes,8*60+45)
  const hourly=120
  const ot=(minutes-8*60)/60*hourly*1.5
  assert.equal(ot,135)
  assert.equal(8*hourly+ot,1095)
  assert.equal(amountAt(5).base,200*hourly)
  assert.equal(amountAt(3).overtime,0)
  assert.equal(amountAt(4).overtime,ot)
  assert.deepEqual(amountAt(4),amountAt(5))
  assert.deepEqual(amountAt(5),{base:24000,overtime:135,gross:24135,deductions:1206.75,net:22928.25})
  assert.equal(money(amountAt(5).net),'22,928.25')
  for(let i=300;i<=500;i++) {
    const p=i/100
    const {base,gross,net,deductions,overtime}=amountAt(p)
    assert.equal(gross,base+overtime)
    assert.equal(deductions,Math.round(gross*5)/100)
    assert.equal(net,gross-deductions)
    assert.ok(net>=amountAt(p-.01).net)
  }
})

test('poses clamp at each end and match exactly on all keyframes', () => {
  assert.equal(span(-1,0,1),0)
  assert.equal(span(2,0,1),1)
  const frames=[[1,0],[1.5,-30],[2,1]]
  assert.deepEqual([0,1,1.5,2,5].map(i=>pose(i,...frames)), [0,0,-30,1,1])
  assert.equal(pose(1.25,...frames),-15)
})

test('scrolling finishes in the intended direction, with tolerance for incidental movements', () => {
  assert.equal(restingChapter(.025,1),0)
  assert.equal(restingChapter(2.26,1),3)
  assert.equal(restingChapter(2.82,-1),2)
  assert.equal(restingChapter(4.96,-1),5)
  assert.equal(restingChapter(6,1),6)
  assert.equal(restingChapter(-.1,-1),0)
  assert.equal(restingChapter(7,1),6)
})

test('every locale has its own tour, controls and signup text', () => {
  assert.equal(languages.length,3)
  for(const lang of languages) {
    const t=translator(lang)
    for (const key of [...chapters,...scenes.flat(),'join','email','failure','sending','invalid','saved','pause','resume','start']) {
      assert.ok(t(key).length>0)
      if(lang!=='en') assert.notEqual(t(key),translator('en')(key))
    }
    assert.match(t('shiftBody'),/45/)
    assert.match(t('approvalBody'),/1\.5/)
    assert.match(t('approvalBody'),/120/)
    assert.match(t('payrollBody'),/135/)
    assert.match(t('payrollBody'),/180/)
    assert.match(t('payrollBody'),/1,095/)
    assert.match(t('paydayBody'),/200.*45/)
    assert.match(t('baseCalc'),/200.*120/)
    assert.match(t('employeeMpf'),/MPF|強積金|强积金/)
  }
})

test('a saved language wins and private browsing can still use the time zone', () => {
  const real=Intl.DateTimeFormat
  const pref=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  try {
    Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=> 'zh-CN'}})
    assert.equal(initialLanguage(),'zh-CN')
    Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw Error('denied')}})
    Intl.DateTimeFormat=()=>({resolvedOptions:()=>({timeZone:'Asia/Hong_Kong'})})
    assert.equal(initialLanguage(),'zh-HK')
    Intl.DateTimeFormat=()=>({resolvedOptions:()=>({timeZone:'Australia/Sydney'})})
    assert.equal(initialLanguage(),'en')
  } finally {
    Intl.DateTimeFormat=real
    if(pref) Object.defineProperty(globalThis,'localStorage',pref)
    else delete globalThis.localStorage
  }
})
