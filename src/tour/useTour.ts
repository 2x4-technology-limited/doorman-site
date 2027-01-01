import {useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react'
import {chapterIds, clamp, END, lerp, mobileChapter, restingChapter, span, track} from './timeline'

export function useMedia(query: string) {
  const [match, update] = useState(() => matchMedia(query).matches)
  useEffect(() => {
    const media = matchMedia(query)
    const onChange = () => update(media.matches)
    onChange()
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [query])
  return match
}

type Playback = 'idle' | 'playing' | 'paused'
interface Segment {from:number; to:number; duration:number}
const mobileTour = '(max-width:900px), (pointer:coarse) and (max-height:600px)'
function maxScroll() {
  // The stage and runway share 100dvh. Subtracting them cancels mobile toolbar
  // changes even while the layout viewport and visible height disagree.
  const runway = document.querySelector<HTMLElement>('.runway')
  if (!runway) return Math.max(1,document.documentElement.scrollHeight-document.documentElement.clientHeight)
  return Math.max(1,runway.offsetHeight - runway.firstElementChild!.clientHeight)
}
function position() { return clamp(scrollY / maxScroll()) * END }
// On mobile JOHN CRM temporarily fixes the body at its saved scroll offset.
function chatLocksScroll() {
  return document.body.style.position==='fixed' && !!document.querySelector('[data-johncrm-chat][data-lenis-prevent]')
}

function saveChapter(n:number) {
  const hash = n===0 ? '' : '#'+chapterIds[n]
  if (location.hash !== hash) history.replaceState(history.state,'',location.pathname+location.search+hash)
}
function focusWaitlist() {
  requestAnimationFrame(()=>document.getElementById('launch-title')?.focus({preventScroll:true}))
}

export function useTour() {
  const reduced = useMedia('(prefers-reduced-motion: reduce)')
  const mobileLayout = useMedia(mobileTour)
  const [reading, setReading] = useState(reduced)
  const [playback, setPlayback] = useState<Playback>('idle')
  const [p, setProgress] = useState(0)
  const [focusedChapter, setFocusedChapter] = useState(0)
  const freeScroll = mobileLayout && !reading && playback==='idle'
  const chapter = reading ? focusedChapter : freeScroll ? mobileChapter(p) : Math.round(p)
  const frame = useRef(0)
  const modeChapter = useRef<number|null>(null)
  const settle = useRef(0)
  const drawerOpen = useRef(false)
  const deferredResize = useRef<(() => void) | null>(null)
  const program = useRef<{segments:Segment[]; elapsed:number; last:number; progress:number; guided:boolean} | null>(null)
  const stop = useCallback(() => {
    window.clearTimeout(settle.current)
    cancelAnimationFrame(frame.current)
    frame.current = 0
    program.current = null
    setPlayback('idle')
  }, [])
  const pause = useCallback(() => {
    if (!program.current?.guided) return
    cancelAnimationFrame(frame.current)
    frame.current = 0
    setPlayback('paused')
  },[])
  const setDrawerOpen = useCallback((open:boolean) => {
    drawerOpen.current = open
    if (open) {
      window.clearTimeout(settle.current)
      if (program.current?.guided) pause()
      else stop()
    } else {
      deferredResize.current?.()
      deferredResize.current = null
    }
  },[pause,stop])
  const run = useCallback(() => {
    const tour = program.current
    if (!tour) return
    tour.last = performance.now()
    if (tour.guided) setPlayback('playing')
    function tick(now:number) {
      if (!tour || program.current !== tour) return
      tour.elapsed += clamp(now - tour.last, 0, 90)
      tour.last = now
      const segment = tour.segments[0]
      const t = clamp(tour.elapsed / segment.duration)
      if (segment.from !== segment.to) {
        const progress = lerp(segment.from, segment.to, tour.guided?t:span(t, 0, 1))
        tour.progress = progress
        window.scrollTo({top:progress / END * maxScroll(),behavior:'instant'})
        setProgress(progress)
      }
      if (t === 1) {
        tour.segments.shift()
        tour.elapsed -= segment.duration
      }
      if (tour.segments.length) frame.current = requestAnimationFrame(tick)
      else {
        stop()
        if (segment.to === END) focusWaitlist()
      }
    }
    frame.current = requestAnimationFrame(tick)
  }, [stop])

  const play = useCallback(() => {
    stop()
    let from = position()
    if (from >= END - .05) {
      from = 0
      window.scrollTo({top:0,behavior:'instant'})
    }
    const progress = from
    const segments: Segment[] = []
    for (const [to, duration] of track) {
      if (to > from || (segments.length && to === from)) {
        segments.push({from, to, duration})
        from = to
      }
    }
    program.current = {segments,elapsed:0,last:0,progress,guided:true}
    run()
    requestAnimationFrame(()=>document.getElementById('pause')?.focus({preventScroll:true}))
  },[run,stop])

  const go = useCallback((n:number, instant=false, saveHash=true) => {
    const to = clamp(n,0,END)
    stop()
    if (saveHash) saveChapter(to)
    if (reading) {
      const el = document.getElementById('read-' + to)
      el?.scrollIntoView({behavior:'instant',block:'start'})
      el?.focus({preventScroll:true})
      return
    }
    const from = position()
    if (instant || Math.abs(from-to) < .04) {
      window.scrollTo({top:to / END * maxScroll(),behavior:'instant'})
      setProgress(to)
      if(to === END) focusWaitlist()
      return
    }
    // Avoid racing through five chapters on a direct jump to the waitlist.
    if (Math.abs(from - to) > 1.35) {
      document.getElementById('stage')?.animate(
        [{opacity:.15,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],
        {duration:430,easing:'cubic-bezier(.22,.72,.2,1)'})
      window.scrollTo({top:to / END * maxScroll(),behavior:'instant'})
      setProgress(to)
      if(to === END) focusWaitlist()
      return
    }
    const duration = Math.min(1200,330+Math.abs(from-to)*860)
    program.current = {segments:[{from,to,duration}],elapsed:0,last:0,progress:from,guided:false}
    run()
  },[reading,run,stop])

  const setMode = useCallback((read:boolean) => {
    stop()
    // Carry the current position across layouts without rewriting the URL.
    modeChapter.current = chapter
    setReading(read)
  }, [chapter,stop])

  useEffect(() => { if (reduced) setReading(true) }, [reduced])
  useLayoutEffect(() => {
    // Follow incoming chapter links, independently of the visitor's scroll position.
    const restoration = history.scrollRestoration
    history.scrollRestoration = 'manual'
    const mobile = matchMedia(mobileTour)
    const byHash = () => {
      const target = modeChapter.current ?? chapterIds.indexOf(location.hash.slice(1))
      modeChapter.current = null
      if (target === -1) return
      // A queued resize must not restore the old chapter after navigation.
      cancelAnimationFrame(resizeFrame)
      resizeFrame = 0
      go(target,true,false)
      last = position()
    }
    let measureFrame = 0
    let resizeFrame = 0
    let last = position()
    let atFooterEnd = false
    let held = false
    let direction = 1
    function finishGesture() {
      window.clearTimeout(settle.current)
      if (mobile.matches || held || reading || program.current || drawerOpen.current) return
      settle.current = window.setTimeout(()=>{
        if (mobile.matches || held || program.current || drawerOpen.current || document.hidden || chatLocksScroll() || document.querySelector('dialog[open]')) return
        const here = position()
        const target = restingChapter(here,direction)
        // Desktop snapping is part of a scroll, not a chapter link selection.
        if (Math.abs(here-target)>.003) go(target,false,false)
      },260)
    }
    const readPosition = () => {
      measureFrame = 0
      if (drawerOpen.current || chatLocksScroll()) return
      if (reading) {
        const mid = innerHeight * .55
        let current = 0
        chapterIds.forEach((_,i) => {
          const rect = document.getElementById('read-'+i)?.getBoundingClientRect()
          if (rect && rect.top < mid) current=i
        })
        setFocusedChapter(current)
        return
      }
      const next = position()
      atFooterEnd = next===END && scrollY>maxScroll()+1 &&
        scrollY+document.documentElement.clientHeight>=document.documentElement.scrollHeight-1
      if (Math.abs(last-next)>.0001) direction = Math.sign(next-last)
      last = next
      if (!program.current) setProgress(last)
    }
    function scroll() {
      if (drawerOpen.current) return
      if (!measureFrame) measureFrame=requestAnimationFrame(readPosition)
      finishGesture()
    }
    let width = innerWidth
    function resize() {
      if (reading || resizeFrame || deferredResize.current) return
      const before = last
      const keepFooter = atFooterEnd
      const restore = () => {
        resizeFrame=0
        if (drawerOpen.current) {
          deferredResize.current = restore
          return
        }
        if (chatLocksScroll()) return
        const heightOnly = width === innerWidth
        width = innerWidth
        if (mobile.matches && heightOnly && !program.current && before < END) {
          // Address bar and keyboard changes must never fight native momentum.
          readPosition()
          return
        }
        // Keep the native scroll offset in sync even during a pause or a dwell.
        const progress = program.current?.progress ?? before
        const limit = maxScroll()
        // An End key or native scroll can already be in the footer while this
        // frame is pending. Restoring only the chapter would hide it again.
        let top = progress/END*limit
        if (!program.current && progress===END) {
          top = keepFooter ? document.documentElement.scrollHeight : Math.max(limit,scrollY)
        }
        if (Math.abs(top-scrollY)>.5) window.scrollTo({top,behavior:'instant'})
        readPosition()
      }
      resizeFrame = requestAnimationFrame(restore)
    }
    function interrupt() {
      if (drawerOpen.current || chatLocksScroll()) return
      window.clearTimeout(settle.current)
      if(program.current) stop()
    }
    function touch(event:TouchEvent) {
      if (drawerOpen.current) return
      held=true
      if (!(event.target as Element).closest('button,a,input,select,summary,dialog,[data-johncrm-chat]')) interrupt()
    }
    function drag(event:TouchEvent) {
      if (program.current && !(event.target as Element).closest('dialog,[data-johncrm-chat]')) interrupt()
    }
    const release = () => {
      if (!held) return
      held=false
      finishGesture()
    }
    function key(event:KeyboardEvent) {
      if (drawerOpen.current || event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented ||
          (event.target as Element).closest('input,textarea,select,dialog,[role=menu],[data-johncrm-chat]')) return
      if (!reading && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) {
        event.preventDefault()
        go(Math.round(position()) + (event.key === 'ArrowRight' ? 1 : -1))
      } else if (['Escape','ArrowUp','ArrowDown','PageDown','PageUp','Home','End',' '].includes(event.key)) {
        if (event.key===' ' && (event.target as Element).closest('button')) return
        interrupt()
      }
    }
    const visible = () => {if(document.hidden) pause()}
    const pointer = (e:PointerEvent) => { if(e.target === document.documentElement) {held=true; interrupt()} }
    byHash()
    readPosition()
    window.addEventListener('scroll',scroll,{passive:true})
    window.addEventListener('resize',resize)
    window.addEventListener('wheel',interrupt,{passive:true})
    window.addEventListener('touchstart',touch,{passive:true})
    window.addEventListener('touchmove',drag,{passive:true})
    window.addEventListener('touchend',release,{passive:true})
    window.addEventListener('touchcancel',release,{passive:true})
    window.addEventListener('pointerdown',pointer)
    window.addEventListener('pointerup',release)
    window.addEventListener('keydown',key)
    window.addEventListener('hashchange',byHash)
    document.addEventListener('visibilitychange',visible)
    return () => {
      history.scrollRestoration = restoration
      deferredResize.current = null
      stop()
      cancelAnimationFrame(measureFrame)
      cancelAnimationFrame(resizeFrame)
      window.removeEventListener('scroll',scroll)
      window.removeEventListener('resize',resize)
      window.removeEventListener('wheel',interrupt)
      window.removeEventListener('touchstart',touch)
      window.removeEventListener('touchmove',drag)
      window.removeEventListener('touchend',release)
      window.removeEventListener('touchcancel',release)
      window.removeEventListener('pointerdown',pointer)
      window.removeEventListener('pointerup',release)
      window.removeEventListener('keydown',key)
      window.removeEventListener('hashchange',byHash)
      document.removeEventListener('visibilitychange',visible)
    }
  },[go,pause,reading,stop])
  return {p,chapter,playback,play,pause,resume:run,stop,go,reading,setMode,mobileLayout,freeScroll,setDrawerOpen}
}
export type Tour = ReturnType<typeof useTour>
