'use client'
import {useEffect,useRef,useState} from 'react'
import {AnimatePresence,motion,useReducedMotion} from 'motion/react'
import {ArrowUpRight,ArrowLeft,ArrowRight,Menu,X,Moon,Sun,Code,BriefcaseBusiness,Mail} from 'lucide-react'

export type Project={name:string;type:string;description:string;image:string;href:string;stack:string}
const projects:Project[]=[
 {name:'SmartFin AI',type:'Financial automation',description:'AI-powered financial workflows for accounting teams.',image:'assets/smartfin-preview.svg',href:'projects/smartfin-ai.html',stack:'Python · AI · Full-stack'},
 {name:'HPAD Travel',type:'Enterprise workflows',description:'Travel and site visit management with role-based approvals.',image:'assets/hpad-preview.webp',href:'projects/hpad-travel.html',stack:'Next.js · React · Supabase'},
 {name:'KisanMitra AI',type:'Agriculture AI',description:'A multilingual assistant for agricultural guidance.',image:'assets/kisanmitra-preview.svg',href:'projects/kisanmitra.html',stack:'Python · AI · Flask'},
 {name:'White Swan Holidays',type:'Travel platform',description:'A responsive website and digital client experience.',image:'assets/whiteswan-preview.webp',href:'projects/white-swan.html',stack:'Web · Cloud · UI'}
]
const links=[['Home','#top'],['Work','projects.html'],['About','about.html'],['Experience','experience.html'],['AI Lab','ai-lab.html'],['Resume','resume.html'],['Contact','contact.html']]
const more=[['Skills','skills.html'],['Education','education.html'],['Services','services.html'],['Recruiter','recruiter.html'],['Brand identity','brand-showcase.html']]
export interface EliasProps {name?:{first:string;last:string};portrait?:string;items?:Project[]}
const initialDark=()=>{try{return localStorage.getItem('kt_theme')==='dark'}catch{return false}}
export function Elias({name={first:'Krish',last:'Trivedi'},portrait='assets/krish-avatar.webp',items=projects}:EliasProps){
 const reduce=useReducedMotion(),[dark,setDark]=useState(initialDark),[menu,setMenu]=useState(false),[active,setActive]=useState(0),[photo,setPhoto]=useState(true)
 const drawer=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null)
 const current=items[active]||items[0]
 useEffect(()=>{document.documentElement.classList.toggle('dark',dark);try{localStorage.setItem('kt_theme',dark?'dark':'light')}catch{}},[dark])
 useEffect(()=>{const d=drawer.current;if(!d)return;if(menu&&!d.open){d.showModal();document.body.style.overflow='hidden'}else if(!menu&&d.open){d.close();trigger.current?.focus()}return()=>{document.body.style.overflow=''}},[menu])
 const change=(dir:number)=>setActive(i=>(i+dir+items.length)%items.length)
 return <>
  <a className="skip-link" href="#top">Skip to content</a>
  <header className="site-nav kt-nav-shell">
   <a className="logo kt-nav-brand" href="#top" aria-label="Krish Trivedi home"><img src="assets/logo-kt-light.svg" alt="KT"/><span className="kt-nav-wordmark">KRISH TRIVEDI</span></a>
   <div className="nav-actions kt-nav-actions"><span className="nav-location">Ahmedabad, India</span><button className="icon-btn" onClick={()=>setDark(!dark)} aria-label={dark?'Switch to light mode':'Switch to dark mode'}>{dark?<Sun/>:<Moon/>}</button><a className="pill nav-contact kt-nav-contact" href="contact.html">Let’s talk <ArrowUpRight size={16}/></a></div>
  </header>
  <button ref={trigger} className="kt-side-menu" onClick={()=>setMenu(true)} aria-label="Open site menu" aria-expanded={menu} aria-controls="home-site-menu"><Menu size={20}/><span>Menu</span></button>
  <dialog ref={drawer} id="home-site-menu" className="home-drawer" aria-label="Site menu" onClose={()=>setMenu(false)} onCancel={()=>setMenu(false)} onClick={e=>{if(e.target===e.currentTarget)setMenu(false)}}>
   <div className="home-drawer-inner"><div className="drawer-top"><strong>Explore</strong><button className="icon-btn" onClick={()=>setMenu(false)} aria-label="Close navigation"><X/></button></div><nav aria-label="All pages">{links.map(([label,href])=><a key={label} href={href} onClick={()=>setMenu(false)} aria-current={label==='Home'?'page':undefined}>{label}<ArrowUpRight size={17}/></a>)}<details className="kt-menu-more"><summary>More pages</summary><div>{more.map(([label,href])=><a key={label} href={href} onClick={()=>setMenu(false)}>{label}<ArrowUpRight size={15}/></a>)}</div></details></nav></div>
  </dialog>
  <main id="top">
   <section className="hero" aria-label="Introduction">
    <div className="hero-copy">
     <p className="availability"><span/>Available for opportunities</p>
     <h1 aria-label={name.first+' '+name.last}><span>{name.first}</span><span>{name.last}<b>.</b></span></h1>
     <div className="hero-intro"><h2>Building intelligent systems<br className="desktop-break"/> for real-world impact.</h2><p>AI developer &amp; full-stack engineer creating useful automation and digital experiences.</p></div>
     <div className="hero-buttons"><a className="pill solid" href="projects.html">Explore my work <ArrowUpRight size={17}/></a><a className="pill soft" href="Krish-Trivedi-Resume.pdf" download>Download CV</a></div>
    </div>
    <div className="portrait-card">
     <div className="portrait-arch" aria-hidden="true"/>
     <div className="portrait-word" aria-hidden="true">KT</div>
     <div className="portrait-image">{photo?<img src={portrait} alt="Illustrated portrait of Krish Trivedi" fetchPriority="high" width="600" height="600" onError={()=>setPhoto(false)}/>:<img className="portrait-logo" src="assets/logo-kt-light.svg" alt="KT"/>}</div>
     <div className="portrait-caption"><span>Krish Trivedi</span><span>Developer / Builder</span></div>
    </div>
   </section>
   {current&&<section className="selected" aria-label="Selected work">
    <div className="selected-heading"><h2>Selected work</h2><a href="projects.html">All projects <ArrowUpRight size={15}/></a></div>
    <div className="selected-card">
     <AnimatePresence mode="wait" initial={false}><motion.a className="selected-content" key={current.name} href={current.href} initial={reduce?false:{opacity:0,y:7}} animate={{opacity:1,y:0}} exit={reduce?{opacity:1}:{opacity:0,y:-5}} transition={{duration:reduce?0:.18}}>
      <img src={current.image} alt={current.name+' project preview'} width="288" height="162" decoding="async"/><div className="selected-info"><p className="project-type">{current.type}</p><h3>{current.name}</h3><p>{current.description}</p><span className="tech">{current.stack}</span></div><span className="project-arrow"><ArrowUpRight size={21}/></span>
     </motion.a></AnimatePresence>
     <div className="selected-controls"><button onClick={()=>change(-1)} aria-label="Previous project"><ArrowLeft size={19}/></button><span aria-live="polite">{String(active+1).padStart(2,'0')} / {String(items.length).padStart(2,'0')}</span><button onClick={()=>change(1)} aria-label="Next project"><ArrowRight size={19}/></button></div>
    </div>
   </section>}
  </main>
  <footer><span>© 2026 Krish Trivedi</span><div className="socials"><a href="https://github.com/Krishhtrivedi" aria-label="GitHub"><Code size={19}/></a><a href="https://www.linkedin.com/in/krishhtrivedi" aria-label="LinkedIn"><BriefcaseBusiness size={18}/></a><a href="contact.html" aria-label="Contact"><Mail size={19}/></a></div></footer>
 </>
}
export default Elias
