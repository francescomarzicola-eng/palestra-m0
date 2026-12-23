// Radar: mostra l'edizione preparata da raccogli.py. Preferiti, letture e scelte restano su questo dispositivo.
const EDIZIONE = 'https://raw.githubusercontent.com/francescomarzicola-eng/palestra-m0/dati/notizie.json';
const $ = s => document.querySelector(s), vista = $('#vista');
const prendi = (k, d) => { try { return JSON.parse(localStorage.getItem('radar-' + k)) ?? d; } catch { return d; } };
const metti = (k, v) => { try { localStorage.setItem('radar-' + k, JSON.stringify(v)); return true; } catch { return false; } };

// Costruisce un elemento inserendo i testi come testo: ciò che arriva dai siti non può diventare codice della pagina.
function el(nome, attributi = {}, ...figli) {
  const n = document.createElement(nome);
  for (const [k, v] of Object.entries(attributi)) k.startsWith('on') ? n.addEventListener(k.slice(2), v) : v === true ? n.setAttribute(k, '') : v !== false && v != null && n.setAttribute(k, v);
  n.append(...figli.filter(f => f != null && f !== false)); return n;
}

let ed = prendi('edizione', null), salvate = prendi('salvate', []), lette = new Set(prendi('lette', [])), spente = new Set(prendi('spente', []));
let soloIt = prendi('soloit', false), filtro = 'tutto', avviso = '', visteFino = prendi('viste', 0);

const quando = t => {
  const m = Math.max(0, Math.round((Date.now() / 1000 - t) / 60)), d = new Date(t * 1000);
  if (m < 60) return m < 2 ? 'adesso' : `${m} min fa`;
  if (m < 24 * 60) return Math.round(m / 60) === 1 ? "un'ora fa" : `${Math.round(m / 60)} ore fa`;
  return d.toLocaleDateString('it-IT', {weekday: 'short', day: 'numeric', month: 'short'});
};
const valida = e => e?.radar === 1 && Array.isArray(e.notizie) && Array.isArray(e.argomenti) && Array.isArray(e.fonti) && typeof e.creata === 'number'
  && e.notizie.every(n => typeof n.titolo === 'string' && /^https?:\/\//.test(n.link) && typeof n.t === 'number');

async function aggiorna() {
  const b = $('#aggiorna'); b.disabled = true; avviso = '';
  try {
    const r = await fetch(EDIZIONE, {cache: 'no-cache', signal: AbortSignal.timeout(15000)});
    if (!r.ok) throw new Error();
    const e = await r.json(); if (!valida(e)) throw new Error();
    if (!ed || e.creata >= ed.creata) {
      if (ed && e.creata > ed.creata) { visteFino = ed.creata; metti('viste', visteFino); }
      ed = e; metti('edizione', e);
    }
  } catch { avviso = ed ? 'Non riesco ad aggiornare: questa è l\'ultima edizione salvata.' : 'Non riesco a scaricare la prima edizione. Controlla la connessione e tocca Aggiorna.'; }
  b.disabled = false; mostra();
}

function leggi(n) { lette.delete(n.link); lette.add(n.link); metti('lette', [...lette].slice(-600)); }
function domanda(n) {
  return `Spiegami questa notizia in italiano semplice, partendo dalle basi.\n\nTitolo: ${n.titolo}\nFonte: ${n.fonte}\nLink: ${n.link}\n\nDimmi: 1) che cosa è successo, 2) perché conta, 3) che cosa è certo e che cosa no, 4) i termini difficili. Se non riesci ad aprire il link, dimmelo invece di indovinare.`;
}
function scheda(n, prima) {
  const messa = salvate.some(s => s.link === n.link);
  const art = el('article', {class: [prima && 'prima', lette.has(n.link) && 'letta'].filter(Boolean).join(' ')},
    el('p', {class: 'fonte'}, el('b', {}, n.fonte), ` · ${quando(n.t)}`, n.lingua === 'en' ? ' · in inglese' : '', visteFino && n.t > visteFino && !lette.has(n.link) ? el('span', {class: 'nuova'}, ' · nuova') : ''),
    el('h3', {lang: n.lingua}, el('a', {href: n.link, target: '_blank', rel: 'noopener noreferrer', onclick: () => { leggi(n); art.classList.add('letta'); }}, n.titolo)),
    n.testo && el('p', {class: 'testo', lang: n.lingua}, n.testo),
    el('div', {class: 'azioni'},
      el('button', {type: 'button', 'aria-pressed': String(messa), onclick: ev => {
        const c = salvate.some(s => s.link === n.link);
        salvate = c ? salvate.filter(s => s.link !== n.link) : [n, ...salvate];
        const ok = metti('salvate', salvate), b = ev.currentTarget;
        b.textContent = !ok ? 'Memoria piena' : c ? 'Leggi dopo' : 'Salvata'; b.setAttribute('aria-pressed', String(!c)); filtri();
      }}, messa ? 'Salvata' : 'Leggi dopo'),
      el('button', {type: 'button', onclick: async ev => {
        const b = ev.currentTarget;
        try { await navigator.clipboard.writeText(domanda(n)); b.textContent = 'Copiata: incollala nella tua AI'; } catch { b.textContent = 'Copia non riuscita'; }
        setTimeout(() => { b.textContent = 'Chiedi a un\'AI'; }, 4000);
      }}, 'Chiedi a un\'AI')));
  return art;
}

function filtri() {
  const voci = [['tutto', 'Tutto'], ...(ed?.argomenti || []).map(a => [a.id, a.nome]), ['salvate', `Salvate${salvate.length ? ' ' + salvate.length : ''}`], ['fonti', 'Fonti']];
  $('#filtri').replaceChildren(...voci.map(([id, nome]) => el('button', {type: 'button', 'aria-pressed': String(id === filtro), onclick: () => { filtro = id; mostra(); scrollTo(0, 0); }}, nome)));
}
function paginaFonti() {
  return [el('ul', {class: 'fonti'}, el('li', {}, el('label', {}, el('input', {type: 'checkbox', checked: soloIt, onchange: ev => { soloIt = ev.target.checked; metti('soloit', soloIt); }}), 'Mostra solo notizie in italiano'))),
    el('p', {class: 'spiega'}, 'Togli la spunta alle fonti che non vuoi vedere.'), ...ed.argomenti.flatMap(a => [el('h2', {}, a.nome), el('ul', {class: 'fonti'}, ...ed.fonti.filter(f => f.arg === a.id).map(f =>
    el('li', {}, el('label', {}, el('input', {type: 'checkbox', checked: !spente.has(f.nome), onchange: ev => { ev.target.checked ? spente.delete(f.nome) : spente.add(f.nome); metti('spente', [...spente]); }}),
      f.nome, el('small', {}, !f.ok ? 'non ha risposto' : f.quante ? `${f.quante} ${f.quante === 1 ? 'notizia' : 'notizie'}` : 'niente di recente')))))])];
}
function mostra() {
  filtri();
  $('#quando').textContent = ed ? `Aggiornato ${quando(ed.creata)}` : '';
  const parti = [];
  if (avviso) parti.push(el('p', {class: 'avviso'}, avviso));
  else if (ed && Date.now() / 1000 - ed.creata > 36 * 3600) parti.push(el('p', {class: 'avviso'}, 'Questa edizione è vecchia: la raccolta automatica su GitHub potrebbe essersi fermata.'));
  if (filtro === 'salvate') parti.push(...(salvate.length ? salvate.map(n => scheda(n)) : [el('p', {}, 'Qui trovi le notizie su cui hai toccato "Leggi dopo".')]));
  else if (!ed) { if (!avviso) parti.push(el('p', {}, 'Scarico la prima edizione.')); }
  else if (filtro === 'fonti') parti.push(...paginaFonti());
  else {
    let quante = 0;
    for (const a of ed.argomenti.filter(a => filtro === 'tutto' || a.id === filtro)) {
      const tutte = ed.notizie.filter(n => n.arg === a.id && !spente.has(n.fonte) && !(soloIt && n.lingua !== 'it')), l = filtro === 'tutto' ? tutte.slice(0, 5) : tutte;
      if (!l.length) continue;
      quante += l.length;
      parti.push(el('section', {}, el('h2', {}, a.nome), ...l.map((n, i) => scheda(n, i === 0)),
        tutte.length > l.length && el('button', {type: 'button', onclick: () => { filtro = a.id; mostra(); scrollTo(0, 0); }}, `Altre ${tutte.length - l.length} in ${a.nome}`)));
    }
    parti.push(quante ? el('div', {class: 'fine'}, el('h2', {}, 'Fine dell\'edizione'), el('p', {}, `Hai visto ${quante} ${quante === 1 ? 'notizia' : 'notizie'}. Non c'è altro da scorrere.`))
      : el('p', {}, 'Nessuna notizia recente dalle fonti scelte.'));
  }
  vista.replaceChildren(...parti);
}

$('#aggiorna').onclick = aggiorna;
document.addEventListener('visibilitychange', () => { if (!document.hidden && ed && Date.now() / 1000 - ed.creata > 3600) aggiorna(); });
mostra(); aggiorna();
navigator.storage?.persist?.();
navigator.serviceWorker?.register('sw.js').catch(() => {});
