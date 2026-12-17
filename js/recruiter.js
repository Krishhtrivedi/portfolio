/* Portfolio V5.3 — keyboard search, local recruiter assistant and public GitHub activity. */
(() => {
  'use strict';
  const origin = 'https://krishtrivedi.in/';
  const base = new URL(document.currentScript.src).pathname.replace(/js\/recruiter\.js$/, '');
  const local = path => new URL(base + path, location.origin).href;
  const profile = 'https://github.com/Krishhtrivedi';
  // The local assistant never makes an AI request or sends user questions to a server.
  const catalog = [
    ['Home','Portfolio overview','index.html','home engineering developer'],
    ['About Krish','Background and professional profile','about.html','about bio who'],
    ['Projects','Selected engineering projects and case studies','projects.html','work portfolio'],
    ['SmartFin AI','Finance and office automation','projects/smartfin-ai.html','finance accounting gst reconciliation automation fastapi'],
    ['HPAD Travel','Corporate travel and site-visit workflows','projects/hpad-travel.html','hpad travel nextjs supabase approval'],
    ['KisanMitra AI','Smart India Hackathon 2025 finalist','projects/kisanmitra.html','agriculture ai vision crops hackathon python'],
    ['White Swan Holidays','Travel platform and client workflows','projects/white-swan.html','white swan travel render cloud booking'],
    ['AI Lab','Local simulations and educational interactive demos','ai-lab.html','ai terminal risk simulation demo'],
    ['Experience','Professional experience and timeline','experience.html','jobs career employment white swan arterius'],
    ['Skills','Technical skills and stack','skills.html','python java react fastapi next.js aws cloud infrastructure'],
    ['Education','B.Tech IT and qualifications','education.html','college diploma jg university graduation 2028 certification'],
    ['Services','Engineering and automation solutions','services.html','freelance consulting business'],
    ['Recruiter overview','A concise hiring overview, work evidence and resume','recruiter.html','recruiter hire jobs hiring portfolio skills evidence'],
    ['Resume','View the recruiter-friendly CV','resume.html','cv hire hiring resume qualifications'],
    ['Download resume PDF','Download the current PDF CV','Krish-Trivedi-Resume.pdf','pdf download cv'],
    ['Contact','Email, WhatsApp and inquiry form','contact.html','contact mail email hire collaboration'],
    ['GitHub','Public developer repositories',profile,'github code open source activity repositories']
  ];
  const answers = [
    { keys:['which project should i see first','start with','recommend a project'], text:'Start with SmartFin AI. The case study shows how the reconciliation workflow reads files, checks records, and sends exceptions for review. You can try a short walkthrough with sample data.', link:'projects/smartfin-ai.html#smartfin-walkthrough', label:'Try the SmartFin walkthrough' },
    { keys:['what did krish build'], text:'Krish built finance automation with SmartFin AI, travel approvals with HPAD Travel, and multilingual crop assistance with KisanMitra AI. Browse the case studies to see his role in each.', link:'projects.html', label:'Explore the projects' },
    { keys:['how can i contact him'], text:'You can find Krish’s email and WhatsApp on his Contact page, along with a form that prepares an email draft.', link:'contact.html', label:'Contact Krish' },
    { keys:['who','about','introduction','background','profile','yourself'], text:'Krish Trivedi is an AI developer and full-stack engineer based in Ahmedabad, building intelligent applications, enterprise workflows and web platforms.', link:'about.html', label:'Read about Krish' },
    { keys:['hire','job','internship','available','availability','recruiter','opportunity','collaboration'], text:'Krish is open to AI and software engineering opportunities, freelance projects and technical consulting. Contact him to discuss your requirements.', link:'contact.html', label:'Get in touch' },
    { keys:['smartfin','finance','gst','accounting','reconciliation'], text:'SmartFin AI is a finance and office automation system focused on reconciliation, accounting workflows and enterprise automation. The case study describes the architecture and contribution.', link:'projects/smartfin-ai.html', label:'SmartFin AI case study' },
    { keys:['hpad','site visit','travel management','approval'], text:'HPAD Travel Management System centralizes corporate travel and site-visit workflows, role-based requests and operational tracking.', link:'projects/hpad-travel.html', label:'HPAD case study' },
    { keys:['kisanmitra','agriculture','crop','hackathon','sih'], text:'KisanMitra AI (Smart India Hackathon 2025 finalist) explores multilingual agricultural assistance and crop disease diagnostics using vision models.', link:'projects/kisanmitra.html', label:'KisanMitra case study' },
    { keys:['white swan','holiday','tourism','booking'], text:'White Swan Holidays is a travel platform focused on tour discovery and client workflows. The portfolio includes its case study and public live link.', link:'projects/white-swan.html', label:'White Swan case study' },
    { keys:['skill','stack','technology','language','python','cloud','react','fastapi','next.js','aws'], text:'The portfolio lists Python, JavaScript, full-stack development, FastAPI, Next.js, cloud deployment, AI/ML, automation and IT infrastructure skills. See the skills page for the complete list.', link:'skills.html', label:'Explore skills' },
    { keys:['education','degree','college','graduation','graduate','graduating','university','2028'], text:'Krish is studying B.Tech in Information Technology at JG University, with expected graduation in 2028.', link:'education.html', label:'Education details' },
    { keys:['experience','work history','company','employment'], text:'The experience page describes professional work in travel technology, software systems and enterprise IT infrastructure, including White Swan Holidays and Arterius Solutions.', link:'experience.html', label:'See experience' },
    { keys:['resume','cv','pdf'], text:'The recruiter-focused resume is available online and as a downloadable PDF.', link:'resume.html', label:'View resume' },
    { keys:['email','contact','whatsapp','phone'], text:'Use the contact page for direct email and WhatsApp details. The inquiry form prepares an email draft; it does not automatically deliver messages.', link:'contact.html', label:'Contact Krish' },
    { keys:['github','repository','code','open source'], text:'Krish’s GitHub profile lists his public repositories and contributions.', link:'https://github.com/Krishhtrivedi', label:'Explore public GitHub' },
    { keys:['project','portfolio','work','demo'], text:'Selected projects include SmartFin AI, HPAD Travel, KisanMitra AI and White Swan Holidays. Each has a case study with available live links.', link:'projects.html', label:'View projects' }
  ];
  function element(tag, cls, txt) {
    const node=document.createElement(tag); if(cls) node.className=cls; if(txt!==undefined) node.textContent=txt; return node;
  }
  function link(path, label, cls='v53-link') {
    const a=element('a',cls,label);a.href=path===profile ? profile : local(path);return a;
  }
  function button(label, cls='v53-button') {
    const b=element('button',cls,label);b.type='button';return b;
  }
  function rank(query) {
    const words=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if(!words.length)return catalog.slice(0,8);
    return catalog.map(row=>({row,score:words.reduce((n,w)=>n+(row[0].toLowerCase().includes(w)?4:row.join(' ').toLowerCase().includes(w)?1:0),0)}))
      .filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,10).map(x=>x.row);
  }
  function answerFor(query) {
    const q=query.toLowerCase().replace(/[?!.,]/g,' ').trim();
    const words=new Set(q.split(/\s+/));
    const match=answers.map(a=>({a,score:a.keys.reduce((n,k)=>n+(k.includes(' ')?q.includes(k)?k.length:0:words.has(k)||words.has(k+'s')?k.length:0),0)})).sort((a,b)=>b.score-a.score)[0];
    return match&&match.score?match.a:null;
  }
  function init() {
    const main=document.getElementById('main-content');
    if(!main)return;
    if(typeof HTMLDialogElement!=='undefined' && typeof HTMLDialogElement.prototype.showModal==='function') initSearch();
    initGithub();
    initResume();
    initRecruiter();
    initPreviews();
  }
  function initSearch() {
    const dialog=element('dialog','v53-dialog no-print');dialog.id='portfolioCommand';dialog.setAttribute('aria-labelledby','v53-dialog-title');
    const shell=element('div','v53-dialog-shell');
    const header=element('div','v53-dialog-header');const title=element('h2','', 'Explore portfolio');title.id='v53-dialog-title';
    const close=button('Close','v53-close');close.setAttribute('aria-label','Close portfolio explorer');header.append(title,close);
    const modes=element('div','v53-modes');const searchMode=button('Quick search');const askMode=button('Ask Krish');modes.append(searchMode,askMode);
    const info=element('p','v53-info'); const form=element('form','v53-query-form');
    const input=element('input','v53-query');input.type='search';input.autocomplete='off';input.maxLength=200;input.setAttribute('aria-label','Search portfolio');
    const submit=button('Ask');submit.type='submit';form.append(input,submit);
    const results=element('div','v53-results');results.setAttribute('aria-live','polite');
    const foot=element('p','v53-info','Use ↑ ↓ to navigate search results · Esc to close');
    shell.append(header,modes,info,form,results,foot);dialog.append(shell);document.body.append(dialog);
    let mode='search',opener=null;
    function renderSearch() {
      results.replaceChildren();
      const rows=rank(input.value);
      if(!rows.length){results.append(element('p','v53-info','No matches. Try projects, skills, resume or contact.'));return;}
      rows.forEach(row=>{const a=link(row[2],'','v53-result');a.append(element('strong','',row[0]),element('span','',row[1]));results.append(a);});
    }
    function ask(query) {
      results.replaceChildren();
      const q=query.trim(); if(!q)return showPrompts();
      const a=answerFor(q);
      results.append(element('strong','v53-answer-heading','Local portfolio answer'));
      results.append(element('p','v53-answer',a?a.text:'I don’t have a verified answer for that question. Please explore Krish’s portfolio or contact him directly.'));
      const more=button('See suggested questions','v53-question');
      more.addEventListener('click',()=>{input.value='';showPrompts();results.querySelector('button')?.focus();});
      results.append(link(a?a.link:'contact.html',a?a.label:'Contact Krish'),more);
    }
    function showPrompts() {
      results.replaceChildren();
      ['What did Krish build?','Which project should I see first?','How can I contact him?'].forEach(q=>{
        const b=button(q,'v53-question');b.addEventListener('click',()=>{input.value=q;ask(q);});results.append(b);
      });
    }
    function setMode(next) {
      mode=next;title.textContent=mode==='ask'?'Ask Krish':'Explore portfolio';dialog.classList.toggle('v531-chat-dialog',mode==='ask');input.value='';searchMode.setAttribute('aria-pressed',String(mode==='search'));askMode.setAttribute('aria-pressed',String(mode==='ask'));
      info.textContent=mode==='search'?'Find pages, projects, skills and resume.':'Local FAQ assistant. Uses predefined portfolio information, not a live AI model. Your question stays on this page.';
      input.placeholder=mode==='search'?'Search projects, skills, resume…':'Ask about projects, education, or experience…';
      input.setAttribute('aria-label',mode==='search'?'Search portfolio':'Ask Krish');
      submit.hidden=mode==='search';foot.hidden=mode==='ask';
      if(mode==='search')renderSearch();else showPrompts();
    }
    function open(next,trigger) {
      opener=trigger||document.activeElement;
      if(document.getElementById('fullscreenMenu')?.classList.contains('open'))document.getElementById('closeMenuBtn')?.click();
      setMode(next);
      if(!dialog.open)dialog.showModal();
      if(trigger?.classList.contains('v531-chat-launcher'))trigger.setAttribute('aria-expanded','true');
      input.focus();
    }
    close.addEventListener('click',()=>dialog.close());
    dialog.addEventListener('close',()=>{if(opener instanceof HTMLElement&&opener.isConnected&&opener.offsetParent!==null)opener.focus();else document.getElementById('menuToggleBtn')?.focus();});
    searchMode.addEventListener('click',()=>{setMode('search');input.focus();});
    askMode.addEventListener('click',()=>{setMode('ask');input.focus();});
    input.addEventListener('input',()=>{if(mode==='search')renderSearch();});
    form.addEventListener('submit',e=>{e.preventDefault();if(mode==='ask')ask(input.value);else results.querySelector('a')?.click();});
    dialog.addEventListener('keydown',e=>{
      if(mode!=='search'||!['ArrowDown','ArrowUp'].includes(e.key))return;
      const items=[...results.querySelectorAll('a')];if(!items.length)return;
      const index=items.indexOf(document.activeElement);if(document.activeElement!==input&&index<0)return;
      e.preventDefault(); const next=e.key==='ArrowDown'?index+1:index-1;items[(next+items.length)%items.length].focus();
    });
    document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!e.altKey&&!e.shiftKey){e.preventDefault();open('search');}});
    document.querySelectorAll('[data-v53-open]').forEach(b=>b.addEventListener('click',()=>open(b.dataset.v53Open,b)));
    // Visible on every portfolio page, independent of the search menu.
    const launcher=button('','v531-chat-launcher no-print');
    launcher.setAttribute('aria-label','Open Ask Krish chatbot');
    launcher.setAttribute('aria-haspopup','dialog');
    launcher.setAttribute('aria-controls',dialog.id);
    launcher.setAttribute('aria-expanded','false');
    const chatIcon=element('i');chatIcon.dataset.lucide='message-circle';chatIcon.setAttribute('aria-hidden','true');
    const chatLabel=element('span','v531-chat-label','Ask Krish');
    launcher.append(chatIcon,chatLabel);
    launcher.addEventListener('click',()=>open('ask',launcher));
    dialog.addEventListener('close',()=>launcher.setAttribute('aria-expanded','false'));
    document.body.append(launcher);
    const actions=document.querySelector('#navbar > div > div:last-child');
    if(actions){const b=button('','v53-nav-search');b.setAttribute('aria-label','Search portfolio (Ctrl or Command + K)');b.title='Search portfolio (Ctrl / Command + K)';const icon=element('i');icon.dataset.lucide='search';icon.setAttribute('aria-hidden','true');b.append(icon,element('span','v53-search-word','Search'));b.addEventListener('click',()=>open('search',b));actions.insertBefore(b,actions.firstChild);}
    const menu=document.querySelector('#fullscreenMenu nav');
    if(menu && !menu.classList.contains('kt-index-links')){const b=button('Search portfolio','v53-menu-search');b.addEventListener('click',()=>open('search',b));menu.prepend(b);}
    if(window.lucide)window.lucide.createIcons();
  }
  function initGithub() {
    const host=document.getElementById('github-activity');if(!host)return;
    const trigger=host.querySelector('[data-github-load]');const status=host.querySelector('[data-github-status]');const list=host.querySelector('[data-github-list]');if(!trigger||!status||!list)return;
    let busy=false;
    trigger.addEventListener('click',async()=>{
      if(busy)return;busy=true;trigger.disabled=true;status.textContent='Loading public GitHub repositories…';list.replaceChildren();
      try {
        const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),10000);
        let response;try {response=await fetch('https://api.github.com/users/Krishhtrivedi/repos?sort=pushed&direction=desc&per_page=9&type=owner',{headers:{Accept:'application/vnd.github+json'},signal:controller.signal});}finally{clearTimeout(timer);}
        if(!response.ok)throw new Error('GitHub status '+response.status);
        const data=await response.json();if(!Array.isArray(data))throw new Error('Unexpected data');
        const rows=data.filter(r=>!r.private&&!r.archived&&typeof r.name==='string'&&typeof r.html_url==='string'&&r.html_url.toLowerCase().startsWith('https://github.com/krishhtrivedi/')).slice(0,6);
        if(!rows.length){status.textContent='No public repositories returned. Visit the GitHub profile directly.';return;}
        rows.forEach(r=>{
          const a=element('a','v53-repo');a.href=r.html_url;a.target='_blank';a.rel='noopener noreferrer';a.append(element('strong','',r.name));
          const meta=[r.language||'Language not specified'];if(r.pushed_at&&!Number.isNaN(Date.parse(r.pushed_at)))meta.push('Pushed '+new Date(r.pushed_at).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}));a.append(element('span','',meta.join(' · ')));
          if(r.description)a.append(element('p','',r.description.slice(0,130)));list.append(a);
        });
        status.textContent='Showing recent public repositories from GitHub. Retrieved '+new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})+'.';
        trigger.textContent='Refresh GitHub activity';
      }catch(e){status.textContent='GitHub did not return data. The public profile link is still available.';trigger.textContent='Retry GitHub activity';}
      finally{busy=false;trigger.disabled=false;}
    });
  }
  function initRecruiter(){
    const b=document.querySelector('[data-copy-recruiter]');if(!b)return;
    const out=document.getElementById('v54-share-status');const url=origin+'recruiter.html';
    b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(url);out.textContent='Recruiter link copied.';}catch{out.textContent='Copy this link: '+url;}});
  }
  function initResume(){
    const b=document.querySelector('[data-copy-profile]');if(!b)return;const out=document.getElementById('v53-resume-status');
    b.addEventListener('click',async()=>{const url=origin+'resume.html';try{await navigator.clipboard.writeText(url);out.textContent='Resume link copied.';}catch{out.textContent='Copy this link: '+url;}});
  }
  function initPreviews(){
    document.querySelectorAll('.project-image-frame').forEach(frame=>{
      const img=frame.querySelector('img');if(!img||!frame.closest('article'))return;
      const wrap=element('div','v53-preview-controls');
      const screenshot=/hpad-preview\.webp|whiteswan-preview\.webp/.test(img.getAttribute('src')||'');
      const caption=element('span','v53-info',screenshot?'Existing public-page screenshot — compact is a display preview':'Illustrative portfolio preview — not a live device screenshot');
      const wide=button('Wide','v53-preview-button'),narrow=button('Compact','v53-preview-button');
      wide.setAttribute('aria-pressed','true');narrow.setAttribute('aria-pressed','false');wrap.append(caption,wide,narrow);
      frame.after(wrap);
      function setCompact(compact){frame.classList.toggle('v53-preview-compact',compact);wide.setAttribute('aria-pressed',String(!compact));narrow.setAttribute('aria-pressed',String(compact));}
      wide.addEventListener('click',()=>setCompact(false));narrow.addEventListener('click',()=>setCompact(true));
    });
  }
  document.addEventListener('DOMContentLoaded',init,{once:true});
})();
