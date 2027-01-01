import {test} from 'node:test'
import assert from 'node:assert/strict'
import pages from '../scripts/clock-in-pages.json' with {type:'json'}
import {methods,menuTitle,plannedLabel} from '../src/methods/data.ts'
import {shifts} from '../src/methods/shifts.ts'
import {stories} from '../src/methods/stories.ts'

test('each menu item has one published route and the same availability in search results',()=>{
  assert.deepEqual(methods.map(m=>m.slug),pages.map(p=>p.slug))
  assert.deepEqual(methods.filter(m=>m.planned).map(m=>m.slug),['gps','wi-fi'])
  for(const page of pages) {
    const method=methods.find(m=>m.slug===page.slug)
    assert.equal(page.title.includes('(planned)'),method.planned)
    assert.equal(page.description.includes('planned'),method.planned)
  }
})

test('all localized stories include three complete chapters and both perspectives',()=>{
  const phrases=[menuTitle,plannedLabel]
  for(const {slug,name} of methods) {
    const {title,chapters,...copy}=stories[slug]
    assert.equal(chapters.length,3)
    phrases.push(name,...title,...chapters.flat(),...Object.values(copy))
  }
  for(const phrase of phrases) {
    assert.equal(phrase.length,3)
    for(const value of phrase) assert.ok(value.trim().length)
  }
})

test('breaks, overtime, daily rates and repeated shifts produce the five gross amounts',()=>{
  const figures=Object.fromEntries(methods.map(({slug})=>{
    const {hours,overtime,days,daily,total}=shifts[slug]
    return [slug,[hours,overtime,days,daily,total]]
  }))
  assert.deepEqual(figures,{
    card:[8,45,1,false,1095],
    'face-recognition':[8,0,1,false,880],
    fingerprint:[8,0,5,true,4000],
    gps:[7.5,0,1,false,825],
    'wi-fi':[8,0,4,false,2880],
  })
})
