import {useEffect, useRef, useState} from 'react'
import {ArrowDown, ArrowUpRight} from 'lucide-react'

type Point = {x: number; y: number; z: number; color: [number, number, number]}
type Model = (i: number, count: number) => [number, number]
const tau = Math.PI * 2
const split = (index: number, segments: number, count: number) => {
  const position = index * segments / count
  return [Math.floor(position), position % 1]
}
const guide = {title: 'Krish Trivedi', detail: 'An AI developer and full-stack engineer building practical automation.', href: 'about.html', link: 'About me'}
const themes = [
  {detail: 'Records from the purchase register and GSTR-2B meet at the reconciliation step, then split into matches and exceptions.', color: [233, 196, 135] as Point['color']},
  {detail: 'Requests move through submission, approval and reporting.', color: [143, 210, 183] as Point['color']},
  {detail: 'The assistant brings different input modes into one agricultural guidance workflow.', color: [172, 215, 143] as Point['color']},
  {detail: 'Travelers can discover destinations and send an inquiry directly from the site.', color: [151, 195, 238] as Point['color']},
]
const models: Model[] = [
  (i, count) => {
    const [side, t] = split(i, 2, count)
    const sign = side ? 1 : -1
    return [sign * Math.sin(t * Math.PI) * .42 + (t - .5) * .65, (t - .5) * .98]
  },
  (i, count) => {
    const [branch, t] = split(i, 8, count)
    const isOutput = branch >= 4
    const x = isOutput ? .74 * t : -.74 * (1 - t)
    const y = (branch % 4 - 1.5) * .28 * (isOutput ? t : 1 - t)
    return [x, y + Math.sin(i * .67) * .016]
  },
  (i, count) => {
    const [lane, t] = split(i, 4, count)
    if (lane === 3) return [-.64 + 1.28 * t, Math.sin(t * Math.PI * 3) * .19]
    return [(lane - 1) * .52 + Math.cos(t * tau) * .17, Math.sin((lane * .5 + t * 2) * Math.PI) * .17]
  },
  (i, count) => {
    const [side, t] = split(i, 8, count)
    const width = Math.sin(Math.PI * t) * .56 * (side / 4 - .9)
    return [width + (t - .5) * .48, .61 - t * 1.22 + Math.sin(i * .7) * .012]
  },
  (i, count) => {
    const [lane, t] = split(i, 9, count)
    return [Math.sin(t * tau) * (.34 + lane * .036), Math.cos(t * tau) * (.34 + lane * .036) * .71 + Math.sin(lane * .58 + t * tau * 2) * .17]
  },
]

function buildModel(model: Model, count: number, color: Point['color']) {
  return Array.from({length: count}, (_, i): Point => {
    const [x, y] = model(i, count)
    return {x, y, z: Math.sin(i * 2.19) * .17, color}
  })
}

function samplePortrait(image: HTMLImageElement, count: number): Point[] {
  const sample = document.createElement('canvas')
  sample.width = 64
  sample.height = 84
  const context = sample.getContext('2d', {willReadFrequently: true})
  if (!context) return []
  context.drawImage(image, 0, 0, sample.width, sample.height)
  const pixels = context.getImageData(0, 0, sample.width, sample.height).data
  const candidates: Point[] = []
  for (let y = 5; y < 76; y++) {
    for (let x = 0; x < sample.width; x++) {
      const p = (y * sample.width + x) * 4
      if (pixels[p + 3] < 180) continue
      candidates.push({x: (x - 32) / 43, y: (y - 42) / 49, z: Math.sin(p * 1.23) * .1,
        color: [Math.min(255, pixels[p] * .75 + 91), Math.min(255, pixels[p + 1] * .75 + 75), Math.min(255, pixels[p + 2] * .75 + 59)]})
    }
  }
  return candidates.length ? Array.from({length: count}, (_, i) => candidates[Math.floor(i * candidates.length / count)]) : []
}

export function PortfolioMorph({portrait, items}: {portrait: string; items: {name: string; href: string; description: string}[]}) {
  const chapter = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const position = useRef(0)
  const lastStep = useRef(0)
  const redraw = useRef<() => void>(() => {})
  const [step, setStep] = useState(0)
  const count = Math.min(items.length, themes.length)
  const pages = [guide, ...items.slice(0, count).map((item, i) => ({
    title: item.name, detail: themes[i].detail, href: item.href, link: 'View case study',
  }))]
  const selected = pages[Math.min(step, count)]

  useEffect(() => {
    const container = chapter.current
    const viewport = panel.current
    const surface = canvas.current
    const context = surface?.getContext('2d')
    if (!container || !viewport || !surface || !context) return
    let frame = 0
    let stopped = false
    let width = 0, height = 0, ratio = 1, pointCount = 0
    let sticky = false, top = 0, travel = 1
    let shapes: Point[][] = []
    const image = new Image()

    function replacePortrait() {
      if (stopped || !image.naturalWidth || !pointCount) return
      try {
        const points = samplePortrait(image, pointCount)
        if (points.length) shapes[0] = points
        schedule()
      } catch {
        // The default geometry also works without access to the image pixels.
      }
    }

    function draw() {
      frame = 0
      if (!container || !context || !width || !shapes.length) return
      const bounds = container.getBoundingClientRect()
      if (bounds.top > innerHeight || bounds.bottom < 0) return
      if (sticky) position.current = Math.max(0, Math.min(count, (top - bounds.top) / travel * count))
      const progress = Math.max(0, Math.min(count, position.current))
      const stage = Math.round(progress)
      if (stage !== lastStep.current) {
        lastStep.current = stage
        setStep(stage)
      }
      const a = Math.floor(progress)
      const b = Math.min(count, a + 1)
      const fraction = progress - a
      const blend = fraction ** 2 * (3 - 2 * fraction)
      const yaw = Math.sin(fraction * Math.PI) * .62
      const scale = Math.min(width * .53, height * .58)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      context.clearRect(0, 0, width, height)
      for (let i = 0; i < pointCount; i++) {
        const from = shapes[a][i]
        const to = shapes[b][i]
        const x = from.x + (to.x - from.x) * blend
        const y = from.y + (to.y - from.y) * blend
        const z = from.z + (to.z - from.z) * blend
        const projection = 1 + (z * Math.cos(yaw) - x * Math.sin(yaw)) * .21
        const px = width / 2 + (x * Math.cos(yaw) + z * Math.sin(yaw)) * scale * projection
        const py = height / 2 + y * scale * projection
        const radius = (i % 7 === 0 ? 1.85 : 1.13) * projection
        const color = from.color.map((channel, index) => Math.round(channel + (to.color[index] - channel) * blend))
        context.fillStyle = `rgba(${color.join(',')},${i % 5 === 0 ? .57 : .92})`
        context.fillRect(px, py, radius * 1.7, radius * 1.7)
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw)
    }

    function measure() {
      if (!surface || !viewport || !container) return
      width = surface.clientWidth
      height = surface.clientHeight
      ratio = Math.min(devicePixelRatio, 1.5)
      surface.width = Math.round(width * ratio)
      surface.height = Math.round(height * ratio)
      const next = width < 520 ? 440 : 850
      if (next !== pointCount) {
        pointCount = next
        shapes = models.slice(0, count + 1).map((model, index) =>
          buildModel(model, pointCount, index ? themes[index - 1].color : [235, 195, 141]))
        replacePortrait()
      }
      const style = getComputedStyle(viewport)
      sticky = style.position === 'sticky'
      top = parseFloat(style.top) || 0
      travel = Math.max(1, container.offsetHeight - viewport.offsetHeight)
      schedule()
    }

    image.onload = replacePortrait
    image.src = portrait
    const observer = new ResizeObserver(measure)
    observer.observe(viewport)
    observer.observe(container)
    redraw.current = schedule
    measure()
    window.addEventListener('scroll', schedule, {passive: true})
    window.addEventListener('resize', measure)
    return () => {
      stopped = true
      image.onload = null
      redraw.current = () => {}
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
      cancelAnimationFrame(frame)
    }
  }, [count, portrait])

  function goTo(next: number) {
    const container = chapter.current
    const viewport = panel.current
    if (!container || !viewport) return
    const style = getComputedStyle(viewport)
    if (style.position !== 'sticky') {
      position.current = next
      redraw.current()
      return
    }
    const top = parseFloat(style.top) || 0
    const travel = container.offsetHeight - viewport.offsetHeight
    window.scrollTo({top: scrollY + container.getBoundingClientRect().top - top + next * travel / Math.max(count, 1), behavior: 'smooth'})
  }

  return <section className="kt-morph" id="project-story" aria-labelledby="kt-morph-title" tabIndex={-1}>
    <h2 id="kt-morph-title">Projects in motion</h2>
    <div ref={chapter} className="kt-morph-track">
      <div ref={panel} className="kt-morph-panel" data-step={step}>
        <div className="kt-morph-visual">
          <canvas ref={canvas} aria-hidden="true" />
          <div className="kt-morph-copy">
            <h3>{selected.title}</h3>
            <p>{selected.detail}</p>
            <a href={selected.href}>{selected.link} <ArrowUpRight size={15} aria-hidden="true" /></a>
          </div>
        </div>
        <div className="kt-morph-navigation" role="group" aria-label="Choose a project scene">
          {pages.map(({title}, index) => <button type="button" key={title} onClick={() => goTo(index)} aria-pressed={step === index}>{index === 0 ? 'Intro' : title}</button>)}
        </div>
        <p className="kt-morph-scroll"><ArrowDown size={14} aria-hidden="true" /> Scroll to move between projects</p>
      </div>
    </div>
  </section>
}
