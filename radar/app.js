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
let foto = prendi('foto', true), soloIt = prendi('soloit', false), filtro = 'tutto', avviso = '', visteFino = prendi('viste', 0);

const quando = t => {
  const m = Math.max(0, Math.round((Date.now() / 1000 - t) / 60)), d = new Date(t * 1000);
  if (m < 60) return m < 2 ? 'adesso' : `${m} min fa`;
  if (m < 24 * 60) return Math.round(m / 60) === 1 ? "un'ora fa" : `${Math.round(m / 60)} ore fa`;
  return d.toLocaleDateString('it-IT', {weekday: 'short', day: 'numeric', month: 'short'});
};
const valida = e => e?.radar === 1 && Array.isArray(e.notizie) && Array.isArray(e.argomenti) && Array.isArray(e.fonti) && typeof e.creata === 'number'
  && e.notizie.every(n => typeof n.titolo === 'string' && /^https?:\/\//.test(n.link) && typeof n.t === 'number' && typeof n.arg === 'string');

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
const titolo = n => n.titolo_it || n.titolo, testo = n => n.testo_it || n.testo;
const nuova = n => visteFino > 0 && n.t > visteFino && !lette.has(n.link);
const visibili = a => ed.notizie.filter(n => n.arg === a.id && !spente.has(n.fonte) && !(soloIt && n.lingua !== 'it'));
function domanda(n) {
  return `Spiegami questa notizia in italiano semplice, partendo dalle basi.\n\nTitolo: ${n.titolo}\nFonte: ${n.fonte}\nLink: ${n.link}\n\nDimmi: 1) che cosa è successo, 2) perché conta, 3) che cosa è certo e che cosa no, 4) i termini difficili. Se non riesci ad aprire il link, dimmelo invece di indovinare.`;
}

// ---------- Il radar: ogni punto è una notizia, in ogni spicchio le più recenti sono vicine al centro ----------
const SVG = 'http://www.w3.org/2000/svg';
function sv(nome, attributi = {}, ...figli) {
  const n = document.createElementNS(SVG, nome);
  for (const [k, v] of Object.entries(attributi)) k.startsWith('on') ? n.addEventListener(k.slice(2), v) : n.setAttribute(k, v);
  n.append(...figli); return n;
}
function radar() {
  const punti = [], sotto = el('div', {class: 'mirino'});
  const mira = (n, punto) => {
    punti.forEach(p => p.classList.toggle('scelto', p === punto));
    sotto.className = `mirino c-${n.arg}`;
    sotto.replaceChildren(el('p', {class: 'fonte'}, el('b', {}, n.fonte), ` · ${quando(n.t)}`),
      el('a', {href: n.link, target: '_blank', rel: 'noopener noreferrer', onclick: () => leggi(n)}, titolo(n)));
  };
  const g = sv('svg', {viewBox: '-180 -180 360 360', role: 'group', 'aria-label': 'Radar delle notizie: tocca un punto per leggerne il titolo'});
  const gruppi = ed.argomenti.slice(0, 4), fetta = 2 * Math.PI / gruppi.length;
  gruppi.forEach((a, k) => {
    const da = -Math.PI / 2 + k * fetta, fino = da + fetta, q = (r, x) => `${(r * Math.cos(x)).toFixed(1)} ${(r * Math.sin(x)).toFixed(1)}`;
    g.append(sv('path', {class: `spicchio c-${a.id}`, d: `M0 0L${q(176, da)}A176 176 0 ${fetta > Math.PI ? 1 : 0} 1 ${q(176, fino)}Z`}));
  });
  [62, 112, 160].forEach(x => g.append(sv('circle', {class: 'anello', r: x})));
  g.append(sv('path', {class: 'raggio', d: 'M0 0L-52 -168A176 176 0 0 1 0 -176Z'}));
  const messi = [];
  gruppi.forEach((a, k) => {
    const l = visibili(a);
    l.forEach((n, i) => {
      // Le notizie arrivano già dalla più recente: la radice distribuisce i punti su tutta la superficie.
      const r = 34 + 128 * Math.sqrt(i / Math.max(1, l.length - 1)), margine = Math.min(.42, 16 / r), da = -Math.PI / 2 + k * fetta + margine, largo = fetta - 2 * margine;
      // Sceglie fra più angoli quello più lontano dai punti già messi: così non si coprono.
      let meglio = null;
      for (let j = 0; j < 24; j++) {
        const x = da + largo * ((i * .618 + j / 24) % 1), px = r * Math.cos(x), py = r * Math.sin(x), d = Math.min(99, ...messi.map(m => Math.hypot(m[0] - px, m[1] - py)));
        if (!meglio || d > meglio[2]) meglio = [px, py, d];
      }
      messi.push(meglio);
      const p = sv('g', {class: `punto${lette.has(n.link) ? ' visto' : ''}`, transform: `translate(${meglio[0].toFixed(1)} ${meglio[1].toFixed(1)})`, role: 'button', tabindex: 0, 'aria-label': `${n.fonte}: ${titolo(n)}`,
        onclick: () => mira(n, p), onkeydown: ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); mira(n, p); } }}, sv('circle', {class: 'tocco', r: 15}), sv('circle', {class: 'luce', r: nuova(n) ? 8 : 6}));
      p.notizia = n; punti.push(p); g.append(p);
    });
  });
  g.append(sv('circle', {class: 'centro', r: 5}));
  const primo = punti.filter(p => !lette.has(p.notizia.link)).sort((a, b) => b.notizia.t - a.notizia.t)[0] || punti[0];
  if (primo) mira(primo.notizia, primo);
  const etichette = gruppi.map((a, k) => el('button', {type: 'button', class: `etichetta e${k} c-${a.id}`, onclick: () => vai(a.id)}, el('b', {}, String(visibili(a).length)), a.nome));
  return el('section', {class: 'quadro'}, el('div', {class: 'disco'}, g, ...etichette), el('div', {class: 'accanto'}, sotto,
    el('p', {class: 'chiave'}, 'Ogni punto è una notizia. In ogni colore, le più recenti sono vicine al centro. Tocca un punto per leggerla.')));
}

// ---------- Le notizie ----------
function scheda(n, prima) {
  const tradotta = Boolean(n.titolo_it), messa = salvate.some(s => s.link === n.link);
  const link = el('a', {href: n.link, target: '_blank', rel: 'noopener noreferrer', onclick: () => { leggi(n); art.classList.add('letta'); }}, titolo(n));
  const h = el('h3', {lang: tradotta ? 'it' : n.lingua}, link), corpo = testo(n) && el('p', {class: 'testo', lang: n.testo_it ? 'it' : n.lingua}, testo(n));
  let originale = false;
  // La foto arriva dal sito della notizia. Se non si carica sparisce e resta il testo.
  const url = foto && /^https:\/\//.test(n.foto || '') && n.foto;
  const figura = url && el('a', {class: 'foto', href: n.link, target: '_blank', rel: 'noopener noreferrer', tabindex: -1, 'aria-hidden': 'true', onclick: () => { leggi(n); art.classList.add('letta'); }},
    el('img', {src: url, alt: '', loading: prima ? 'eager' : 'lazy', decoding: 'async', referrerpolicy: 'no-referrer', onerror: () => { figura.remove(); art.classList.remove('confoto'); }, onload: ev => { if (ev.target.naturalWidth < 80) ev.target.dispatchEvent(new Event('error')); }}));
  const art = el('article', {class: [prima && 'prima', url && 'confoto', lette.has(n.link) && 'letta'].filter(Boolean).join(' ')},
    figura, el('p', {class: 'fonte'}, el('b', {}, n.fonte), ` · ${quando(n.t)}`, tradotta ? ' · tradotta' : n.lingua === 'en' ? ' · in inglese' : '', nuova(n) && el('span', {class: 'nuova'}, 'Nuova')),
    h, corpo,
    el('div', {class: 'azioni'},
      el('button', {type: 'button', 'aria-pressed': String(messa), onclick: ev => {
        const c = salvate.some(s => s.link === n.link);
        salvate = c ? salvate.filter(s => s.link !== n.link) : [n, ...salvate];
        const ok = metti('salvate', salvate), b = ev.currentTarget;
        b.textContent = !ok ? 'Memoria piena' : c ? 'Leggi dopo' : 'Salvata'; b.setAttribute('aria-pressed', String(!c)); nav();
      }}, messa ? 'Salvata' : 'Leggi dopo'),
      el('button', {type: 'button', onclick: async ev => {
        const b = ev.currentTarget;
        try { await navigator.clipboard.writeText(domanda(n)); b.textContent = 'Copiata: incollala nella tua AI'; } catch { b.textContent = 'Copia non riuscita'; }
        setTimeout(() => { b.textContent = 'Chiedi a un\'AI'; }, 4000);
      }}, 'Chiedi a un\'AI'),
      tradotta && el('button', {type: 'button', onclick: ev => {
        originale = !originale; link.textContent = originale ? n.titolo : titolo(n); h.lang = originale ? n.lingua : 'it';
        if (corpo) { corpo.textContent = originale ? n.testo : testo(n); corpo.lang = originale ? n.lingua : 'it'; }
        ev.currentTarget.textContent = originale ? 'Traduzione' : 'Originale';
      }}, 'Originale')));
  return art;
}

const ICONE = {tutto: 'M12 12l6-6M12 3a9 9 0 1 0 9 9M12 7.5a4.5 4.5 0 1 0 4.5 4.5', salvate: 'M6 4h12v16l-6-4-6 4z', fonti: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 4v6M8 14v6'};
function nav() {
  $('#nav').replaceChildren(...[['tutto', 'Oggi'], ['salvate', salvate.length ? `Salvate (${salvate.length})` : 'Salvate'], ['fonti', 'Fonti']].map(([id, nome]) =>
    el('button', {type: 'button', 'aria-pressed': String(id === filtro || id === 'tutto' && !ICONE[filtro]), onclick: () => vai(id)}, sv('svg', {viewBox: '0 0 24 24', 'aria-hidden': 'true'}, sv('path', {d: ICONE[id]})), nome)));
}
function vai(id) { filtro = id; mostra(); scrollTo(0, 0); }
function paginaFonti() {
  const riga = (nome, acceso, cambia, nota) => el('li', {}, el('label', {}, el('input', {type: 'checkbox', checked: acceso, onchange: ev => cambia(ev.target.checked)}), nome, nota && el('small', {}, nota)));
  return el('div', {class: 'foglio'}, el('h2', {class: 'pagina'}, 'Fonti'), el('ul', {class: 'fonti'}, riga('Mostra le foto', foto, v => { foto = v; metti('foto', v); }, 'consumano più dati'), riga('Solo fonti italiane, niente traduzioni', soloIt, v => { soloIt = v; metti('soloit', v); })),
    el('p', {class: 'spiega'}, 'Togli la spunta alle fonti che non vuoi vedere.'),
    ...ed.argomenti.flatMap(a => [el('h2', {}, a.nome), el('ul', {class: 'fonti'}, ...ed.fonti.filter(f => f.arg === a.id).map(f =>
      riga(f.nome, !spente.has(f.nome), v => { v ? spente.delete(f.nome) : spente.add(f.nome); metti('spente', [...spente]); }, !f.ok ? 'non ha risposto' : f.quante ? `${f.quante} ${f.quante === 1 ? 'notizia' : 'notizie'}` : 'niente di recente')))]));
}
function sezione(a, quante) {
  const tutte = visibili(a), l = tutte.slice(0, quante);
  if (!l.length) return null;
  return el('section', {class: `argomento c-${a.id}`}, el('div', {class: 'apertura'}, el('h2', {}, a.nome), scheda(l[0], true)),
    el('div', {class: 'altre'}, ...l.slice(1).map(n => scheda(n)), tutte.length > l.length && el('button', {type: 'button', class: 'ancora', onclick: () => vai(a.id)}, `Altre ${tutte.length - l.length} in ${a.nome}`)));
}
function mostra() {
  nav();
  $('#quando').textContent = ed ? `Aggiornato ${quando(ed.creata)}` : '';
  const parti = [];
  if (avviso) parti.push(el('p', {class: 'avviso'}, avviso));
  else if (ed && Date.now() / 1000 - ed.creata > 36 * 3600) parti.push(el('p', {class: 'avviso'}, 'Questa edizione è vecchia: la raccolta automatica su GitHub potrebbe essersi fermata.'));
  if (filtro === 'salvate') parti.push(el('div', {class: 'foglio'}, el('h2', {class: 'pagina'}, 'Da leggere'), ...(salvate.length ? salvate.map(n => scheda(n)) : [el('p', {}, 'Qui trovi le notizie su cui hai toccato "Leggi dopo".')])));
  else if (!ed) { if (!avviso) parti.push(el('p', {class: 'avviso'}, 'Scarico la prima edizione.')); }
  else if (filtro === 'fonti') parti.push(paginaFonti());
  else {
    const uno = ed.argomenti.find(a => a.id === filtro), sezioni = (uno ? [uno] : ed.argomenti).map(a => sezione(a, uno ? 99 : 5)).filter(Boolean);
    if (uno) parti.push(el('button', {type: 'button', class: 'torna', onclick: () => vai('tutto')}, 'Torna a tutto'));
    else if (sezioni.length) parti.push(radar());
    parti.push(...sezioni, sezioni.length ? el('div', {class: 'fine'}, el('h2', {}, 'Fine dell\'edizione'), el('p', {}, 'Non c\'è altro da scorrere. La prossima arriva da sola.')) : el('p', {class: 'avviso'}, 'Nessuna notizia recente dalle fonti scelte.'));
  }
  vista.replaceChildren(...parti);
}

$('#aggiorna').onclick = aggiorna;
document.addEventListener('visibilitychange', () => { if (!document.hidden && ed && Date.now() / 1000 - ed.creata > 3600) aggiorna(); });
mostra(); aggiorna();
navigator.storage?.persist?.();
navigator.serviceWorker?.register('sw.js').catch(() => {});
