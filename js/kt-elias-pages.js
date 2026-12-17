(()=>{'use strict';document.addEventListener('DOMContentLoaded',()=>{
 const drawer=document.getElementById('fullscreenMenu'),close=document.getElementById('closeMenuBtn');
 if(drawer){const scrim=document.createElement('button');scrim.type='button';scrim.className='kt-index-scrim';scrim.tabIndex=-1;scrim.setAttribute('aria-label','Close navigation');drawer.before(scrim);scrim.addEventListener('click',()=>close?.click());new MutationObserver(()=>scrim.classList.toggle('open',drawer.classList.contains('open'))).observe(drawer,{attributes:true,attributeFilter:['class']});}
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver'in window){const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('kt-in-view');io.unobserve(e.target)}}),{threshold:.08});document.querySelectorAll('main .luxury-card,main .v54-project,main .v54-career').forEach(e=>{e.dataset.ktEnter='';io.observe(e)});}
});})();
