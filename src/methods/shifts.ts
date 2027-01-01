import type {Slug} from './data'

export type Shift = {
  person:string
  start:string
  end:string
  rate:number
  days:number
  hours:number
  overtime:number
  total:number
  daily:boolean
}

// Illustrative shifts. Each has a one-hour unpaid break. Only John's overtime
// earns time and a half. These examples are independent of live payroll.
function shift(person:string, start:string, end:string, rate:number, days=1, overtime=0, daily=false):Shift {
  const minutes = (time:string) => {
    const [h,m]=time.split(':').map(Number)
    return h*60+m
  }
  const hours=(minutes(end)-minutes(start)-60-overtime)/60
  const total=rate*days*(daily?1:hours)+overtime/60*rate*1.5
  return {person,start,end,rate,days,hours,overtime,total,daily}
}

export const shifts:Record<Slug,Shift> = {
  card:shift('John Doe','09:00','18:45',120,1,45),
  'face-recognition':shift('Mei','08:00','17:00',110),
  fingerprint:shift('Kit','08:00','17:00',800,5,0,true),
  gps:shift('Sam','08:00','16:30',110),
  'wi-fi':shift('Jo','08:00','17:00',90,4),
}
