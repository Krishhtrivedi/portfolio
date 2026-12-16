/* Editorial work preview: hover and keyboard focus select a project.
   Touch users use normal links and inline thumbnails. */
(() => {
  'use strict';
  const section = document.querySelector('.kt-work');
  if (!section) return;
  const rows = [...section.querySelectorAll('.kt-work-link')];
  const previews = [...section.querySelectorAll('[data-work-preview]')];
  const visual = section.querySelector('.kt-work-visual-inner');
  const finePointer = matchMedia('(hover:hover) and (pointer:fine)');
  const reduce = matchMedia('(prefers-reduced-motion:reduce)');
  let current = 0;
  function select(index) {
    if (index === current) return;
    current = index;
    rows.forEach((row,i) => row.closest('.kt-work-item').classList.toggle('is-current',i===index));
    previews.forEach((preview,i) => {
      preview.classList.toggle('is-current',i===index);
      preview.setAttribute('aria-hidden',String(i!==index));
    });
  }
  rows.forEach((row,index) => {
    row.addEventListener('pointerenter', () => { if (finePointer.matches) select(index); });
    row.addEventListener('focus', () => select(index));
    row.addEventListener('pointermove', (event) => {
      if (!visual || !finePointer.matches || reduce.matches) return;
      const rect=row.getBoundingClientRect();
      visual.style.setProperty('--kt-x',Math.max(-8,Math.min(8,(event.clientX-rect.left-rect.width/2)/rect.width*16))+'px');
      visual.style.setProperty('--kt-y',Math.max(-6,Math.min(6,(event.clientY-rect.top-rect.height/2)/rect.height*12))+'px');
    });
    row.addEventListener('pointerleave', () => {
      visual?.style.setProperty('--kt-x','0px');
      visual?.style.setProperty('--kt-y','0px');
    });
  });
})();
