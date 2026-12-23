{
const esc = P.esc, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const vista = $('#vista');
let lasciando = [];
const testo = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
const ICONE = {
  oggi: '<path d="M4 6h16v14H4zM4 11h16M8 3v4M16 3v4"/>', percorsi: '<path d="M5 20V8l7-4 7 4v12M9 20v-6h6v6"/>',
  lab: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>', funzioni: '<path d="M4 5h16v14H4zM4 10h16M9 10v9"/>', diario: '<path d="M4 19V5M4 19h16M8 15v-4M12 15V7M16 15v-6"/>'};
const VOCI = [['oggi', 'Oggi'], ['percorsi', 'Percorsi'], ['lab', 'Laboratorio'], ['funzioni', 'Funzioni'], ['diario', 'Diario']];
$('#nav').innerHTML = VOCI.map(([k, n]) => `<a href="#${k}" data-v="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONE[k]}</svg><span>${n}</span></a>`).join('');
const STATI = {nuovo: 'Da iniziare', corso: 'In corso', superato: 'Superato, da confermare', compreso: 'Compreso'};
const FASI = [['guidato', 'Esercizio guidato'], ['autonomo', 'Da solo'], ['reverse', 'Reverse engineering'], ['indagine', 'Debugging Detective'], ['verifica', 'Prova finale']];
const TIPI = {codice: 'Scrivi', modifica: 'Modifica', bug: 'Trova il bug', uscita: "Prevedi l'uscita", cambio: 'Cosa cambia se', riga: 'Quale istruzione', errore: 'Perché dà errore', scelta: 'Ragiona', perche: 'Spiega con parole tue', missione: 'Missione', indagine: 'Indaga sul guasto'};
const COLORI = ['rossa', 'blu', 'gialla', 'verde', 'bianca'];
const arg = id => P.argomenti.find(t => t.id === id);
const area = a => P.argomenti.filter(t => t.area === a).sort((x, y) => x.ordine - y.ordine);
const minuti = s => s < 60 ? 'meno di 1 min' : s < 3600 ? Math.round(s / 60) + ' min' : `${Math.floor(s / 3600)} h ${Math.round(s % 3600 / 60)} min`;
const data = t => new Date(t).toLocaleDateString('it-IT', {day: 'numeric', month: 'short'});
const norma = s => s.replace(/\r/g, '').replace(/\s+$/, '').split('\n').map(r => r.trimEnd()).join('\n');

let offline = 'attesa';
P.mostraStato = () => {
  const py = {avvio: 'Python si prepara', pronto: 'Python pronto', guasto: 'Python non parte'}[P.pyStato] || '';
  const off = {attesa: "Preparo l'uso offline", ok: 'Offline pronto', no: 'Offline non disponibile'}[offline];
  $('#stato').innerHTML = `<span class="spia ${P.pyStato}">${py}</span><span class="spia ${P.salvataggio ? offline : 'errore'}">${P.salvataggio ? off : 'I progressi NON si salvano'}</span>`;
};

// ---------- Oggi ----------
// Gli argomenti come righe di un programma: numero, nome, barra che si riempie con gli esercizi riusciti.
function righe() {
  const p = P.progressi();
  return `<ol class="righe">${[...area('python'), ...area('linux')].map((t, i) => {
    const st = p.arg[t.id].stato, fatti = t.esercizi.filter(e => p.es[e.id]?.riuscite).length;
    return `<li><a href="#arg-${t.id}" class="${COLORI[i % 5]} ${st}"><span class="n">${i + 1}</span><b>${esc(t.titolo)}</b><span class="quanto">${fatti}/${t.esercizi.length}</span><span class="barra"><i style="width:${100 * fatti / t.esercizi.length}%"></i></span><small>${STATI[st]}</small></a></li>`;
  }).join('')}</ol>`;
}
function prossimo() {
  const p = P.progressi();
  const liberi = [...area('python'), ...area('linux')].filter(t => p.arg[t.id].aperto && !['superato', 'compreso'].includes(p.arg[t.id].stato));
  const t = liberi.sort((a, b) => (p.arg[b.id].stato === 'corso') - (p.arg[a.id].stato === 'corso'))[0];
  if (!t) return null;
  if (!p.arg[t.id].letto) return {t, href: '#teoria-' + t.id, che: 'Spiegazione ed esempio'};
  const e = FASI.flatMap(([f]) => t.esercizi.filter(e => e.fase === f)).find(e => !p.es[e.id]?.riuscite);
  return e ? {t, href: '#es-' + e.id, che: `${TIPI[e.tipo]}: ${e.titolo}`} : {t, href: '#arg-' + t.id, che: 'Rifai una prova finale senza indizi'};
}
function oggi() {
  const p = P.progressi(), n = prossimo(), r = p.ripassi, c = Object.values(p.arg).filter(a => a.stato === 'compreso').length;
  const prove = Object.values(p.es).reduce((a, x) => a + x.prove, 0), copia = P.prendi('ultima-copia') || 0;
  const ricorda = prove >= 10 && Date.now() - copia > 7 * 864e5;
  vista.innerHTML = `<section class="pedana"><h1>${c ? `${c} ${c === 1 ? 'argomento compreso' : 'argomenti compresi'}` : Object.values(p.arg).some(a => a.stato === 'superato') ? 'Da confermare nei ripassi' : 'Si parte dalla riga 1'}</h1>
    <p>${c ? 'Compreso vuol dire che lo ricordavi ancora nei ripassi, giorni dopo.' : 'Un argomento è compreso quando lo superi e poi lo ricordi ancora nei ripassi.'}</p>${n ? `<p class="prossimo"><b>Prossimo passo:</b> ${esc(n.t.titolo)}, ${esc(n.che)}</p><a class="tasto primo" href="${n.href}">Continua</a>` : '<p>Hai superato tutti gli argomenti di questa tappa. Torna per i ripassi.</p>'}${righe()}</section>
  <div class="due">
  <section><h2>Da ripassare</h2>${r.length ? `<p><b class="grande">${r.length}</b> ${r.length === 1 ? 'esercizio rischia' : 'esercizi rischiano'} di essere dimenticat${r.length === 1 ? 'o' : 'i'}. Prima quelli che avevi sbagliato sentendoti sicuro.</p><a class="tasto" href="#es-${r[0]}">Ripassa ora</a>` : '<p>Niente in scadenza. I ripassi arrivano da soli dopo 1, 3, 7, 16, 35 e 80 giorni, se continui a rispondere bene.</p>'}</section></div>${ricorda ? `<p class="avviso">${copia ? 'È passata più di una settimana dall\'ultima copia dei tuoi progressi.' : 'I tuoi progressi esistono solo su questo dispositivo.'} <a href="#diario">Salva una copia</a></p>` : ''}`;
}

// ---------- Percorsi ----------
function percorsi() {
  const p = P.progressi();
  const riga = (t, i) => { const a = p.arg[t.id];
    return `<li class="${a.aperto ? '' : 'chiuso'}"><a href="#arg-${t.id}"><span class="disco ${COLORI[i % 5]} ${a.stato}"></span><span><b>${esc(t.titolo)}</b><small>${esc(t.sommario)}</small></span><span class="esito">${a.aperto ? `${STATI[a.stato]}<br>${a.fatti} di ${t.esercizi.length}` : 'Prima: ' + esc(t.richiede.map(r => arg(r)?.titolo).join(', '))}</span></a></li>`; };
  vista.innerHTML = `<h1>Percorsi</h1><p>Il passo successivo si apre quando superi una prova finale e un reverse engineering al primo colpo, senza indizi.</p>
  <section><h2>Python</h2><ul class="lista">${area('python').map(riga).join('')}</ul></section>${area('linux').length ? `<section><h2>Linux</h2><ul class="lista">${area('linux').map(riga).join('')}</ul></section>` : ''}
  <section class="dopo"><h2>Nelle prossime tappe</h2><p>Python intermedio e reti neurali. Non sono ancora qui. Sicurezza ed elettronica hanno un'app loro: Root e Circuito.</p></section>`;
}
function argomento(id) {
  const t = arg(id); if (!t) return percorsi();
  const p = P.progressi(), a = p.arg[id];
  const si = (ok, x) => `<li class="${ok ? 'si' : 'no'}">${x}</li>`;
  vista.innerHTML = `<a class="indietro" href="#percorsi">Percorsi</a><h1>${esc(t.titolo)}</h1><p>${esc(t.sommario)}</p>
  ${a.aperto ? '' : `<p class="avviso">Prima supera ${esc(t.richiede.map(r => arg(r)?.titolo).join(', '))}. Puoi leggere, ma gli esercizi si aprono dopo.</p>`}
  <div class="due"><section><h2>Lezione</h2><a class="tasto primo" href="#teoria-${id}">${a.letto ? 'Rileggi' : 'Inizia'}: spiegazione ed esempio</a>
  ${FASI.map(([f, n]) => { const l = t.esercizi.filter(e => e.fase === f); return l.length ? `<h3>${n}</h3><ul class="lista stretta">${l.map(e => { const s = p.es[e.id];
    return `<li class="${a.aperto ? '' : 'chiuso'}"><a ${a.aperto ? `href="#es-${e.id}"` : 'aria-disabled="true"'}><span class="punto ${s?.riuscite ? 'ok' : s?.prove ? 'ko' : ''}"></span><span><b>${esc(e.titolo)}</b><small>${TIPI[e.tipo]}, livello ${e.livello}</small></span><span class="esito">${s?.riuscite ? 'riuscito' : s?.prove ? 'da rivedere' : ''}</span></a></li>`; }).join('')}</ul>` : ''; }).join('')}</section>
  <section class="riquadro"><h2>${STATI[a.stato]}</h2><ul class="segni">${si(a.verifica, 'Una prova finale riuscita al primo colpo, senza indizi')}${si(a.reverse, 'Un reverse engineering riuscito al primo colpo, senza indizi')}${si(a.compreso, a.superato && !a.compreso ? `Un altro esercizio riuscito dal ${data(a.superato + 3 * 864e5)} in poi, per dimostrare che lo ricordi` : 'Un altro esercizio riuscito dopo almeno 3 giorni')}</ul>
  <h3>Cosa scopri qui</h3><p>${t.scoperte.map(s => `<code>${esc(s.nome)}</code>`).join(' ')}</p></section></div>`;
}
function teoria(id) {
  const t = arg(id); if (!t) return percorsi();
  const da = Date.now(), py = t.area === 'python';
  const cod = x => py ? P.colora(x) : esc(x);
  vista.innerHTML = `<a class="indietro" href="#arg-${id}">${esc(t.titolo)}</a><article class="leggi"><h1>${esc(t.titolo)}</h1>
  ${t.teoria.map(b => b.t === 'titolo' ? `<h2>${testo(b.x)}</h2>` : b.t === 'codice' ? `<pre class="cod">${cod(b.x)}</pre>${b.esce ? `<pre class="esce" aria-label="Uscita">${esc(b.esce)}</pre>` : ''}` : b.t === 'nota' ? `<p class="avviso">${testo(b.x)}</p>` : `<p>${testo(b.x)}</p>`).join('')}
  <h2>Un esempio, riga per riga</h2><pre class="cod numerato">${t.esempio.codice.split('\n').map((r, i) => `<span data-r="${i + 1}">${cod(r) || ' '}</span>`).join('')}</pre>
  <ol class="passi">${t.esempio.passi.map(s => `<li><button type="button" data-r="${s.riga}"><b>Riga ${s.riga}</b> ${testo(s.x)}</button></li>`).join('')}</ol>
  ${py ? '' : '<h2>Provali qui</h2><p>Stesse cartelle dell\'esempio. Non puoi rompere niente.</p><div id="term"></div>'}${py ? '<button class="tasto" id="guarda" type="button">Guarda l\'esecuzione passo per passo</button><div id="film"></div>' : ''}
  <button class="tasto primo" id="letto" type="button">Ho letto, passo agli esercizi</button></article>`;
  if (!py) terminale($('#term'), new P.Terminale(structuredClone(t.esempio.mondo || {})));
  vista.onclick = async e => {
    const r = e.target.closest('.passi button')?.dataset.r;
    if (r) $$('.numerato span').forEach(s => s.classList.toggle('qui', s.dataset.r === r));
    if (e.target.id === 'guarda') film($('#film'), t.esempio.codice, t.esempio.ingressi);
    if (e.target.id === 'letto') {
      P.evento({k: 'letto', arg: id, sec: Math.min(900, Math.round((Date.now() - da) / 1000))});
      const a = P.progressi().arg[id], p = P.progressi();
      const es = a.aperto && FASI.flatMap(([f]) => t.esercizi.filter(e => e.fase === f)).find(e => !p.es[e.id]?.riuscite);
      location.hash = es ? '#es-' + es.id : '#arg-' + id;
    }
  };
}

// ---------- Esecuzione passo per passo ----------
// Il risultato vero di un programma: Python lo esegue Python, le righe di Linux il terminale simulato.
const calcola = async (t, e, src) => { if (t.area === 'python') return P.python({azione: 'esegui', src, traccia: true}); const m = new P.Terminale(structuredClone(e.mondo || {})); return {out: src.split('\n').map(r => m.esegui(r).uscita).join('')}; };
async function film(nodo, src, ingressi = []) {
  nodo.innerHTML = '<p>Eseguo.</p>';
  let r; try { r = await P.python({azione: 'esegui', src, ingressi, traccia: true}); } catch (e) { nodo.innerHTML = guasto(e); return; }
  if (!r.passi.length) { nodo.innerHTML = r.err ? erroreHtml(r.err) : '<p>Non c\'è nulla da eseguire.</p>'; return; }
  let i = 0; const n = r.passi.length;
  const mostra = () => {
    const s = r.passi[i], fine = i === n;
    const vars = s ? Object.entries(s.vars) : [];
    nodo.innerHTML = `<div class="film"><pre class="cod numerato">${src.split('\n').map((x, k) => `<span class="${s?.riga === k + 1 ? 'qui' : r.err && fine && r.err.riga === k + 1 ? 'male' : ''}" data-r="${k + 1}">${P.colora(x) || ' '}</span>`).join('')}</pre>
    <div class="comandi"><button type="button" class="tasto" data-f="-1" ${i ? '' : 'disabled'}>Indietro</button><button type="button" class="tasto primo" data-f="1" ${fine ? 'disabled' : ''}>Avanti</button><span>${fine ? 'Fine del programma' : `Passo ${i + 1} di ${n}: sta per eseguire la riga ${s.riga}`}</span></div>
    ${s ? `<p><b>In memoria${s.dove !== '<module>' ? ' dentro ' + esc(s.dove) : ''}:</b> ${vars.length ? vars.map(([k, v]) => `<code>${esc(k)} = ${esc(v)}</code>`).join(' ') : 'ancora nulla'}</p>` : ''}
    <pre class="esce">${esc(fine ? r.out : r.out.slice(0, s.out)) || ' '}</pre>${fine && r.err ? erroreHtml(r.err) : ''}</div>`;
    $$('[data-f]', nodo).forEach(b => b.onclick = e => { e.stopPropagation(); const v = b.dataset.f; i += +v; mostra(); (($(`[data-f="${v}"]:not(:disabled)`, nodo)) || $('[data-f]:not(:disabled)', nodo))?.focus({preventScroll: true}); });
  };
  mostra();
}
const ERRORI = {
  SyntaxError: 'Python non riesce a leggere la frase: la grammatica della riga non torna. Guarda parentesi, apici e due punti, anche nella riga prima.',
  IndentationError: 'Il rientro non torna. Gli spazi a inizio riga dicono a Python quali istruzioni stanno insieme.',
  NameError: 'Usi un nome che Python non conosce in quel momento. Forse è scritto diverso, oppure nasce più avanti.',
  TypeError: "Un'operazione riceve un tipo di dato che non può usare. Chiediti di che tipo è ogni valore di quella riga.",
  ValueError: 'Il tipo va bene ma il contenuto no, come chiedere un numero a un testo che non lo è.',
  ZeroDivisionError: 'Il divisore vale zero in quel momento. Da dove arriva quel valore?',
  IndexError: 'Chiedi una posizione che non esiste. Ricorda da che numero si inizia a contare.',
  UnboundLocalError: 'Dentro la funzione usi una variabile prima di averle dato un valore lì dentro.',
  EOFError: 'Il programma chiede un dato con input(), ma non trova altre risposte.', RecursionError: 'Una funzione continua a richiamare se stessa senza fermarsi.',
  AttributeError: 'Quel valore non possiede il metodo che gli chiedi.', KeyError: 'Quella chiave non c\'è.', ModuleNotFoundError: 'Quel modulo non è disponibile.', ImportError: 'Il modulo c\'è, ma non contiene quel nome. Se è una tua funzione, controlla di averla salvata.'};
const erroreHtml = e => `<div class="errore"><b>${esc(e.tipo)}${e.riga ? ` alla riga ${e.riga}` : ''}</b><code>${esc(e.msg)}</code><p>${esc(ERRORI[e.tipo] || 'Leggi il messaggio: dice cosa Python ha trovato di inatteso.')}</p></div>`;
const guasto = e => `<div class="errore"><b>${e.tempo ? 'Tempo scaduto' : e.fermato ? 'Fermato' : 'Python non risponde'}</b><p>${e.tempo ? "Il programma non finiva più e l'ho fermato. C'è un ciclo la cui condizione non diventa mai falsa?" : e.fermato ? 'Hai interrotto il programma.' : "Non sono riuscito ad avviare Python. Se è la prima apertura serve la connessione; poi riprova."}</p></div>`;

// ---------- Mentore ----------
// L'app non chiama nessun servizio: prepara un testo da incollare dove vuoi, con la regola di non dare la soluzione.
const REGOLE = 'Fammi da mentore: sto imparando a programmare e voglio capire, non copiare. Non darmi la soluzione e non scrivere codice che risolve l\'esercizio, nemmeno in parte. Dammi UN solo indizio, oppure fammi UNA domanda sul punto in cui sbaglio.';
const mentoreHtml = () => `<details class="mentore"><summary>Chiedi a un mentore</summary><p>Prepara un testo con consegna e tuo lavoro, da incollare a Claude o a una persona. Vale come indizio usato.</p><label>Dove ti sei bloccato?<textarea id="dom" rows="2"></textarea></label><button type="button" class="tasto" data-m>Copia la domanda</button><p class="risposta" role="status"></p></details>`;

// ---------- Esercizi ----------
const sost = (s, v) => Object.entries(v || {}).reduce((a, [k, x]) => a.replaceAll(`{{${k}}}`, x), s || '');
function esercizio(id) {
  const x = P.esercizio(id); if (!x) return percorsi();
  const {t, e} = x, pr = P.progressi(), passato = pr.es[id];
  if (!pr.arg[t.id].aperto) return argomento(t.id);
  const ripasso = pr.ripassi.includes(id);
  const v = e.varianti?.length ? e.varianti[(passato?.prove || 0) % e.varianti.length] : null;
  const codice = sost(e.codice, v), S = {ind: 0, da: Date.now(), prima: true, fid: 0, chiuso: false, sol: false};
  const ind = e.tipo === 'indagine', scrive = ['codice', 'modifica', 'bug', 'indagine'].includes(e.tipo), miss = e.tipo === 'missione';
  const chiaveBozza = 'boz:' + id; let ed, term;
  const nuovo = e.cambia && sost(e.cambia.con, v);
  vista.innerHTML = `<a class="indietro" href="#arg-${t.id}">${esc(t.titolo)}</a>
  <div class="esercizio ${scrive || miss ? 'largo' : ''}"><div class="consegna"><p class="tipo">${TIPI[e.tipo]}, livello ${e.livello}${ripasso ? ', ripasso' : ''}</p><h1>${esc(e.titolo)}</h1><p>${testo(sost(e.chiede, v))}</p>
  ${codice && !scrive ? `<pre class="cod numerato ${e.tipo === 'riga' ? 'tocca' : ''}">${codice.split('\n').map((r, i) => e.tipo === 'riga' ? `<button type="button" data-r="${i + 1}">${P.colora(r) || ' '}</button>` : `<span data-r="${i + 1}" class="${e.cambia?.riga === i + 1 ? 'qui' : ''}">${t.area === 'python' ? P.colora(r) || ' ' : esc(r) || ' '}</span>`).join('')}</pre>` : ''}
  ${e.cambia ? `<p>La riga ${e.cambia.riga} diventa:</p><pre class="cod">${t.area === 'python' ? P.colora(nuovo) : esc(nuovo)}</pre>` : ''}
  ${miss ? `<ul class="segni" id="obiettivi"></ul>` : ''}</div>
  <div class="lavoro">${ind ? '<div id="caso"></div>' : ''}${scrive ? `<div id="cura" ${ind ? 'hidden' : ''}>${ind ? '<h2>3. Correggi</h2>' : ''}<div id="ed"></div><details class="ingressi"><summary>Risposte per input()</summary><label>Una per riga<textarea id="ingr" rows="2"></textarea></label></details>
    <div class="comandi"><button type="button" class="tasto" id="esegui">Esegui</button><button type="button" class="tasto primo" id="verifica">Verifica</button><button type="button" class="tasto liscio" id="passo">Passo per passo</button><button type="button" class="tasto liscio" id="ferma" hidden>Ferma</button></div></div>`
  : miss ? `<div id="term"></div><div class="comandi"><button type="button" class="tasto liscio" id="daccapo">Ricomincia la missione</button></div>`
  : `${['uscita', 'cambio'].includes(e.tipo) ? `<label class="campo">Cosa appare a schermo?<textarea id="risp" rows="4" class="mono" spellcheck="false" autocapitalize="off" autocorrect="off"></textarea></label>` : ''}
    ${e.scelte ? `<div class="scelte" role="radiogroup" aria-label="Risposte">${e.scelte.map((s, i) => `<label><input type="radio" name="sc" value="${i}"><span>${testo(s)}</span></label>`).join('')}</div>` : ''}
    ${e.tipo === 'riga' ? '<p id="scelta">Tocca la riga nel programma.</p>' : ''}
    ${e.tipo === 'perche' ? '<label class="campo">La tua spiegazione<textarea id="risp" rows="6"></textarea></label>' : `<fieldset class="fid"><legend>Quanto sei sicuro?</legend>${['Tiro a indovinare', 'Abbastanza', 'Sicuro'].map((s, i) => `<label><input type="radio" name="fid" value="${i + 1}"><span>${s}</span></label>`).join('')}</fieldset>`}
    <div class="comandi"><button type="button" class="tasto primo" id="rispondi">${e.tipo === 'perche' ? 'Confronta con i criteri' : 'Rispondi'}</button></div>`}
  <div id="esito" aria-live="polite"></div>
  <div class="aiuti"><div id="indizi"></div><button type="button" class="tasto liscio" id="indizio">Un indizio</button><button type="button" class="tasto liscio" id="soluzione">${scrive || miss ? 'Soluzione' : 'Mostra la risposta'}</button><span id="conferma"></span></div>
  ${mentoreHtml()}</div></div>`;
  const esito = $('#esito');
  const secondi = () => { const s = Math.min(900, Math.round((Date.now() - S.da) / 1000)); S.da = Date.now(); return s; };
  const segna = (ok, err) => { P.evento({k: 'prova', es: id, ok, ind: S.ind, fid: S.fid || undefined, prima: S.prima && !S.sol, err: err || undefined, sec: secondi()}); S.prima = false; if (ok) S.chiuso = true; };
  const avanti = () => {
    const p = P.progressi(), r = p.ripassi.filter(i => i !== id);
    const l = FASI.flatMap(([f]) => t.esercizi.filter(e => e.fase === f)), k = l.findIndex(e => e.id === id);
    const n = ripasso && r.length ? r[0] : [...l.slice(k + 1), ...l.slice(0, k)].find(e => !p.es[e.id]?.riuscite)?.id;
    return `<div class="comandi">${n ? `<a class="tasto primo" href="#es-${n}">${ripasso && r.length ? 'Prossimo ripasso' : 'Prossimo esercizio'}</a>` : ''}<a class="tasto" href="#arg-${t.id}">Torna all'argomento</a></div>`;
  };
  const spiega = () => `${e.spiega ? `<p>${testo(sost(e.spiega, v))}</p>` : ''}`;
  const passoPasso = () => codice && t.area === 'python' ? '<button type="button" class="tasto" id="vedi">Guarda l\'esecuzione passo per passo</button><div id="film"></div>' : '';
  const srcFinale = () => e.cambia ? codice.split('\n').map((r, i) => i === e.cambia.riga - 1 ? nuovo : r).join('\n') : codice;
  const legaVedi = () => { const b = $('#vedi'); if (b) b.onclick = () => film($('#film'), srcFinale()); };
  const riuscito = extra => { esito.innerHTML = `<div class="bene"><h2>Giusto</h2>${S.ind || S.sol ? '<p>Riuscito con un aiuto: tornerà presto nei ripassi, per provarlo da solo.</p>' : ''}${spiega()}${extra || ''}${passoPasso()}${avanti()}</div>`; legaVedi(); };
  const usati = async nomi => { const p = P.progressi(), nuovi = nomi.filter(n => !p.scoperte[n] && P.argomenti.some(t => t.scoperte.some(s => s.nome === n))); if (nuovi.length) P.evento({k: 'uso', nomi: nuovi}); };

  // indizi e soluzione, sempre su richiesta
  $('#indizio').onclick = () => {
    if (S.ind >= e.indizi.length) return;
    $('#indizi').insertAdjacentHTML('beforeend', `<p class="avviso"><b>Indizio ${S.ind + 1} di ${e.indizi.length}.</b> ${testo(sost(e.indizi[S.ind], v))}</p>`);
    if (++S.ind >= e.indizi.length) $('#indizio').disabled = true;
  };
  $('#soluzione').onclick = () => {
    $('#conferma').innerHTML = `Sicuro? Questo esercizio non varrà come prova per una settimana. <button type="button" class="tasto" id="sisol">Mostrala</button> <button type="button" class="tasto liscio" id="nosol">Ci riprovo</button>`;
    $('#nosol').onclick = () => { $('#conferma').textContent = ''; $('#soluzione').focus(); };
    $('#sisol').onclick = async () => {
      S.sol = true; $('#conferma').textContent = ''; P.evento({k: 'soluzione', es: id, sec: secondi()});
      let h;
      if (scrive) h = `<pre class="cod">${P.colora(ind ? e.sano : e.soluzione)}</pre>`;
      else if (miss) h = `<pre class="cod">${esc(e.soluzione.join('\n'))}</pre>`;
      else if (e.scelte) h = `<p><b>${testo(e.scelte[e.giusta])}</b></p>`;
      else if (e.tipo === 'perche') h = `<p>${testo(e.modello)}</p>`;
      else try { const r = await calcola(t, e, srcFinale()); h = e.tipo === 'riga' ? `<p><b>Riga ${r.righe[e.passo - 1]}</b></p>` : `<pre class="esce">${esc(r.out)}</pre>`; } catch (er) { h = guasto(er); }
      esito.innerHTML = `<div class="bene"><h2>${scrive || miss ? 'Una soluzione possibile' : 'La risposta'}</h2>${h}${(e.note || []).length ? `<ol class="passi">${e.note.map(n => `<li>${testo(n)}</li>`).join('')}</ol>` : ''}${spiega()}${passoPasso()}${avanti()}</div>`; legaVedi();
    };
  };
  const m = $('.mentore', vista);
  $('[data-m]', m).onclick = async () => {
    const lavoro = scrive ? ed.valore : miss ? term.t.storia.slice(-15) : $('#risp')?.value || $('input[name=sc]:checked')?.parentNode.textContent || '';
    S.ind++;
    const t = `${REGOLE}\n\nEsercizio: ${e.titolo}\n${sost(e.chiede, v)}${codice ? `\n\nProgramma:\n${codice}` : ''}\n\nIl mio lavoro:\n${lavoro || '(ancora niente)'}\n\nDove mi blocco: ${$('#dom').value || '(non lo so)'}`;
    try { await navigator.clipboard.writeText(t); $('.risposta', m).textContent = 'Copiata. Incollala dove vuoi.'; } catch { $('.risposta', m).textContent = t; }
  };

  if (scrive) {
    const salvaBozza = ritarda(c => P.metti(chiaveBozza, c), 700);
    ed = P.editor($('#ed'), (ripasso ? null : P.prendi(chiaveBozza)) ?? (ind ? e.codice : e.parte) ?? '', salvaBozza);
    const ingr = () => { const s = $('#ingr').value; return s ? s.split('\n') : []; };
    if (/input\(/.test(ind ? e.sano : e.soluzione)) $('.ingressi').open = true;
    if (ind) indaga(e, S, () => { $('#cura').hidden = false; ed.segna(0); });
    const occupa = si => { ['esegui', 'verifica', 'passo'].forEach(i => $('#' + i) && ($('#' + i).disabled = si)); $('#ferma') && ($('#ferma').hidden = !si); };
    $('#ferma').onclick = () => P.pyFerma();
    $('#esegui').onclick = async () => {
      occupa(true); esito.innerHTML = '<p>Eseguo.</p>';
      try { const r = await P.python({azione: 'esegui', src: ed.valore, ingressi: ingr()}); usati(r.usati); if (r.err) ed.segna(r.err.riga);
        esito.innerHTML = `<h2>A schermo</h2><pre class="esce">${esc(r.schermo) || '(niente: nessun print è stato eseguito)'}</pre>${r.err ? erroreHtml(r.err) : ''}`;
      } catch (er) { esito.innerHTML = guasto(er); } occupa(false);
    };
    $('#passo').onclick = () => { esito.innerHTML = '<div id="film"></div>'; film($('#film'), ed.valore, ingr()); };
    $('#verifica').onclick = async () => {
      occupa(true); esito.innerHTML = '<p>Provo il tuo codice.</p>';
      try {
        const r = await P.python({azione: 'verifica', src: ed.valore, prove: e.prove});
        const ok = r.esiti.every(x => x.ok), primo = r.esiti.find(x => x.err)?.err; usati(r.usati);
        if (primo) ed.segna(primo.riga);
        segna(ok, primo?.tipo);
        const lista = `<ul class="segni">${r.esiti.map(x => `<li class="${x.ok ? 'si' : 'no'}"><b>${testo(x.nome)}</b>${x.ok ? '' : `<br>${testo(x.msg)}`}</li>`).join('')}</ul>`;
        if (ok) { riuscito(lista + (ind ? `<h3>Il tuo ragionamento a confronto</h3><p><b>Avevi indicato la riga ${S.riga}.</b> ${S.riga === e.riga ? 'Era quella giusta.' : `Il difetto era alla riga ${e.riga}.`}</p><p><b>La tua ipotesi:</b> ${esc(S.ipotesi)}</p><p><b>La causa:</b> ${testo(e.causa)}</p>` : salvaHtml(r.funzioni))); if (!ind) legaSalva(r.funzioni); }
        else esito.innerHTML = `<div class="male"><h2>${r.esiti.filter(x => x.ok).length} prove superate su ${r.esiti.length}</h2>${lista}${primo ? erroreHtml(primo) : ''}</div>`;
      } catch (er) { if (er.tempo) segna(false, 'Ciclo infinito'); esito.innerHTML = guasto(er); } occupa(false);
    };
  } else if (miss) {
    const parti = () => {
      const t0 = new P.Terminale(JSON.parse(JSON.stringify(e.mondo)));
      const segni = () => { const f = e.obiettivi.map(o => { try { return !!o.fatto(t0); } catch { return false; } }); $('#obiettivi').innerHTML = e.obiettivi.map((o, i) => `<li class="${f[i] ? 'si' : 'no'}">${testo(o.x)}</li>`).join(''); return f.every(Boolean); };
      term = terminale($('#term'), t0, () => { usati(Object.keys(P.manuale).filter(n => t0.storia.at(-1)?.stato === 0 && new RegExp(`(^|[|;&(]\\s*|sudo\\s+)${n}(\\s|$)`).test(t0.storia.at(-1).riga))); if (segni() && !S.chiuso) { segna(true); riuscito(); esito.scrollIntoView({block: 'nearest'}); } });
      segni();
    };
    parti();
    $('#daccapo').onclick = () => { if (!S.chiuso && term.t.storia.length) segna(false); S.chiuso = false; esito.innerHTML = ''; parti(); };
  } else {
    let riga = 0;
    if (e.tipo === 'riga') $('.tocca').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; riga = +b.dataset.r; $$('.tocca button').forEach(x => x.classList.toggle('qui', x === b)); $('#scelta').textContent = `Hai scelto la riga ${riga}.`; };
    const manca = x => { esito.innerHTML = `<p class="avviso">${x}</p>`; };
    $('#rispondi').onclick = async () => {
      if (e.tipo === 'perche') {
        const r = $('#risp').value.trim();
        if (r.length < 25) return manca('Scrivi almeno una frase completa: è spiegando che ti accorgi di cosa non è chiaro.');
        esito.innerHTML = `<div class="bene"><h2>Quali punti hai toccato davvero?</h2><div class="scelte">${e.criteri.map((c, i) => `<label><input type="checkbox" value="${i}"><span>${testo(c)}</span></label>`).join('')}</div>
          <div class="comandi"><button type="button" class="tasto primo" id="fatto">Conferma</button></div><details class="modello"><summary>Leggi una risposta esemplare</summary><p>${testo(e.modello)}</p></details></div>`;
        $('#fatto').onclick = () => { const n = $$('#esito input:checked').length, ok = n / e.criteri.length >= .66; segna(ok); 
          if (ok) riuscito(`<p>${n} punti su ${e.criteri.length}.</p><p>${testo(e.modello)}</p>`); else esito.innerHTML = `<div class="male"><h2>${n} punti su ${e.criteri.length}</h2><p>Bene essere onesti: tornerà domani nei ripassi. Confronta la tua risposta con questa.</p><p>${testo(e.modello)}</p>${avanti()}</div>`; };
        return;
      }
      S.fid = +($('input[name=fid]:checked')?.value || 0);
      let ok, atteso, dato;
      if (e.scelte) { const c = $('input[name=sc]:checked'); if (!c) return manca('Scegli una risposta.'); if (!S.fid) return manca('Prima dimmi quanto sei sicuro: serve a scoprire le cose che credi di sapere.'); ok = +c.value === e.giusta; }
      else {
        if (e.tipo === 'riga' ? !riga : !$('#risp').value.trim()) return manca('Prima fai la tua previsione.');
        if (!S.fid) return manca('Prima dimmi quanto sei sicuro: serve a scoprire le cose che credi di sapere.');
        $('#rispondi').disabled = true;
        try { const r = await calcola(t, e, srcFinale());
          if (e.tipo === 'riga') ok = r.righe[e.passo - 1] === riga; else { atteso = norma(r.out); dato = norma($('#risp').value); ok = t.area === 'linux' ? atteso.replace(/[ \t]+/g, ' ') === dato.replace(/[ \t]+/g, ' ') : atteso === dato; }
        } catch (er) { esito.innerHTML = guasto(er); return; } finally { const b = $('#rispondi'); if (b) b.disabled = false; }
      }
      segna(ok, ok ? '' : TIPI[e.tipo]);
      if (ok) return riuscito();
      const dove = atteso !== undefined ? (() => { const a = atteso.split('\n'), d = dato.split('\n'), k = a.findIndex((r, i) => r !== d[i]);
        return k < 0 ? 'Hai previsto più righe di quelle che appaiono.' : a.join('').replace(/\s/g, '') === d.join('').replace(/\s/g, '') ? 'I caratteri sono giusti, ma spazi o righe a capo no.' : `La prima differenza è nella riga ${k + 1} dell'uscita.`; })() : '';
      esito.innerHTML = `<div class="male"><h2>Non è così</h2><p>${dove} ${S.fid === 3 ? 'Eri sicuro, quindi questo errore vale oro: c\'è un\'idea da correggere.' : ''}</p><p>Rileggi una riga alla volta tenendo il conto dei valori, poi riprova. Puoi chiedere un indizio.</p></div>`;
    };
  }
}
// ---------- Debugging Detective: ipotesi, test, correzione ----------
function indaga(e, S, apri) {
  const n = $('#caso'), chiama = e.prova.modo === 'chiamata';
  n.innerHTML = `<h2>1. Formula un'ipotesi</h2><p id="sosp">Tocca la riga che sospetti.</p><pre class="cod numerato tocca">${e.codice.split('\n').map((r, i) => `<button type="button" data-r="${i + 1}">${P.colora(r) || ' '}</button>`).join('')}</pre>
    <label class="campo">Che cosa pensi che vada storto, e perché?<textarea id="ipo" rows="3"></textarea></label><div class="comandi"><button type="button" class="tasto primo" id="fissa">Fissa l'ipotesi</button></div><p id="msgIpo" role="status"></p>
    <div id="test" hidden><h2>2. Progetta un test</h2><p>Deve <b>fallire sul programma guasto</b> e passare su quello corretto. Usa un caso diverso da quelli del reclamo.</p>
    ${chiama ? '<label class="campo">Chiamata, scritta come in Python<input id="dato" class="mono" autocapitalize="off" autocorrect="off" spellcheck="false"></label><label class="campo">Valore che dovrebbe restituire<input id="atteso" class="mono" autocapitalize="off" autocorrect="off" spellcheck="false"></label>' : '<label class="campo">Risposte da dare al programma, una per riga<textarea id="dato" rows="2" class="mono" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea></label><label class="campo">Che cosa dovrebbe apparire<textarea id="atteso" rows="2" class="mono" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea></label>'}
    <div class="comandi"><button type="button" class="tasto primo" id="provaTest">Prova il test</button></div><div id="msgTest" role="status"></div></div>`;
  let riga = 0;
  $('.tocca', n).onclick = ev => { const b = ev.target.closest('button'); if (!b || S.ipotesi) return; riga = +b.dataset.r; $$('.tocca button', n).forEach(x => x.classList.toggle('qui', x === b)); $('#sosp').textContent = `Sospetti la riga ${riga}.`; };
  $('#fissa').onclick = () => {
    const t = $('#ipo').value.trim();
    if (!riga) return void ($('#msgIpo').textContent = 'Prima tocca una riga del programma.');
    if (t.length < 15) return void ($('#msgIpo').textContent = 'Scrivi una frase: un\'ipotesi vaga non si può controllare.');
    S.riga = riga; S.ipotesi = t; $('#ipo').readOnly = true; $('#fissa').hidden = true;
    $('#msgIpo').textContent = 'Ipotesi fissata. Non ti dico se è giusta: lo scoprirai con un test.'; $('#test').hidden = false; $('#dato').focus({preventScroll: true});
  };
  $('#provaTest').onclick = async () => {
    const pulisci = x => x.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"'), dato = pulisci($('#dato').value), atteso = pulisci($('#atteso').value), o = $('#msgTest');
    if (!dato.trim() || !atteso.trim()) return void (o.innerHTML = '<p class="avviso">Compila tutti e due i campi.</p>');
    $('#provaTest').disabled = true;
    try {
      const v = await P.python({azione: 'indaga', src: e.codice, sano: e.sano, modo: e.prova.modo, dato, atteso});
      const no = x => { o.innerHTML = `<p class="avviso">${x}</p>`; };
      if (!v.valido) no('Python non riesce a leggere il test. Nel primo campo va una chiamata, nel secondo un valore: i testi vogliono gli apici.');
      else if (v.guasto_passa) no('Questo test passa anche sul programma guasto, quindi non può smascherare il difetto. In quale caso il programma sbaglia davvero?');
      else if (!v.sano_passa) no('Il programma guasto fallisce, ma il risultato che ti aspetti non è quello della richiesta. Rileggila e rifai il conto a mano.');
      else { o.innerHTML = `<div class="bene"><p><b>Buon test.</b> Il programma guasto risponde <code>${esc(v.visto)}</code> invece di <code>${esc(atteso.trim())}</code>.</p><p>Questo conferma la tua ipotesi, o te la fa cambiare? Ora correggi.</p></div>`; apri(); }
    } catch (er) { o.innerHTML = guasto(er); }
    $('#provaTest').disabled = false;
  };
}
const ritarda = (f, ms) => { let h, a; const g = (...x) => { a = x; clearTimeout(h); h = setTimeout(() => { h = 0; f(...a); }, ms); }; const ora = () => { if (h) { clearTimeout(h); h = 0; f(...a); } }; addEventListener('pagehide', ora, true); addEventListener('visibilitychange', () => { if (document.hidden) ora(); }, true); lasciando.push(ora); return g; }; // true: prima di dati.js, che scrive su disco negli stessi momenti

// ---------- Salvare le proprie funzioni ----------
const salvaHtml = l => l?.length ? `<div class="riquadro"><h3>Tieni quello che hai costruito</h3>${l.map((f, i) => `<p><code>${esc(f.firma)}</code> <button type="button" class="tasto" data-salva="${i}">${P.prendi('fn:' + f.nome) ? 'Aggiorna in Le mie funzioni' : 'Salva in Le mie funzioni'}</button>${(f.esterni || []).filter(n => !P.prendi('fn:' + n)).length ? `<br><small>Attenzione: usa ${f.esterni.filter(n => !P.prendi('fn:' + n)).map(esc).join(', ')}, che nasce fuori dalla funzione. Da sola non lo troverà: passalo come parametro, o salva anche quello.</small>` : ''}</p>`).join('')}</div>` : '';
function legaSalva(l) { $$('[data-salva]').forEach(b => b.onclick = () => { const f = l[b.dataset.salva], v = P.prendi('fn:' + f.nome); P.metti('fn:' + f.nome, {codice: f.codice, firma: f.firma, nota: v?.nota || f.doc || ''}); b.textContent = 'Salvata'; b.disabled = true; }); }

// ---------- Terminale ----------
function terminale(nodo, t, dopo) {
  nodo.innerHTML = `<div class="terminale"><pre class="storia" tabindex="0" aria-live="polite" aria-label="Schermo del terminale"></pre><form><label><span class="pr"></span><input aria-label="Comando" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="go"></label></form>
  <div class="tasti" role="toolbar" aria-label="Tasti del terminale">${['Tab', 'Su', 'Giù', '/', '-', '~', '|', '>', '*', '.', '"', '$', 'Pulisci'].map(k => `<button type="button" data-k="${esc(k)}">${esc(k)}</button>`).join('')}</div></div>`;
  const st = $('.storia', nodo), inp = $('input', nodo), pr = $('.pr', nodo); let pos = 0; const cron = t.storia.map(x => x.riga); pos = cron.length;
  // I colori arrivano come nei terminali veri: codici ESC[34m prima del testo e ESC[0m dopo.
  const scrivi = x => { let cl = ''; x.split(/\x1b\[(\d+)m/).forEach((s, i) => { if (i % 2) { cl = {34: 'blu_', 32: 'ver_', 31: 'ros_'}[s] || ''; return; } if (!s) return; const n = document.createElement(cl ? 'b' : 'span'); n.className = cl; n.textContent = s; st.append(n); }); while (st.childElementCount > 1500) st.firstChild.remove(); st.scrollTop = st.scrollHeight; };
  const nano = ({percorso, testo: tx}) => { const box = $('.terminale', nodo), d = document.createElement('div'); d.className = 'nano'; d.innerHTML = `<p>nano: ${esc(percorso)}</p><textarea spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off" aria-label="Contenuto di ${esc(percorso)}"></textarea><p class="detto" role="status"></p><div class="comandi"><button type="button" class="tasto" data-o>Salva, Ctrl+O</button><button type="button" class="tasto" data-x>Esci, Ctrl+X</button></div>`;
    const a = $('textarea', d), dico = s => { $('.detto', d).textContent = s; }; a.value = tx; let salvo = tx, avvisato = false; box.hidden = true; nodo.append(d); a.focus();
    const salva = () => { const er = t.salva(percorso, pulisci(a.value)); if (er) return dico(`Non posso scrivere: ${er}`); salvo = a.value; dico('Salvato.'); dopo?.(); }, esci = () => { if (a.value !== salvo && !avvisato) { avvisato = true; return dico('Non hai salvato. Tocca ancora Esci per buttare le modifiche.'); } d.remove(); box.hidden = false; inp.focus({preventScroll: true}); };
    $('[data-o]', d).onclick = salva; $('[data-x]', d).onclick = esci; a.oninput = () => { avvisato = false; dico(''); }; a.onkeydown = ev => { if (ev.ctrlKey && 'ox'.includes(ev.key.toLowerCase())) { ev.preventDefault(); ev.key.toLowerCase() === 'o' ? salva() : esci(); } }; };
  // Gli apici curvi e il trattino lungo della tastiera di iPhone non sono caratteri da terminale.
  const pulisci = s => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\u2014/g, '--').replace(/\u00a0/g, ' ');
  const p = () => pr.textContent = t.prompt(); p();
  $('form', nodo).onsubmit = ev => { ev.preventDefault(); const r = pulisci(inp.value), prima = t.prompt(); inp.value = '';
    let u; try { u = t.esegui(r); } catch (er) { u = {uscita: 'errore del simulatore: ' + er.message, stato: 1}; }
    if (u.pulisci) st.textContent = ''; else scrivi(prima + ' ' + r + '\n' + ((u.colori ?? u.uscita) ? (u.colori ?? u.uscita).replace(/\n?$/, '\n') : '')); if (u.apri) nano(u.apri);
    if (r.trim()) cron.push(r); pos = cron.length; p(); dopo?.(); };
  const storia = d => { pos = Math.max(0, Math.min(cron.length, pos + d)); inp.value = cron[pos] || ''; };
  const tab = () => { const o = t.completa(inp.value); if (!o.length) return; if (o.length === 1) inp.value = o[0]; else if (o.length > 1) { scrivi(t.prompt() + ' ' + inp.value + '\n' + o.map(x => x.trim().split(' ').pop()).join('  ') + '\n'); let c = o[0]; for (const x of o) while (!x.startsWith(c)) c = c.slice(0, -1); if (c.length > inp.value.length) inp.value = c; } };
  inp.onkeydown = ev => { if (ev.key === 'ArrowUp') { ev.preventDefault(); storia(-1); } else if (ev.key === 'ArrowDown') { ev.preventDefault(); storia(1); } else if (ev.key === 'Tab' && inp.value && !ev.shiftKey) { ev.preventDefault(); tab(); } };
  const b = $('.tasti', nodo); b.onpointerdown = b.onmousedown = ev => ev.preventDefault();
  b.onclick = ev => { const k = ev.target.closest('button')?.dataset.k; if (!k) return; inp.focus({preventScroll: true});
    k === 'Tab' ? tab() : k === 'Su' ? storia(-1) : k === 'Giù' ? storia(1) : k === 'Pulisci' ? st.textContent = '' : inp.setRangeText(k, inp.selectionStart, inp.selectionEnd, 'end'); };
  st.onclick = () => { if (!String(getSelection())) inp.focus(); };
  return {t, scrivi};
}

// ---------- Laboratorio ----------
function lab() {
  const inizio = '# Scrivi quello che vuoi e premi Esegui.\n# Funziona anche senza connessione.\n';
  vista.innerHTML = `${P.Terminale ? '<div class="schede"><a href="#lab" class="qui">Python</a><a href="#terminale">Terminale</a></div>' : ''}<h1>Laboratorio Python</h1><div class="banco"><div><div id="ed"></div>
  <details class="ingressi"><summary>Risposte per input()</summary><label>Una per riga<textarea id="ingr" rows="2"></textarea></label></details>
  <div class="comandi"><button type="button" class="tasto primo" id="esegui">Esegui</button><button type="button" class="tasto" id="passo">Passo per passo</button><button type="button" class="tasto liscio" id="ferma" hidden>Ferma</button></div></div><div id="esito" aria-live="polite"><p>Qui appare quello che il programma scrive. Le funzioni che definisci con <code>def</code> si possono salvare e riusare.</p></div></div>`;
  const ed = P.editor($('#ed'), P.prendi('boz:lab') ?? inizio, ritarda(c => P.metti('boz:lab', c), 700));
  const ingr = () => { const s = $('#ingr').value; return s ? s.split('\n') : []; };
  $('#ferma').onclick = () => P.pyFerma();
  $('#esegui').onclick = async () => {
    const o = $('#esito'); $('#esegui').disabled = true; $('#ferma').hidden = false; o.innerHTML = `<p>${P.pyStato === 'pronto' ? 'Eseguo.' : 'Python si sta preparando, poi eseguo.'}</p>`;
    try { const da = Date.now(), r = await P.python({azione: 'esegui', src: ed.valore, ingressi: ingr()});
      const nuovi = r.usati.filter(n => !P.progressi().scoperte[n] && P.argomenti.some(t => t.scoperte.some(s => s.nome === n))); if (nuovi.length) P.evento({k: 'uso', nomi: nuovi});
      if (r.err) ed.segna(r.err.riga);
      o.innerHTML = `<h2>A schermo</h2><pre class="esce">${esc(r.schermo) || '(niente: nessun print è stato eseguito)'}</pre>${r.err ? erroreHtml(r.err) : salvaHtml(r.funzioni)}`; legaSalva(r.funzioni);
    } catch (er) { o.innerHTML = guasto(er); }
    const b = $('#esegui'); if (b) { b.disabled = false; $('#ferma').hidden = true; }
  };
  $('#passo').onclick = () => { $('#esito').innerHTML = '<div id="film"></div>'; film($('#film'), ed.valore, ingr()); };
}
function pagTerminale() {
  if (!P.Terminale) return lab();
  vista.innerHTML = `<div class="schede"><a href="#lab">Python</a><a href="#terminale" class="qui">Terminale</a></div><h1>Terminale libero</h1><p>Un computer finto: puoi cancellare tutto senza danni. Scrivi <code>help</code> per i comandi, <code>man ls</code> per spiegazione e origine del nome.</p><div id="term"></div><div class="comandi"><button type="button" class="tasto liscio" id="daccapo">Ripristina il computer finto</button></div>`;
  const nuovo = () => new P.Terminale({utente: 'ada', dir: '/home/ada', file: {'/home/ada/benvenuto.txt': {x: 'Questo computer esiste solo qui dentro.\nProva a esplorarlo.\n', modo: '644'}, '/home/ada/ricette/': {modo: '755'}, '/home/ada/ricette/pane.txt': {x: 'farina\nacqua\nlievito\nsale\n', modo: '644'}, '/home/ada/musica/': {modo: '755'}, '/home/ada/.nascosto': {x: 'Mi hai trovato: ls -a mostra anche i nomi che iniziano con un punto.\n', modo: '644'}}});
  let t; try { const s = P.prendi('term'); t = s ? P.Terminale.importa(s) : nuovo(); } catch { t = nuovo(); }
  const salva = () => P.metti('term', t.esporta());
  terminale($('#term'), t, salva);
  $('#daccapo').onclick = () => { P.metti('term', null); lasciando = []; pagTerminale(); };
}

// ---------- Funzioni ----------
function funzioni() {
  const p = P.progressi(), mie = P.elenco('fn:').sort((a, b) => a.nome.localeCompare(b.nome));
  const tutte = P.argomenti.flatMap(t => t.scoperte.map(s => ({...s, t}))), viste = new Set();
  const uniche = tutte.filter(s => !viste.has(s.t.area + s.nome) && viste.add(s.t.area + s.nome));
  const nota = s => p.scoperte[s.nome] || p.arg[s.t.id].letto, trovate = uniche.filter(nota);
  vista.innerHTML = `<h1>Funzioni</h1><div class="due"><section><h2>Le mie funzioni</h2>${mie.length ? `<p>Per usarle in un programma: <code>from mie_funzioni import ${esc(mie[0].nome)}</code></p>${mie.map(f => `<details class="voce" data-n="${esc(f.nome)}"><summary><code>${esc(f.v.firma)}</code><small>${esc(f.v.nota || 'senza nota')}</small></summary><pre class="cod">${P.colora(f.v.codice)}</pre><label>A cosa serve, con parole tue<input value="${esc(f.v.nota)}" data-nota></label><div class="comandi"><button type="button" class="tasto" data-usa>Prova nel laboratorio</button><button type="button" class="tasto liscio" data-via>Elimina</button></div></details>`).join('')}` : '<p>Qui restano le funzioni scritte da te. Definiscine una con <code>def</code> nel laboratorio o in un esercizio, poi premi Salva.</p><a class="tasto" href="#lab">Apri il laboratorio</a>'}</section>
  <section><h2>Scoperte</h2><p>${trovate.length} su ${uniche.length}. Si aggiungono quando leggi una lezione o le usi nel tuo codice.</p><label class="campo">Cerca<input id="cerca" type="search" autocapitalize="off"></label>
  <div id="glo">${trovate.map(s => `<details class="voce" data-c="${esc((s.nome + ' ' + s.cosa).toLowerCase())}"><summary><code>${esc(s.nome)}</code><small>${testo(s.cosa)}</small></summary><p><b>Si scrive</b> <code>${esc(s.firma)}</code></p>${s.origine ? `<p><b>Il nome</b> ${testo(s.origine)}</p>` : ''}<pre class="cod">${s.t.area === 'python' ? P.colora(s.esempio || '') : esc(s.esempio || '')}</pre></details>`).join('') || '<p>Ancora nessuna. Leggi la prima lezione.</p>'}</div></section></div>`;
  $('#cerca').oninput = e => $$('#glo .voce').forEach(d => d.hidden = !d.dataset.c.includes(e.target.value.trim().toLowerCase()));
  $$('[data-n]').forEach(d => { const n = d.dataset.n, k = 'fn:' + n;
    $('[data-nota]', d).onchange = e => P.metti(k, {...P.prendi(k), nota: e.target.value});
    $('[data-usa]', d).onclick = () => { const b = P.prendi('boz:lab') || '', r = `from mie_funzioni import ${n}`; P.metti('boz:lab', b.includes(r) ? b : r + '\n' + b); location.hash = '#lab'; };
    $('[data-via]', d).onclick = e => { if (e.target.dataset.ok) { P.metti(k, null); funzioni(); } else { e.target.dataset.ok = 1; e.target.textContent = 'Tocca ancora per eliminare'; } }; });
}

// ---------- Diario ----------
function diario() {
  const p = P.progressi(), giorni = [...Array(14)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); return {d, s: p.giorni[P.giornoDi(d)] || 0}; });
  const max = Math.max(600, ...giorni.map(g => g.s)), prove = Object.values(p.es).reduce((a, s) => a + s.prove, 0), fatti = Object.values(p.es).filter(s => s.riuscite).length;
  const errori = Object.entries(p.err).filter(([k]) => k !== '_').sort((a, b) => b[1].length - a[1].length).slice(0, 8);
  const liv = a => Math.max(0, ...area(a).flatMap(t => t.esercizi.filter(e => p.es[e.id]?.riuscite).map(e => e.livello)));
  const lista = s => P.argomenti.filter(t => p.arg[t.id].stato === s).map(t => `<a href="#arg-${t.id}">${esc(t.titolo)}</a>`).join(', ') || 'ancora nessuno';
  vista.innerHTML = `<h1>Diario</h1><div class="numeri"><p><b>${fatti}</b>esercizi riusciti</p><p><b>${prove}</b>tentativi</p><p><b>${minuti(p.secondi)}</b>di studio</p><p><b>${liv('python') || '-'}</b>livello raggiunto, su 3</p></div>
  <div class="due"><section><h2>Ultimi 14 giorni</h2><ul class="barre" aria-label="Minuti di studio al giorno">${giorni.map(g => `<li title="${data(g.d)}: ${g.s ? minuti(g.s) : 'riposo'}"><span>${data(g.d)}</span><i><u style="width:${g.s / max * 100}%"></u></i><b>${g.s ? minuti(g.s).replace('meno di 1', '< 1') : ''}</b></li>`).join('')}</ul></section>
  <section><h2>Cosa so davvero</h2><p><b>Compresi:</b> ${lista('compreso')}</p><p><b>Superati, da confermare:</b> ${lista('superato')}</p><p><b>In corso:</b> ${lista('corso')}</p><p><b>Da ripassare oggi:</b> ${p.ripassi.length || 'niente'}</p>
  <h2>Sicuro, ma sbagliato</h2><p>${p.sicuri ? `${p.sicuriSbagliati} volte su ${p.sicuri} eri sicuro e la risposta era un'altra. Sono gli errori più utili.` : 'Quando dichiari di essere sicuro e sbagli, lo trovi qui.'}</p>
  <h2>Errori più frequenti</h2>${errori.length ? `<ul class="lista stretta">${errori.map(([k, l]) => { const u = P.esercizio(l[l.length - 1].es); return `<li><a href="#es-${u.e.id}"><span class="punto ko"></span><span><b>${esc(k)}</b><small>${esc(ERRORI[k] || 'Ultima volta in: ' + u.e.titolo)}</small></span><span class="esito">${l.length} ${l.length === 1 ? 'volta' : 'volte'}</span></a></li>`; }).join('')}</ul>` : '<p>Ancora nessuno. Arriveranno, ed è il punto.</p>'}</section></div>
  <section class="riquadro"><h2>I tuoi dati</h2><p>Restano su questo dispositivo. Una copia salvata fuori dall'app (iCloud, Drive, un disco) è l'unica vera protezione se il telefono si rompe o elimini l'app, e serve anche a passare i progressi sul PC.</p>
  ${P.scartati ? `<p class="avviso">${P.scartati} blocchi di dati illeggibili sono stati ignorati. Valuta di ripristinare una copia precedente.</p>` : ''}
  <div class="comandi"><button type="button" class="tasto primo" id="esp">Salva una copia</button><label class="tasto">Carica una copia<input type="file" id="imp" accept=".json,application/json" class="nascosto"></label></div><div id="espo" role="status"></div>
  <details><summary>Copie interne</summary><p>Una al giorno, più una prima di ogni importazione o ripristino. Ne restano 10. Sono dentro l'app: se la elimini, spariscono.</p><ul class="lista stretta" id="vers"></ul></details></section>`;
  const o = $('#espo'), ora = t => new Date(t).toLocaleString('it-IT', {dateStyle: 'medium', timeStyle: 'short'}), quanti = x => `${x.prove} tentativi, ${x.funzioni} funzioni tue`;
  $('#esp').onclick = async () => {
    try {
      const f = new File([await P.esporta()], `codice-${P.giornoDi(Date.now())}.json`, {type: 'application/json'});
      if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({files: [f]})) await navigator.share({files: [f]});
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
      P.metti('ultima-copia', Date.now()); o.textContent = 'Copia creata. Controlla che il file sia dove volevi.';
    } catch (e) { o.textContent = e?.name === 'AbortError' ? 'Copia annullata.' : 'Copia non riuscita.'; }
  };
  $('#imp').onchange = async e => {
    const f = e.target.files[0]; if (!f) return; e.target.value = '';
    try {
      const c = await P.leggiCopia(await f.text());
      o.innerHTML = `<p>Copia del ${esc(ora(c.creato))}: ${quanti(c)}. Aggiunge <b>${c.nuove} tentativi</b> che qui non ci sono. Quello che hai già resta.</p><button type="button" class="tasto primo" id="unisci">Unisci</button> <button type="button" class="tasto liscio" id="lascia">Annulla</button>`;
      $('#lascia').onclick = () => { o.textContent = 'Non ho cambiato nulla.'; };
      $('#unisci').onclick = async () => { try { await P.unisci(c); diario(); $('#espo').textContent = 'Copia unita.'; } catch (er) { o.textContent = er.message; } };
    } catch (er) { o.textContent = er.message; }
  };
  P.versioni().then(l => { const u = $('#vers'); if (!u) return;
    u.innerHTML = l.map(v => `<li><div class="versione"><span><b>${esc(ora(v.t))}</b><small>${esc(v.motivo)}: ${quanti(v)}</small></span><button type="button" class="tasto" data-v="${v.t}">Ripristina</button></div></li>`).join('') || '<li>Ancora nessuna.</li>';
    u.onclick = async ev => { const b = ev.target.closest('[data-v]'); if (!b) return; if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Tocca ancora per confermare'; return; } try { await P.ripristina(+b.dataset.v); diario(); $('#espo').textContent = 'Copia ripristinata.'; } catch (er) { $('#espo').textContent = er.message; } };
  }).catch(() => {});
}

// ---------- Navigazione ----------
const PAG = {oggi, percorsi, lab, terminale: pagTerminale, funzioni, diario};
const salta = () => document.activeElement?.blur?.();
function vai() {
  lasciando.forEach(f => f()); lasciando = [];
  const h = location.hash.slice(1) || 'oggi', m = h.match(/^(arg|teoria|es)-(.+)$/);
  vista.onclick = null;
  vista.className = 'p-' + (m ? m[1] : h);
  m ? {arg: argomento, teoria, es: esercizio}[m[1]](m[2]) : (PAG[h] || oggi)();
  const v = m ? 'percorsi' : h === 'terminale' ? 'lab' : PAG[h] ? h : 'oggi';
  $$('#nav a').forEach(a => a.dataset.v === v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
}
addEventListener('hashchange', () => { salta(); vai(); scrollTo(0, 0); vista.focus({preventScroll: true}); });
P.mostraStato();
P.caricato.then(() => { vai(); P.mostraStato(); });
(async () => {
  try {
    if (!('serviceWorker' in navigator)) throw 0;
    navigator.serviceWorker.register('sw.js').catch(() => { if (!navigator.serviceWorker.controller) { offline = 'no'; P.mostraStato(); } });
    await navigator.serviceWorker.ready; offline = 'ok';
  } catch { offline = 'no'; }
  P.mostraStato();
})();
}
