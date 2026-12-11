/* Pagina principale */
let busy = false;

const cells = Array.from({ length: TombolaStorage.TOTAL }, (_, i) => {
  const li = document.createElement('li');
  li.textContent = i + 1;
  byId('board').appendChild(li);
  return li;
});

function render() {
  const { draws, status } = TombolaStorage.load();
  const used = new Set(draws.map((d) => d.number));
  const latest = draws.length ? draws[draws.length - 1].number : null;
  cells.forEach((li, i) => {
    li.classList.toggle('out', used.has(i + 1));
    li.classList.toggle('latest', latest === i + 1);
    li.setAttribute('aria-label', `${i + 1}${used.has(i + 1) ? ', estratto' : ''}`);
  });
  showStats(draws);
  byId('progress').value = draws.length;
  byId('progress-text').textContent = `${draws.length}/${TombolaStorage.TOTAL}`;
  byId('number').textContent = latest ?? '?';
  byId('draw').disabled = status === 'finished';
  byId('last').disabled = !latest;
  document.body.classList.toggle('finished', status === 'finished');
  byId('message').textContent =
    status === 'finished' ? '🎉 Partita finita: usciti tutti i 90 numeri. Buon Natale!'
    : latest ? `È uscito il ${latest}!` : 'Premi il pulsante per iniziare';
}

function animate(name) {
  const bauble = byId('bauble');
  bauble.classList.remove('reveal');
  void bauble.offsetWidth; // riavvia l'animazione
  bauble.classList.add(name);
}

function drawNumber() {
  if (busy || TombolaStorage.draw() === null) return render(); // già salvato qui
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return render();
  busy = true;
  ['draw', 'last', 'reset'].forEach((id) => { byId(id).disabled = true; });
  byId('message').textContent = 'Estrazione in corso…';
  animate('rolling');
  const roll = setInterval(() => {
    byId('number').textContent = 1 + Math.floor(Math.random() * 90); // solo effetto grafico
  }, 80);
  setTimeout(() => {
    clearInterval(roll);
    busy = false;
    byId('reset').disabled = false;
    byId('bauble').classList.remove('rolling');
    render();
    animate('reveal');
  }, 900);
}

byId('draw').addEventListener('click', drawNumber);
byId('last').addEventListener('click', () => {
  render();
  animate('reveal');
  byId('bauble').scrollIntoView({ block: 'center' });
});
byId('reset').addEventListener('click', () => {
  if (!confirm('Vuoi cancellare tutti i numeri estratti e iniziare una nuova partita?')) return;
  TombolaStorage.reset();
  render();
});
// Sincronizzazione con altre schede e con il tasto "indietro"
addEventListener('storage', () => { if (!busy) render(); });
addEventListener('pageshow', () => { if (!busy) render(); });
render();
