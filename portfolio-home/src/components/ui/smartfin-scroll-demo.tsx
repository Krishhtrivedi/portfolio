import {useEffect, useRef, useState} from 'react'
import {ArrowDown, ArrowUpRight, Check, CircleAlert, FileSpreadsheet, GitCompareArrows} from 'lucide-react'

const stages = [
  {
    title: 'Import',
    description: 'Load the purchase register and the GSTR-2B export.',
  },
  {
    title: 'Match',
    description: 'SmartFin compares the invoice IDs. DEMO-101 appears in both sources.',
  },
  {
    title: 'Review',
    description: 'DEMO-102 is missing from GSTR-2B, so SmartFin sends it for review.',
  },
]
const stageStarts = [0, .34, .68]

export function SmartfinScrollDemo() {
  const track = useRef<HTMLDivElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  const currentStage = useRef(0)
  const [stage, setStage] = useState(0)

  useEffect(() => {
    const container = track.current
    const panel = scene.current
    if (!container || !panel) return

    let frame = 0
    let distance = 0
    let top = 0
    let sticky = false
    // Read layout once per frame and avoid React updates within each scroll stage.
    function update() {
      frame = 0
      if (!sticky || !container || !panel) return
      const bounds = container.getBoundingClientRect()
      if (bounds.top > innerHeight || bounds.bottom < 0) return
      const progress = Math.min(1, Math.max(0, (top - bounds.top) / distance))
      panel.style.setProperty('--demo-progress', String(progress))
      const next = progress >= stageStarts[2] ? 2 : progress >= stageStarts[1] ? 1 : 0
      if (next === currentStage.current) return
      currentStage.current = next
      setStage(next)
    }

    function schedule() {
      if (sticky && !frame) frame = requestAnimationFrame(update)
    }

    function measure() {
      if (!container || !panel) return
      const style = getComputedStyle(panel)
      sticky = style.position === 'sticky'
      distance = Math.max(1, container.offsetHeight - panel.offsetHeight)
      top = parseFloat(style.top) || 0
      if (!sticky) panel.style.removeProperty('--demo-progress')
      schedule()
    }

    const size = new ResizeObserver(measure)
    size.observe(container)
    size.observe(panel)
    window.addEventListener('scroll', schedule, {passive: true})
    window.addEventListener('resize', measure)
    measure()
    return () => {
      size.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
      cancelAnimationFrame(frame)
    }
  }, [])

  function selectStage(next: number) {
    const container = track.current
    const panel = scene.current
    if (!container || !panel) return
    const style = getComputedStyle(panel)
    if (style.position === 'sticky') {
      const stickyTop = parseFloat(style.top) || 0
      const travel = container.offsetHeight - panel.offsetHeight
      const position = stageStarts[next] + (next === 0 ? 0 : .05)
      window.scrollTo({top: window.scrollY + container.getBoundingClientRect().top - stickyTop + travel * position,
        behavior: 'smooth'})
    } else {
      currentStage.current = next
      setStage(next)
    }
  }

  return <section className="smartfin-feature" id="smartfin-demo" aria-labelledby="smartfin-demo-title" tabIndex={-1}>
    <div className="smartfin-heading">
      <div>
        <p className="cinema-eyebrow">Financial automation</p>
        <h2 id="smartfin-demo-title">SmartFin AI<span>.</span></h2>
      </div>
      <p>See how the reconciliation workflow matches invoices and flags exceptions for review.</p>
    </div>
    <div className="smartfin-track" ref={track}>
      <div className="smartfin-scene" ref={scene} data-stage={stage}>
        <div className="smartfin-scene-top">
          <span>GST reconciliation</span>
          <span>Sample data</span>
        </div>
        <div className="smartfin-pipeline">
          <div className="smartfin-lane">
            <h3><FileSpreadsheet size={17} aria-hidden="true" /> Sources</h3>
            <div className="smartfin-record">
              <small>Purchase register</small>
              <span>DEMO-101</span><span>DEMO-102</span>
            </div>
            <div className="smartfin-record"><small>GSTR-2B</small><span>DEMO-101</span></div>
          </div>
          <div className="smartfin-lane smartfin-engine">
            <h3><GitCompareArrows size={17} aria-hidden="true" /> SmartFin</h3>
            <div className="smartfin-record smartfin-check">
              <small>Compare by invoice ID</small>
              <span>DEMO-101</span><span>DEMO-102</span>
            </div>
          </div>
          <div className="smartfin-lane">
            <h3>Results</h3>
            <div className="smartfin-record smartfin-match">
              <small><Check size={13} aria-hidden="true" /> Matched</small><span>DEMO-101</span>
            </div>
            <div className="smartfin-record smartfin-review">
              <small><CircleAlert size={13} aria-hidden="true" /> Review</small><span>DEMO-102</span>
            </div>
          </div>
        </div>
        <div className="smartfin-controls">
          <div className="smartfin-steps" role="group" aria-label="Reconciliation steps">
            {stages.map(({title}, index) => (
              <button key={title} type="button" aria-pressed={stage === index} onClick={() => selectStage(index)}>{title}</button>
            ))}
          </div>
          <div className="smartfin-progress" aria-hidden="true"><span /></div>
          <p className="smartfin-instruction">{stages[stage].description}</p>
          <div className="smartfin-actions">
            <span className="smartfin-scroll-hint"><ArrowDown size={15} aria-hidden="true" /> Scroll to run</span>
            <a href="projects/smartfin-ai.html">Case study <ArrowUpRight size={15} aria-hidden="true" /></a>
          </div>
        </div>
      </div>
    </div>
  </section>
}
