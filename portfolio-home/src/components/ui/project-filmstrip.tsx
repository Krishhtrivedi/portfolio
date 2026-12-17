import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react'
import type { Project } from './elias-author-hero'

const rotationDelay = 4200
const stageColors = ['#d18a56', '#a781eb', '#62c9a1', '#71a9f1']

export function ProjectFilmstrip({ items }: { items: Project[] }) {
  const [selection, setSelection] = useState(0)
  const index = Math.min(selection, items.length - 1)
  const selected = items[index]
  const detailsId = useId()
  const stage = useRef<HTMLDivElement>(null)
  const [autoplay, setAutoplay] = useState(true)
  const [visible, setVisible] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const running = autoplay && !reducedMotion && visible && items.length > 1

  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(preference.matches)
    preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const target = stage.current
    if (!target || !('IntersectionObserver' in window)) return
    let onScreen = false
    const update = () => setVisible(onScreen && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting && entry.intersectionRatio >= 0.35
      update()
    }, { threshold: 0.35 })
    observer.observe(target)
    document.addEventListener('visibilitychange', update)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [items.length])

  useEffect(() => {
    if (!running) return
    const timeout = window.setTimeout(() => setSelection((index + 1) % items.length), rotationDelay)
    return () => window.clearTimeout(timeout)
  }, [index, items.length, running])

  function chooseProject(position: number) {
    setAutoplay(false)
    setSelection((position + items.length) % items.length)
  }

  if (!selected) return null

  return (
    <div className="filmstrip" data-playing={running} style={{ '--stage-light': stageColors[index % stageColors.length] } as CSSProperties}>
      <div className="filmstrip-stage" ref={stage} aria-hidden="true">
        <div className="filmstrip-light" />
        <div className="filmstrip-scan" key={selected.href} />
        <div className="filmstrip-deck">
          {items.map((project, position) => {
            // Depth and rotation adapted from ThreeUI Community's Character Filmstrip.
            // https://github.com/MengTo/threeui/blob/68802d5428071ada5c20db8094b1649e6bb770ed/src/shaders/character-carousel/sources/character-filmstrip.html
            // Copyright (c) 2026 Meng To. MIT license in portfolio-home/THREEUI-LICENSE.txt.
            const difference = position - index
            const delta = Math.abs(difference) > items.length / 2
              ? difference - Math.sign(difference) * items.length
              : difference
            const distance = Math.abs(delta)
            const focus = Math.exp(-distance * distance * 1.28)
            const side = Math.max(0, 1 - distance / 5)
            const style = {
              '--offset': delta,
              '--drop': distance * 8 + 'px',
              '--depth': focus * 145 - distance * 148 + 'px',
              '--turn': -Math.sign(delta) * (14 + Math.min(distance, 3) * 5) + 'deg',
              '--scale': 0.64 + side * 0.16 + focus * 0.2,
              '--visibility': Math.max(0.14, side * 0.76 + focus * 0.24),
              zIndex: items.length - distance,
            } as CSSProperties

            return (
              <div className="filmstrip-frame" data-active={delta === 0} key={project.href} style={style}>
                <img src={project.image} alt="" width={640} height={360} loading="lazy" decoding="async" />
              </div>
            )
          })}
        </div>
      </div>

      <div className="filmstrip-details" id={detailsId}>
        <div className="filmstrip-copy" key={selected.href} aria-live="off">
          <p className="project-type">{selected.type}</p>
          <h3>{selected.name}</h3>
          <p className="project-description">{selected.description}</p>
          {selected.role && <p className="project-role">{selected.role}</p>}
          <p className="project-stack">{selected.stack}</p>
        </div>
        <a className="pill solid filmstrip-link" href={selected.href} onFocus={() => setAutoplay(false)}>
          View case study <span className="sr-only">for {selected.name}</span>
          <ArrowUpRight size={17} aria-hidden="true" />
        </a>
      </div>

      {items.length > 1 && (
        <div className="filmstrip-controls" role="group" aria-label="Choose a project">
          {!reducedMotion && (
            <button className="icon-btn filmstrip-play" type="button"
              aria-label={autoplay ? 'Pause project animation' : 'Play project animation'}
              onClick={() => setAutoplay(!autoplay)}>
              {autoplay ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
            </button>
          )}
          <button className="icon-btn filmstrip-step" type="button" aria-label="Previous project"
            aria-controls={detailsId}
            onClick={() => chooseProject(index - 1)}>
            <ArrowLeft size={19} aria-hidden="true" />
          </button>
          <ul className="filmstrip-picker">
            {items.map((project, position) => (
              <li key={project.href}>
                <button type="button" aria-controls={detailsId} aria-label={project.name} aria-pressed={position === index}
                  onClick={() => chooseProject(position)}>
                  {project.shortName ?? project.name}
                </button>
              </li>
            ))}
          </ul>
          <button className="icon-btn filmstrip-step" type="button" aria-label="Next project"
            aria-controls={detailsId}
            onClick={() => chooseProject(index + 1)}>
            <ArrowRight size={19} aria-hidden="true" />
          </button>
        </div>
      )}
      {running && <div className="filmstrip-progress" key={selected.href} style={{ animationDuration: rotationDelay + 'ms' }} aria-hidden="true" />}
      <p className="sr-only" aria-live={running ? 'off' : 'polite'}>{selected.name}, {index + 1} of {items.length}</p>
    </div>
  )
}
