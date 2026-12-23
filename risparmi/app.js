{
const {el, svg} = C, e = K.euro, D = C.apri({nome: 'risparmi', app: 'Risparmi', valida: K.valida});
let pagina = 'mese', mese = C.giorno().slice(0, 7), cerca = '', scritto = '', correzione = null;
const vista = document.querySelector('#vista');
const nomeMese = (m, o = {month: 'long', year: 'numeric'}) => C.scrivi(`${m}-01`, o);
const attuale = () => C.giorno().slice(0, 7);

// ---------- Aggiungi e modifica ----------
function modulo(v, tipo = v?.tipo || 'spesa') {
  let cat = v?.cat || null, con = v?.con || 'Carta', stip = v?.stipendio ?? true;
  const importo = el('input', {id: 'importo', class: 'cifra', inputmode: 'decimal', autocomplete: 'off', placeholder: '0,00', 'aria-label': 'Importo in euro', value: v ? (v.c / 100).toFixed(2).replace('.', ',') : ''});
  const nota = el('input', {id: 'nota', autocomplete: 'off', maxlength: 200, placeholder: tipo === 'spesa' ? 'Che cosa hai comprato' : 'Per esempio: tredicesima', 'aria-label': 'Nome', value: v?.nota || ''});
  const det = el('input', {id: 'det', autocomplete: 'off', maxlength: 300, placeholder: 'Dettagli, se servono', 'aria-label': 'Dettagli', value: v?.det || ''});
  const giorno = el('input', {id: 'giorno', type: 'date', max: '2099-12-31', value: v?.g || (mese === attuale() ? C.giorno() : `${mese}-01`)});
  const errore = el('p', {class: 'errore', role: 'alert'});
  const scelte = (voci, quale, metti) => { const b = voci.map(([x, nome, stile]) => el('button', {type: 'button', class: stile || '', 'aria-pressed': String(quale === x), onclick: ev => { b.forEach(y => y.setAttribute('aria-pressed', String(y === ev.currentTarget))); metti(x); errore.textContent = ''; }}, nome)); return b; };
  const f = el('form', {class: 'modulo', novalidate: true, onsubmit: ev => {
    ev.preventDefault();
    const c = K.cent(importo.value);
    if (!c) { errore.textContent = 'Scrivi un importo, per esempio 12,50.'; importo.focus(); return; }
    if (tipo === 'spesa' && !cat) { errore.textContent = 'Scegli una categoria.'; return; }
    if (!C.eGiorno(giorno.value)) { errore.textContent = 'Scegli una data.'; return; }
    const base = {id: v?.id, tipo, c, g: giorno.value, nota: nota.value.trim(), det: det.value.trim()};
    D.metti(tipo === 'spesa' ? {...base, cat, con} : {...base, stipendio: stip});
    d.close(); C.avviso(v ? 'Modificata.' : tipo === 'spesa' ? `${e(c)} in ${cat}` : `Entrata di ${e(c)}`);
  }},
    !v && el('div', {class: 'scambio'}, scelte([['spesa', 'Spesa'], ['entrata', 'Entrata']], tipo, t => { d.close(); modulo(null, t); })),
    el('div', {class: 'grande'}, importo, el('span', {'aria-hidden': 'true'}, '€')),
    tipo === 'spesa' ? el('div', {class: 'griglia', role: 'group', 'aria-label': 'Categoria'}, scelte(K.CATEGORIE.map(c => [c, c]), cat, x => { cat = x; })) : el('div', {class: 'scambio'}, scelte([[true, 'Stipendio'], [false, 'Altra entrata']], stip, x => { stip = x; })),
    nota, det,
    el('div', {class: 'due'}, giorno, tipo === 'spesa' && el('div', {class: 'scambio'}, scelte([['Carta', 'Carta'], ['Contanti', 'Contanti']], con, x => { con = x; }))),
    errore, el('button', {class: 'forte'}, v ? 'Salva le modifiche' : 'Aggiungi'),
    v && el('button', {type: 'button', class: 'togli', onclick: () => { d.close(); C.avviso('Eliminata.', D.togli(v.id)); }}, 'Elimina'));
  const d = C.finestra(v ? 'Modifica' : tipo === 'spesa' ? 'Nuova spesa' : 'Nuova entrata', f);
  importo.focus(); if (v) importo.select();
}

// ---------- Il mese ----------
const riga = v => el('li', {}, el('button', {type: 'button', class: 'voce', onclick: () => modulo(v)},
  el('span', {}, v.nota || (v.tipo === 'spesa' ? v.cat : v.stipendio ? 'Stipendio' : 'Entrata'), el('small', {}, [v.tipo === 'spesa' ? `${v.cat}, ${v.con.toLowerCase()}` : 'Entrata', v.det].filter(Boolean).join('. '))),
  el('b', {class: v.tipo}, `${v.tipo === 'spesa' ? '' : '+'}${e(v.c)}`)));
const perGiorno = l => [...Map.groupBy(l.sort((a, b) => a.g === b.g ? b.m - a.m : a.g < b.g ? 1 : -1), v => v.g)].map(([g, x]) => el('section', {class: 'giorno'}, el('h3', {}, C.quale(g)), el('ul', {class: 'elenco'}, x.map(riga))));

// La torta: uno spicchio per categoria, dal più grande in senso orario. Nome e importo stanno accanto.
function torta(r) {
  let l = r.cat.filter(c => c.speso).sort((a, b) => b.speso - a.speso); if (l.length > 7) l = [...l.slice(0, 6), {nome: 'Il resto', speso: l.slice(6).reduce((a, c) => a + c.speso, 0)}];
  const X = 180, Y = 150, R = 94, g = svg('svg', {viewBox: l.length ? '0 0 360 300' : '80 50 200 200', class: l.length ? 'torta' : 'torta vuota', role: 'img', 'aria-label': l.map(c => `${c.nome} ${e(c.speso)}`).join(', ') || 'Nessuna spesa'});
  if (!l.length) { g.append(svg('circle', {cx: X, cy: Y, r: R, class: 'piatto'})); return g; }
  let giro = -Math.PI / 2; const punto = (a, d) => [X + Math.cos(a) * d, Y + Math.sin(a) * d], posti = l.map(c => { const da = giro, a = giro += c.speso / r.speso * 2 * Math.PI, m = (da + a) / 2; return {c, da, a, m, destra: Math.cos(m) >= 0, y: punto(m, R + 12)[1]}; });
  for (const {c, da, a} of posti) {
    const d = l.length === 1 ? `M${X} ${Y - R}A${R} ${R} 0 1 1 ${X - .01} ${Y - R}Z` : `M${X} ${Y}L${punto(da, R).map(n => n.toFixed(2)).join(' ')}A${R} ${R} 0 ${a - da > Math.PI ? 1 : 0} 1 ${punto(a, R).map(n => n.toFixed(2)).join(' ')}Z`;
    const f = svg('path', {d, class: `spicchio c-${c.nome.replace(' ', '')}`}); if (c.budget != null) f.addEventListener('click', () => categoria(r, c)); g.append(f);
  }
  // Scritte in due colonne: distanti almeno 40, mai fuori dal disegno.
  for (const lato of [true, false]) {
    const q = posti.filter(o => o.destra === lato).sort((a, b) => a.y - b.y); let y = -99;
    for (const o of q) y = o.y = Math.max(20, o.y, y + 40); y = 999; for (const o of q.reverse()) y = o.y = Math.min(280, o.y, y - 40);
    for (const {c, m, y: t} of q) { const [x1, y1] = punto(m, R + 2), x = lato ? 290 : 70, fine = lato ? 'start' : 'end';
      g.append(svg('path', {d: `M${x1.toFixed(1)} ${y1.toFixed(1)}L${lato ? 285 : 75} ${t.toFixed(1)}`, class: 'filo'}), Object.assign(svg('text', {x, y: (t - 2).toFixed(1), class: 'nome', 'text-anchor': fine}), {textContent: c.nome}), Object.assign(svg('text', {x, y: (t + 15).toFixed(1), class: 'quanto', 'text-anchor': fine}), {textContent: e(c.speso)})); }
  }
  const su = Math.min(Y - R - 6, ...posti.map(o => o.y - 16)), giu = Math.max(Y + R + 6, ...posti.map(o => o.y + 21)); g.setAttribute('viewBox', `-16 ${su} 392 ${giu - su}`);
  return g;
}

// ---------- La casella: scrivi come ti viene, l'app capisce ----------
function casella() {
  const sotto = el('div', {class: 'capito', 'aria-live': 'polite'}), t = el('textarea', {id: 'scrivi', rows: 1, enterkeyhint: 'done', autocomplete: 'off', placeholder: '12,50 pizza', 'aria-label': 'Scrivi una spesa, per esempio 12,50 pizza', value: scritto,
    oninput: () => { scritto = t.value; correzione = null; capisci(); }, onkeydown: ev => { if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) { ev.preventDefault(); segna(); } }});
  const ora = () => { const r = K.leggi(D, scritto); if (r.buone.length === 1 && correzione) Object.assign(r.buone[0], correzione); return r; };
  function capisci() {
    const {buone, no} = ora(), v = buone[0]; t.style.height = 'auto'; if (scritto) t.style.height = `${Math.min(220, t.scrollHeight + 4)}px`;
    if (!scritto.trim()) return sotto.replaceChildren();
    if (!v) return sotto.replaceChildren(el('p', {}, 'Manca il prezzo.'));
    if (buone.length > 1 || no.length) { const m = buone.filter(x => x.tipo).length, p = buone.length - m; return sotto.replaceChildren(el('p', {}, [m && `${m} ${m === 1 ? 'movimento' : 'movimenti'}`, p && `${p} ${p === 1 ? 'voce' : 'voci'} del piano`, no.length && `${no.length} ${no.length === 1 ? 'riga' : 'righe'} senza prezzo`].filter(Boolean).join(', '))); }
    if (v.genere) return sotto.replaceChildren(el('p', {}, `Piano del mese: ${v.nome}, ${e(v.c)}`));
    if (v.tipo === 'entrata') return sotto.replaceChildren(el('p', {}, `Entrata di ${e(v.c)}, ${C.quale(v.g).toLowerCase()}`));
    const cambia = x => { correzione = {...correzione, ...x}; capisci(); };
    sotto.replaceChildren(el('p', {}, `${e(v.c)}, ${C.quale(v.g).toLowerCase()}`), el('select', {id: 'cat-capita', 'aria-label': 'Categoria', onchange: ev => cambia({cat: ev.target.value})}, K.CATEGORIE.map(c => el('option', {value: c, selected: c === v.cat}, c))), el('button', {type: 'button', 'aria-label': `Pagato con ${v.con}, tocca per cambiare`, onclick: () => cambia({con: v.con === 'Carta' ? 'Contanti' : 'Carta'})}, v.con));
  }
  function segna() {
    const {buone, no} = ora(); if (!buone.length) { capisci(); return t.focus(); }
    const lista = buone.length > 1, v = buone[0];
    scritto = no.join('\n'); correzione = null; if (v.g && !buone.some(x => x.g?.startsWith(mese))) mese = v.g.slice(0, 7);
    const prima = new Set([...D.tutte('spesa'), ...D.tutte('entrata')].map(x => x.id)), r = K.aggiungi(D, buone, lista), nuove = [...D.tutte('spesa'), ...D.tutte('entrata')].filter(x => !prima.has(x.id));
    mostra(); document.querySelector('#scrivi')?.blur();
    C.avviso(no.length ? `Segnato il resto: ${no.length === 1 ? 'questa riga non ha' : 'queste righe non hanno'} un prezzo.` : lista ? `Segnati ${r.messe}${r.ripetute ? `, ${r.ripetute} c'erano già` : ''}.` : v.genere ? 'Piano aggiornato.' : v.tipo === 'entrata' ? `Entrata di ${e(v.c)}` : `${e(v.c)} in ${v.cat}`, nuove.length && !r.piano ? () => nuove.forEach(x => D.togli(x.id)) : null);
  }
  requestAnimationFrame(capisci);
  return el('form', {class: 'casella', onsubmit: ev => { ev.preventDefault(); segna(); }}, el('div', {}, t, el('button', {}, 'Segna')), sotto);
}
const cambiaMese = () => el('div', {class: 'mesi'},
  el('button', {type: 'button', 'aria-label': 'Mese prima', onclick: () => { mese = K.mesePiu(mese, -1); mostra(); }}, C.icona('M15 5l-7 7 7 7')), el('h1', {}, nomeMese(mese)),
  el('button', {type: 'button', 'aria-label': 'Mese dopo', disabled: mese >= K.mesePiu(attuale(), 1), onclick: () => { mese = K.mesePiu(mese, 1); mostra(); }}, C.icona('M9 5l7 7-7 7')));
function categoria(r, c) {
  const l = r.spese.filter(s => s.cat === c.nome);
  C.finestra(c.nome, el('p', {}, `${e(c.speso)}${c.budget ? ` su ${e(c.budget)}` : ''} a ${nomeMese(r.m, {month: 'long'}).toLowerCase()}.`), l.length ? el('div', {onclick: ev => { if (ev.target.closest('.voce')) ev.currentTarget.closest('dialog').close(); }}, perGiorno(l)) : el('p', {}, 'Nessuna spesa.'));
}
const elencoMovimenti = l => l.length ? [el('p', {class: 'conto'}, `${l.length} ${l.length === 1 ? 'movimento' : 'movimenti'}`), ...perGiorno(l)] : [el('p', {class: 'conto'}, 'Niente, per ora.')];
function paginaMese() {
  const r = K.mese(D, mese), sopra = r.resta < 0, consigli = K.consigli(D, mese), mov = [...D.tutte('spesa'), ...D.tutte('entrata')], lista = el('div');
  const riempi = () => { const q = cerca.trim().toLowerCase(); lista.replaceChildren(...elencoMovimenti(mov.filter(v => q ? `${v.nota} ${v.det || ''} ${v.cat || 'entrata'} ${v.con || ''}`.toLowerCase().includes(q) : v.g.startsWith(mese)))); }; riempi();
  return [el('header', {class: 'campo'}, cambiaMese(), casella(), el('div', {class: 'quadro'},
      el('div', {class: 'detto'}, el('p', {class: 'totale'}, e(r.speso)), el('p', {}, `spesi a ${nomeMese(mese, {month: 'long'}).toLowerCase()}`),
        r.entrato > 0 && el('p', {class: 'avanza'}, sopra ? 'Sei sotto di ' : 'Ti restano ', el('b', {}, e(Math.abs(r.resta))), r.fisse + r.risparmio > 0 && ', tolte spese fisse e salvadanaio', '.', r.previsto && r.stipendio > 0 && ` Conta anche lo stipendio previsto di ${e(r.stipendio)}, non ancora segnato.`)), torta(r))),
    r.giorniRimasti > 0 && r.budget > 0 && el('section', {class: 'algiorno'}, el('b', {}, e(r.alGiorno)), el('p', {}, r.budget > r.speso ? `al giorno fino a fine mese, per stare nel budget di ${e(r.budget)}` : `al giorno: il budget di ${e(r.budget)} è finito, ${e(r.speso - r.budget)} in più`)),
    el('div', {class: 'colonne'}, el('div', {class: 'pila'}, r.speso > 0 && el('section', {}, el('h2', {}, 'Dove vanno'), el('ul', {class: 'categorie'}, r.cat.filter(c => c.speso).sort((a, b) => b.speso - a.speso).map(c => el('li', {}, el('button', {type: 'button', onclick: () => categoria(r, c)}, el('i', {class: `tacca c-${c.nome}`}), el('span', {}, c.nome, el('small', {}, `${Math.round(c.speso / r.speso * 100)}% ${c.budget ? c.speso > c.budget ? `, ${e(c.speso - c.budget)} oltre il budget` : `, restano ${e(c.budget - c.speso)}` : ''}`.replace(' ,', ','))), el('b', {}, e(c.speso))))))),
      r.speso > 0 && consigli.length > 0 && el('section', {class: 'consigli'}, el('h2', {}, 'Da guardare'), consigli.slice(0, 2).map(([t, x]) => el('div', {}, el('h3', {}, t), el('p', {}, x))))),
      mov.length > 0 && el('section', {}, el('h2', {}, 'Movimenti'), el('input', {id: 'cerca', type: 'search', placeholder: 'Cerca in tutti i mesi', 'aria-label': 'Cerca', value: cerca, oninput: ev => { cerca = ev.target.value; riempi(); }}), lista))];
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
    const u = bozza.risparmio + K.CATEGORIE.reduce((a, c) => a + (bozza.cat[c] || 0), 0) + bozza.fisse.reduce((a, f) => a + f.c, 0), d = bozza.stipendio - u;
    tot.replaceChildren(el('b', {}, e(Math.abs(d))), d < 0 ? ' in più dello stipendio: il piano non sta in piedi.' : ' di margine ogni mese.');
  };
  const conta = (nome, valore, id, metti) => { const l = campo(nome, valore, id, {oninput: ev => { const c = leggi(ev.target); ev.target.setAttribute('aria-invalid', String(c == null)); if (c != null) { metti(c); somme(); } }}); l.className = 'rigo'; return l; };
  somme();
  const fisse = el('div'), disegna = () => fisse.replaceChildren(...bozza.fisse.map((f, i) => el('div', {class: 'fissa'},
    el('input', {'aria-label': 'Nome della spesa fissa', value: f.nome, maxlength: 80, oninput: ev => { f.nome = ev.target.value; }}), el('input', {'aria-label': `Importo di ${f.nome || 'spesa fissa'}`, inputmode: 'decimal', value: (f.c / 100).toFixed(2).replace('.', ','), oninput: ev => { const c = leggi(ev.target); ev.target.setAttribute('aria-invalid', String(c == null)); if (c != null) { f.c = c; somme(); } }}),
    el('button', {type: 'button', 'aria-label': `Togli ${f.nome}`, onclick: () => { bozza.fisse.splice(i, 1); disegna(); somme(); }}, C.icona('M6 6l12 12M18 6L6 18')))));
  disegna();
  return [el('header', {class: 'campo basso'}, el('h1', {class: 'solo'}, 'Il piano'), tot), el('form', {class: 'foglio budget', onsubmit: ev => {
    ev.preventDefault(); if (ev.target.querySelector('[aria-invalid=true]')) return C.avviso('Un importo non è un numero.');
    const b = bozza; bozza = null; D.metti({id: `piano-${m}`, tipo: 'piano', mese: m, ...b, fisse: b.fisse.filter(f => f.nome.trim() || f.c)}); C.avviso(`Piano salvato, da ${nomeMese(m, {month: 'long'}).toLowerCase()} in poi.`);
  }}, conta('Stipendio tipico', bozza.stipendio, 'b-stip', c => { bozza.stipendio = c; }), conta('Salvadanaio ogni mese', bozza.risparmio, 'b-risp', c => { bozza.risparmio = c; }),
    el('h2', {}, 'Budget per categoria'), K.CATEGORIE.map(c => conta(c, bozza.cat[c], `b-${c}`, x => { bozza.cat[c] = x; })),
    el('h2', {}, 'Spese fisse'), fisse, el('button', {type: 'button', class: 'debole', onclick: () => { bozza.fisse.push({nome: '', c: 0}); disegna(); fisse.lastChild.querySelector('input').focus(); }}, 'Aggiungi una spesa fissa'),
    el('button', {class: 'forte'}, 'Salva il piano')),
    el('div', {class: 'foglio'}, D.paginaCopie(), el('button', {type: 'button', class: 'debole', onclick: () => D.condividi(K.csv(D), `risparmi-${C.giorno()}.csv`, 'text/csv').catch(() => C.avviso('Non sono riuscito a creare il file.'))}, 'Esporta per Google Fogli'))];
}

// ---------- Navigazione ----------
const PAGINE = {mese: ['Mese', 'M12 3a9 9 0 1 0 9 9h-9zM16 3.5A9 9 0 0 1 20.5 8H16z', paginaMese], anno: ['Andamento', 'M5 20V11M12 20V4M19 20v-6', paginaAnno], budget: ['Piano', 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5', paginaBudget]};
function vai(p) { if (p !== 'budget') bozza = null; if (p === 'mese' && pagina === 'mese') mese = attuale(); pagina = p; mostra(); scrollTo(0, 0); }
function mostra() {
  document.querySelector('#nav').replaceChildren(...Object.entries(PAGINE).map(([id, [nome, d]]) => el('button', {type: 'button', 'aria-current': id === pagina && 'page', onclick: () => vai(id)}, C.icona(d), nome)));
  const [testata, ...resto] = PAGINE[pagina][2]();
  vista.replaceChildren(...[testata, ...D.avvisi(), ...resto].filter(Boolean));
}
D.quandoCambia(() => { if (pagina === 'mese' && mese > attuale()) mese = attuale(); const y = scrollY; mostra(); scrollTo(0, y); });
D.pronto.then(mostra);
navigator.serviceWorker?.register('sw.js').catch(() => {});
window.D = D; // per le prove
}
