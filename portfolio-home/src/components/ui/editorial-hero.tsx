import {ArrowDown, ArrowDownToLine, ArrowUpRight, BriefcaseBusiness, Mail, UserRound} from 'lucide-react'
import {Dock, DockIcon, DockItem, DockLabel} from './dock'
import {SoundControl} from './sound-control'

const shortcuts = [
  {label: 'Work', href: '#selected-work', Icon: BriefcaseBusiness},
  {label: 'About', href: 'about.html', Icon: UserRound},
  {label: 'Contact', href: 'contact.html', Icon: Mail},
]

export function EditorialHero({first, last, portrait}: {first: string; last: string; portrait: string}) {
  return <section className="kt-editorial" aria-labelledby="kt-editorial-title">
    <div className="kt-editorial-hero"
      onPointerMove={event => {
        if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
        const panel = event.currentTarget
        const rect = panel.getBoundingClientRect()
        panel.style.setProperty('--portrait-x', String((event.clientX - rect.left) / rect.width - .5))
        panel.style.setProperty('--portrait-y', String((event.clientY - rect.top) / rect.height - .5))
      }}
      onPointerLeave={event => {
        event.currentTarget.style.removeProperty('--portrait-x')
        event.currentTarget.style.removeProperty('--portrait-y')
      }}>
      <div className="kt-editorial-copy">
        <p className="kt-editorial-eyebrow">AI developer &amp; full-stack engineer</p>
        <h1 id="kt-editorial-title"><span>{first}</span><span>{last}</span></h1>
        <p>Building AI and automation for the work people do every day.</p>
        <a className="kt-editorial-primary" href="#project-story">Explore projects <ArrowDown size={17} aria-hidden="true" /></a>
      </div>
      <figure className="kt-editorial-art">
        <img src={portrait} alt={`Portrait of ${first} ${last}`} width="675" height="900" fetchPriority="high" decoding="async" />
      </figure>
    </div>
    <div className="kt-editorial-bar">
      <Dock>
        {shortcuts.map(({label, href, Icon}) => <DockItem key={href} label={label} href={href}>
          <DockIcon><Icon size={18} /></DockIcon><DockLabel>{label}</DockLabel>
        </DockItem>)}
      </Dock>
      <div className="kt-editorial-utilities">
        <a href="Krish-Trivedi-Resume.pdf" download><ArrowDownToLine size={17} aria-hidden="true" /> Download CV</a>
        <SoundControl />
      </div>
    </div>
  </section>
}

export function EditorialIndex({items}: {items: {name: string; type: string; href: string; role?: string}[]}) {
  return <section className="kt-editorial-index" aria-labelledby="kt-editorial-index-title">
    <h2 id="kt-editorial-index-title">Project index</h2>
    <ul>
      {items.map(item => <li key={item.href}>
        <a href={item.href}>
          <div><strong>{item.name}</strong><span>{item.type}</span></div>
          {item.role && <p>{item.role}</p>}
          <ArrowUpRight size={20} aria-hidden="true" />
        </a>
      </li>)}
    </ul>
  </section>
}
