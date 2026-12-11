/* Storico delle estrazioni */
let shown = '';

function renderHistory() {
  const { draws } = TombolaStorage.load();
  showStats(draws);
  const signature = JSON.stringify(draws);
  if (signature === shown) return; // niente è cambiato
  shown = signature;
  byId('history').replaceChildren(...draws.map((d, i) => {
    const li = document.createElement('li');
    const ball = document.createElement('b');
    ball.textContent = d.number;
    const date = new Date(d.time);
    const time = isNaN(date) ? '' : ` alle ${date.toLocaleTimeString('it-IT')}`;
    li.append(ball, `${i + 1}°${time}`);
    li.classList.toggle('latest', i === draws.length - 1);
    return li;
  }));
  byId('updated').textContent = draws.length ? '' : 'Nessun numero estratto: torna alla tombola per iniziare.';
}

byId('refresh').addEventListener('click', () => {
  renderHistory();
  byId('updated').textContent = `Aggiornato alle ${new Date().toLocaleTimeString('it-IT')}`;
});
addEventListener('storage', renderHistory);
addEventListener('pageshow', renderHistory);
setInterval(renderHistory, 2000); // riserva se l'evento storage non arriva (file://)
renderHistory();
