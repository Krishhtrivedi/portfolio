/* Local React island: activate the source-authored renderer only on request. */
(() => {
  'use strict';
  for (const panel of document.querySelectorAll('[data-paper-demo]')) {
    const toggle = panel.querySelector('[data-paper-toggle]');
    const stage = panel.querySelector('[data-paper-stage]');
    const status = panel.querySelector('[data-paper-status]');
    let unmount = null, busy = false;
    if (!toggle || !stage || !status) continue;
    toggle.addEventListener('click', async () => {
      if (busy) return;
      if (unmount) {
        unmount(); unmount = null; stage.hidden = true;
        toggle.textContent = 'Launch 3D paper'; toggle.setAttribute('aria-expanded','false');
        status.textContent = '3D preview closed.'; return;
      }
      busy = true; toggle.disabled = true; status.textContent = 'Loading the original WebGL renderer…';
      try {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
        if (!gl) throw new Error('WebGL is not available on this device.');
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        const { mountPaper } = await import('./paper.mjs');
        stage.hidden = false; unmount = mountPaper(stage);
        toggle.textContent = 'Close 3D preview'; toggle.setAttribute('aria-expanded','true');
        status.textContent = 'Drag the paper to turn it. On desktop, hover to explore the lighting.';
      } catch (err) {
        stage.hidden = true;
        status.textContent = err?.message || 'The 3D preview could not be loaded. Please try again.';
      } finally {
        busy = false; toggle.disabled = false;
      }
    });
  }
})();
