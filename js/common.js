/* Funzioni condivise dalle due pagine */
const byId = (id) => document.getElementById(id);

function showStats(draws) {
  byId('stat-last').textContent = draws.length ? draws[draws.length - 1].number : '–';
  byId('stat-drawn').textContent = draws.length;
  byId('stat-left').textContent = TombolaStorage.TOTAL - draws.length;
  const message = TombolaStorage.getError();
  byId('warning').textContent = message;
  byId('warning').hidden = !message;
}

/* Neve su canvas */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = byId('snow');
  const ctx = canvas.getContext('2d');
  const flakes = Array.from({ length: 70 }, () => ({
    x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.5
  }));
  const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
  addEventListener('resize', resize);
  resize();
  (function fall() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    flakes.forEach((f) => {
      f.y = (f.y + f.r / 2500) % 1;
      ctx.beginPath();
      ctx.arc(f.x * canvas.width + Math.sin(f.y * 20) * 12, f.y * canvas.height, f.r, 0, 7);
      ctx.fill();
    });
    requestAnimationFrame(fall);
  })();
})();
