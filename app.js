// app.js - Collega i pezzi: schermo, editor, Python, memoria e prove.

import { leggi, scrivi } from './memoria.js';
import { accendi, esegui } from './python.js';

const elemento = (id) => document.getElementById(id);
const installata = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const ora = (t) => new Date(t).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'medium' });

// ---------- Stato a schermo ----------
const stato = {
  Python: 'si avvia',
  'Uso senza rete': 'preparo i file',
  'Aperta da': installata ? 'schermata Home' : 'browser',
  Rete: '',
  Memoria: 'controllo',
  Browser: navigator.userAgent,
};
function mostraStato() {
  stato.Rete = navigator.onLine ? 'il sistema dice: presente' : 'il sistema dice: assente';
  elemento('stato').replaceChildren(...Object.entries(stato).flatMap(([nome, valore]) => {
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    dt.textContent = nome;
    dd.textContent = valore;
    return [dt, dd];
  }));
}
addEventListener('online', mostraStato);
addEventListener('offline', mostraStato);
mostraStato();

// ---------- Salvataggio del codice ----------
const ESEMPIO = 'nome = "palestra"\nfor lettera in nome:\n    print(lettera)\n';
const codice = elemento('codice');
let sveglia = 0;
let coda = Promise.resolve(); // le scritture avvengono una dopo l'altra, in ordine

function salva() {
  clearTimeout(sveglia);
  sveglia = 0;
  const testo = codice.value;
  coda = coda.then(() => scrivi('codice', { testo, quando: Date.now() })).then(
    () => { elemento('salvato').textContent = `Salvato: ${testo.length} caratteri, ${ora(Date.now())}`; },
    (e) => { elemento('salvato').textContent = `NON salvato: ${e?.message || e}`; },
  );
}

codice.addEventListener('input', () => {
  // iOS può inserire apici curvi e spazi speciali: Python accetta solo quelli normali.
  const pulito = codice.value.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\u00a0/g, ' ');
  if (pulito !== codice.value) {
    const cursore = codice.selectionStart;
    codice.value = pulito;
    codice.setSelectionRange(cursore, cursore);
  }
  elemento('salvato').textContent = 'Modificato, salvo fra poco.';
  clearTimeout(sveglia);
  sveglia = setTimeout(salva, 300);
});

const pulsanteRientro = elemento('rientro');
pulsanteRientro.addEventListener('pointerdown', (e) => e.preventDefault()); // la tastiera resta aperta
pulsanteRientro.addEventListener('click', () => {
  codice.focus();
  codice.setRangeText('    ', codice.selectionStart, codice.selectionEnd, 'end');
  codice.dispatchEvent(new Event('input'));
});

// ---------- Registro di aperture e chiusure ----------
// Ogni apertura è una riga. "fine" dice l'ultima cosa osservata prima che l'app sparisse:
// iOS non avvisa sempre quando chiude un'app, quindi si registra il passaggio in secondo piano.
let registro = [];
const questa = { inizio: Date.now(), installata, rete: navigator.onLine, daCache: false, pythonMs: null, rientri: 0, fine: 'in primo piano' };

function mostraRegistro() {
  const precedenti = registro.filter((a) => a !== questa);
  const improvvise = precedenti.filter((a) => a.fine === 'in primo piano').length;
  elemento('riassunto').textContent = `Aperture: ${registro.length}. Finite mentre era in primo piano (possibile chiusura improvvisa o ricarica): ${improvvise}.`;
  elemento('aperture').replaceChildren(...[...registro].reverse().slice(0, 10).map((a) => {
    const li = document.createElement('li');
    li.textContent = `${ora(a.inizio)}, ${a.installata ? 'da Home' : 'da browser'}, rete ${a.rete ? 'presente' : 'assente'}, ${a.daCache ? 'file dalla copia locale' : 'file dalla rete'}, Python ${a.pythonMs === null ? 'non ancora pronto' : a.pythonMs + ' ms'}, rientri ${a.rientri}, ${a === questa ? 'aperta adesso' : 'ultima volta vista ' + a.fine}`;
    return li;
  }));
}
function salvaRegistro() {
  registro = registro.slice(-100);
  coda = coda.then(() => scrivi('registro', registro)).catch(() => {});
  mostraRegistro();
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (sveglia) salva(); // c'era testo non ancora scritto
    questa.fine = 'in secondo piano';
  } else {
    questa.fine = 'in primo piano';
    questa.rientri++;
  }
  salvaRegistro();
});

// ---------- Python ----------
let occupato = false;
function pulsanti(attivi) {
  elemento('esegui').disabled = elemento('prova').disabled = !attivi;
}
function pythonCambia(p) {
  if (p.stato === 'pronto') {
    stato.Python = `${p.versione}, pronto in ${p.ms} ms`;
    if (questa.pythonMs === null) { questa.pythonMs = p.ms; salvaRegistro(); }
  } else {
    stato.Python = p.stato === 'avvio' ? 'si avvia' : `non parte: ${p.messaggio}`;
  }
  pulsanti(p.stato === 'pronto' && !occupato);
  mostraStato();
}
async function conPython(lavoro) {
  occupato = true;
  pulsanti(false);
  try { await lavoro(); } finally {
    occupato = false;
    pulsanti(stato.Python.includes('pronto'));
  }
}

elemento('esegui').addEventListener('click', () => conPython(async () => {
  salva();
  elemento('uscita').textContent = 'Eseguo.';
  const inizio = performance.now();
  const { uscita, errore } = await esegui(codice.value);
  const ms = Math.round(performance.now() - inizio);
  elemento('uscita').textContent = [uscita.trimEnd() || (errore ? '' : '(il programma non ha scritto nulla)'), errore, `[${ms} ms]`].filter(Boolean).join('\n');
}));

// ---------- Prova: Python è reale? ----------
function potenzaModulo(base, esponente, modulo) {
  let risultato = 1n;
  for (base %= modulo; esponente > 0n; esponente >>= 1n) {
    if (esponente & 1n) risultato = (risultato * base) % modulo;
    base = (base * base) % modulo;
  }
  return risultato;
}
let ultimaProva = 'mai eseguita';
elemento('prova').addEventListener('click', () => conPython(async () => {
  const lista = elemento('esitoProva');
  lista.replaceChildren();
  const esiti = [];
  const annota = (nome, ok) => {
    esiti.push(ok);
    const li = document.createElement('li');
    li.textContent = `${ok ? 'Riuscita' : 'FALLITA'}: ${nome}`;
    lista.append(li);
  };
  const [a, b, m] = [...crypto.getRandomValues(new Uint32Array(3))].map((n) => BigInt(n) + 2n);
  const calcolo = await esegui(`print(pow(${a}, ${b}, ${m}))`);
  annota(`${a} elevato a ${b}, resto della divisione per ${m}`, calcolo.uscita.trim() === String(potenzaModulo(a, b, m)));

  const interprete = await esegui('import sys\nprint(sys.implementation.name, sys.platform)');
  annota(`l'interprete si presenta come "${interprete.uscita.trim()}"`, interprete.uscita.trim() === 'cpython emscripten');

  const errore = await esegui('print("prima")\nprint(1 / 0)');
  annota('una divisione per zero ferma il programma alla riga 2', errore.uscita.trim() === 'prima' && /line 2[\s\S]*ZeroDivisionError/.test(errore.errore || ''));
  ultimaProva = `${esiti.filter(Boolean).length} su ${esiti.length}, ${ora(Date.now())}`;
}));

// ---------- Rapporto da copiare ----------
elemento('copia').addEventListener('click', async () => {
  const rapporto = JSON.stringify({ dispositivo: navigator.userAgent, stato, ultimaProva, caratteriNelCodice: codice.value.length, aperture: registro }, null, 2);
  try {
    await navigator.clipboard.writeText(rapporto);
    elemento('copiato').textContent = 'Copiato. Non contiene il tuo codice.';
  } catch {
    elemento('uscita').textContent = rapporto;
    elemento('copiato').textContent = "Copia non riuscita: il rapporto è nel riquadro dell'uscita.";
  }
});

// ---------- Uso senza rete ----------
async function preparaOffline() {
  if (!('serviceWorker' in navigator)) {
    stato['Uso senza rete'] = isSecureContext
      ? 'non disponibile: questo browser non offre i service worker (scheda privata, o pagina aperta dentro un\'altra app?)'
      : 'non disponibile: serve https oppure localhost';
    return mostraStato();
  }
  questa.daCache = Boolean(navigator.serviceWorker.controller);
  try {
    const registrazione = await navigator.serviceWorker.register('sw.js');
    const nuovo = registrazione.installing;
    nuovo?.addEventListener('statechange', () => {
      if (nuovo.state === 'redundant' && !registrazione.active) {
        stato['Uso senza rete'] = 'copia dei file non riuscita: ricarica con la rete attiva';
        mostraStato();
      }
    });
    await navigator.serviceWorker.ready;
    stato['Uso senza rete'] = 'pronto, tutti i file sono copiati';
  } catch (e) {
    // Senza rete la registrazione può fallire, ma la copia già presente continua a funzionare.
    stato['Uso senza rete'] = questa.daCache ? 'pronto, uso la copia locale' : `non pronto: ${e.message}`;
  }
  mostraStato();
}

// ---------- Avvio ----------
accendi(pythonCambia);
preparaOffline();

try {
  const salvato = await leggi('codice');
  codice.value = salvato?.testo ?? ESEMPIO;
  elemento('salvato').textContent = salvato
    ? `Recuperato: ${salvato.testo.length} caratteri, scritti ${ora(salvato.quando)}`
    : 'Nessun codice salvato: questo è un esempio.';
  registro = [...((await leggi('registro')) || []), questa];
  salvaRegistro();
  const protetta = (await navigator.storage?.persisted?.()) || (await navigator.storage?.persist?.());
  stato.Memoria = protetta ? 'protetta dalla pulizia automatica' : 'non protetta: il sistema potrebbe cancellarla';
} catch (e) {
  elemento('salvato').textContent = `Memoria non disponibile: ${e?.message || e}`;
  stato.Memoria = 'non disponibile';
}
mostraStato();
