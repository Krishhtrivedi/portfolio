import { useId, useState, type CSSProperties } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import type { Project } from './elias-author-hero'

export function ProjectFilmstrip({ items }: { items: Project[] }) {
  const [selection, setSelection] = useState(0)
  const index = Math.min(selection, items.length - 1)
  const selected = items[index]
  const detailsId = useId()

  if (!selected) return null

  return (
    <div className="filmstrip">
      <div className="filmstrip-stage" aria-hidden="true">
        <div className="filmstrip-deck">
          {items.map((project, position) => {
            // Depth and rotation adapted from ThreeUI Community's Character Filmstrip.
            // https://github.com/MengTo/threeui/blob/68802d5428071ada5c20db8094b1649e6bb770ed/src/shaders/character-carousel/sources/character-filmstrip.html
            // Copyright (c) 2026 Meng To. MIT license in portfolio-home/THREEUI-LICENSE.txt.
            const delta = position - index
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
          <p className="project-stack">{selected.stack}</p>
        </div>
        <a className="pill solid filmstrip-link" href={selected.href}>
          View case study <span className="sr-only">for {selected.name}</span>
          <ArrowUpRight size={17} aria-hidden="true" />
        </a>
      </div>

      {items.length > 1 && (
        <div className="filmstrip-controls" role="group" aria-label="Choose a project">
          <button className="icon-btn filmstrip-step" type="button" aria-label="Previous project"
            aria-controls={detailsId} aria-disabled={index === 0}
            onClick={() => setSelection(Math.max(0, index - 1))}>
            <ArrowLeft size={19} aria-hidden="true" />
          </button>
          <ul className="filmstrip-picker">
            {items.map((project, position) => (
              <li key={project.href}>
                <button type="button" aria-controls={detailsId} aria-pressed={position === index}
                  onClick={() => setSelection(position)}>
                  {project.name}
                </button>
              </li>
            ))}
          </ul>
          <button className="icon-btn filmstrip-step" type="button" aria-label="Next project"
            aria-controls={detailsId} aria-disabled={index === items.length - 1}
            onClick={() => setSelection(Math.min(items.length - 1, index + 1))}>
            <ArrowRight size={19} aria-hidden="true" />
          </button>
        </div>
      )}
      <p className="sr-only" role="status">{selected.name}, {index + 1} of {items.length}</p>
    </div>
  )
}
