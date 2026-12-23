{
const {el, svg} = C, $ = q => document.querySelector(q), vista = $('#vista'), nav = $('#nav');
const OGNI = [1, 3, 7, 16, 35], TUTTE = LEZIONI.flatMap(l => l.domande.map(d => ({l, id: d[0], testo: d[1], risposta: d[2], aiuto: d[3], perche: d[4], unita: d[5], tol: d[6] || 0}))), n1 = (x, c = 2) => x.toLocaleString('it-IT', {maximumFractionDigits: c});
const progetto = v => typeof v.codice === 'string' && v.codice.length < 60000 && Array.isArray(v.pezzi) && v.pezzi.length < 40 && v.pezzi.every(A.pezzoValido);
const D = C.apri({nome: 'circuito', app: 'Circuito', valida: v => v.tipo === 'risposta' ? Number.isInteger(v.liv) && C.eGiorno(v.poi) : v.tipo === 'sfida' ? progetto(v) && Number.isInteger(v.aiuti) : v.tipo === 'programma' && typeof v.nome === 'string' && progetto(v)});
A.cursore = (nome, min, max, step, val, f, dice) => { const o = el('b', {}, dice(val)); return el('label', {class: 'cursore'}, el('span', {}, nome, o), el('input', {type: 'range', min, max, step, value: val, oninput: e => { o.textContent = dice(Number(e.target.value)); f(Number(e.target.value)); }})); };
A.scelta = (voci, ora, f, nome) => { const g = el('div', {class: 'scelta', role: 'group', 'aria-label': nome}); voci.forEach(([id, t]) => g.append(el('button', {type: 'button', 'aria-pressed': String(id === ora), onclick: e => { for (const b of g.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); f(id); }}, t))); return g; };
A.dati = r => el('dl', {class: 'dati'}, r.map(([a, b]) => el('div', {}, el('dt', {}, a), el('dd', {}, b))));

// Testata: piste di rame con gli impulsi che corrono
function piste() {
  const s = svg('svg', {viewBox: '0 0 420 260', preserveAspectRatio: 'xMaxYMin slice', class: 'piste', 'aria-hidden': 'true'}), P = ['M420 30H330L300 60V120L270 150H190', 'M420 62H346L322 86V146L286 182H120', 'M420 94H362L344 112V170L300 214H230', 'M420 126H378L366 138V230', 'M230 0V30L250 50V96L236 110', 'M390 0V12L372 30'];
  P.forEach((d, i) => { const p = svg('path', {d, class: 'impulso'}); p.style.animationDuration = `${3 + i * 1.3}s`; s.append(svg('path', {d, class: 'rame'}), p); }); [[190, 150], [120, 182], [230, 214], [366, 230], [236, 110], [300, 120], [322, 100]].forEach(([x, y]) => s.append(svg('circle', {cx: x, cy: y, r: 9, class: 'piazzola'}), svg('circle', {cx: x, cy: y, r: 4, class: 'foro'}))); return s;
}
const testata = (t, x, ...altro) => el('header', {class: 'campo'}, piste(), el('h1', {}, t), x && el('p', {}, x), ...altro), indietro = (t, dove) => el('button', {type: 'button', class: 'torna', onclick: () => vai(dove)}, t);

// ---------- Domande: un errore dà un aiuto e fa tornare la domanda domani ----------
const voce = id => D.uno(`r-${id}`), daRipassare = () => TUTTE.filter(q => voce(q.id) && voce(q.id).poi <= C.giorno()), sapute = l => l.domande.filter(d => voce(d[0])?.liv > 0).length;
function quiz(lista, fine) {
  const box = el('section', {class: 'quiz'}); let i = 0, bene = 0;
  const avanti = () => { if (i >= lista.length) return box.replaceChildren(...fine(bene, lista.length).filter(Boolean)); const q = lista[i], num = typeof q.risposta === 'number'; let errori = 0, chiusa = false, corpo;
    const dopo = el('div', {class: 'dopo', 'aria-live': 'polite'});
    const chiudi = giusto => { chiusa = true; const v = voce(q.id), primo = giusto && !errori, liv = primo ? Math.min(OGNI.length, (v?.liv || 0) + 1) : 0; if (primo) bene++; if (!(primo && v && v.poi > C.giorno())) D.metti({id: `r-${q.id}`, tipo: 'risposta', liv, poi: C.sposta(C.giorno(), OGNI[Math.max(0, liv - 1)])});
      dopo.className = `dopo ${giusto ? 'si' : ''}`; dopo.replaceChildren(el('h3', {}, giusto ? 'Giusto' : `Era: ${num ? `${n1(q.risposta)} ${q.unita || ''}` : q.risposta[0]}`), el('p', {}, q.perche), el('button', {type: 'button', class: 'forte', onclick: () => { i++; avanti(); box.scrollIntoView({block: 'start'}); }}, i + 1 < lista.length ? 'Avanti' : 'Finisci')); };
    const sbagliata = () => { errori++; dopo.replaceChildren(el('h3', {}, 'No'), el('p', {}, q.aiuto), el('button', {type: 'button', class: 'debole', onclick: () => { corpo.querySelectorAll('button,input').forEach(b => { b.disabled = true; }); chiudi(false); }}, 'Mostrami la risposta')); };
    if (num) { const x = el('input', {id: 'risposta', inputmode: 'decimal', autocomplete: 'off', 'aria-label': 'La tua risposta'}); corpo = el('form', {class: 'numero', onsubmit: e => { e.preventDefault(); if (chiusa) return; const v = C.numero(x.value); if (v == null) return C.avviso('Scrivi un numero.'); if (Math.abs(v - q.risposta) <= q.tol + 1e-9) { x.disabled = true; x.blur(); chiudi(true); } else sbagliata(); }}, x, el('span', {}, q.unita || ''), el('button', {class: 'forte'}, 'Rispondi')); }
    else { const o = [...q.risposta]; for (let k = o.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [o[k], o[j]] = [o[j], o[k]]; } corpo = el('div', {class: 'risposte'}, o.map(t => el('button', {type: 'button', onclick: e => { if (chiusa) return; if (t === q.risposta[0]) { e.currentTarget.classList.add('giusta'); corpo.querySelectorAll('button').forEach(b => { b.disabled = true; }); chiudi(true); } else { e.currentTarget.classList.add('errata'); e.currentTarget.disabled = true; sbagliata(); } }}, t))); }
    box.replaceChildren(el('div', {class: 'punti', role: 'img', 'aria-label': `Domanda ${i + 1} di ${lista.length}`}, lista.map((_, k) => el('i', {class: k < i ? 'fatto' : k === i ? 'ora' : ''}))), el('h2', {}, q.testo), corpo, dopo); };
  avanti(); return box;
}

// ---------- Salvataggio di quello che scrivi: mezzo secondo dopo l'ultimo tasto, e subito se esci ----------
let sospeso = null, timer;
const svuota = () => { clearTimeout(timer); if (sospeso) { const f = sospeso; sospeso = null; f(); } }, fraPoco = f => { sospeso = f; clearTimeout(timer); timer = setTimeout(svuota, 500); };
addEventListener('pagehide', svuota); document.addEventListener('visibilitychange', () => { if (document.hidden) svuota(); });

// ---------- Impara ----------
const HERO = {pezzi: [{id: 'led1', tipo: 'led', col: '#ff4b3e', res: '220', piedi: {S: 9}}, {id: 'pulsante1', tipo: 'pulsante', verso: 'gnd', piedi: {S: 2}}, {id: 'led2', tipo: 'led', col: '#ffc629', res: '220', piedi: {S: 5}}]};
function paginaImpara() {
  const r = daRipassare(), ora = LEZIONI.find(l => sapute(l) < l.domande.length && !l.domande.every(d => voce(d[0]))) || LEZIONI.find(l => sapute(l) < l.domande.length), tot = LEZIONI.reduce((a, l) => a + sapute(l), 0), fatte = D.tutte('sfida').filter(v => v.fatta).length;
  return [el('header', {class: 'campo eroe'}, piste(), el('h1', {}, 'Circuito'), el('p', {}, tot || fatte ? `${tot} risposte su ${TUTTE.length}, ${fatte} sfide su ${SFIDE.length}.` : 'Arduino e le schede elettroniche: scrivi il programma, tira i fili, guardalo girare.'), el('div', {class: 'fila'}, ora && el('button', {type: 'button', class: 'forte', onclick: () => vai(`l-${ora.id}`)}, tot ? `Continua: ${ora.nome}` : 'Comincia'), r.length > 0 && el('button', {type: 'button', class: 'debole', onclick: () => vai('ripasso')}, `Ripassa ${r.length} ${r.length === 1 ? 'domanda' : 'domande'}`))), D.avvisi(),
    el('div', {class: 'foglio'}, el('ol', {class: 'lezioni'}, LEZIONI.map(l => { const s = sapute(l); return el('li', {}, el('button', {type: 'button', onclick: () => vai(`l-${l.id}`)}, el('b', {}, l.nome), el('span', {class: 'tacchette', role: 'img', 'aria-label': `${s} su ${l.domande.length}`}, l.domande.map((_, i) => el('i', {class: i < s ? 'fatto' : ''}))))); })), D.paginaCopie())];
}
function provaDi(l) {
  if (l.banco) { const e = ESEMPI[l.banco]; return [e.nome, A.banco({pezzi: e.pezzi, codice: e.codice, iniziali: e.pezzi, invito: e.invito})]; }
  if (l.attrezzo) { const a = A.ATTREZZI[l.attrezzo]; return [a[0], a[2]()]; }
  return l.prova === 'uno' ? ['Dentro una Uno', A.vediScheda('uno')] : l.prova === 'pcb' ? ['Una scheda da esplorare', A.pcb()] : ['A quanti volt lavorano, tutte alla stessa scala', el('div', {class: 'piastra alta'}, A.scala())];
}
function paginaLezione(l) {
  const dopo = LEZIONI[LEZIONI.indexOf(l) + 1], [nome, cosa] = provaDi(l);
  return [testata(l.nome, null, indietro('Tutte le lezioni', 'impara')), el('div', {class: 'foglio lezione'}, el('div', {class: 'leggi'}, l.testo.map(t => el('p', {}, t))), el('section', {class: 'prova'}, el('h2', {}, nome), cosa), quiz(TUTTE.filter(q => q.l === l), (b, n) => [el('h2', {}, `${b} su ${n} al primo colpo`), el('p', {}, b === n ? 'Fra qualche giorno te le richiedo, per vedere se restano.' : 'Quelle sbagliate tornano domani nel ripasso.'), el('div', {class: 'fila'}, dopo && el('button', {type: 'button', class: 'forte', onclick: () => vai(`l-${dopo.id}`)}, dopo.nome), el('button', {type: 'button', class: 'debole', onclick: () => vai('programma')}, 'Vai alle sfide'))]))];
}
const paginaRipasso = () => { const r = daRipassare(); return [testata('Ripasso', null, indietro('Impara', 'impara')), el('div', {class: 'foglio lezione'}, r.length ? quiz(r, (b, n) => [el('h2', {}, `${b} su ${n} al primo colpo`), el('button', {type: 'button', class: 'forte', onclick: () => vai('impara')}, 'Fatto')]) : el('p', {}, 'Oggi niente da ripassare.'))]; };

// ---------- Programma ----------
const icone = pz => el('span', {class: 'pezziIc'}, [...new Set(pz.map(p => A.NOMI[p.tipo]))].join(', ') || 'Solo la scheda');
function paginaProgramma() {
  const miei = D.tutte('programma').sort((a, b) => b.m - a.m), nuovo = (e, nome) => { const v = D.metti({id: '', tipo: 'programma', nome, codice: e.codice, pezzi: A.pulisci(e.pezzi)}); vai(`m-${v.id}`); };
  return [testata('Programma', 'Scrivi il codice vero e fallo girare su una Uno simulata.'), D.avvisi(), el('div', {class: 'foglio'}, el('section', {}, el('h2', {}, 'Sfide'), el('ol', {class: 'sfide'}, SFIDE.map((s, i) => { const v = D.uno(`s-${s.id}`); return el('li', {}, el('button', {type: 'button', class: v?.fatta ? 'fatta' : '', onclick: () => vai(`s-${s.id}`)}, el('i', {}, String(i + 1)), el('b', {}, s.nome), el('small', {}, v?.fatta ? 'Risolta' : v ? 'Iniziata' : icone(s.pezzi)))); }))),
    el('section', {class: 'mieiP'}, el('h2', {}, 'I tuoi programmi'), miei.length > 0 && el('ul', {class: 'elenco'}, miei.map(v => el('li', {}, el('button', {type: 'button', class: 'riga', onclick: () => vai(`m-${v.id}`)}, el('b', {}, v.nome), el('small', {}, icone(v.pezzi)))))), el('div', {class: 'fila'}, el('button', {type: 'button', class: 'forte', onclick: () => nuovo({codice: 'void setup() {\n  \n}\n\nvoid loop() {\n  \n}\n', pezzi: HERO.pezzi.slice(0, 1)}, `Programma ${miei.length + 1}`)}, 'Nuovo'), el('button', {type: 'button', class: 'debole', onclick: () => { const d = C.finestra('Parti da un esempio', el('ul', {class: 'elenco'}, Object.values(ESEMPI).map(e => el('li', {}, el('button', {type: 'button', class: 'riga', onclick: () => { d.close(); nuovo(e, e.nome); }}, el('b', {}, e.nome), el('small', {}, icone(e.pezzi))))))); }}, 'Parti da un esempio'))))];
}
function paginaSfida(s) {
  const id = `s-${s.id}`, v = () => D.uno(id), k = SFIDE.indexOf(s), dopo = SFIDE[k + 1], scala = el('div', {class: 'aiuti'}), scrivi = x => D.metti({id, tipo: 'sfida', codice: v()?.codice ?? s.codice, pezzi: v()?.pezzi ?? A.pulisci(s.pezzi), aiuti: v()?.aiuti ?? 0, fatta: v()?.fatta ?? false, ...x});
  const aiuti = () => { const n = v()?.aiuti ?? 0; scala.replaceChildren(...s.aiuti.slice(0, n).map((t, i) => el('p', {}, el('b', {}, `${i + 1}. `), t)), ...(n < s.aiuti.length ? [el('button', {type: 'button', onclick: () => { svuota(); scrivi({aiuti: n + 1}); aiuti(); }}, n ? 'Un altro aiuto' : 'Dammi un aiuto')] : [])); }; aiuti();
  const verifica = (prendi, mostra, errore) => { const b = el('button', {type: 'button', class: 'debole verifica', onclick: () => { const [codice, pezzi] = prendi(); svuota(); b.disabled = true; b.textContent = 'Provo'; setTimeout(() => { let r; try { A.controlla(s, codice, pezzi); if (!v()?.fatta) scrivi({codice, pezzi, fatta: true}); r = el('div', {class: 'dopo si'}, el('h3', {}, 'Funziona'), el('p', {}, 'Provata in tutti i casi previsti.'), dopo ? el('button', {type: 'button', class: 'forte', onclick: () => vai(`s-${dopo.id}`)}, `Prossima: ${dopo.nome}`) : el('p', {}, 'Era l\'ultima. Ora inventane una tua.')); } catch (e) { if (e instanceof A.No) r = el('div', {class: 'dopo'}, el('h3', {}, 'Non ancora'), el('p', {}, e.message)); else if (e instanceof A.Errore) r = errore(e.riga, e.message); else throw e; } finally { b.disabled = false; b.textContent = 'Verifica'; } mostra(r); r.scrollIntoView({block: 'nearest', behavior: 'smooth'}); }, 30); }}, 'Verifica'); return b; };
  const x = v(); return [testata(s.nome, null, indietro('Tutte le sfide', 'programma')), el('div', {class: 'foglio lezione'}, el('div', {class: 'leggi'}, el('p', {}, s.testo), scala), A.banco({pezzi: x?.pezzi ?? s.pezzi, codice: x?.codice ?? s.codice, iniziali: s.pezzi, extra: verifica, salva: (codice, pezzi) => fraPoco(() => scrivi({codice, pezzi}))}))];
}
function paginaMio(v) {
  const nome = el('input', {value: v.nome, 'aria-label': 'Nome del programma', maxlength: 60, class: 'nomeP', oninput: () => fraPoco(() => D.metti({...D.uno(v.id), nome: nome.value.trim() || 'Senza nome', ...bozza}))}); let bozza = {};
  return [testata('Banco', null, indietro('Tutti i programmi', 'programma')), el('div', {class: 'foglio lezione'}, el('div', {class: 'capoP'}, nome, el('button', {type: 'button', onclick: () => { svuota(); const torna = D.togli(v.id); vai('programma'); C.avviso('Programma cancellato.', () => { torna(); if (pagina === 'programma') mostra(); }); }}, 'Cancella')), A.banco({pezzi: v.pezzi, codice: v.codice, salva: (codice, pezzi) => { bozza = {codice, pezzi}; fraPoco(() => D.metti({...D.uno(v.id), ...bozza, nome: nome.value.trim() || 'Senza nome'})); }}))];
}

// ---------- Schede e attrezzi ----------
const miniatura = s => { const {g} = A.disegnaScheda(s), v = s.h > s.w * 1.4, w = v ? s.h : s.w, h = v ? s.w : s.h, m = s.w * .08 + 2; if (v) g.setAttribute('transform', `rotate(-90) translate(${-s.w} 0)`); return svg('svg', {viewBox: `${-m} ${-m} ${w + 2 * m} ${h + 2 * m}`, 'aria-hidden': 'true'}, g); };
const paginaSchede = () => [testata('Schede', 'Tocca le parti e scopri che cosa fanno.'), el('div', {class: 'foglio'}, el('section', {class: 'primoP'}, el('h2', {}, 'Leggi un circuito stampato'), A.pcb()), el('section', {class: 'mieiP'}, el('h2', {}, 'Scegli una scheda'), el('ul', {class: 'schede'}, SCHEDE.map(s => el('li', {}, el('button', {type: 'button', onclick: () => vai(`k-${s.id}`)}, miniatura(s), el('b', {}, s.nome))))), el('button', {type: 'button', class: 'debole', onclick: () => vai('scala')}, 'Confrontale tutte')))];
function paginaScheda(s) { const i = SCHEDE.indexOf(s), dopo = SCHEDE[(i + 1) % SCHEDE.length]; return [testata(s.nome, null, indietro('Tutte le schede', 'schede')), el('div', {class: 'foglio lezione'}, el('div', {class: 'leggi'}, el('p', {}, s.in)), A.vediScheda(s.id), A.dati(s.dati), el('p', {}, el('b', {}, 'Va bene per: '), s.per[0].toLowerCase() + s.per.slice(1)), el('button', {type: 'button', class: 'debole avantiS', onclick: () => vai(`k-${dopo.id}`)}, dopo.nome))]; }
const paginaScala = () => [testata('Confronto', 'Tutte alla stessa scala. Manca solo la scheda madre: è lunga quasi quanto un foglio.', indietro('Tutte le schede', 'schede')), el('div', {class: 'foglio'}, el('div', {class: 'piastra alta'}, A.scala()), el('div', {class: 'scorri', tabindex: 0, role: 'region', 'aria-label': 'Tabella, scorre di lato'}, el('table', {}, el('thead', {}, el('tr', {}, el('th', {}, ''), ['Velocità', 'RAM', 'Volt', 'Senza fili'].map(t => el('th', {}, t)))), el('tbody', {}, SCHEDE.filter(s => s.id !== 'madre').map(s => el('tr', {}, el('th', {}, s.nome), [1, 3, 4, 6].map(k => el('td', {}, s.dati[k][1]))))))))];
const paginaAttrezzi = () => [testata('Attrezzi', 'I conti che si fanno di continuo.'), el('div', {class: 'foglio'}, el('ul', {class: 'banchi'}, Object.entries(A.ATTREZZI).map(([id, [n, x, , c]]) => el('li', {}, el('button', {type: 'button', stile: {'--k': c}, onclick: () => vai(`t-${id}`)}, el('b', {}, n), el('span', {}, x))))))];

const VOCI = {impara: ['Impara', 'M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z'], programma: ['Programma', 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16'], schede: ['Schede', 'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4'], attrezzi: ['Attrezzi', 'M2 12h4l2-5 4 10 4-10 2 5h4']}, SEZ = {'s-': 'programma', 'm-': 'programma', 'k-': 'schede', 't-': 'attrezzi', 'l-': 'impara'};
let pagina = 'impara';
function vai(p) { svuota(); pagina = p; mostra(); scrollTo(0, 0); }
function mostra() {
  const [a, b] = [pagina.slice(0, 2), pagina.slice(2)], sez = SEZ[a] || (VOCI[pagina] ? pagina : pagina === 'scala' ? 'schede' : 'impara');
  nav.replaceChildren(...Object.entries(VOCI).map(([id, [n, d]]) => el('button', {type: 'button', 'aria-current': id === sez && 'page', onclick: () => vai(id)}, C.icona(d), n)));
  const mio = a === 'm-' && D.uno(b), p = a === 'l-' ? paginaLezione(LEZIONI.find(l => l.id === b)) : a === 's-' ? paginaSfida(SFIDE.find(s => s.id === b)) : mio ? paginaMio(mio) : a === 'k-' ? paginaScheda(SCHEDE.find(s => s.id === b)) : a === 't-' ? [testata(A.ATTREZZI[b][0], A.ATTREZZI[b][1], indietro('Tutti gli attrezzi', 'attrezzi')), el('div', {class: 'foglio prova'}, A.ATTREZZI[b][2]())] : pagina === 'programma' || a === 'm-' ? paginaProgramma() : pagina === 'schede' ? paginaSchede() : pagina === 'scala' ? paginaScala() : pagina === 'attrezzi' ? paginaAttrezzi() : pagina === 'ripasso' ? paginaRipasso() : paginaImpara();
  vista.replaceChildren(...p.flat(9).filter(Boolean));
}
D.quandoCambia(() => { if (pagina === 'impara' || pagina === 'programma') mostra(); });
D.pronto.then(mostra);
}
