{
const {el, svg} = C, D = C.apri({nome: 'base', app: 'Base', valida: B.valida}), nav = document.querySelector('#nav'), vista = document.querySelector('#vista');
let pagina = 'oggi', g = C.giorno(), aperta = null, cerca = '', grafico = '';
// Salva senza ridisegnare: chi esce da un campo toccandone un altro non perde il tocco.
let fermo = false; const zitto = f => { fermo = true; try { f(); } finally { fermo = false; } };
const n0 = (x, d = 0) => x.toLocaleString('it-IT', {maximumFractionDigits: d, useGrouping: 'always'});
const cambiaGiorno = v => D.metti({...B.giorno(D, g), ...v});
const bottone = (testo, classe, onclick, altro = {}) => el('button', {type: 'button', class: classe, onclick, ...altro}, testo);

// ---------- Le figure: tratti spessi, una posa per ogni tipo di allenamento ----------
const POSE = {
  planche: ['M60 200H240', 'M104 166H138M108 166V200M134 166V200', [[66, 84]], ['M98 96L172 92', 34], ['M172 92L126 116L176 130', 22], ['M98 94L120 162', 18]],
  verticale: ['M70 200H230', '', [[150, 160]], ['M150 128V72', 38], ['M144 70L146 8M157 70L154 8', 20], ['M136 126L126 194M164 126L174 194', 17]],
  trazione: ['', 'M50 26H250', [[150, 36]], ['M150 76V126', 40], ['M143 128L134 166L142 206M158 128L166 166L160 206', 20], ['M136 72L98 92L112 26M164 72L202 92L188 26', 17]],
  gambe: ['M50 200H250', 'M196 154H248M206 154V200M240 154V200', [[116, 34]], ['M120 66L132 116', 36], ['M130 120L86 138L92 192M134 120L172 172L216 146', 22], ['M118 66L106 96L118 124', 16]],
  riposo: ['M30 200H270', '', [[58, 172]], ['M92 180H156', 34], ['M160 182L196 132L220 192', 22], ['M90 172L62 148L42 176', 15]]
};
function figura(posa) {
  const [terra, attrezzo, [[x, y]], ...arti] = POSE[posa] || POSE.riposo;
  return svg('svg', {viewBox: '20 0 260 210', class: 'figura', 'aria-hidden': 'true'}, svg('ellipse', {cx: 150, cy: 201, rx: 92, ry: 5, class: 'ombra'}), svg('path', {d: terra || 'M0 0', class: 'terra'}), svg('path', {d: attrezzo || 'M0 0', class: 'attrezzo'}),
    svg('path', {d: arti[2][0], class: 'pelle', 'stroke-width': arti[2][1]}), svg('path', {d: arti[1][0], class: 'calzoni', 'stroke-width': arti[1][1]}), svg('path', {d: arti[0][0], class: 'maglia', 'stroke-width': arti[0][1]}), svg('circle', {cx: x, cy: y, r: 18, class: 'testa-f'}));
}
const scegliGiorno = () => el('div', {class: 'giorni'}, bottone(C.icona('M15 5l-7 7 7 7'), '', () => { g = C.sposta(g, -1); mostra(); }, {'aria-label': 'Giorno prima'}), el('span', {}, C.quale(g)), bottone(C.icona('M9 5l7 7-7 7'), '', () => { g = C.sposta(g, 1); mostra(); }, {'aria-label': 'Giorno dopo', disabled: g >= C.giorno()}));

// ---------- Oggi ----------
const spunta = (testo, fatta, cambia, sotto) => el('li', {}, el('label', {class: 'spunta'}, el('input', {type: 'checkbox', checked: fatta, onchange: ev => cambia(ev.target.checked)}), el('span', {class: fatta ? 'fatta' : ''}, testo, sotto && el('small', {}, sotto))));
const stato = (s, sed) => { const a = B.avanti(sed, s); return a.finita ? 'Fatto' : a.n ? `${a.n} serie su ${a.tot}` : `${s.esercizi.length} esercizi`; };
function paginaOggi() {
  const schede = B.schede(D, g), o = B.giorno(D, g), p = B.profilo(D), c = B.cibo(D, g), ob = B.obiettivo(D, g), mancano = schede.filter(s => !B.avanti(B.seduta(D, g, s), s).finita), prossima = (g === C.giorno() && new Date().getHours() >= 14 && mancano.find(s => s.momento === 'Sera')) || mancano[0] || schede.at(-1);
  const vuota = !['scheda', 'giorno', 'pasto', 'fare', 'nota'].some(t => D.tutte(t).length);
  const fare = D.tutte('fare').filter(f => !f.fatto && (!f.g || f.g <= g) || f.fatto && f.quando === g).sort((a, b) => a.fatto - b.fatto || (a.g || '9') < (b.g || '9') ? -1 : 1);
  return [el('header', {class: 'campo'}, scegliGiorno(), el('div', {class: 'quadro'}, figura(vuota ? 'planche' : prossima?.posa || 'riposo'), el('div', {}, el('h1', {}, vuota ? 'Base' : prossima ? prossima.nome : 'Riposo'),
      vuota ? [el('p', {}, 'Allenamento, cibo, cose da fare e note. Carica il file preparato con la tua scheda, o il backup del diario.'), bottone('Carica un file', 'scuro', carica)] : schede.length ? el('div', {class: 'sedute'}, schede.map(s => bottone([el('span', {}, s.momento, el('small', {}, stato(s, B.seduta(D, g, s)))), C.icona('M9 5l7 7-7 7')], B.avanti(B.seduta(D, g, s), s).finita ? 'finita' : '', () => apri(s)))) : el('p', {}, D.tutte('scheda').length ? 'Nessun allenamento in programma.' : 'Non c\'è ancora una scheda: creala in Allenamento.')))),
    el('div', {class: 'colonne'},
      el('section', {}, el('h2', {}, 'Da fare'), el('ul', {class: 'elenco'}, fare.map(f => el('li', {class: 'conbottone'}, el('label', {class: 'spunta'}, el('input', {type: 'checkbox', checked: f.fatto, onchange: ev => D.metti({...f, fatto: ev.target.checked, quando: ev.target.checked ? g : null})}), el('span', {class: f.fatto ? 'fatta' : ''}, f.testo, f.g && !f.fatto && el('small', {class: f.g < C.giorno() ? 'tardi' : ''}, f.g < C.giorno() ? `Era per ${C.scrivi(f.g, {day: 'numeric', month: 'long'}).toLowerCase()}` : C.quale(f.g)))), bottone(C.icona('M6 6l12 12M18 6L6 18'), 'via', () => C.avviso('Tolta.', D.togli(f.id)), {'aria-label': `Togli ${f.testo}`})))), !fare.length && el('p', {class: 'nulla'}, 'Niente in sospeso.'), aggiungiFare()),
      el('section', {}, el('h2', {}, 'Corpo'), el('ul', {class: 'elenco'}, p.integratori.map(i => spunta(i, (o.presi || []).includes(i), si => cambiaGiorno({presi: si ? [...(o.presi || []), i] : (o.presi || []).filter(x => x !== i)})))),
        el('div', {class: 'misure'}, misura('Peso', 'kg', 'peso', o), misura('Appeso alla sbarra', 's', 'appeso', o), misura('Corsa', 'km', 'corsa', o), misura('Corda', 'min', 'corda', o), misura('Passi', '', 'passi', o))),
      el('section', {}, el('h2', {}, 'Cibo'), bottone([barre(c, ob)], 'sommario', () => vai('cibo'), {'aria-label': 'Apri il cibo'})),
      el('section', {}, el('h2', {}, 'Note del giorno'), el('textarea', {id: 'nota-giorno', rows: 3, 'aria-label': 'Note del giorno', value: o.nota || '', onchange: ev => zitto(() => cambiaGiorno({nota: ev.target.value}))})))];
}
const misura = (nome, unita, campo, o) => el('label', {}, `${nome}${unita ? ` (${unita})` : ''}`, el('input', {id: `m-${campo}`, inputmode: 'decimal', autocomplete: 'off', value: o[campo] == null ? '' : n0(o[campo], 2), onchange: ev => {
  const t = ev.target.value.trim(), x = t ? C.numero(t) : null; if (t && x == null || x > {peso: 500, appeso: 1e5, corsa: 500, corda: 1e3, passi: 2e5}[campo]) { ev.target.setAttribute('aria-invalid', 'true'); return C.avviso('Controlla il numero.'); } ev.target.removeAttribute('aria-invalid'); zitto(() => cambiaGiorno({[campo]: x})); }}));
function aggiungiFare() {
  const i = el('input', {id: 'nuova-cosa', placeholder: 'Aggiungi una cosa da fare', 'aria-label': 'Nuova cosa da fare', maxlength: 300, enterkeyhint: 'done'}), d = el('input', {id: 'quando-cosa', type: 'date', 'aria-label': 'Per quando, facoltativo'});
  return el('form', {class: 'inriga', onsubmit: ev => { ev.preventDefault(); const t = i.value.trim(); if (!t) return i.focus(); D.metti({tipo: 'fare', testo: t, fatto: false, g: d.value || null}); document.querySelector('#nuova-cosa')?.focus(); }}, i, d, el('button', {class: 'forte'}, 'Aggiungi'));
}

// ---------- Allenamento in corso ----------
let recupero = null, tenuta = null, schermo = null, audio = null;
function suona() { try { audio.resume(); for (const t of [0, .25, .5]) { const o = audio.createOscillator(), v = audio.createGain(); o.frequency.value = 880; o.connect(v).connect(audio.destination); v.gain.setValueAtTime(.4, audio.currentTime + t); v.gain.exponentialRampToValueAtTime(.001, audio.currentTime + t + .2); o.start(audio.currentTime + t); o.stop(audio.currentTime + t + .2); } } catch {} navigator.vibrate?.([200, 100, 200]); }
const tempo = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
setInterval(() => {
  const b = document.querySelector('#recupero'); if (b) { const s = recupero ? Math.ceil((recupero - Date.now()) / 1000) : 0; if (recupero && s <= 0) { recupero = null; suona(); } b.hidden = !recupero; if (recupero) b.querySelector('b').textContent = tempo(s); }
  if (tenuta) { const s = Math.floor((Date.now() - tenuta.da) / 1000); document.querySelectorAll('.tenendo').forEach(x => { x.textContent = `Ferma: ${s} s`; }); }
}, 200);
const sveglio = async () => { if (aperta && !document.hidden) try { schermo = await navigator.wakeLock?.request('screen'); } catch {} };
document.addEventListener('visibilitychange', sveglio);
function apri(s) { aperta = {id: s.id, g}; audio ||= new (window.AudioContext || window.webkitAudioContext || function () {})(); audio.resume?.(); sveglio(); mostra(); scrollTo(0, 0); }
function chiudi() { aperta = null; recupero = tenuta = null; schermo?.release?.(); schermo = null; mostra(); scrollTo(0, 0); }
const ordine = f => { const l = (f?.serie || []).filter(x => x != null); return l.length ? `${l.map(x => n0(x, 1)).join(', ')}${f.kg ? ` con ${n0(f.kg, 1)} kg` : ''}` : ''; };
function paginaSeduta() {
  const s = D.uno(aperta.id); if (!s) { aperta = null; return paginaOggi(); }
  const sed = B.seduta(D, aperta.g, s), a = B.avanti(sed, s);
  const segna = (e, i, v) => { const f = B.seduta(D, aperta.g, s), x = f.fatti[e.nome] || {serie: []}, l = Array.from({length: e.serie}, (_, k) => x.serie[k] ?? null); l[i] = v; if (v != null && e.rec) recupero = Date.now() + e.rec * 1000; D.metti({...f, fatti: {...f.fatti, [e.nome]: {...x, serie: l}}}); };
  return [el('header', {class: 'campo'}, el('div', {class: 'giorni'}, bottone(C.icona('M15 5l-7 7 7 7'), '', chiudi, {'aria-label': 'Torna a oggi'}), el('span', {}, `${s.momento}, ${C.quale(aperta.g).toLowerCase()}`), el('b', {class: 'conta'}, `${a.n}/${a.tot}`)), el('div', {class: 'quadro stretto'}, figura(s.posa), el('h1', {}, s.nome)), el('i', {class: 'barra'}, el('i', {stile: {width: `${a.tot ? a.n / a.tot * 100 : 0}%`}}))),
    el('div', {id: 'recupero', class: 'recupero', hidden: !recupero}, el('span', {}, 'Recupero'), el('b', {}, recupero ? tempo(Math.max(0, Math.ceil((recupero - Date.now()) / 1000))) : ''), bottone('+30 s', '', () => { recupero += 3e4; }), bottone('Basta', '', () => { recupero = null; })),
    el('div', {class: 'foglio'}, s.esercizi.map(e => {
      const f = sed.fatti[e.nome] || {serie: []}, prima = B.ultima(D, e.nome, aperta.g), i = Array.from({length: e.serie}, (_, k) => f.serie[k] ?? null).indexOf(null), attiva = tenuta?.nome === e.nome;
      const suggerito = f.serie.filter(x => x != null).at(-1) ?? prima?.serie[Math.max(0, i)] ?? prima?.serie.at(-1) ?? (parseInt(e.quanto.match(/\d+/)?.[0]) || 1);
      const v = el('input', {inputmode: 'decimal', 'aria-label': `${e.sec ? 'Secondi' : 'Ripetizioni'} di ${e.nome}`, value: n0(suggerito, 1).replace(/\./g, '')}), piu = k => { v.value = Math.max(0, (C.numero(v.value) || 0) + k); };
      const kg = el('input', {inputmode: 'decimal', 'aria-label': `Carico di ${e.nome} in kg`, placeholder: prima?.kg ? n0(prima.kg, 1) : '0', value: f.kg ? n0(f.kg, 1) : '', onchange: () => { const x = kg.value.trim() ? C.numero(kg.value) : null; if (x > 1000 || kg.value.trim() && x == null) return C.avviso('Controlla il carico.'); const q = B.seduta(D, aperta.g, s); zitto(() => D.metti({...q, fatti: {...q.fatti, [e.nome]: {...(q.fatti[e.nome] || {serie: []}), kg: x}}})); }});
      return el('article', {class: i < 0 ? 'esercizio completo' : 'esercizio'}, el('h3', {}, e.nome), el('p', {class: 'dose'}, `${e.serie} × ${e.quanto}${e.rec ? `, recupero ${e.rec >= 120 ? `${n0(e.rec / 60, 1)} min` : `${e.rec} s`}` : ''}`), e.nota && el('p', {class: 'tecnica'}, e.nota), prima && el('p', {class: 'prima'}, `L'ultima volta: ${ordine(prima)}`),
        el('div', {class: 'serie'}, Array.from({length: e.serie}, (_, k) => f.serie[k] != null ? bottone(n0(f.serie[k], 1), 'ok', () => segna(e, k, null), {'aria-label': `Serie ${k + 1}: ${f.serie[k]}. Tocca per cancellare`}) : el('span', {class: k === i ? 'ora' : ''}, String(k + 1)))),
        i >= 0 && el('div', {class: 'comandi'}, bottone('−', 'tondo', () => piu(-1), {'aria-label': 'Meno uno'}), v, bottone('+', 'tondo', () => piu(1), {'aria-label': 'Più uno'}), bottone('Segna', 'forte', () => { const x = C.numero(v.value); if (x == null || x > 1e5) return C.avviso('Scrivi un numero.'); segna(e, i, x); })),
        i >= 0 && e.sec && bottone(attiva ? 'Ferma: 0 s' : 'Cronometra la tenuta', attiva ? 'debole tenendo' : 'debole', () => { if (attiva) { const x = Math.floor((Date.now() - tenuta.da) / 1000); tenuta = null; segna(e, i, x); } else { tenuta = {nome: e.nome, da: Date.now()}; recupero = null; mostra(true); } }),
        !e.sec && el('label', {class: 'carico'}, 'Carico (kg)', kg));
    }), el('label', {}, 'Note', el('textarea', {id: 'nota-seduta', rows: 3, value: sed.nota || '', onchange: ev => zitto(() => D.metti({...B.seduta(D, aperta.g, s), nota: ev.target.value}))})), bottone(a.finita ? 'Finito' : 'Chiudi, resta salvato', 'forte', chiudi))];
}

// ---------- Scheda e progressi ----------
const GIORNI = [1, 2, 3, 4, 5, 6, 0], nomeG = i => C.scrivi(`2024-01-0${i || 7}`, {weekday: 'long'});
function paginaAllenamento() {
  const schede = D.tutte('scheda'), nomi = [...new Set(D.tutte('seduta').flatMap(s => Object.keys(s.fatti)))].filter(x => B.storia(D, x).length).sort(), l = nomi.includes(grafico) ? grafico : nomi[0];
  const st = l ? B.storia(D, l) : [], sett = Array.from({length: 7}, (_, i) => C.sposta(C.giorno(), i - 6));
  const sec = schede.flatMap(s => s.esercizi).find(e => e.nome === l)?.sec;
  return [el('header', {class: 'campo basso'}, el('h1', {}, 'Allenamento'), el('div', {class: 'settimana'}, sett.map(x => { const t = B.schede(D, x), f = t.filter(s => B.avanti(B.seduta(D, x, s), s).n > 0).length; return bottone([C.scrivi(x, {weekday: 'short'}).slice(0, 3), el('i', {class: t.length ? f === t.length ? 'pieno' : f ? 'mezzo' : 'vuoto' : 'riposo'}, f ? String(f) : ''), String(Number(x.slice(8)))], '', () => { g = x; vai('oggi'); }, {'aria-label': `${C.quale(x)}: ${f} allenamenti su ${t.length}`}); }))),
    el('div', {class: 'foglio'}, el('h2', {}, 'La scheda'), GIORNI.map(i => { const x = schede.filter(s => s.giorno === i).sort((a, b) => a.momento < b.momento ? -1 : 1); return x.length > 0 && el('section', {class: 'gruppo'}, el('h3', {}, nomeG(i)), x.map(s => el('details', {}, el('summary', {}, el('span', {}, s.nome, el('small', {}, s.momento))), el('ul', {class: 'elenco'}, s.esercizi.map(e => el('li', {}, el('span', {}, e.nome, e.nota && el('small', {}, e.nota)), el('b', {class: 'dosi'}, `${e.serie} × ${e.quanto}`)))), bottone('Modifica', 'debole', () => modificaScheda(s))))); }), bottone('Nuovo allenamento', 'debole', () => modificaScheda()),
      el('section', {class: 'progressi'}, el('h2', {}, 'Progressi'), l ? [el('select', {id: 'quale-es', 'aria-label': 'Esercizio', onchange: ev => { grafico = ev.target.value; mostra(true); }}, nomi.map(x => el('option', {value: x, selected: x === l}, x))), linea(st, sec ? 's' : 'ripetizioni', `Serie migliore di ${l}`)] : el('p', {class: 'nulla'}, 'Il grafico parte dal primo allenamento segnato.')))];
}
function modificaScheda(s) {
  const b = s ? structuredClone(s) : {tipo: 'scheda', nome: '', giorno: C.data(g).getDay(), momento: 'Sera', posa: 'trazione', esercizi: []}, lista = el('div', {class: 'righe'});
  const scelta = (id, nome, voci, val, metti) => el('label', {}, nome, el('select', {id, onchange: ev => metti(ev.target.value)}, voci.map(([v, t]) => el('option', {value: v, selected: String(v) === String(val)}, t))));
  const disegna = () => lista.replaceChildren(...b.esercizi.map((e, i) => el('fieldset', {}, el('div', {class: 'testata'}, el('input', {'aria-label': 'Esercizio', placeholder: 'Esercizio', value: e.nome, oninput: ev => { e.nome = ev.target.value; }}), bottone(C.icona('M12 19V5M6 11l6-6 6 6'), '', () => { if (i) { b.esercizi.splice(i - 1, 0, ...b.esercizi.splice(i, 1)); disegna(); } }, {'aria-label': 'Sposta su', disabled: !i}), bottone(C.icona('M6 6l12 12M18 6L6 18'), '', () => { b.esercizi.splice(i, 1); disegna(); }, {'aria-label': `Togli ${e.nome}`})),
    el('div', {class: 'tre'}, el('label', {}, 'Serie', el('input', {inputmode: 'numeric', value: String(e.serie), oninput: ev => { e.serie = Number(ev.target.value); }})), el('label', {}, 'Quanto', el('input', {value: e.quanto, placeholder: '8-12', oninput: ev => { e.quanto = ev.target.value; }})), el('label', {}, 'Recupero (s)', el('input', {inputmode: 'numeric', value: String(e.rec || 0), oninput: ev => { e.rec = Number(ev.target.value); }}))),
    el('label', {class: 'spunta'}, el('input', {type: 'checkbox', checked: e.sec, onchange: ev => { e.sec = ev.target.checked; }}), 'Si misura in secondi'))));
  disegna();
  const d = C.finestra(s ? 'Modifica' : 'Nuovo allenamento', el('form', {class: 'modulo', onsubmit: ev => { ev.preventDefault(); b.nome = b.nome.trim(); b.esercizi.forEach(e => { e.nome = e.nome.trim(); }); const nomi = b.esercizi.map(e => e.nome);
      if (!b.nome || !nomi.length || nomi.includes('')) return C.avviso('Servono un nome e almeno un esercizio.'); if (new Set(nomi).size < nomi.length) return C.avviso('Due esercizi hanno lo stesso nome.');
      try { D.metti(b); d.close(); } catch { C.avviso('Controlla serie (da 1 a 20) e recupero.'); } }},
    el('label', {}, 'Nome', el('input', {id: 's-nome', value: b.nome, maxlength: 80, oninput: ev => { b.nome = ev.target.value; }})), el('div', {class: 'tre'}, scelta('s-giorno', 'Giorno', GIORNI.map(i => [i, nomeG(i)]), b.giorno, v => { b.giorno = Number(v); }), scelta('s-mom', 'Quando', [['Mattina', 'Mattina'], ['Sera', 'Sera']], b.momento, v => { b.momento = v; }), scelta('s-posa', 'Figura', B.POSE.map(x => [x, x]), b.posa, v => { b.posa = v; })),
    lista, bottone('Aggiungi esercizio', 'debole', () => { b.esercizi.push({nome: '', serie: 3, quanto: '8-12', rec: 90, nota: '', sec: false}); disegna(); lista.lastChild.querySelector('input').focus(); }), el('button', {class: 'forte'}, 'Salva'), s && bottone('Elimina', 'togli', () => { d.close(); C.avviso('Eliminata.', D.togli(s.id)); })));
}
// Una linea sola con i valori; toccando si legge il punto più vicino. meta: riga di arrivo facoltativa.
function linea(punti, unita, nome, meta, medie) {
  if (punti.length < 2) return el('p', {class: 'nulla'}, punti.length ? `Finora: ${n0(punti[0][1], 1)} ${unita}. Con la seconda volta parte il grafico.` : 'Ancora nessun dato.');
  const L = 340, H = 190, x0 = C.data(punti[0][0]), x1 = C.data(punti.at(-1)[0]), val = [...punti.map(p => p[1]), ...(meta ? [meta] : [])]; let giu = Math.min(...val), su = Math.max(...val); const m = (su - giu || 1) * .15; giu = Math.max(0, giu - m); su += m;
  const X = q => 40 + (C.data(q) - x0) / (x1 - x0 || 1) * (L - 52), Y = v => H - 26 - (v - giu) / (su - giu) * (H - 44), traccia = l => l.map(([q, v], i) => `${i ? 'L' : 'M'}${X(q).toFixed(1)} ${Y(v).toFixed(1)}`).join(''), testo = (x, y, t, a = 'start') => Object.assign(svg('text', {x, y, 'text-anchor': a}), {textContent: t});
  const detto = el('p', {class: 'letto', role: 'status'}), segno = svg('circle', {r: 6, class: 'segno'}), asta = svg('path', {class: 'asta'}), l = medie || punti;
  const mira = i => { const [q, v] = l[i]; segno.setAttribute('cx', X(q)); segno.setAttribute('cy', Y(v)); asta.setAttribute('d', `M${X(q)} 14V${H - 26}`); detto.textContent = `${C.scrivi(q, {day: 'numeric', month: 'long'})}: ${n0(v, 1)} ${unita}${medie ? ` di media, ${n0(punti[i][1], 1)} quel giorno` : ''}`; };
  const vicino = ev => { const r = s.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * L; mira(l.reduce((a, p, i) => Math.abs(X(p[0]) - x) < Math.abs(X(l[a][0]) - x) ? i : a, 0)); };
  const s = svg('svg', {viewBox: `0 0 ${L} ${H}`, class: 'linea', role: 'img', 'aria-label': nome}, ...[giu + m, su - m].map(v => svg('path', {class: 'griglia-l', d: `M40 ${Y(v)}H${L - 12}`})), testo(34, Y(giu + m) + 4, n0(giu + m, 1), 'end'), testo(34, Y(su - m) + 4, n0(su - m, 1), 'end'), testo(40, H - 6, C.scrivi(punti[0][0], {day: 'numeric', month: 'short'})), testo(L - 12, H - 6, C.scrivi(punti.at(-1)[0], {day: 'numeric', month: 'short'}), 'end'),
    ...(meta ? [svg('path', {class: 'meta', d: `M40 ${Y(meta)}H${L - 12}`}), testo(L - 12, Y(meta) - 5, 'obiettivo', 'end')] : []), ...(medie ? punti.map(p => svg('circle', {class: 'pesata', r: 2.5, cx: X(p[0]), cy: Y(p[1])})) : []), svg('path', {class: 'tratto', d: traccia(l)}), asta, segno);
  s.addEventListener('pointerdown', vicino); s.addEventListener('pointermove', vicino); mira(l.length - 1);
  return el('div', {class: 'figurina'}, detto, s, el('details', {}, el('summary', {}, 'I numeri in tabella'), el('ul', {class: 'elenco'}, punti.slice().reverse().slice(0, 60).map(([q, v]) => el('li', {}, C.scrivi(q, {day: 'numeric', month: 'long', year: 'numeric'}), el('b', {}, `${n0(v, 1)} ${unita}`))))));
}

// ---------- Cibo ----------
const barre = (c, ob) => el('span', {class: 'barre'}, [['k', 'kcal', c.k, ob.k], ['p', 'g di proteine', c.p, ob.p]].map(([k, u, v, m]) => el('span', {class: `misurone ${k}`}, el('b', {}, n0(v)), el('span', {}, m ? `${u} su ${n0(m)}` : u), m > 0 && el('i', {class: 'barra'}, el('i', {stile: {width: `${Math.min(100, v / m * 100)}%`}})), m > 0 && el('small', {}, v <= m ? `restano ${n0(m - v)}` : k === 'k' ? `${n0(v - m)} oltre` : 'raggiunte'))));
function paginaCibo() {
  const c = B.cibo(D, g), ob = B.obiettivo(D, g), al = B.allenaOggi(D, g), pesi = B.pesi(D);
  return [el('header', {class: 'campo basso'}, scegliGiorno(), barre(c, ob), el('div', {class: 'scambio'}, bottone('Allenamento', '', () => cambiaGiorno({allena: true}), {'aria-pressed': String(al)}), bottone('Riposo', '', () => cambiaGiorno({allena: false}), {'aria-pressed': String(!al)}))),
    el('div', {class: 'foglio'}, B.PASTI.map(q => { const l = c.voci.filter(v => v.quando === q), k = l.reduce((a, v) => a + (v.k || 0), 0);
      return el('section', {class: 'pasto'}, el('div', {class: 'testata'}, el('h2', {}, q), k > 0 && el('span', {}, `${n0(k)} kcal`), bottone(C.icona('M12 5v14M5 12h14'), 'tondo', () => mangia(q), {'aria-label': `Aggiungi a ${q}`})), l.length > 0 && el('ul', {class: 'elenco'}, l.map(v => el('li', {}, el('button', {type: 'button', class: 'voce', onclick: () => grammi(v)}, el('span', {}, v.nome, el('small', {}, [v.gr && `${n0(v.gr)} g`, v.p && `${n0(v.p, 1)} g di proteine`].filter(Boolean).join(', '))), el('b', {}, v.k == null ? '' : n0(v.k))))))); }),
      el('section', {}, el('h2', {}, 'Peso'), linea(pesi, 'kg', 'Peso, media di 7 giorni', B.profilo(D).peso, B.media7(pesi))), obiettivi())];
}
const piatto = f => ({nome: f[0], k100: f[1], p100: f[2], porzione: f[3]}), calcola = (f, gr) => ({nome: f.nome, gr, k: Math.round(f.k100 * gr / 100), p: Math.round(f.p100 * gr / 10) / 10});
function mangia(q) {
  const liscio = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), miei = D.tutte('cibo').map(v => ({nome: v.nome, k100: v.k || 0, p100: v.p || 0, porzione: v.porzione || 100})), tutti = [...miei, ...B.CIBI.map(piatto)], visti = D.tutte('pasto').sort((a, b) => a.g < b.g ? 1 : -1), recenti = [...new Map(visti.filter(v => v.quando === q && v.gr && v.k).map(v => [v.nome, {nome: v.nome, k100: v.k / v.gr * 100, p100: (v.p || 0) / v.gr * 100, porzione: v.gr}])).values()].slice(0, 8);
  const ris = el('ul', {class: 'elenco'}), i = el('input', {id: 'cerca-cibo', type: 'search', placeholder: 'Pollo, riso, yogurt', 'aria-label': 'Cerca un alimento', oninput: () => riempi()}), giornoPrima = visti.find(v => v.g < g && v.quando === q)?.g;
  const riga = f => el('li', {}, el('button', {type: 'button', class: 'voce', onclick: () => { d.close(); grammi(null, f, q); }}, el('span', {}, f.nome, el('small', {}, `${n0(f.k100)} kcal e ${n0(f.p100, 1)} g di proteine per 100 g`))));
  const riempi = () => { const p = liscio(i.value).split(/\s+/).filter(Boolean), l = p.length ? tutti.filter(f => p.every(x => liscio(f.nome).includes(x))).slice(0, 12) : recenti; ris.replaceChildren(...l.map(riga), ...(p.length && !l.length ? [el('li', {}, 'Non c\'è nell\'elenco: aggiungilo a mano.')] : [])); };
  riempi();
  const copia = l => { D.mettiTutte(l.map(({nome, gr, k, p}) => ({tipo: 'pasto', g, quando: q, nome, gr, k, p}))); d.close(); };
  const d = C.finestra(q, i, ris, giornoPrima && bottone(`Come ${C.quale(giornoPrima).toLowerCase()}`, 'debole', () => copia(visti.filter(v => v.g === giornoPrima && v.quando === q))), D.tutte('preferito').map(f => el('div', {class: 'conbottone'}, bottone(f.nome, 'debole', () => copia(f.voci)), bottone(C.icona('M6 6l12 12M18 6L6 18'), 'via', ev => { ev.currentTarget.parentNode.remove(); C.avviso('Tolto.', D.togli(f.id)); }, {'aria-label': `Togli il preferito ${f.nome}`}))),
    el('div', {class: 'fila'}, bottone('Alimento nuovo', 'debole', () => { d.close(); nuovoCibo(q, i.value.trim()); }), B.cibo(D, g).voci.some(v => v.quando === q) && bottone('Salva questo pasto', 'debole', () => { const voci = B.cibo(D, g).voci.filter(v => v.quando === q).map(({nome, gr, k, p}) => ({nome, gr, k, p})); D.metti({tipo: 'preferito', nome: voci.map(v => v.nome.split(' (')[0]).slice(0, 3).join(', '), voci}); d.close(); C.avviso('Pasto salvato fra i preferiti.'); })));
  i.focus();
}
function grammi(v, f, q) {
  f ||= v.gr && v.k != null ? {nome: v.nome, k100: v.k / v.gr * 100, p100: (v.p || 0) / v.gr * 100, porzione: v.gr} : null;
  if (!f) { const d = C.finestra(v.nome, el('p', {}, 'Questa voce non ha i grammi: si può solo togliere.'), bottone('Elimina', 'togli', () => { d.close(); C.avviso('Tolto.', D.togli(v.id)); })); return; }
  const i = el('input', {id: 'grammi', inputmode: 'decimal', value: n0(f.porzione).replace(/\./g, ''), oninput: () => conto()}), t = el('p', {class: 'esito', role: 'status'}), conto = () => { const x = C.numero(i.value), r = x > 0 && x <= 1e4 ? calcola(f, x) : null; t.textContent = r ? `${n0(r.k)} kcal, ${n0(r.p, 1)} g di proteine` : 'Scrivi i grammi.'; return r; };
  conto();
  const d = C.finestra(f.nome, el('form', {class: 'modulo', onsubmit: ev => { ev.preventDefault(); const r = conto(); if (!r) return; D.metti(v ? {...v, ...r} : {tipo: 'pasto', g, quando: q, ...r}); d.close(); }}, el('label', {}, 'Grammi', i), t, el('button', {class: 'forte'}, v ? 'Salva' : 'Aggiungi'), v && bottone('Elimina', 'togli', () => { d.close(); C.avviso('Tolto.', D.togli(v.id)); })));
  i.focus(); i.select();
}
function nuovoCibo(q, nome) {
  const c = (id, t, val = '') => el('label', {}, t, el('input', {id, value: val, inputmode: id === 'c-nome' ? 'text' : 'decimal', autocomplete: 'off'}));
  const d = C.finestra('Alimento nuovo', el('p', {}, 'Copia i valori per 100 g dall\'etichetta. Resta nel tuo elenco.'), el('form', {class: 'modulo', onsubmit: ev => { ev.preventDefault(); const x = id => ev.target.querySelector(`#${id}`).value.trim(), k = C.numero(x('c-k')), p = x('c-p') ? C.numero(x('c-p')) : 0; if (!x('c-nome') || k == null || p == null || k > 1000 || p > 100) return C.avviso('Controlla nome, kcal e proteine.'); D.metti({tipo: 'cibo', nome: x('c-nome'), k, p, porzione: 100}); d.close(); grammi(null, {nome: x('c-nome'), k100: k, p100: p, porzione: 100}, q); }}, c('c-nome', 'Nome', nome), el('div', {class: 'due'}, c('c-k', 'Kcal per 100 g'), c('c-p', 'Proteine per 100 g')), el('button', {class: 'forte'}, 'Continua')));
}
function obiettivi() {
  const p = B.profilo(D), c = (id, t, k) => el('label', {}, t, el('input', {id, name: k, inputmode: 'decimal', value: p[k] == null ? '' : n0(p[k], 1).replace(/\./g, '')}));
  return el('details', {}, el('summary', {}, 'Obiettivi e integratori'), el('form', {class: 'modulo', onsubmit: ev => { ev.preventDefault(); const v = {...p}; for (const k of ['riposo', 'allena', 'prot', 'peso']) { const t = ev.target.elements[k].value.trim(); v[k] = t ? C.numero(t) : null; if (t && v[k] == null) return C.avviso('Un valore non è un numero.'); } v.integratori = [...new Set(ev.target.elements.integ.value.split(',').map(s => s.trim()).filter(Boolean))]; try { D.metti(v); C.avviso('Obiettivi salvati.'); } catch { C.avviso('Un valore è fuori misura.'); } }},
    el('div', {class: 'due'}, c('o-r', 'Kcal a riposo', 'riposo'), c('o-a', 'Kcal in allenamento', 'allena'), c('o-p', 'Proteine (g)', 'prot'), c('o-w', 'Peso obiettivo (kg)', 'peso')), el('label', {}, 'Integratori, separati da virgola', el('input', {id: 'o-i', name: 'integ', value: p.integratori.join(', ')})), el('button', {class: 'forte'}, 'Salva')));
}

// ---------- Note ----------
function paginaNote() {
  const lista = el('div', {class: 'note'}), riempi = () => { const q = cerca.toLowerCase(), l = D.tutte('nota').filter(n => n.testo.toLowerCase().includes(q)).sort((a, b) => b.m - a.m); lista.replaceChildren(...(l.length ? l.map(n => { const [t, ...r] = n.testo.split('\n'); return bottone([el('b', {}, t || 'Senza titolo'), el('span', {}, r.join(' ').slice(0, 140))], '', () => nota(n)); }) : [el('p', {class: 'nulla'}, q ? 'Nessuna nota con questa parola.' : 'Nessuna nota. La prima riga fa da titolo.')])); };
  riempi();
  return [el('header', {class: 'campo basso'}, el('h1', {}, 'Note')), el('div', {class: 'foglio'}, el('div', {class: 'inriga'}, el('input', {id: 'cerca-nota', type: 'search', placeholder: 'Cerca', 'aria-label': 'Cerca nelle note', value: cerca, oninput: ev => { cerca = ev.target.value; riempi(); }}), bottone('Nuova nota', 'forte', () => nota())), lista, D.paginaCopie(), el('p', {class: 'nulla'}, '"Carica un file" accetta anche il backup del diario fatto su Claude.'))];
}
function nota(n) {
  let id = n?.id, orologio; const t = el('textarea', {id: 'testo-nota', rows: 14, 'aria-label': 'Testo della nota', value: n?.testo || '', placeholder: 'La prima riga è il titolo', oninput: () => { clearTimeout(orologio); orologio = setTimeout(salva, 400); }});
  const salva = () => { clearTimeout(orologio); if (t.value.trim() && t.value !== (id && D.uno(id)?.testo)) id = D.metti({id, tipo: 'nota', testo: t.value.slice(0, 19000)}).id; };
  const d = C.finestra(n ? 'Nota' : 'Nuova nota', t, el('div', {class: 'fila'}, bottone('Fatto', 'forte', () => d.close()), n && bottone('Elimina', 'togli', () => { t.value = ''; d.close(); C.avviso('Eliminata.', D.togli(n.id)); }))); d.addEventListener('close', salva); addEventListener('pagehide', salva, {once: true}); t.focus();
}
const carica = D.carica = () => D.scegliFile(async t => D.chiediUnione(B.daDiario(t) || await D.leggiCopia(t)));

// ---------- Navigazione ----------
const PAGINE = {oggi: ['Oggi', 'M5 6h14v14H5zM5 10h14M9 3v4M15 3v4', paginaOggi], allenamento: ['Allenamento', 'M4 9v6M7 6v12M17 6v12M20 9v6M7 12h10', paginaAllenamento], cibo: ['Cibo', 'M7 3v7a2 2 0 0 0 4 0V3M9 12v9M17 3c-3 2-3 8 0 9v9', paginaCibo], note: ['Note', 'M6 3h9l4 4v14H6zM9 11h7M9 15h7', paginaNote]};
function vai(p) { if (p === 'oggi' && pagina === 'oggi') g = C.giorno(); aperta = null; pagina = p; mostra(); scrollTo(0, 0); }
function mostra(resta) {
  const y = scrollY; nav.hidden = Boolean(aperta);
  nav.replaceChildren(...Object.entries(PAGINE).map(([id, [nome, d]]) => el('button', {type: 'button', 'aria-current': id === pagina && 'page', onclick: () => vai(id)}, C.icona(d), nome)));
  const [testata, ...resto] = (aperta ? paginaSeduta : PAGINE[pagina][2])(); vista.replaceChildren(...[testata, ...(aperta ? [] : D.avvisi()), ...resto].filter(Boolean)); if (resta) scrollTo(0, y);
}
D.quandoCambia(() => { if (fermo) return; const id = document.activeElement?.id; mostra(true); if (id && document.activeElement === document.body) document.getElementById(id)?.focus({preventScroll: true}); });
let visto = C.giorno(); document.addEventListener('visibilitychange', () => { if (!document.hidden && visto !== C.giorno()) { if (g === visto) g = C.giorno(); visto = C.giorno(); mostra(); } });
D.pronto.then(() => mostra());
navigator.serviceWorker?.register('sw.js').catch(() => {});
window.D = D; // per le prove
}
