'use client'
import {useEffect,useRef,useState} from 'react'
import {ArrowUpRight,Menu,X,Moon,Sun,Code,BriefcaseBusiness,Mail} from 'lucide-react'

export type Project={name:string;type:string;description:string;image:string;href:string;stack:string}
const projects:Project[]=[
 {name:'SmartFin AI',type:'Financial automation',description:'AI-powered financial workflows for accounting teams.',image:'assets/smartfin-preview.svg',href:'projects/smartfin-ai.html',stack:'Python · AI · Full-stack'},
 {name:'HPAD Travel',type:'Enterprise workflows',description:'Travel and site visit management with role-based approvals.',image:'assets/hpad-preview.webp',href:'projects/hpad-travel.html',stack:'Next.js · React · Supabase'},
 {name:'KisanMitra AI',type:'Agriculture AI',description:'A multilingual assistant for agricultural guidance.',image:'assets/kisanmitra-preview.svg',href:'projects/kisanmitra.html',stack:'Python · AI · Flask'},
 {name:'White Swan Holidays',type:'Travel platform',description:'A responsive website and digital client experience.',image:'assets/whiteswan-preview.webp',href:'projects/white-swan.html',stack:'Web · Cloud · UI'}
]
const links=[['Home','/'],['Projects','projects.html'],['About','about.html'],['Experience','experience.html'],['AI Lab','ai-lab.html'],['Resume','resume.html'],['Contact','contact.html']]
const more=[['Skills','skills.html'],['Education','education.html'],['Services','services.html'],['Recruiter','recruiter.html'],['Brand identity','brand-showcase.html']]
export interface EliasProps {name?:{first:string;last:string};portrait?:string;items?:Project[]}
const initialDark = () => document.documentElement.classList.contains('dark')
export function Elias({name={first:'Krish',last:'Trivedi'},portrait='assets/krish-avatar.webp',items=projects}:EliasProps){
 const [dark, setDark] = useState(initialDark)
 const [menu, setMenu] = useState(false)
 const [photo, setPhoto] = useState(true)
 const drawer = useRef<HTMLDialogElement>(null)
 const trigger = useRef<HTMLButtonElement>(null)

 function toggleTheme() {
  const next = !dark
  document.documentElement.classList.toggle('dark', next)
  try { localStorage.setItem('kt_theme', next ? 'dark' : 'light') } catch {}
  setDark(next)
 }

 function openMenu() {
  drawer.current?.showModal()
  setMenu(true)
 }

 function closeMenu() {
  drawer.current?.close()
 }

 useEffect(() => {
  if (!menu) return
  const previousOverflow = document.body.style.overflow
  document.body.style.overflow = 'hidden'
  return () => { document.body.style.overflow = previousOverflow }
 }, [menu])
 return <>
  <a className="skip-link" href="#top">Skip to content</a>
  <header className="site-nav kt-nav-shell">
   <a className="logo kt-nav-brand" href="#top" aria-label="Krish Trivedi home"><img src="assets/logo-kt-light.svg" alt="KT"/><span className="kt-nav-wordmark">KRISH TRIVEDI</span></a>
   <div className="nav-actions kt-nav-actions"><span className="nav-location">Ahmedabad, India</span><button className="icon-btn" onClick={toggleTheme} aria-label={dark?'Switch to light mode':'Switch to dark mode'}>{dark?<Sun/>:<Moon/>}</button><a className="pill nav-contact kt-nav-contact" href="contact.html">Let’s talk <ArrowUpRight size={16}/></a></div>
  </header>
  <button ref={trigger} className="kt-side-menu" onClick={openMenu} aria-label="Open site menu" aria-haspopup="dialog" aria-expanded={menu} aria-controls="home-site-menu"><Menu size={20}/><span>Menu</span></button>
  <dialog ref={drawer} id="home-site-menu" className="home-drawer" aria-label="Site menu" onClose={() => { setMenu(false); trigger.current?.focus() }} onClick={event => { if (event.target === event.currentTarget) closeMenu() }}>
   <div className="home-drawer-inner"><div className="drawer-top"><strong>Explore</strong><button className="icon-btn" onClick={closeMenu} aria-label="Close navigation"><X/></button></div><nav aria-label="All pages">{links.map(([label,href])=><a key={label} href={href} onClick={closeMenu} aria-current={label==='Home'?'page':undefined}>{label}<ArrowUpRight size={17}/></a>)}<details className="kt-menu-more"><summary>More pages</summary><div>{more.map(([label,href])=><a key={label} href={href} onClick={closeMenu}>{label}<ArrowUpRight size={15}/></a>)}</div></details></nav></div>
  </dialog>
  <main id="top" tabIndex={-1}>
   <section className="hero" aria-label="Introduction">
    <div className="hero-copy">
     <p className="availability"><span/>Available for opportunities</p>
     <h1 aria-label={name.first+' '+name.last}><span>{name.first}</span><span>{name.last}<b>.</b></span></h1>
     <div className="hero-intro"><h2>Building intelligent systems<br className="desktop-break"/> for real-world impact.</h2><p>AI developer &amp; full-stack engineer creating useful automation and digital experiences.</p></div>
     <div className="hero-buttons"><a className="pill solid" href="#selected-work">Explore my work <ArrowUpRight size={17}/></a><a className="pill soft" href="Krish-Trivedi-Resume.pdf" download>Download CV</a></div>
    </div>
    <div className="portrait-card">
     <div className="portrait-arch" aria-hidden="true"/>
     <div className="portrait-word" aria-hidden="true">KT</div>
     <div className="portrait-image">{photo?<img src={portrait} alt="Illustrated portrait of Krish Trivedi" fetchPriority="high" width="600" height="600" onError={()=>setPhoto(false)}/>:<img className="portrait-logo" src="assets/logo-kt-light.svg" alt="KT"/>}</div>
    </div>
   </section>
   {items.length > 0 && (
    <section className="selected" id="selected-work" aria-labelledby="selected-title" tabIndex={-1}>
     <div className="selected-heading">
      <h2 id="selected-title">Selected work</h2>
      <a href="projects.html">All projects <ArrowUpRight size={16} aria-hidden="true" /></a>
     </div>
     <ul className="project-grid">
      {items.map(project => (
       <li key={project.href}>
        <a className="project-tile" href={project.href}>
         <div className="project-art">
          <img src={project.image} alt="" width="288" height="162" loading="lazy" decoding="async" />
         </div>
         <div className="project-info">
          <p className="project-type">{project.type}</p>
          <h3>{project.name}</h3>
          <p className="project-description">{project.description}</p>
          <div className="project-meta">
           <span>{project.stack}</span>
           <ArrowUpRight size={19} aria-hidden="true" />
          </div>
         </div>
        </a>
       </li>
      ))}
     </ul>
    </section>
   )}
  </main>
  <footer><span>© 2026 Krish Trivedi</span><div className="socials"><a href="https://github.com/Krishhtrivedi" aria-label="GitHub"><Code size={19}/></a><a href="https://www.linkedin.com/in/krishhtrivedi" aria-label="LinkedIn"><BriefcaseBusiness size={18}/></a><a href="contact.html" aria-label="Contact"><Mail size={19}/></a></div></footer>
 </>
}
export default Elias
