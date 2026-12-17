(()=>{'use strict';
 document.addEventListener('DOMContentLoaded',()=>{
 const drawer=document.getElementById('fullscreenMenu'),close=document.getElementById('closeMenuBtn'),trigger=document.getElementById('menuToggleBtn');
 if(trigger&&!trigger.classList.contains('kt-side-menu')){
   trigger.classList.add('kt-side-menu');trigger.setAttribute('aria-label','Open site menu');trigger.setAttribute('aria-controls','fullscreenMenu');trigger.setAttribute('aria-expanded','false');
   [...trigger.childNodes].filter(n=>n.nodeType===3).forEach(n=>n.remove());
   const label=document.createElement('span');label.textContent='Menu';trigger.append(label);
 }
 if (trigger) {
   trigger.setAttribute('aria-haspopup', 'dialog');
   const headerActions = document.querySelector('#navbar .kt-nav-actions');
   if (headerActions && trigger.parentElement !== headerActions) headerActions.append(trigger);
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
 const main = document.querySelector('main');
 if (main) {
   const intro = main.querySelector('.kt-page-intro, .v54-hero');
   const firstSection = main.querySelector('#cv-summary, :scope > section');
   intro?.classList.add('kt-motion-intro');

   const headings = [...main.querySelectorAll('h2')].filter(
     heading => !heading.closest('.kt-page-intro, .v54-hero, [hidden], [aria-hidden="true"]') && heading.textContent.trim(),
   );
   if ((intro || firstSection) && headings.length > 1) {
     addPageHighlights(intro, firstSection, headings.slice(0, 8));
   }
   const progress = document.createElement('div');
   progress.className = 'kt-page-progress';
   progress.setAttribute('aria-hidden', 'true');
   main.before(progress);
   observePageMotion(main, headings);
 }
 });

 function observePageMotion(main, headings) {
   if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;

   const observer = new IntersectionObserver(entries => {
     for (const { isIntersecting, target } of entries) {
       if (!isIntersecting) continue;
       target.classList.add('kt-motion-visible');
       observer.unobserve(target);
     }
   }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });

   const cards = [...main.querySelectorAll('.luxury-card, .v54-project, .v54-career, .kt-work-card')];
   const targets = new Set([
     ...cards.filter(card => !cards.some(other => other !== card && other.contains(card))),
     ...headings.filter(heading => !cards.some(card => card.contains(heading))),
   ]);
   for (const target of targets) {
     target.classList.add('kt-scroll-reveal');
     observer.observe(target);
   }
 }

 function addPageHighlights(intro, firstSection, headings) {
   const titles = headings.map((heading, i) => {
     if (!heading.id) {
       let id = 'portfolio-highlight-' + (i + 1);
       while (document.getElementById(id)) id += '-section';
       heading.id = id;
       heading.classList.add('kt-highlight-target');
     }
     return { id: heading.id, title: heading.textContent.replace(/\s+/g, ' ').trim() };
   });

   const panel = document.createElement('section');
   panel.className = 'kt-page-highlights';
   panel.setAttribute('aria-label', 'Page highlights');
   panel.innerHTML = `
     <div class="kt-scene-lights" aria-hidden="true"></div>
     <div class="kt-scene-orbits" aria-hidden="true"></div>
     <div class="kt-highlight-content">
       <p class="kt-highlight-label">Page highlights</p>
       <a class="kt-highlight-link"><span></span><span aria-hidden="true">↗</span></a>
     </div>
     <div class="kt-highlight-controls" role="group" aria-label="Highlight controls">
       <button type="button" class="kt-highlight-play"></button>
       <button type="button" class="kt-highlight-prev" aria-label="Previous highlight">←</button>
       <button type="button" class="kt-highlight-next" aria-label="Next highlight">→</button>
     </div>
     <div class="kt-highlight-counter" aria-live="off"></div>
     <div class="kt-highlight-timer" aria-hidden="true"></div>`;
   if (intro) intro.after(panel);
   else firstSection.before(panel);

   const link = panel.querySelector('.kt-highlight-link');
   const counter = panel.querySelector('.kt-highlight-counter');
   const play = panel.querySelector('.kt-highlight-play');
   const preference = matchMedia('(prefers-reduced-motion: reduce)');
   const colors = ['#ef9465', '#9f86ed', '#69c1ad', '#77a9f2', '#e8a4ba'];
   const duration = 4800;
   let index = 0;
   const supportsPlayback = 'IntersectionObserver' in window;
   let enabled = supportsPlayback && !preference.matches;
   let visible = false;
   let timer;

   function render() {
     const highlight = titles[index];
     panel.style.setProperty('--kt-scene-color', colors[index % colors.length]);
     link.href = '#' + encodeURIComponent(highlight.id);
     // Replacing the text node's wrapper restarts the reveal without replacing the focused link.
     const title = document.createElement('span');
     title.className = 'kt-highlight-title';
     title.textContent = highlight.title;
     link.firstElementChild.replaceWith(title);
     counter.textContent = (index + 1) + ' / ' + titles.length;
     const timerTrack = panel.querySelector('.kt-highlight-timer');
     timerTrack.replaceWith(timerTrack.cloneNode());
   }

   function updatePlayback() {
     clearTimeout(timer);
     const running = enabled && visible && !document.hidden && !preference.matches;
     panel.dataset.playing = String(running);
     play.hidden = preference.matches || !supportsPlayback;
     play.textContent = enabled ? 'Pause' : 'Play';
     play.setAttribute('aria-label', enabled ? 'Pause highlights' : 'Play highlights');
     counter.setAttribute('aria-live', running ? 'off' : 'polite');
     if (running) {
       timer = setTimeout(() => {
         index = (index + 1) % titles.length;
         render();
         updatePlayback();
       }, duration);
     }
   }

   function select(offset) {
     enabled = false;
     index = (index + offset + titles.length) % titles.length;
     updatePlayback();
     render();
   }

   play.addEventListener('click', () => {
     enabled = !enabled;
     updatePlayback();
   });
   panel.querySelector('.kt-highlight-prev').addEventListener('click', () => select(-1));
   panel.querySelector('.kt-highlight-next').addEventListener('click', () => select(1));
   link.addEventListener('focus', () => {
     enabled = false;
     updatePlayback();
   });

   preference.addEventListener('change', () => {
     enabled = supportsPlayback && !preference.matches;
     updatePlayback();
   });
   document.addEventListener('visibilitychange', updatePlayback);

   if (supportsPlayback) {
     const observer = new IntersectionObserver(([entry]) => {
       visible = entry.intersectionRatio >= 0.35;
       updatePlayback();
     }, { threshold: 0.35 });
     observer.observe(panel);
   }
   render();
   updatePlayback();
 }
})();
