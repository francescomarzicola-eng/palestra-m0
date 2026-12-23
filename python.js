// python.js - La pagina parla con Python attraverso questo file.
// Accende il worker, gli manda il codice e lo spegne se impiega troppo.

const TEMPO_MASSIMO = 10000; // millisecondi

let worker;
let inAttesa = null; // l'esecuzione in corso, una alla volta
let contatore = 0;
let avvisa = () => {};

export function accendi(quandoCambia = avvisa) {
  avvisa = quandoCambia;
  const inizio = performance.now();
  avvisa({ stato: 'avvio' });
  worker = new Worker('lavoratore.js', { type: 'module' });
  worker.onmessage = ({ data }) => {
    if (data.tipo === 'pronto') avvisa({ stato: 'pronto', versione: data.versione, ms: Math.round(performance.now() - inizio) });
    if (data.tipo === 'guasto') avvisa({ stato: 'guasto', messaggio: data.messaggio });
    if (data.tipo === 'esito' && inAttesa?.numero === data.numero) concludi(data);
  };
  worker.onerror = (e) => {
    avvisa({ stato: 'guasto', messaggio: e.message || 'il worker non parte' });
    if (inAttesa) concludi({ uscita: '', errore: 'Python si è interrotto.' });
  };
}

function concludi(esito) {
  clearTimeout(inAttesa.sveglia);
  const { risolvi } = inAttesa;
  inAttesa = null;
  risolvi(esito);
}

export function esegui(codice) {
  if (inAttesa) return Promise.reject(new Error("C'è già un programma in esecuzione."));
  return new Promise((risolvi) => {
    const numero = ++contatore;
    const sveglia = setTimeout(() => {
      worker.terminate();
      concludi({ uscita: '', errore: `Fermato dopo ${TEMPO_MASSIMO / 1000} secondi. Forse un ciclo non finisce mai.` });
      accendi();
    }, TEMPO_MASSIMO);
    inAttesa = { numero, risolvi, sveglia };
    worker.postMessage({ numero, codice });
  });
}
