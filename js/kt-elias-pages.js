(()=>{'use strict';
 // Load matching shared design assets on legacy HTML pages without stale cached styles.
 document.querySelectorAll('link[rel=stylesheet]').forEach(link=>{const url=new URL(link.href);if(url.origin===location.origin&&/\/css\/kt-(elias-pages|navigation)\.css$/.test(url.pathname)&&url.searchParams.get('v')!=='6.0'){url.searchParams.set('v','6.0');link.href=url.href}});
 document.addEventListener('DOMContentLoaded',()=>{
 const drawer=document.getElementById('fullscreenMenu'),close=document.getElementById('closeMenuBtn'),trigger=document.getElementById('menuToggleBtn');
 if(trigger&&!trigger.classList.contains('kt-side-menu')){
   trigger.classList.add('kt-side-menu');trigger.setAttribute('aria-label','Open site menu');trigger.setAttribute('aria-controls','fullscreenMenu');trigger.setAttribute('aria-expanded','false');
   [...trigger.childNodes].filter(n=>n.nodeType===3).forEach(n=>n.remove());
   const label=document.createElement('span');label.textContent='Menu';trigger.append(label);document.getElementById('navbar')?.after(trigger);
 }
 if(drawer){
   drawer.setAttribute('aria-label','Site menu');
   const scrim=document.createElement('button');scrim.type='button';scrim.className='kt-index-scrim';scrim.tabIndex=-1;scrim.setAttribute('aria-label','Close navigation');drawer.before(scrim);scrim.addEventListener('click',()=>close?.click());new MutationObserver(()=>scrim.classList.toggle('open',drawer.classList.contains('open'))).observe(drawer,{attributes:true,attributeFilter:['class']});
   const nav=drawer.querySelector('.kt-index-links');
   if(nav&&!nav.querySelector('.kt-menu-more')){
     const details=document.createElement('details');details.className='kt-menu-more';const summary=document.createElement('summary');summary.textContent='More pages';const group=document.createElement('div');details.append(summary,group);
     [...nav.querySelectorAll('a.menu-item-editorial')].filter(a=>['Skills','Education','Services','Brand identity'].includes(a.querySelector('.item-title')?.textContent.trim())).forEach(a=>{if(a.hasAttribute('aria-current'))details.open=true;group.append(a)});
     nav.append(details);
     const title=drawer.querySelector('span.tracking-wider');if(title)title.textContent='Menu';
   }
 }
 // Compact the existing public project listing without changing the full case-study documents.
 const cards=[...document.querySelectorAll('main article.project-card')];
 if(cards.length>1&&!document.querySelector('.kt-work-grid')){
   const host=cards[0].parentElement;host.className='kt-work-grid';
   const intro=document.querySelector('.kt-page-intro');intro?.classList.add('kt-work-intro');
   const subtitle=intro?.querySelector('.kt-subheadline');if(subtitle)subtitle.textContent='Software that solves real problems.';
   const desc=intro?.querySelector('p:not(.kt-subheadline)');if(desc)desc.textContent='Selected client systems and AI projects. Open a case study for architecture and implementation details.';
   // Remove the repeated diagram from the overview; it remains on its case-study page.
   [...host.children].filter(e=>!cards.includes(e)).forEach(e=>e.remove());
   const ordered=[0,2,3,1,4,5,6].map(i=>cards[i]).filter(Boolean);
   ordered.forEach((card,i)=>{
     const img=card.querySelector('img'),heading=card.querySelector('h2'),notes=[...card.querySelectorAll('p')].filter(p=>p.querySelector('strong'));
     const tags=[...card.querySelectorAll('span.editorial-tag')].filter(e=>!e.textContent.includes('CASE STUDY')).slice(0,3);
     const links=[...card.querySelectorAll('a[href]')].filter(a=>/projects\/|onrender\.com|github\.com/.test(a.getAttribute('href')||''));
     if(!img||!heading)return;
     const image=document.createElement('div');image.className='kt-work-image';img.loading=i===0?'eager':'lazy';img.decoding='async';img.alt=heading.textContent.trim()+' project preview';image.append(img);
     const content=document.createElement('div');content.className='kt-work-content';
     const meta=document.createElement('p');meta.className='kt-work-meta';meta.textContent=/hpad-preview\.webp|whiteswan-preview\.webp/.test(img.src)?'Public-page screenshot':'Illustrative preview';
     const description=document.createElement('p');description.className='kt-work-description';description.textContent=(notes[1]?.textContent||'').replace(/^\s*Solution:\s*/i,'').trim().split(/(?<=\.)\s+/)[0]||'Project overview and implementation.';
     const chip=document.createElement('div');chip.className='kt-work-tags';tags.forEach(t=>{const span=document.createElement('span');span.textContent=t.textContent;chip.append(span)});
     const actions=document.createElement('div');actions.className='kt-work-actions';
     const detailLinks=links.filter(a=>/projects\/.+\.html/.test(a.getAttribute('href')||''));
     [...detailLinks,...links.filter(a=>!detailLinks.includes(a))].forEach(a=>{const href=a.getAttribute('href')||'';a.className=detailLinks.includes(a)?'kt-work-primary':'kt-work-secondary';a.textContent=detailLinks.includes(a)?'Case study ↗':href.includes('onrender.com')?'Live app ↗':href.replace(/\/$/,'').split('/').length>4?'GitHub ↗':'GitHub profile ↗';actions.append(a)});
     content.append(meta,heading,description,chip);
     if(!detailLinks.length&&notes.length){const more=document.createElement('details');more.className='kt-work-more';const sum=document.createElement('summary');sum.textContent='Technical details';more.append(sum,...notes);content.append(more)}
     content.append(actions);card.className='project-card kt-work-card';card.replaceChildren(image,content);host.append(card);
   });
   document.querySelectorAll('.filter-btn').forEach(b=>{const category=b.dataset.filter;const count=cards.filter(c=>category==='all'||c.dataset.category?.split(' ').includes(category)).length;b.textContent=b.textContent.replace(/\(\d+\)/,'('+count+')')});
 }
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver'in window){const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('kt-in-view');io.unobserve(e.target)}}),{threshold:.08});document.querySelectorAll('main .luxury-card,main .v54-project,main .v54-career').forEach(e=>{e.dataset.ktEnter='';io.observe(e)});}
});})();
