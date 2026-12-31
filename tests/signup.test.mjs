import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {endpoint, validEmail, signup} from '../src/signup.ts'

const code=readFileSync(new URL('../backend/Waitlist.gs',import.meta.url),'utf8')
const address='person+tour@example.test'
const payload=(email,website='')=>JSON.stringify({form:'doorman-v1',email,website})

function fakeGoogle() {
  const state={rows:[],locked:false,unavailable:false,limit:0}
  const sheet={
    getLastRow:()=>1+state.rows.length, getMaxRows:()=>1000,
    getRange(row,col,height,width){
      if(row==='A1')return {getValue:()=> 'Email address'}
      assert.equal(col,1)
      if(width===1) return {createTextFinder:email=>{
        const finder={
          matchEntireCell(flag){assert.ok(flag);return this},
          matchCase(flag){assert.equal(flag,false);return this},
          useRegularExpression(flag){assert.equal(flag,false);return this},
          findNext:()=>state.rows.some(r=>r[0]===email)
        }
        return finder
      }}
      assert.deepEqual([row,height,width],[state.rows.length+2,1,2])
      return {
        setNumberFormats(matrix){assert.equal(matrix[0][0],'@')},
        setValues(matrix){state.rows.push(...matrix)},
      }
    }
  }
  const context=vm.createContext({
    ContentService:{MimeType:{JSON:'json'},createTextOutput:text=>({setMimeType:()=>JSON.parse(text)})},
    LockService:{getScriptLock:()=>({
      tryLock(){if(state.locked)return false;state.locked=true;return true},
      releaseLock(){state.locked=false}
    })},
    CacheService:{getScriptCache:()=>({get:()=>state.limit,put:(_,count)=>{state.limit=Number(count)}})},
    SpreadsheetApp:{
      openById:()=>({getSheetByName(name){
        assert.equal(name,'Waitlist')
        assert.ok(state.locked)
        if(state.unavailable)throw Error('storage failure')
        return sheet
      }}),flush(){}
    },
  })
  vm.runInContext(code,context)
  return {state,parse:context.parseSignup_,post:body=>context.doPost({postData:{contents:body}})}
}

test('browser and server enforce the same address rules',()=>{
  const {parse}=fakeGoogle()
  for(const input of [address,' USER_9@example.org ','a@sub.example.co.uk',"o'hara@example.com"]) {
    assert.ok(validEmail(input))
    assert.equal(parse(payload(input)),input.trim().toLowerCase())
  }
  for(const input of ['','','foo','x@y','x@a.c','test @example.com','a@-domain.test','a@x-.test','a..b@example.test',
    'a@a@x.test','a.@b.co','a'.repeat(65)+'@example.test','=sum(1)@example.test','+a@b.com','-a@b.com']) {
    assert.equal(validEmail(input),false)
    assert.equal(parse(payload(input)),null)
  }
})

test('invalid, oversized and honeypot payloads never reach storage',()=>{
  const {post,state}=fakeGoogle()
  for(const body of [undefined,'null','{','{}',' '.repeat(1025),payload(address,'bot'),payload(12)]) {
    assert.deepEqual(post(body),{result:'invalid'})
  }
  assert.equal(state.limit,0)
  assert.equal(state.rows.length,0)
})

test('repeat signups preserve the first timestamp and never disclose an address',()=>{
  const {post,state}=fakeGoogle()
  assert.deepEqual(post(payload(address)),{result:'saved'})
  const first=state.rows[0][1]
  assert.ok(Number.isFinite(first.getTime()))
  assert.deepEqual(post(payload(address.toUpperCase())),{result:'saved'})
  assert.equal(state.rows.length,1)
  assert.equal(state.rows[0][1],first)
  assert.equal(state.rows[0][0],address)
  assert.equal(state.locked,false)
})

test('lock contention, storage failures and burst limits return retry',()=>{
  const {post,state}=fakeGoogle()
  state.locked=true
  assert.equal(post(payload(address)).result,'retry')
  state.locked=false
  state.unavailable=true
  assert.equal(post(payload(address)).result,'retry')
  assert.equal(state.locked,false)
  state.unavailable=false
  state.limit=60
  assert.equal(post(payload(address)).result,'retry')
  assert.equal(state.locked,false)
  assert.equal(state.rows.length,0)
})

test('a signed-out browser requires a readable save acknowledgment',async t=>{
  const request=t.mock.method(globalThis,'fetch',async(url,init)=>{
    assert.equal(url,endpoint)
    assert.equal(init.credentials,'omit')
    assert.match(init.headers['Content-Type'],/^text\/plain/)
    assert.equal(init.method,'POST')
    assert.deepEqual(JSON.parse(init.body),JSON.parse(payload(address)))
    return Response.json({result:'saved'})
  })
  assert.equal(await signup('x',''),'invalid')
  assert.equal(await signup(address,'filled'),'invalid')
  assert.equal(request.mock.callCount(),0)
  assert.equal(await signup(address,''),'saved')
  for(const [reply,expected] of [[{result:'invalid'},'invalid'],[{result:'retry'},'failure'],[{},'failure']]){
    request.mock.mockImplementation(async()=>Response.json(reply))
    assert.equal(await signup(address,''),expected)
  }
  request.mock.mockImplementation(async()=>new Response('unreadable'))
  assert.equal(await signup(address,''),'failure')
  request.mock.mockImplementation(async()=>new Response(null,{status:503}))
  assert.equal(await signup(address,''),'failure')
  request.mock.mockImplementation(async()=>{throw new Error('offline')})
  assert.equal(await signup(address,''),'failure')
  request.mock.mockImplementation(async(_,init)=>new Promise((_,reject)=>{
    init.signal.addEventListener('abort',()=>reject(new Error('timeout')))
  }))
  assert.equal(await signup(address,'',15),'failure')
})
