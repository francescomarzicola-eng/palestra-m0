{
const {el, svg} = C, e = K.euro, D = C.apri({nome: 'risparmi', app: 'Risparmi', valida: K.valida});
let pagina = 'mese', mese = C.giorno().slice(0, 7), cerca = '', scritto = '', correzione = null, scelta = null, nuova = true;
const vista = document.querySelector('#vista');
const nomeMese = (m, o = {month: 'long', year: 'numeric'}) => C.scrivi(`${m}-01`, o);
const attuale = () => C.giorno().slice(0, 7);

const ICONE = {Casa: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6', Cibo: 'M6 3v6a2.5 2.5 0 0 0 5 0V3M8.5 11.5V21M17 21V3c-2 1.5-3 4-3 8h3', Trasporti: 'M5 16H2.5v-4L6 11l2.5-4H15l3.5 4 3 1v4H19M9 16h6M7 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4M17 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4M12 7v4M6 11h12', Svago: 'M4 7h16v3.5a1.5 1.5 0 0 0 0 3V17H4v-3.5a1.5 1.5 0 0 0 0-3zM14 7v2M14 11v2M14 15v2', Shopping: 'M5 8h14l1 12H4zM9 11V7a3 3 0 0 1 6 0v4', Regali: 'M4 9h16v4H4zM6 13v7h12v-7M12 9v11M12 9C7 9 7 4 9.5 4S12 9 12 9s0-5 2.5-5S17 9 12 9', Salute: 'M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z', Abbonamenti: 'M5 11a7 7 0 0 1 12-4l2 2M19 4.5V9h-4.5M19 13a7 7 0 0 1-12 4l-2-2M5 19.5V15h4.5', Altro: 'M6 12h.01M12 12h.01M18 12h.01', Entrata: 'M12 4v14M6 12l6 6 6-6', Stipendio: 'M3 7h18v11H3zM12 10a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M6 10v5M18 10v5', Vendite: 'M4 12V4h8l8 8-8 8zM8.5 8h.01', Sito: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18'};
const segnoFonte = f => ({Stipendio: 'Stipendio', Vendite: 'Vendite', 'Sito dropshipping': 'Sito'})[f] || 'Entrata', bolloFonte = f => el('i', {class: 'bollo c-Entrata'}, C.icona(ICONE[segnoFonte(f)]));
const bollo = c => el('i', {class: `bollo c-${c}`}, C.icona(ICONE[c] || ICONE.Altro));
// ---------- Aggiungi e modifica ----------
function modulo(v, tipo = v?.tipo || 'spesa', da = 'Stipendio') {
  let cat = v?.cat || null, con = v?.con || 'Carta', fonte = v?.tipo === 'entrata' ? K.fonte(v) : da;
  const importo = el('input', {id: 'importo', class: 'cifra', inputmode: 'decimal', autocomplete: 'off', placeholder: '0,00', 'aria-label': 'Importo in euro', value: v ? (v.c / 100).toFixed(2).replace('.', ',') : ''});
  const nota = el('input', {id: 'nota', autocomplete: 'off', maxlength: 200, placeholder: tipo === 'spesa' ? 'Che cosa hai comprato' : 'Nota, se serve', 'aria-label': 'Nome', value: v?.nota || ''});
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
    D.metti(tipo === 'spesa' ? {...base, cat, con} : {...base, stipendio: fonte === 'Stipendio' && !K.tredicesima(nota.value), fonte});
    d.close(); C.avviso(v ? 'Modificata.' : tipo === 'spesa' ? `${e(c)} in ${cat}` : `${fonte}: ${e(c)}`);
  }},
    !v && el('div', {class: 'scambio'}, scelte([['spesa', 'Spesa'], ['entrata', 'Entrata']], tipo, t => { d.close(); modulo(null, t); })),
    el('div', {class: 'grande'}, importo, el('span', {'aria-hidden': 'true'}, '€')),
    tipo === 'spesa' ? el('div', {class: 'griglia', role: 'group', 'aria-label': 'Categoria'}, scelte(K.CATEGORIE.map(c => [c, c]), cat, x => { cat = x; })) : el('div', {class: 'griglia fonti', role: 'group', 'aria-label': 'Da dove arriva'}, scelte(K.FONTI.map(f => [f, f]), fonte, x => { fonte = x; })),
    nota, det,
    el('div', {class: 'due'}, giorno, tipo === 'spesa' && el('div', {class: 'scambio'}, scelte([['Carta', 'Carta'], ['Contanti', 'Contanti']], con, x => { con = x; }))),
    errore, el('button', {class: 'forte'}, v ? 'Salva le modifiche' : 'Aggiungi'),
    v && el('button', {type: 'button', class: 'togli', onclick: () => { d.close(); C.avviso('Eliminata.', D.togli(v.id)); }}, 'Elimina'));
  const d = C.finestra(v ? 'Modifica' : tipo === 'spesa' ? 'Nuova spesa' : 'Nuova entrata', f);
  importo.focus(); if (v) importo.select();
}

// ---------- Il mese ----------
const riga = v => el('li', {}, el('button', {type: 'button', class: 'voce', onclick: () => modulo(v)}, v.tipo === 'spesa' ? bollo(v.cat) : bolloFonte(K.fonte(v)),
  el('span', {}, v.nota || (v.tipo === 'spesa' ? v.cat : K.fonte(v)), el('small', {}, [v.tipo === 'spesa' ? `${v.cat}, ${v.con.toLowerCase()}` : `Entrata, ${K.fonte(v).toLowerCase()}`, v.det].filter(Boolean).join('. '))),
  el('b', {class: v.tipo}, `${v.tipo === 'spesa' ? '' : '+'}${e(v.c)}`)));
const perGiorno = l => [...Map.groupBy(l.sort((a, b) => a.g === b.g ? b.m - a.m : a.g < b.g ? 1 : -1), v => v.g)].map(([g, x]) => el('section', {class: 'giorno'}, el('h3', {}, C.quale(g)), el('ul', {class: 'elenco'}, x.map(riga))));

// La torta: uno spicchio per categoria, dal più grande in senso orario. Toccando o trascinando il dito si sceglie lo spicchio.
function torta(r) {
  let l = r.cat.filter(c => c.speso).sort((a, b) => b.speso - a.speso); if (l.length > 7) l = [...l.slice(0, 6), {nome: 'Il resto', speso: l.slice(6).reduce((a, c) => a + c.speso, 0), quante: l.slice(6).reduce((a, c) => a + c.quante, 0)}];
  if (!l.length) return el('div', {class: 'grafico-torta'}, svg('svg', {viewBox: '0 0 300 300', class: 'torta vuota', role: 'img', 'aria-label': 'Nessuna spesa'}, svg('circle', {cx: 150, cy: 150, r: 118, class: 'piatto'})), el('p', {class: 'vuoto'}, 'La prima spesa accende la torta.'));
  const M = 150, R = 128, g = svg('svg', {viewBox: '0 0 300 300', class: nuova ? 'torta entra-ora' : 'torta', role: 'group', 'aria-label': 'Spese per categoria'}), sotto = el('div', {class: 'scelto', 'aria-live': 'polite'}); nuova = false;
  const punto = (a, d) => [M + Math.cos(a) * d, M + Math.sin(a) * d].map(n => n.toFixed(2)).join(' '), perc = c => Math.round(c.speso / r.speso * 100) || '<1'; let giro = -Math.PI / 2;
  const fette = l.map((c, i) => {
    const da = giro, a = giro += c.speso / r.speso * 2 * Math.PI, m = (da + a) / 2, solo = l.length === 1, d = solo ? `M${M} ${M - R}A${R} ${R} 0 1 1 ${M - .01} ${M - R}Z` : `M${M} ${M}L${punto(da, R)}A${R} ${R} 0 ${a - da > Math.PI ? 1 : 0} 1 ${punto(a, R)}Z`;
    const f = svg('g', {class: 'fetta', tabindex: 0, role: 'button', 'aria-label': `${c.nome}, ${e(c.speso)}, ${perc(c)} per cento`}, svg('path', {d, class: `spicchio c-${c.nome.replace(' ', '')}`}));
    f.style.setProperty('--x', `${solo ? 0 : Math.cos(m) * 13}px`); f.style.setProperty('--y', `${solo ? 0 : Math.sin(m) * 13}px`); f.style.setProperty('--n', i);
    if (a - da > .42) { const [x, y] = solo ? [M, M] : punto(m, R * .66).split(' ').map(Number); f.append(svg('path', {d: ICONE[c.nome] || ICONE.Altro, class: 'segno-f', transform: `translate(${x - 17} ${y - 17}) scale(1.42)`})); }
    f.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); scegli(c.nome, true); } }); g.append(f); return {f, c, da, a};
  });
  function scegli(n, cambia) {
    scelta = cambia && scelta === n ? null : n; const q = fette.find(x => x.c.nome === scelta); if (!q) scelta = null; g.classList.toggle('con-scelta', Boolean(q));
    fette.forEach(x => { x.f.classList.toggle('su', x === q); x.f.setAttribute('aria-pressed', String(x === q)); });
    if (!q) return sotto.replaceChildren(el('p', {class: 'invito'}, 'Tocca uno spicchio, o scorrici sopra col dito.'));
    const {c} = q; sotto.replaceChildren(bollo(c.nome.replace(' ', '')), el('p', {}, el('b', {}, `${c.nome}, ${e(c.speso)}`), el('small', {}, `${perc(c)}% del mese, ${c.quante} ${c.quante === 1 ? 'spesa' : 'spese'}${c.budget ? c.speso > c.budget ? `, ${e(c.speso - c.budget)} oltre il budget` : `, restano ${e(c.budget - c.speso)}` : ''}`)), c.budget != null && el('button', {type: 'button', onclick: () => categoria(r, c)}, 'Vedi'));
  }
  // Quale spicchio c'è sotto il dito: si calcola dall'angolo, così funziona anche mentre si trascina.
  const sotto_il_dito = ev => { const b = g.getBoundingClientRect(), x = (ev.clientX - b.left) / b.width * 300 - M, y = (ev.clientY - b.top) / b.height * 300 - M; if (Math.hypot(x, y) > R + 14) return null; let a = Math.atan2(y, x); if (a < -Math.PI / 2) a += 2 * Math.PI; return fette.find(q => a >= q.da && a < q.a)?.c.nome || fette.at(-1).c.nome; };
  let prima = null, mosso = false, da = null;
  g.addEventListener('pointerdown', ev => { da = sotto_il_dito(ev); prima = scelta; mosso = false; try { g.setPointerCapture(ev.pointerId); } catch {} if (!da) scegli(null); else scegli(da); });
  g.addEventListener('pointermove', ev => { if (!da || ev.pointerType === 'mouse' && !ev.buttons) return; const n = sotto_il_dito(ev); if (n && n !== scelta) { mosso = true; scegli(n); } });
  g.addEventListener('pointerup', () => { if (da && !mosso && prima === da) scegli(null); da = null; }); g.addEventListener('pointercancel', () => { da = null; });
  scegli(scelta); return el('div', {class: 'grafico-torta'}, sotto, g);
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
    const cambia = x => { correzione = {...correzione, ...x}; capisci(); };
    if (v.tipo === 'entrata') return sotto.replaceChildren(el('p', {}, `Entrata di ${e(v.c)}, ${C.quale(v.g).toLowerCase()}`), el('select', {id: 'fonte-capita', 'aria-label': 'Da dove arriva', onchange: ev => cambia({fonte: ev.target.value, stipendio: ev.target.value === 'Stipendio'})}, K.FONTI.map(f => el('option', {value: f, selected: f === v.fonte}, f))));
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
  el('button', {type: 'button', 'aria-label': 'Mese prima', onclick: () => { mese = K.mesePiu(mese, -1); scelta = null; nuova = true; mostra(); }}, C.icona('M15 5l-7 7 7 7')), el('h1', {}, nomeMese(mese)),
  el('button', {type: 'button', 'aria-label': 'Mese dopo', disabled: mese >= K.mesePiu(attuale(), 1), onclick: () => { mese = K.mesePiu(mese, 1); scelta = null; nuova = true; mostra(); }}, C.icona('M9 5l7 7-7 7')));
function categoria(r, c) {
  const l = r.spese.filter(s => s.cat === c.nome);
  C.finestra(c.nome, el('p', {}, `${e(c.speso)}${c.budget ? ` su ${e(c.budget)}` : ''} a ${nomeMese(r.m, {month: 'long'}).toLowerCase()}.`), l.length ? el('div', {onclick: ev => { if (ev.target.closest('.voce')) ev.currentTarget.closest('dialog').close(); }}, perGiorno(l)) : el('p', {}, 'Nessuna spesa.'));
}
// Le entrate del mese, divise per provenienza. Il più apre il modulo già impostato, la riga mostra i singoli incassi.
const perMese = () => nomeMese(mese, {month: 'long'}).toLowerCase();
function fonte(f) {
  const d = C.finestra(f.nome, el('p', {}, `${e(f.c)} a ${perMese()}.`), el('div', {onclick: ev => { if (ev.target.closest('.voce')) d.close(); }}, perGiorno(f.voci)), el('button', {type: 'button', class: 'forte', onclick: () => { d.close(); modulo(null, 'entrata', f.nome); }}, 'Aggiungi'));
}
const entrate = r => el('section', {class: 'entrate'}, el('div', {class: 'capo'}, el('h2', {}, 'Entrate'), el('b', {}, e(r.incassato))),
  el('ul', {class: 'fonte'}, r.fonti.map(f => { const n = f.voci.length, aspetta = f.nome === 'Stipendio' && r.previsto && r.piano.stipendio > 0;
    return el('li', {}, el('button', {type: 'button', class: 'nome', onclick: () => n ? fonte(f) : modulo(null, 'entrata', f.nome)}, bolloFonte(f.nome), el('span', {}, f.nome, el('small', {}, n ? `${n} ${n === 1 ? 'entrata' : 'entrate'}, ${Math.round(f.c / r.incassato * 100)}%` : !aspetta && 'Ancora niente', aspetta && `${n ? '. ' : ''}Mensile previsto: ${e(r.piano.stipendio)}`)), el('b', {class: n ? 'entrata' : 'zero'}, e(f.c))),
      el('button', {type: 'button', class: 'piu', 'aria-label': `Aggiungi un'entrata: ${f.nome}`, onclick: () => modulo(null, 'entrata', f.nome)}, C.icona('M12 5v14M5 12h14'))); })));
const elencoMovimenti = l => l.length ? [el('p', {class: 'conto'}, `${l.length} ${l.length === 1 ? 'movimento' : 'movimenti'}`), ...perGiorno(l)] : [el('p', {class: 'conto'}, 'Niente, per ora.')];
function paginaMese() {
  const r = K.mese(D, mese), sopra = r.resta < 0, consigli = K.consigli(D, mese), mov = [...D.tutte('spesa'), ...D.tutte('entrata')], lista = el('div');
  const riempi = () => { const q = cerca.trim().toLowerCase(); lista.replaceChildren(...elencoMovimenti(mov.filter(v => q ? `${v.nota} ${v.det || ''} ${v.cat || `entrata ${K.fonte(v)}`} ${v.con || ''}`.toLowerCase().includes(q) : v.g.startsWith(mese)))); }; riempi();
  return [el('header', {class: 'campo'}, cambiaMese(), casella(), el('div', {class: 'quadro'},
      el('div', {class: 'detto'}, el('p', {class: 'totale'}, e(r.speso)), el('p', {}, `spesi a ${nomeMese(mese, {month: 'long'}).toLowerCase()}`),
        r.entrato > 0 && el('p', {class: 'avanza'}, sopra ? 'Sei sotto di ' : 'Ti restano ', el('b', {}, e(Math.abs(r.resta))), r.fisse + r.risparmio > 0 && ', tolte fisse e salvadanaio', '.', r.previsto && r.stipendio > 0 && el('small', {}, `Compreso lo stipendio previsto di ${e(r.stipendio)}.`))), torta(r))),
    r.giorniRimasti > 0 && r.budget > 0 && el('section', {class: 'algiorno'}, el('b', {}, e(r.alGiorno)), el('p', {}, r.budget > r.speso ? `al giorno fino a fine mese, per stare nel budget di ${e(r.budget)}` : `al giorno: il budget di ${e(r.budget)} è finito, ${e(r.speso - r.budget)} in più`)),
    el('div', {class: 'colonne'}, el('div', {class: 'pila'}, entrate(r), r.speso > 0 && el('section', {}, el('h2', {}, 'Dove vanno'), el('ul', {class: 'categorie'}, r.cat.filter(c => c.speso).sort((a, b) => b.speso - a.speso).map(c => el('li', {}, el('button', {type: 'button', onclick: () => categoria(r, c)}, bollo(c.nome), el('span', {}, c.nome, el('small', {}, `${Math.round(c.speso / r.speso * 100)}% ${c.budget ? c.speso > c.budget ? `, ${e(c.speso - c.budget)} oltre il budget` : `, restano ${e(c.budget - c.speso)}` : ''}`.replace(' ,', ','))), el('b', {}, e(c.speso))))))),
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
function vai(p) { scelta = null; nuova = true; if (p !== 'budget') bozza = null; if (p === 'mese' && pagina === 'mese') mese = attuale(); pagina = p; mostra(); vista.scrollTop = 0; }
function mostra() {
  document.querySelector('#nav').replaceChildren(...Object.entries(PAGINE).map(([id, [nome, d]]) => el('button', {type: 'button', 'aria-current': id === pagina && 'page', onclick: () => vai(id)}, C.icona(d), nome)));
  const [testata, ...resto] = PAGINE[pagina][2]();
  vista.replaceChildren(...[D.passaggio(), testata, ...D.avvisi(), ...resto].filter(Boolean));
}
// Alla chiusura della tastiera iOS può lasciare la pagina spostata: la si rimette a posto.
addEventListener('focusout', () => setTimeout(() => { if (!document.activeElement?.matches('input,textarea,select')) scrollTo(0, 0); }, 60));
D.quandoCambia(() => { if (pagina === 'mese' && mese > attuale()) mese = attuale(); const y = vista.scrollTop; mostra(); vista.scrollTop = y; });
D.pronto.then(mostra);

window.D = D; // per le prove
}
