/* Unico punto di accesso a localStorage */
const TombolaStorage = (() => {
  const KEY = 'tombola_state';
  const TOTAL = 90;
  let memory = [];        // copia usata se lo storage non funziona
  let writeFailed = false;
  let error = '';

  const toState = (draws) => ({
    version: 1,
    status: draws.length === TOTAL ? 'finished' : draws.length ? 'playing' : 'new',
    draws                 // [{ number, time }] in ordine cronologico
  });

  // Scarta valori non validi e duplicati
  function sanitize(draws) {
    const seen = new Set();
    return draws.filter((d) => {
      const ok = d && Number.isInteger(d.number) && d.number >= 1 && d.number <= TOTAL && !seen.has(d.number);
      if (ok) seen.add(d.number);
      return ok;
    });
  }

  function load() {
    if (writeFailed) return toState(memory);
    try {
      const raw = localStorage.getItem(KEY);
      memory = raw ? sanitize(JSON.parse(raw).draws) : [];
      error = '';
    } catch (e) {
      error = 'Impossibile leggere la partita salvata (dati danneggiati o memoria del browser bloccata).';
    }
    return toState(memory);
  }

  function write(action) {
    try {
      action();
      writeFailed = false;
      error = '';
    } catch (e) {
      writeFailed = true;
      error = 'Salvataggio non riuscito: non chiudere né ricaricare la pagina.';
    }
  }

  // Rilegge lo stato prima di estrarre: nessun doppione, anche con più schede
  function draw() {
    const draws = load().draws.slice();
    const used = new Set(draws.map((d) => d.number));
    const available = [];
    for (let n = 1; n <= TOTAL; n++) if (!used.has(n)) available.push(n);
    if (!available.length) return null;
    const number = available[Math.floor(Math.random() * available.length)];
    draws.push({ number, time: new Date().toISOString() });
    memory = draws;
    write(() => localStorage.setItem(KEY, JSON.stringify(toState(draws))));
    return number;
  }

  function reset() {
    memory = [];
    write(() => localStorage.removeItem(KEY));
  }

  return { KEY, TOTAL, load, draw, reset, getError: () => error };
})();
