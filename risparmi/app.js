{
const {el, svg} = C, e = K.euro, D = C.apri({nome: 'risparmi', app: 'Risparmi', valida: K.valida});
let pagina = 'mese', mese = C.giorno().slice(0, 7), cerca = '';
const vista = document.querySelector('#vista');
const nomeMese = (m, o = {month: 'long', year: 'numeric'}) => C.scrivi(`${m}-01`, o);
const attuale = () => C.giorno().slice(0, 7);

// ---------- Aggiungi e modifica ----------
function modulo(v, tipo = v?.tipo || 'spesa') {
  let cat = v?.cat || null, con = v?.con || 'Carta', stip = v?.stipendio ?? true;
  const importo = el('input', {id: 'importo', class: 'cifra', inputmode: 'decimal', autocomplete: 'off', placeholder: '0,00', 'aria-label': 'Importo in euro', value: v ? (v.c / 100).toFixed(2).replace('.', ',') : ''});
  const nota = el('input', {id: 'nota', autocomplete: 'off', maxlength: 200, placeholder: tipo === 'spesa' ? 'Che cosa hai comprato' : 'Per esempio: tredicesima', value: v?.nota || ''});
  const giorno = el('input', {id: 'giorno', type: 'date', max: '2099-12-31', value: v?.g || (mese === attuale() ? C.giorno() : `${mese}-01`)});
  const errore = el('p', {class: 'errore', role: 'alert'});
  const scelte = (voci, quale, metti) => { const b = voci.map(([x, nome, stile]) => el('button', {type: 'button', class: stile || '', 'aria-pressed': String(quale === x), onclick: ev => { b.forEach(y => y.setAttribute('aria-pressed', String(y === ev.currentTarget))); metti(x); errore.textContent = ''; }}, nome)); return b; };
  const f = el('form', {class: 'modulo', novalidate: true, onsubmit: ev => {
    ev.preventDefault();
    const c = K.cent(importo.value);
    if (!c) { errore.textContent = 'Scrivi un importo, per esempio 12,50.'; importo.focus(); return; }
    if (tipo === 'spesa' && !cat) { errore.textContent = 'Scegli una categoria.'; return; }
    if (!C.eGiorno(giorno.value)) { errore.textContent = 'Scegli una data.'; return; }
    const base = {id: v?.id, tipo, c, g: giorno.value, nota: nota.value.trim()};
    D.metti(tipo === 'spesa' ? {...base, cat, con} : {...base, stipendio: stip});
    d.close(); C.avviso(v ? 'Modificata.' : tipo === 'spesa' ? `${e(c)} in ${cat}` : `Entrata di ${e(c)}`);
  }},
    !v && el('div', {class: 'scambio'}, scelte([['spesa', 'Spesa'], ['entrata', 'Entrata']], tipo, t => { d.close(); modulo(null, t); })),
    el('div', {class: 'grande'}, importo, el('span', {'aria-hidden': 'true'}, '€')),
    tipo === 'spesa' ? el('div', {class: 'griglia', role: 'group', 'aria-label': 'Categoria'}, scelte(K.CATEGORIE.map(c => [c, c]), cat, x => { cat = x; })) : el('div', {class: 'scambio'}, scelte([[true, 'Stipendio'], [false, 'Altra entrata']], stip, x => { stip = x; })),
    nota,
    el('div', {class: 'due'}, giorno, tipo === 'spesa' && el('div', {class: 'scambio'}, scelte([['Carta', 'Carta'], ['Contanti', 'Contanti']], con, x => { con = x; }))),
    errore, el('button', {class: 'forte'}, v ? 'Salva le modifiche' : 'Aggiungi'),
    v && el('button', {type: 'button', class: 'togli', onclick: () => { d.close(); C.avviso('Eliminata.', D.togli(v.id)); }}, 'Elimina'));
  const d = C.finestra(v ? 'Modifica' : tipo === 'spesa' ? 'Nuova spesa' : 'Nuova entrata', f);
  importo.focus(); if (v) importo.select();
}

// ---------- Il mese ----------
const riga = v => el('li', {}, el('button', {type: 'button', class: 'voce', onclick: () => modulo(v)},
  el('span', {}, v.nota || (v.tipo === 'spesa' ? v.cat : v.stipendio ? 'Stipendio' : 'Entrata'), el('small', {}, v.tipo === 'spesa' ? `${v.cat}, ${v.con.toLowerCase()}` : v.stipendio ? 'Stipendio' : 'Entrata')),
  el('b', {class: v.tipo}, `${v.tipo === 'spesa' ? '' : '+'}${e(v.c)}`)));
const perGiorno = l => [...Map.groupBy(l.sort((a, b) => a.g === b.g ? b.m - a.m : a.g < b.g ? 1 : -1), v => v.g)].map(([g, x]) => el('section', {class: 'giorno'}, el('h3', {}, C.quale(g)), el('ul', {class: 'elenco'}, x.map(riga))));

// Il barattolo: pieno è quello che è entrato, ogni strato è proporzionale a dove è andato, in alto quello che resta.
function barattolo(r) {
  const strati = [['Fisse', r.fisse, 'fisse'], ['Salvadanaio', r.risparmio, 'salva'], ['Speso', r.speso, 'speso'], ['Resta', Math.max(0, r.resta), 'resta']].filter(s => s[1]);
  const tot = strati.reduce((a, s) => a + s[1], 0), alto = 262, giu = 308, g = svg('svg', {viewBox: strati.length ? '0 0 330 330' : '0 0 190 330', class: strati.length ? 'barattolo' : 'barattolo vuoto', role: 'img', 'aria-label': strati.map(s => `${s[0]} ${e(s[1])}`).join(', ') || 'Barattolo vuoto'});
  const corpo = 'M34 46C34 58 14 60 14 84V282Q14 310 42 310H148Q176 310 176 282V84C176 60 156 58 156 46Z';
  g.append(svg('defs', {}, svg('clipPath', {id: 'dentro'}, svg('path', {d: corpo}))), svg('path', {d: corpo, class: 'vetro'}));
  const p = svg('g', {'clip-path': 'url(#dentro)'}); g.append(p);
  let y = giu + 4, etichetta = 340;
  for (const [nome, c, classe] of strati) {
    const h = c / tot * alto; y -= h;
    p.append(svg('rect', {x: 0, y: y.toFixed(1), width: 200, height: (h + .5).toFixed(1), class: classe}), svg('path', {d: `M0 ${y.toFixed(1)}H200`, class: 'orlo'}));
    const cy = Math.min(etichetta - 42, y + h / 2); etichetta = cy;
    g.append(svg('path', {d: `M177 ${(y + h / 2).toFixed(1)}L196 ${cy.toFixed(1)}`, class: 'filo'}), Object.assign(svg('text', {x: 202, y: (cy - 1).toFixed(1), class: 'nome'}), {textContent: nome}), Object.assign(svg('text', {x: 202, y: (cy + 18).toFixed(1), class: 'quanto'}), {textContent: e(c)}));
  }
  g.append(svg('path', {d: corpo, class: 'bordo'}), svg('path', {d: 'M34 96V250', class: 'luce'}), svg('rect', {x: 26, y: 18, width: 138, height: 28, rx: 7, class: 'coperchio'}), svg('path', {d: 'M76 18H114', class: 'fessura'}));
  return g;
}
const cambiaMese = () => el('div', {class: 'mesi'},
  el('button', {type: 'button', 'aria-label': 'Mese prima', onclick: () => { mese = K.mesePiu(mese, -1); mostra(); }}, C.icona('M15 5l-7 7 7 7')), el('h1', {}, nomeMese(mese)),
  el('button', {type: 'button', 'aria-label': 'Mese dopo', disabled: mese >= K.mesePiu(attuale(), 1), onclick: () => { mese = K.mesePiu(mese, 1); mostra(); }}, C.icona('M9 5l7 7-7 7')));
function categoria(r, c) {
  const l = r.spese.filter(s => s.cat === c.nome);
  C.finestra(c.nome, el('p', {}, `${e(c.speso)} su ${e(c.budget)} a ${nomeMese(r.m, {month: 'long'}).toLowerCase()}.`), l.length ? el('div', {onclick: ev => { if (ev.target.closest('.voce')) ev.currentTarget.closest('dialog').close(); }}, perGiorno(l)) : el('p', {}, 'Nessuna spesa.'));
}
function paginaMese() {
  const r = K.mese(D, mese), vuota = !D.tutte('piano').length && !D.tutte('spesa').length && !D.tutte('entrata').length;
  if (vuota) return [el('header', {class: 'campo'}, el('div', {class: 'primo'}, el('h1', {}, 'Risparmi'), barattolo(r), el('p', {class: 'guida'}, 'Se hai il file preparato con i dati del tuo foglio, caricalo. Altrimenti parti dal budget.'),
    el('div', {class: 'fila'}, el('button', {type: 'button', class: 'scuro', onclick: D.carica}, 'Carica il file'), el('button', {type: 'button', class: 'chiaro', onclick: () => vai('budget')}, 'Imposta il budget'))))];
  const sopra = r.resta < 0, consigli = K.consigli(D, mese);
  return [el('header', {class: 'campo'}, cambiaMese(), el('div', {class: 'quadro'},
      el('div', {class: 'detto'}, el('p', {class: 'totale'}, e(Math.abs(r.resta))), el('p', {}, sopra ? 'in meno di quello che è entrato' : r.giorniRimasti ? 'restano, tolte fisse e salvadanaio' : 'rimasti a fine mese'),
        el('p', {class: 'entrato'}, `Entrati ${e(r.entrato)}${r.previsto && r.stipendio ? ', con lo stipendio previsto' : ''}`)), barattolo(r))),
    r.giorniRimasti > 0 && r.budget > 0 && el('section', {class: 'algiorno'}, el('b', {}, e(r.alGiorno)), el('p', {}, r.budget > r.speso ? `al giorno fino a fine mese, per stare nel budget di ${e(r.budget)}` : `al giorno: il budget di ${e(r.budget)} è finito, ${e(r.speso - r.budget)} in più`)),
    el('div', {class: 'colonne'}, el('section', {}, el('h2', {}, 'Dove vanno'), el('ul', {class: 'categorie'}, r.cat.map(c => {
      const oltre = c.speso > c.budget, tot = Math.max(c.speso, c.budget, 1);
      return el('li', {}, el('button', {type: 'button', onclick: () => categoria(r, c)}, el('span', {}, c.nome), el('b', {}, e(c.speso)),
        el('i', {class: 'barra', 'aria-hidden': 'true'}, el('i', {class: 'ok', stile: {width: `${Math.min(c.speso, c.budget) / tot * 100}%`}}), oltre && el('i', {class: 'oltre', stile: {width: `${(c.speso - c.budget) / tot * 100}%`}})),
        el('small', {}, oltre ? `${e(c.speso - c.budget)} oltre i ${e(c.budget)} previsti` : c.budget ? `restano ${e(c.budget - c.speso)} su ${e(c.budget)}` : 'nessun budget')));
    }))),
    consigli.length > 0 && el('section', {class: 'consigli'}, el('h2', {}, 'Da guardare'), consigli.slice(0, 4).map(([t, x]) => el('div', {}, el('h3', {}, t), el('p', {}, x)))))];
}

// ---------- Movimenti ----------
function paginaMovimenti() {
  const lista = el('div'), riempi = () => {
    const q = cerca.trim().toLowerCase(), l = [...D.tutte('spesa'), ...D.tutte('entrata')].filter(v => q ? `${v.nota} ${v.cat || 'entrata stipendio'} ${v.con || ''}`.toLowerCase().includes(q) : v.g.startsWith(mese));
    const sp = l.filter(v => v.tipo === 'spesa').reduce((a, v) => a + v.c, 0);
    lista.replaceChildren(...(l.length ? [el('p', {class: 'conto'}, `${l.length} ${l.length === 1 ? 'movimento' : 'movimenti'}, ${e(sp)} spesi${q ? ' in tutti i mesi' : ''}`), ...perGiorno(l)] : [el('p', {class: 'conto'}, q ? 'Nessun movimento con questa parola.' : 'Nessun movimento in questo mese. Tocca + per aggiungere il primo.')]));
  };
  riempi();
  return [el('header', {class: 'campo basso'}, cambiaMese()), el('div', {class: 'foglio'}, el('input', {id: 'cerca', type: 'search', placeholder: 'Cerca in tutti i mesi', 'aria-label': 'Cerca', value: cerca, oninput: ev => { cerca = ev.target.value; riempi(); }}), lista)];
}

// ---------- Anno ----------
function paginaAnno() {
  const con = new Set([...D.tutte('spesa'), ...D.tutte('entrata')].map(v => v.g.slice(0, 7))), fine = attuale(), mesi = Array.from({length: 6}, (_, i) => K.mesePiu(fine, i - 5)).map(m => ({...K.mese(D, m), ha: con.has(m)}));
  const uscite = r => r.fisse + r.speso, max = Math.max(1, ...mesi.filter(r => r.ha).map(r => Math.max(r.entrato, uscite(r)))), sotto = el('div', {class: 'letto', role: 'status'});
  const bottoni = mesi.map(r => el('button', {type: 'button', disabled: !r.ha, 'aria-label': nomeMese(r.m), onclick: () => mira(r)},
    el('span', {class: 'colonnine'}, r.ha && [el('i', {class: 'entra', stile: {height: `${r.entrato / max * 100}%`}}), el('i', {class: 'esce', stile: {height: `${uscite(r) / max * 100}%`}})]), nomeMese(r.m, {month: 'short'}).replace('.', '')));
  function mira(r) {
    bottoni.forEach((b, i) => b.setAttribute('aria-pressed', String(mesi[i] === r)));
    sotto.replaceChildren(el('h3', {}, nomeMese(r.m)), el('p', {}, `Entrati ${e(r.entrato)}, usciti ${e(uscite(r))}: ${r.entrato >= uscite(r) ? 'messi da parte' : 'mancano'} `, el('b', {}, e(Math.abs(r.entrato - uscite(r)))), '.'), el('button', {type: 'button', class: 'debole', onclick: () => { mese = r.m; vai('mese'); }}, 'Apri il mese'));
  }
  const conDati = mesi.filter(r => r.ha); if (conDati.length) mira(conDati.at(-1));
  const ob = D.tutte('obiettivo')[0], r0 = K.mese(D, fine), mancano = ob ? Math.max(0, ob.meta - ob.ora) : 0, quanti = r0.risparmio ? Math.ceil(mancano / r0.risparmio) : 0;
  return [el('header', {class: 'campo'}, el('h1', {class: 'solo'}, 'Andamento'), el('div', {class: 'grafico'}, bottoni), el('p', {class: 'legenda'}, el('i', {class: 'entra'}), 'Entrati', el('i', {class: 'esce'}), 'Usciti (fisse e spese)')),
    el('div', {class: 'foglio'}, conDati.length ? sotto : el('p', {}, 'Il grafico si riempie con le prime spese.'),
      conDati.length > 0 && el('details', {}, el('summary', {}, 'I numeri in tabella'), el('table', {}, el('thead', {}, el('tr', {}, ['Mese', 'Entrati', 'Usciti', 'Differenza'].map(t => el('th', {}, t)))), el('tbody', {}, conDati.map(r => el('tr', {}, el('td', {}, nomeMese(r.m, {month: 'short', year: '2-digit'})), el('td', {}, e(r.entrato, true)), el('td', {}, e(uscite(r), true)), el('td', {}, e(r.entrato - uscite(r), true))))))),
      el('section', {class: 'fondo'}, el('h2', {}, ob ? ob.nome : 'Il tuo fondo'), ob ? [el('p', {class: 'totale'}, e(ob.ora)), el('i', {class: 'barra'}, el('i', {class: 'ok', stile: {width: `${ob.meta ? Math.min(100, ob.ora / ob.meta * 100) : 0}%`}})),
        el('p', {}, !mancano ? `Obiettivo di ${e(ob.meta)} raggiunto.` : `Mancano ${e(mancano)} per arrivare a ${e(ob.meta)}.${quanti ? ` Con ${e(r0.risparmio)} al mese ci arrivi a ${nomeMese(K.mesePiu(fine, quanti)).toLowerCase()}.` : ''}`)] : el('p', {}, 'Scegli quanto vuoi mettere da parte: l\'app calcola quando ci arrivi.'),
        el('div', {class: 'fila'}, ob && el('button', {type: 'button', class: 'forte', onclick: () => versa(ob)}, 'Aggiungi al fondo'), el('button', {type: 'button', class: ob ? 'debole' : 'forte', onclick: () => obiettivo(ob)}, ob ? 'Modifica' : 'Crea il fondo'))))];
}
const campo = (nome, valore, id, altro = {}) => el('label', {}, nome, el('input', {id, inputmode: 'decimal', autocomplete: 'off', placeholder: '0,00', value: valore ? (valore / 100).toFixed(2).replace('.', ',') : '', ...altro}));
const leggi = i => i.value.trim() === '' ? 0 : K.cent(i.value);
function versa(ob) {
  const i = campo('Quanto hai spostato', 0, 'versa'), d = C.finestra('Aggiungi al fondo', el('form', {class: 'modulo', onsubmit: ev => { ev.preventDefault(); const c = leggi(i.querySelector('input')); if (!c) return C.avviso('Scrivi un importo.'); D.metti({...ob, ora: ob.ora + c}); d.close(); }}, i, el('button', {class: 'forte'}, 'Aggiungi')));
}
function obiettivo(ob) {
  const n = el('input', {id: 'ob-nome', value: ob?.nome || 'Fondo emergenze', maxlength: 60}), a = campo('Quanto c\'è adesso', ob?.ora, 'ob-ora'), b = campo('Dove vuoi arrivare', ob?.meta, 'ob-meta');
  const d = C.finestra('Il fondo', el('form', {class: 'modulo', onsubmit: ev => { ev.preventDefault(); const ora = leggi(a.querySelector('input')), meta = leggi(b.querySelector('input')); if (ora == null || !meta) return C.avviso('Controlla gli importi.'); D.metti({id: 'obiettivo', tipo: 'obiettivo', nome: n.value.trim() || 'Fondo', ora, meta}); d.close(); }}, el('label', {}, 'Nome', n), a, b, el('button', {class: 'forte'}, 'Salva')));
}

// ---------- Budget ----------
let bozza = null;
function paginaBudget() {
  const m = attuale(), p = K.piano(D, m);
  bozza ||= {stipendio: p.stipendio, risparmio: p.risparmio, cat: {...p.cat}, fisse: p.fisse.map(f => ({...f}))};
  const tot = el('p', {class: 'margine', role: 'status'}), somme = () => {
    const u = bozza.risparmio + K.CATEGORIE.reduce((a, c) => a + bozza.cat[c], 0) + bozza.fisse.reduce((a, f) => a + f.c, 0), d = bozza.stipendio - u;
    tot.replaceChildren(el('b', {}, e(Math.abs(d))), d < 0 ? ' in più dello stipendio: il piano non sta in piedi.' : ' di margine ogni mese.');
  };
  const conta = (nome, valore, id, metti) => { const l = campo(nome, valore, id, {oninput: ev => { const c = leggi(ev.target); ev.target.setAttribute('aria-invalid', String(c == null)); if (c != null) { metti(c); somme(); } }}); l.className = 'rigo'; return l; };
  somme();
  const fisse = el('div'), disegna = () => fisse.replaceChildren(...bozza.fisse.map((f, i) => el('div', {class: 'fissa'},
    el('input', {'aria-label': 'Nome della spesa fissa', value: f.nome, maxlength: 80, oninput: ev => { f.nome = ev.target.value; }}), el('input', {'aria-label': `Importo di ${f.nome || 'spesa fissa'}`, inputmode: 'decimal', value: (f.c / 100).toFixed(2).replace('.', ','), oninput: ev => { const c = leggi(ev.target); ev.target.setAttribute('aria-invalid', String(c == null)); if (c != null) { f.c = c; somme(); } }}),
    el('button', {type: 'button', 'aria-label': `Togli ${f.nome}`, onclick: () => { bozza.fisse.splice(i, 1); disegna(); somme(); }}, C.icona('M6 6l12 12M18 6L6 18')))));
  disegna();
  return [el('header', {class: 'campo basso'}, el('h1', {class: 'solo'}, 'Budget'), tot), el('form', {class: 'foglio budget', onsubmit: ev => {
    ev.preventDefault(); if (ev.target.querySelector('[aria-invalid=true]')) return C.avviso('Un importo non è un numero.');
    const b = bozza; bozza = null; D.metti({id: `piano-${m}`, tipo: 'piano', mese: m, ...b, fisse: b.fisse.filter(f => f.nome.trim() || f.c)}); C.avviso(`Budget salvato, da ${nomeMese(m, {month: 'long'}).toLowerCase()} in poi.`);
  }}, conta('Stipendio tipico', bozza.stipendio, 'b-stip', c => { bozza.stipendio = c; }), conta('Salvadanaio ogni mese', bozza.risparmio, 'b-risp', c => { bozza.risparmio = c; }),
    el('h2', {}, 'Spese di tutti i giorni'), K.CATEGORIE.map(c => conta(c, bozza.cat[c], `b-${c}`, x => { bozza.cat[c] = x; })),
    el('h2', {}, 'Spese fisse'), fisse, el('button', {type: 'button', class: 'debole', onclick: () => { bozza.fisse.push({nome: '', c: 0}); disegna(); fisse.lastChild.querySelector('input').focus(); }}, 'Aggiungi una spesa fissa'),
    el('button', {class: 'forte'}, 'Salva il budget')),
    el('div', {class: 'foglio'}, D.paginaCopie(), el('button', {type: 'button', class: 'debole', onclick: () => D.condividi(K.csv(D), `risparmi-${C.giorno()}.csv`, 'text/csv').catch(() => C.avviso('Non sono riuscito a creare il file.'))}, 'Esporta per Google Fogli'))];
}

// ---------- Navigazione ----------
const PAGINE = {mese: ['Mese', 'M7 3h10M6 7h12v11a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3zM6 13h12', paginaMese], movimenti: ['Movimenti', 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01', paginaMovimenti], nuova: ['Aggiungi', 'M12 5v14M5 12h14'], anno: ['Andamento', 'M5 20V11M12 20V4M19 20v-6', paginaAnno], budget: ['Budget', 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5', paginaBudget]};
function vai(p) { if (p === 'nuova') return modulo(); if (p !== 'budget') bozza = null; if (p === 'mese' && pagina === 'mese') mese = attuale(); pagina = p; mostra(); scrollTo(0, 0); }
function mostra() {
  document.querySelector('#nav').replaceChildren(...Object.entries(PAGINE).map(([id, [nome, d]]) => el('button', {type: 'button', class: id === 'nuova' ? 'nuova' : '', 'aria-current': id === pagina && 'page', 'aria-label': id === 'nuova' && 'Aggiungi spesa o entrata', onclick: () => vai(id)}, C.icona(d), id !== 'nuova' && nome)));
  const [testata, ...resto] = PAGINE[pagina][2]();
  vista.replaceChildren(...[testata, ...D.avvisi(), ...resto].filter(Boolean));
}
D.quandoCambia(() => { const y = scrollY; mostra(); scrollTo(0, y); });
D.pronto.then(mostra);
navigator.serviceWorker?.register('sw.js').catch(() => {});
window.D = D; // per le prove
}
