'use client'

import * as React from 'react'
import {ArrowLeft, ArrowRight, ArrowUpRight} from 'lucide-react'
import {cn} from '../../lib/utils'

export interface WorksWheelItem {
  title: string
  image: string
  href?: string
  description?: string
}

export interface WorksWheelProps extends Omit<React.ComponentPropsWithoutRef<'section'>, 'children'> {
  items: WorksWheelItem[]
  label?: string
  action?: string
}

const CARD_H = .38
const CARD_MAX_W = .34
const CARD_RATIO = 1.45
const STEP = 40
const DRUM = 2.22
const LENS = 2.7
const RING_R = 1.14
const BOW = 1.82
const CULL = 1.6
const WHEEL_UNITS = 900
const SETTLE = 155
const EASE = .12
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))
const lerp = (from: number, to: number, progress: number) => from + (to - from) * progress

/** At 0 the cards form a ring, at 1 the drum is open, and each step advances one card. */
function place(ringAngle: number, drumAngle: number, ring: number, drum: number, bow: number, open: number) {
  const x = -bow * (1 - Math.cos(drumAngle * Math.PI / 180))
  return `translateX(${open * x}px) rotateZ(${(1 - open) * ringAngle}deg)` +
    ` translateY(${-(1 - open) * ring}px) rotateX(${open * drumAngle}deg)` +
    ` translateZ(${open * drum}px)`
}

export function WorksWheel({items, label = 'Selected projects', action = 'View case study', className, ...props}: WorksWheelProps) {
  const stageRef = React.useRef<HTMLDivElement>(null)
  const drumRef = React.useRef<HTMLDivElement>(null)
  const cardRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const animate = React.useRef<() => void>(() => {})
  const turn = React.useRef(0)
  const target = React.useRef(0)
  const drawnSlot = React.useRef(0)
  const inputVersion = React.useRef(0)
  const swipe = React.useRef<{x: number; y: number} | null>(null)
  const outerId = React.useId()
  const [slot, setSlot] = React.useState(0)
  const [stage, setStage] = React.useState({width: 0, height: 0})
  const [reduced, setReduced] = React.useState(false)
  const count = items.length
  const hasItems = count > 0
  const selected = clamp(slot - 1, 0, Math.max(count - 1, 0))
  const project = items[selected]

  React.useEffect(() => {
    const element = stageRef.current
    if (!element) return
    const resize = () => setStage({width: element.clientWidth, height: element.clientHeight})
    const observer = new ResizeObserver(resize)
    resize()
    observer.observe(element)

    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const readPreference = () => setReduced(preference.matches)
    readPreference()
    preference.addEventListener('change', readPreference)
    return () => {
      observer.disconnect()
      preference.removeEventListener('change', readPreference)
    }
  }, [hasItems])

  const narrow = stage.width < 700
  const cardWidth = Math.min(stage.height * CARD_H * CARD_RATIO, stage.width * (narrow ? .35 : CARD_MAX_W))
  const cardHeight = cardWidth / CARD_RATIO

  React.useEffect(() => {
    const stageElement = stageRef.current
    const drumElement = drumRef.current
    if (!stageElement || !drumElement || !cardWidth || !count) return

    let frame = 0
    const stageNode = stageElement
    const drumNode = drumElement
    const ring = Math.min(cardHeight * RING_R, stage.height * .31)
    const radius = cardHeight * DRUM
    const fit = clamp((stage.height * .46 - ring) * 2 / cardHeight, .16, 1)
    const ringScale = clamp((2 * Math.PI * ring / count * .82) / cardWidth, .16, fit)
    const openScale = narrow ? 1.75 : 1

    function draw() {
      frame = 0
      const gap = target.current - turn.current
      turn.current += Math.abs(gap) < .001 || reduced ? gap : gap * EASE
      const open = clamp(turn.current, 0, 1)
      const position = Math.max(0, turn.current - 1)
      drumNode.style.transform = `translateZ(${-open * radius}px)`
      stageNode.style.setProperty('--works-open', String(open))
      for (let index = 0; index < count; index++) {
        const card = cardRefs.current[index]
        if (!card) continue
        const distance = index - position
        card.style.transform = place(distance * (360 / count), distance * STEP, ring, radius, cardHeight * BOW, open)
        card.style.visibility = open > .5 && Math.abs(distance) > CULL ? 'hidden' : 'visible'
        card.style.zIndex = String(Math.round(100 - Math.abs(distance) * 2))
        card.style.setProperty('--works-card-scale', String(lerp(ringScale, openScale, open)))
      }
      const next = clamp(Math.round(turn.current), 0, count)
      if (next !== drawnSlot.current) {
        drawnSlot.current = next
        setSlot(next)
      }
      if (turn.current !== target.current) frame = requestAnimationFrame(draw)
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw)
    }

    turn.current = clamp(turn.current, 0, count)
    target.current = clamp(target.current, 0, count)
    animate.current = schedule
    schedule()
    return () => {
      cancelAnimationFrame(frame)
      animate.current = () => {}
    }
  }, [cardHeight, cardWidth, count, narrow, reduced, stage.height])

  const move = React.useCallback((next: number) => {
    target.current = clamp(next, 0, count)
    animate.current()
  }, [count])

  function select(next: number) {
    inputVersion.current++
    move(next)
  }

  React.useEffect(() => {
    const element = stageRef.current
    if (!element || !count || reduced) return
    let timer = 0
    let start = 0
    let distance = 0
    let version = inputVersion.current

    function onWheel(event: WheelEvent) {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || !event.deltaY) return
      if (!timer || version !== inputVersion.current) {
        version = inputVersion.current
        start = Math.round(target.current)
        distance = 0
      }
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 600 : 1)
      const next = clamp(target.current + delta / WHEEL_UNITS, 0, count)
      if (next === target.current) return
      event.preventDefault()
      distance += delta
      move(next)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        const offset = distance / WHEEL_UNITS
        const step = Math.abs(distance) < 24 ? Math.round(offset) : Math.sign(offset) * Math.max(1, Math.round(Math.abs(offset)))
        if (version === inputVersion.current) move(start + step)
        timer = 0
      }, SETTLE)
    }

    element.addEventListener('wheel', onWheel, {passive: false})
    return () => {
      element.removeEventListener('wheel', onWheel)
      window.clearTimeout(timer)
    }
  }, [count, move, reduced])

  if (!project) return null

  return <section className={cn('works-wheel', className)} aria-label={label} {...props}>
    <div className="works-wheel-stage" ref={stageRef} tabIndex={0} role="group"
      aria-label="Rotate projects" aria-describedby={outerId}
      style={{perspective: cardHeight * LENS}}
      onPointerDown={event => {
        if (event.pointerType === 'touch' || event.button === 0) swipe.current = {x: event.clientX, y: event.clientY}
      }}
      onPointerCancel={() => { swipe.current = null }}
      onPointerLeave={() => { swipe.current = null }}
      onPointerUp={event => {
        const start = swipe.current
        swipe.current = null
        if (!start) return
        const x = start.x - event.clientX
        const y = start.y - event.clientY
        const delta = event.pointerType === 'touch' || Math.abs(x) > Math.abs(y) ? x : y
        if (Math.abs(delta) > 32) select(Math.round(target.current) + Math.sign(delta))
      }}
      onKeyDown={event => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') select(Math.round(target.current) + 1)
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') select(Math.round(target.current) - 1)
        else if (event.key === 'Home') select(0)
        else if (event.key === 'End') select(count)
        else return
        event.preventDefault()
      }}>
      <span className="works-wheel-orbit" aria-hidden="true" />
      <div ref={drumRef} className="works-wheel-drum" aria-hidden="true">
        {items.map((item, index) => (
          <div key={item.title} className="works-wheel-card" ref={node => { cardRefs.current[index] = node }}
            style={{width: cardWidth, height: cardHeight, marginLeft: -cardWidth / 2, marginTop: -cardHeight / 2}}>
            <div className="works-wheel-cover">
              <img src={item.image} alt="" draggable={false} loading="lazy" decoding="async" />
            </div>
          </div>
        ))}
      </div>
      <span className="works-wheel-ring-title" aria-hidden="true">{label}</span>
      <span className="works-wheel-front-title" aria-hidden="true">{project.title}</span>
      <p id={outerId} className="works-wheel-hint">
        {reduced ? 'Use the project controls below' : <><span>Scroll or drag to turn</span><span>Swipe sideways to turn</span><span className="sr-only">Use the arrow keys to turn.</span></>}
      </p>
    </div>
    <div className="works-wheel-info">
      <div aria-live="polite" aria-atomic="true">
        <h3>{project.title}</h3>
        {project.description && <p>{project.description}</p>}
      </div>
      {project.href && action && <a className="works-wheel-link" href={project.href} aria-label={`${action} for ${project.title}`}>{action}<ArrowUpRight size={16} aria-hidden="true" /></a>}
    </div>
    <div className="works-wheel-navigation">
      <button type="button" className="works-wheel-arrow" disabled={slot === 0} onClick={() => select(Math.round(target.current) - 1)} aria-label="Previous wheel position"><ArrowLeft size={19} aria-hidden="true" /></button>
      <div className="works-wheel-index" role="group" aria-label="Choose a project">
        {items.map((item, index) => (
          <button key={item.title} type="button" aria-pressed={slot === index + 1} onClick={() => select(index + 1)}>{item.title}</button>
        ))}
      </div>
      <button type="button" className="works-wheel-arrow" disabled={slot === count} onClick={() => select(Math.round(target.current) + 1)} aria-label="Next wheel position"><ArrowRight size={19} aria-hidden="true" /></button>
    </div>
  </section>
}

export default WorksWheel
