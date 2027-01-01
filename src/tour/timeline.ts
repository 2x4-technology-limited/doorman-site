import {shifts} from '../methods/shifts.ts'

export const END = 6
export const chapterIds = ['home', 'clock-in', 'timesheet', 'approval', 'payroll', 'payslip', 'waitlist']
export const clamp = (x: number, min=0, max=1) => Math.min(max, Math.max(min, x))
export const lerp = (a:number, b:number, t:number) => a + (b - a) * t
export function ease(t:number) { return t * t * (3 - 2 * t) }
export const span = (p:number, a:number, b:number) => ease(clamp((p - a) / (b - a)))
export const envelope = (p:number, a:number, b:number, c:number, d:number) =>
  span(p, a, b) * (1 - span(p, c, d))

// Switch copy before the rotating phone passes over the hero controls.
export const HERO_EXIT = .22
export const mobileChapter = (p:number) => p<=HERO_EXIT ? 0 : Math.max(1,Math.round(p))

// Finish a gesture in its direction of travel, ignoring tiny trackpad movements.
export function restingChapter(p:number, direction:number) {
  const offset = p - Math.floor(p)
  return clamp(Math.floor(p) + Number(offset >= (direction > 0 ? .095 : .905)),0,END)
}

export function pose(p:number, ...points: [number,number][]) {
  let [time,value] = points[0]
  if (p <= time) return value
  for (const [end,target] of points.slice(1)) {
    if (p <= end) return lerp(value,target,span(p,time,end))
    time = end
    value = target
  }
  return value
}

// The stages dwell where a label or a number needs to be read.
// Each tuple is an absolute position and the time taken to reach it.
export const track = [
  [.58, 2350], [.78, 950], [1, 700], [1, 1800],
  [1.52, 1600], [1.72, 1500], [2, 1350], [2, 2500],
  [2.62, 1750], [2.72, 1100], [3, 1250], [3, 2000],
  [3.58, 1600], [3.77, 1100], [4, 1200], [4, 2250],
  [4.65, 1850], [5, 900], [5, 2650],
  [5.55, 1250], [6, 1600],
] as const

// Keep the phone and scanner on opposite faces of one solid, reversible turn.
// Ease the rotation through the side view so the slim aluminum edge catches the light.
export function devicePose(p:number) {
  const arc = span(p,.035,.565)
  const turn = arc + .047 * Math.sin(2*Math.PI*arc)
  const leave = span(p,1.05,1.4)
  const yaw = -180*turn + 21*leave
  const edge = Math.sin(Math.PI*arc)
  return {
    yaw, pitch:edge*9, roll:edge*-9.5,
    travel:span(p,0,.562),
    shape:span(p,.3,.548),
    lift:edge*2.4,
    scale:1+edge*.055+pose(p,[.565,0],[.72,-.02],[.88,.008],[1,0],[1.55,-.22]),
    leave,edge,
  }
}

// John's March example. The 25 shifts include 8 regular hours each and
// only the shift on 16 March adds 45 minutes at time and a half.
const john = shifts.card
const regularShift = john.hours * john.rate
const base = 25 * regularShift
const approvedOvertime = john.total - regularShift
export function amountAt(p: number) {
  const overtime = Math.round(span(p,3.68,3.97) * approvedOvertime)
  const gross = base + overtime
  // The employee MPF contribution in this example is 5% of gross pay.
  const deductions = Math.round(gross * 5) / 100
  return { overtime, base, gross, deductions, net: gross - deductions }
}

const formatter = new Intl.NumberFormat('en-HK', {minimumFractionDigits: 2, maximumFractionDigits: 2})
export const money = (amount: number) => formatter.format(amount)
