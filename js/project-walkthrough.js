(() => {
  for (const demo of document.querySelectorAll('[data-walkthrough]')) {
    const steps = [...demo.querySelectorAll('[data-step]')];
    const controls = demo.querySelector('[data-controls]');
    const previous = demo.querySelector('[data-previous]');
    const next = demo.querySelector('[data-next]');
    const play = demo.querySelector('[data-play]');
    const count = demo.querySelector('[data-count]');
    let index = 0;
    let timer;

    function render() {
      steps.forEach((step, i) => { step.hidden = i !== index; });
      previous.disabled = index === 0;
      next.disabled = index === steps.length - 1;
      count.textContent = `Step ${index + 1} of ${steps.length}: ${steps[index].querySelector('h3').textContent}`;
      play.textContent = timer ? 'Pause walkthrough' : index === steps.length - 1 ? 'Replay walkthrough' : 'Play walkthrough';
    }

    function stop() {
      clearInterval(timer);
      timer = undefined;
    }

    function move(offset) {
      stop();
      index = Math.max(0, Math.min(index + offset, steps.length - 1));
      render();
    }

    function toggle() {
      if (timer) {
        stop();
      } else {
        index = 0;
        timer = setInterval(() => {
          if (index === steps.length - 1) stop();
          else index++;
          render();
        }, 6000);
      }
      render();
    }

    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    play.addEventListener('click', toggle);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && timer) { stop(); render(); }
    });
    controls.hidden = false;
    render();
  }
})();
