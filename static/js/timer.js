(() => {
  const DEFAULT_SECONDS = 25 * 60;

  let remaining = DEFAULT_SECONDS;
  let intervalId = null;
  let running = false;
  let lastTick = null;

  const timeEl = document.getElementById('time');
  const startBtn = document.getElementById('startBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const resetBtn = document.getElementById('resetBtn');

  function formatTime(sec) {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = Math.floor(sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  function render() {
    timeEl.textContent = formatTime(Math.max(0, Math.ceil(remaining)));
  }

  function tick() {
    const now = performance.now();
    const delta = (now - lastTick) / 1000;
    lastTick = now;
    remaining -= delta;
    if (remaining <= 0) {
      stop();
      remaining = 0;
      // TODO: notification / sound in later stages
    }
    render();
  }

  function start() {
    if (running) return;
    running = true;
    lastTick = performance.now();
    intervalId = setInterval(tick, 250);
    startBtn.disabled = true;
    pauseBtn.disabled = false;
  }

  function pause() {
    if (!running) return;
    running = false;
    clearInterval(intervalId);
    intervalId = null;
    startBtn.disabled = false;
    pauseBtn.disabled = true;
  }

  function stop() {
    pause();
  }

  function reset() {
    stop();
    remaining = DEFAULT_SECONDS;
    render();
    startBtn.disabled = false;
  }

  startBtn.addEventListener('click', start);
  pauseBtn.addEventListener('click', pause);
  resetBtn.addEventListener('click', reset);

  // initial render
  render();
})();
