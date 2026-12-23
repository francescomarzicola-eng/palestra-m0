{
const {el, svg} = C, D = C.apri({nome: 'base', app: 'Sbarra', prima: ['Base'], valida: B.valida}), nav = document.querySelector('#nav'), vista = document.querySelector('#vista');
let pagina = 'oggi', g = C.giorno(), aperta = null, grafico = '';
// Salva senza ridisegnare: chi esce da un campo toccandone un altro non perde il tocco.
let fermo = false; const zitto = f => { fermo = true; try { f(); } finally { fermo = false; } };
const n0 = (x, d = 0) => x.toLocaleString('it-IT', {maximumFractionDigits: d, useGrouping: 'always'});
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

const frase = x => B.FRASI[Math.round(C.data(x) / 864e5) % B.FRASI.length];

// Quando Sbarra sta nella stessa app del diario del cibo, window.Ponte racconta che cosa hai mangiato.
const piatto = () => { const c = window.Ponte?.cibo(g); return c && [bottone([el('span', {}, el('b', {}, c.titolo), el('small', {}, c.conto)), C.icona('M9 5l7 7-7 7')], 'banda piatto', () => Ponte.apriCibo(g)), ...c.avvisi.map(t => el('p', {class: 'banda'}, t))]; };
// ---------- Oggi ----------
const stato = (s, sed) => { const a = B.avanti(sed, s); return a.finita ? 'Fatto' : a.n ? `${a.n} serie su ${a.tot}` : `${s.esercizi.length} esercizi`; };
function incolla(primo) {
  const t = el('textarea', {id: 'incolla', rows: 6, 'aria-label': 'Testo della scheda', placeholder: '# Lunedì sera: Spinta (planche)\nDips | 4x6-8 | 120 | Discesa controllata'}), no = el('p', {class: 'dritta', role: 'alert', hidden: true});
  return el('form', {class: 'modulo', onsubmit: ev => { ev.preventDefault(); let l; try { l = B.leggiScheda(t.value); } catch (x) { no.textContent = x.message; no.hidden = false; return; }
    const id = new Set(l.map(s => s.id)), prima = B.tutte(D); D.mettiTutte([...prima.filter(s => !id.has(s.id)).map(s => ({...s, tolta: true})), ...l]); g = C.giorno(); vai('oggi');
    C.avviso(`${l.length} allenamenti a settimana. Niente scuse.`, primo ? null : () => { const vecchi = new Set(prima.map(s => s.id)); D.mettiTutte([...prima, ...l.filter(s => !vecchi.has(s.id)).map(s => ({...s, tolta: true}))]); }); }}, t, no, el('button', {class: primo ? 'nero' : 'forte'}, primo ? 'È questa. Si parte.' : 'Sostituisci la scheda'));
}
function paginaOggi() {
  if (!B.tutte(D).length) return [el('header', {class: 'campo'}, el('div', {class: 'quadro'}, figura('planche'), el('div', {}, el('h1', {}, 'Dov\'è la scheda?'), el('p', {class: 'frase'}, 'Senza non vai da nessuna parte. Incollala qui, una volta sola.'), incolla(true))))];
  const oggi = C.giorno(), schede = B.schede(D, g), manca = schede.filter(s => !B.avanti(B.seduta(D, g, s), s).finita), ora = g === oggi && new Date().getHours() >= 14, prossima = (ora && manca.find(s => s.momento === 'Sera')) || manca[0] || schede.at(-1);
  const ieri = C.sposta(oggi, -1), primo = B.primo(D), conto = g === oggi && primo && primo <= ieri ? B.iniziate(D, ieri) : null, fila = B.striscia(D, oggi), sett = B.settimana(D, g), finito = schede.length > 0 && !manca.length, dopo = schede.length ? null : [1, 2, 3, 4].map(i => C.sposta(g, i)).find(x => B.schede(D, x).length);
  return [el('header', {class: 'campo'}, scegliGiorno(), el('div', {class: 'quadro'}, figura(prossima?.posa || 'riposo'), el('div', {}, el('h1', {}, prossima ? prossima.nome : 'Riposo'),
      el('p', {class: 'frase'}, finito ? B.FINITO[Math.round(C.data(g) / 864e5) % B.FINITO.length] : schede.length ? frase(g) : `Riposare è in programma. Mollare no.${dopo ? ` Si riparte ${C.scrivi(dopo, {weekday: 'long'}).toLowerCase()}.` : ''}`),
      el('div', {class: 'sedute'}, schede.map(s => { const a = B.avanti(B.seduta(D, g, s), s); return bottone([el('span', {}, el('b', {}, s.momento), el('small', {}, s === prossima ? stato(s, B.seduta(D, g, s)) : `${s.nome}, ${stato(s, B.seduta(D, g, s)).toLowerCase()}`)), el('em', {}, a.finita ? 'Fatto' : a.n ? 'Riprendi' : 'Inizia')], a.finita ? 'finita' : '', () => apri(s)); }))))),
    ...(piatto() || []),
    sett === 5 && el('p', {class: 'banda'}, 'Settimana di scarico: serie già ridotte. Non fare l\'eroe.'),
    conto?.saltate.length > 0 && el('p', {class: 'banda'}, conto.n ? `Ieri hai saltato ${conto.saltate[0].nome}. Se avevi un motivo, bene. Se avevi una scusa, no.` : 'Ieri zero. Niente recuperi doppi: oggi fai quello di oggi. Tutto.'),
    el('dl', {class: 'numeri'}, el('div', {}, el('dt', {}, 'Giorni di fila'), el('dd', {}, String(fila))), el('div', {}, el('dt', {}, 'Settimana'), el('dd', {}, `${sett}/5`)), el('div', {}, el('dt', {}, 'Allenamenti'), el('dd', {}, String(D.tutte('seduta').filter(x => Object.values(x.fatti).some(f => f.serie.some(y => y != null))).length)))),
    prossima && el('div', {class: 'foglio'}, el('h2', {}, 'Cosa ti aspetta'), righe(prossima))];
}
const righe = s => el('ul', {class: 'elenco'}, s.esercizi.map(e => el('li', {}, el('span', {}, e.nome, e.carico === 'giacca' && el('i', {class: 'zav'}, 'zav.')), el('b', {class: 'dosi'}, minuti(e) ? e.quanto : `${e.serie} × ${e.quanto}`))));
const minuti = e => e.serie === 1 && / min\b/.test(e.quanto);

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
  const s = B.schede(D, aperta.g).find(x => x.id === aperta.id); if (!s) { aperta = null; return paginaOggi(); }
  const sed = B.seduta(D, aperta.g, s), a = B.avanti(sed, s);
  const segna = (e, i, v) => { const f = B.seduta(D, aperta.g, s), x = f.fatti[e.nome] || {serie: []}, l = Array.from({length: e.serie}, (_, k) => x.serie[k] ?? null); l[i] = v; if (v != null && e.rec) recupero = Date.now() + e.rec * 1000; D.metti({...f, fatti: {...f.fatti, [e.nome]: {...x, serie: l}}}); };
  return [el('header', {class: 'campo'}, el('div', {class: 'giorni'}, bottone(C.icona('M15 5l-7 7 7 7'), '', chiudi, {'aria-label': 'Torna a oggi'}), el('span', {}, `${s.momento}, ${C.quale(aperta.g).toLowerCase()}`), el('b', {class: 'conta'}, `${a.n}/${a.tot}`)), el('div', {class: 'quadro stretto'}, figura(s.posa), el('h1', {}, s.nome)), el('i', {class: 'barra'}, el('i', {stile: {width: `${a.tot ? a.n / a.tot * 100 : 0}%`}}))),
    el('div', {id: 'recupero', class: 'recupero', hidden: !recupero}, el('span', {}, 'Recupero'), el('b', {}, recupero ? tempo(Math.max(0, Math.ceil((recupero - Date.now()) / 1000))) : ''), bottone('+30 s', '', () => { recupero += 3e4; }), bottone('Basta', '', () => { recupero = null; })),
    el('div', {class: 'foglio'}, !a.finita && s.momento === 'Sera' && window.Ponte?.cibo(aperta.g).poco && el('p', {class: 'dritta'}, Ponte.cibo(aperta.g).poco), s.esercizi.map(e => {
      const f = sed.fatti[e.nome] || {serie: []}, prima = B.ultima(D, e.nome, aperta.g), dritta = B.consiglio(D, e, aperta.g), liv = e.nome === 'Tuck planche' && B.ciclo(D).livello, i = Array.from({length: e.serie}, (_, k) => f.serie[k] ?? null).indexOf(null), attiva = tenuta?.nome === e.nome;
      const suggerito = f.serie.filter(x => x != null).at(-1) ?? prima?.serie[Math.max(0, i)] ?? prima?.serie.at(-1) ?? (parseInt(e.quanto.match(/\d+/)?.[0]) || 1);
      const v = el('input', {inputmode: 'decimal', 'aria-label': `${e.sec ? 'Secondi' : 'Ripetizioni'} di ${e.nome}`, value: n0(suggerito, 1).replace(/\./g, '')}), piu = k => { v.value = Math.max(0, (C.numero(v.value) || 0) + k); };
      const kg = el('input', {inputmode: 'decimal', 'aria-label': `Carico di ${e.nome} in kg`, placeholder: prima?.kg ? n0(prima.kg, 1) : '0', value: f.kg ? n0(f.kg, 1) : '', onchange: () => { const x = kg.value.trim() ? C.numero(kg.value) : null; if (x > 1000 || kg.value.trim() && x == null) return C.avviso('Controlla il carico.'); const q = B.seduta(D, aperta.g, s); zitto(() => D.metti({...q, fatti: {...q.fatti, [e.nome]: {...(q.fatti[e.nome] || {serie: []}), kg: x}}})); }});
      return el('article', {class: i < 0 ? 'esercizio completo' : 'esercizio'}, el('h3', {}, e.nome), el('p', {class: 'dose'}, `${minuti(e) ? e.quanto : `${e.serie} × ${e.quanto}`}${e.rec ? `, recupero ${e.rec >= 120 ? `${n0(e.rec / 60, 1)} min` : `${e.rec} s`}` : ''}`), typeof liv === 'number' && el('p', {class: 'dose'}, `Variante: ${B.LIVELLI[liv][0]}`), e.nota && el('p', {class: 'tecnica'}, e.nota), prima && !minuti(e) && el('p', {class: 'prima'}, `L'ultima volta: ${ordine(prima)}`), dritta && el('p', {class: 'dritta'}, dritta),
        minuti(e) ? bottone(i < 0 ? 'Fatto' : 'Segna come fatto', i < 0 ? 'ok largo' : 'debole', () => segna(e, 0, i < 0 ? null : parseInt(e.quanto)), {'aria-pressed': String(i < 0)}) : [
        el('div', {class: 'serie'}, Array.from({length: e.serie}, (_, k) => f.serie[k] != null ? bottone(n0(f.serie[k], 1), 'ok', () => segna(e, k, null), {'aria-label': `Serie ${k + 1}: ${f.serie[k]}. Tocca per cancellare`}) : el('span', {class: k === i ? 'ora' : ''}, String(k + 1)))),
        i >= 0 && el('div', {class: 'comandi'}, bottone('−', 'tondo', () => piu(-1), {'aria-label': 'Meno uno'}), v, bottone('+', 'tondo', () => piu(1), {'aria-label': 'Più uno'}), bottone('Segna', 'forte', () => { const x = C.numero(v.value); if (x == null || x > 1e5) return C.avviso('Scrivi un numero.'); segna(e, i, x); })),
        i >= 0 && e.sec && bottone(attiva ? 'Ferma: 0 s' : 'Cronometra la tenuta', attiva ? 'debole tenendo' : 'debole', () => { if (attiva) { const x = Math.floor((Date.now() - tenuta.da) / 1000); tenuta = null; segna(e, i, x); } else { tenuta = {nome: e.nome, da: Date.now()}; recupero = null; mostra(true); } }),
        (e.carico || f.kg) && el('label', {class: 'carico'}, e.carico === 'giacca' ? 'Giacca (kg)' : 'Carico (kg)', kg)]);
    }), el('label', {}, 'Note', el('textarea', {id: 'nota-seduta', rows: 3, value: sed.nota || '', onchange: ev => zitto(() => D.metti({...B.seduta(D, aperta.g, s), nota: ev.target.value}))})), bottone(a.finita ? 'Finito' : 'Chiudi, resta salvato', 'forte', chiudi), !a.finita && bottone('Voglio mollare', 'debole', mollo))];
}

function mollo() {
  const d = C.finestra('Sei al 40%', el('p', {class: 'grosso'}, 'Il resto è nella testa. Fai la prossima serie, poi decidi.'), bottone('La faccio', 'forte', () => d.close()),
    bottone('Mi fa male un\'articolazione', 'debole', () => { d.close(); const x = C.finestra('Allora fermati', el('p', {class: 'grosso'}, 'Una fitta a un\'articolazione non è fatica. Chiudi qui, senza discussioni. Se torna, fatti vedere.'), bottone('Chiudo', 'forte', () => { x.close(); chiudi(); })); }), bottone('Mollo', 'togli', () => { d.close(); chiudi(); C.avviso('Le serie fatte restano segnate. Domani niente storie.'); }));
}

// ---------- Scheda e progressi ----------
const GIORNI = [1, 2, 3, 4, 5, 6, 0], nomeG = i => C.scrivi(`2024-01-0${i || 7}`, {weekday: 'long'});
function paginaScheda() {
  const schede = B.tutte(D), oggi = C.data(C.giorno()).getDay();
  return [el('header', {class: 'campo basso'}, el('h1', {}, 'La scheda'), el('p', {class: 'frase'}, 'Quello che c\'è scritto si fa.')),
    el('div', {class: 'foglio'}, GIORNI.map(i => { const x = schede.filter(s => s.giorno === i).sort((a, b) => a.momento < b.momento ? -1 : 1); return x.length > 0 && el('section', {class: 'gruppo'}, el('h2', {}, nomeG(i), i === oggi && el('i', {class: 'zav'}, 'oggi')), x.map(s => el('details', {}, el('summary', {}, el('span', {}, s.nome, el('small', {}, `${s.momento}, ${s.esercizi.length} esercizi`))), righe(s), bottone('Modifica', 'debole', () => modificaScheda(s))))); }), bottone('Nuovo allenamento', 'debole', () => modificaScheda()), el('details', {}, el('summary', {}, 'Incolla una scheda nuova'), incolla()))];
}
function paginaProgressi() {
  const nomi = [...new Set(D.tutte('seduta').flatMap(s => Object.keys(s.fatti)))].filter(x => B.storia(D, x).length).sort(), l = nomi.includes(grafico) ? grafico : nomi.includes('Tuck planche') ? 'Tuck planche' : nomi[0], st = l ? B.storia(D, l) : [], e = B.tutte(D).flatMap(s => s.esercizi).find(x => x.nome === l), unita = e?.sec ? 's' : e && minuti(e) ? 'min' : 'ripetizioni';
  const lun = B.lunedi(C.giorno()), sett = [-3, -2, -1, 0].map(k => Array.from({length: 7}, (_, i) => C.sposta(lun, k * 7 + i))), record = st.reduce((a, x) => !a || x[1] > a[1] ? x : a, null);
  return [el('header', {class: 'campo basso'}, el('h1', {}, window.Ponte ? 'I numeri' : 'Progressi'), window.Ponte ? el('p', {class: 'frase'}, 'Il calendario è in Progressi, insieme al cibo.') : [el('div', {class: 'mesetto'}, ['L', 'M', 'M', 'G', 'V', 'S', 'D'].map(x => el('span', {}, x)), sett.flat().map(x => { const {tot, n} = B.iniziate(D, x), dopo = x > C.giorno() || x < (B.primo(D) || C.giorno()); return bottone(String(Number(x.slice(8))), !tot ? 'riposo' : dopo ? 'dopo' : n === tot ? 'pieno' : n ? 'mezzo' : 'vuoto', () => { g = x; vai('oggi', true); }, {disabled: dopo, 'aria-label': `${C.quale(x)}: ${n} allenamenti su ${tot}`}); })), el('p', {class: 'frase'}, 'Pieno: tutto fatto. Mezzo: a metà. Vuoto: lo sai tu.')]),
    el('div', {class: 'foglio'}, l ? [el('h2', {}, 'I numeri non mentono'), el('select', {id: 'quale-es', 'aria-label': 'Esercizio', onchange: ev => { grafico = ev.target.value; mostra(true); }}, nomi.map(x => el('option', {value: x, selected: x === l}, x))), el('p', {class: 'grosso'}, `Record: ${n0(record[1], 1)} ${unita}`), linea(st, unita, `Serie migliore di ${l}`)] : [el('h2', {}, 'Ancora niente'), el('p', {}, 'Qui finiscono i tuoi numeri. Prima però devi farli.')])];
}
function paginaRegole() {
  const c = B.ciclo(D), sett = B.settimana(D, C.giorno());
  return [el('header', {class: 'campo basso'}, el('h1', {}, 'Le regole'), el('p', {class: 'frase'}, 'Dieci. Niente trattative.')), el('div', {class: 'foglio'}, el('ol', {class: 'regole'}, B.REGOLE.map(([t, x]) => el('li', {}, el('b', {}, t), el('span', {}, x)))),
    el('section', {}, el('h2', {}, 'Carichi'), el('p', {}, el('b', {}, 'Giacca zavorrata. '), 'Solo dove leggi "zav.". Otto ripetizioni pulite a corpo libero: metti la giacca e torni a 4-8. Massimo in tutte le serie per due sedute di fila: 1-2,5 kg in più.'), el('p', {}, el('b', {}, 'Manubri. '), 'Niente giacca. Massimo in tutte le serie: 1-2 kg in più. Le skill sempre senza carico. Quando tocca a te aumentare, te lo dico io durante l\'allenamento.')),
    el('section', {}, el('h2', {}, 'Dove sei con la planche'), el('p', {}, 'Scegli la variante che tieni pulita per 8-12 s.'), el('div', {class: 'livelli', role: 'group'}, B.LIVELLI.map(([t, x], i) => bottone([el('b', {}, String(i + 1)), el('span', {}, t, el('small', {}, x))], '', () => D.metti({...c, livello: i}), {'aria-pressed': String(c.livello === i)}))), el('p', {class: 'nulla'}, 'Gomiti bloccati, scapole in fuori, spalle lontane dalle orecchie, bacino in retroversione, mani ruotate verso l\'esterno.')),
    el('section', {}, el('h2', {}, 'Il ciclo'), el('p', {}, 'Quattro settimane si spinge, la quinta si scarica. Ora sei alla:'), el('div', {class: 'scambio'}, [1, 2, 3, 4, 5].map(k => bottone(String(k), '', () => D.metti({...c, da: C.sposta(B.lunedi(C.giorno()), -7 * (k - 1))}), {'aria-pressed': String(k === sett), 'aria-label': `Settimana ${k}`})))), !window.Ponte && D.paginaCopie())];
}
function modificaScheda(s) {
  const b = s ? {...structuredClone(B.tutte(D).find(x => x.id === s.id)), v: 2} : {tipo: 'scheda', v: 2, nome: '', giorno: C.data(g).getDay(), momento: 'Sera', posa: 'trazione', esercizi: []}, lista = el('div', {class: 'righe'});
  const scelta = (id, nome, voci, val, metti) => el('label', {}, nome, el('select', {id, onchange: ev => metti(ev.target.value)}, voci.map(([v, t]) => el('option', {value: v, selected: String(v) === String(val)}, t))));
  const disegna = () => lista.replaceChildren(...b.esercizi.map((e, i) => el('fieldset', {}, el('div', {class: 'testata'}, el('input', {'aria-label': 'Esercizio', placeholder: 'Esercizio', value: e.nome, oninput: ev => { e.nome = ev.target.value; }}), bottone(C.icona('M12 19V5M6 11l6-6 6 6'), '', () => { if (i) { b.esercizi.splice(i - 1, 0, ...b.esercizi.splice(i, 1)); disegna(); } }, {'aria-label': 'Sposta su', disabled: !i}), bottone(C.icona('M6 6l12 12M18 6L6 18'), '', () => { b.esercizi.splice(i, 1); disegna(); }, {'aria-label': `Togli ${e.nome}`})),
    el('div', {class: 'tre'}, el('label', {}, 'Serie', el('input', {inputmode: 'numeric', value: String(e.serie), oninput: ev => { e.serie = Number(ev.target.value); }})), el('label', {}, 'Quanto', el('input', {value: e.quanto, placeholder: '8-12', oninput: ev => { e.quanto = ev.target.value; }})), el('label', {}, 'Recupero (s)', el('input', {inputmode: 'numeric', value: String(e.rec || 0), oninput: ev => { e.rec = Number(ev.target.value); }}))),
    el('label', {class: 'spunta'}, el('input', {type: 'checkbox', checked: e.sec, onchange: ev => { e.sec = ev.target.checked; }}), 'Si misura in secondi'))));
  disegna();
  const d = C.finestra(s ? 'Modifica' : 'Nuovo allenamento', el('form', {class: 'modulo', onsubmit: ev => { ev.preventDefault(); b.nome = b.nome.trim(); b.esercizi.forEach(e => { e.nome = e.nome.trim(); }); const nomi = b.esercizi.map(e => e.nome);
      if (!b.nome || !nomi.length || nomi.includes('')) return C.avviso('Servono un nome e almeno un esercizio.'); if (new Set(nomi).size < nomi.length) return C.avviso('Due esercizi hanno lo stesso nome.');
      try { D.metti(b); d.close(); } catch { C.avviso('Controlla serie (da 1 a 20) e recupero.'); } }},
    el('label', {}, 'Nome', el('input', {id: 's-nome', value: b.nome, maxlength: 80, oninput: ev => { b.nome = ev.target.value; }})), el('div', {class: 'tre'}, scelta('s-giorno', 'Giorno', GIORNI.map(i => [i, nomeG(i)]), b.giorno, v => { b.giorno = Number(v); }), scelta('s-mom', 'Quando', [['Mattina', 'Mattina'], ['Sera', 'Sera']], b.momento, v => { b.momento = v; }), scelta('s-posa', 'Figura', B.POSE.map(x => [x, x]), b.posa, v => { b.posa = v; })),
    lista, bottone('Aggiungi esercizio', 'debole', () => { b.esercizi.push({nome: '', serie: 3, quanto: '8-12', rec: 90, nota: '', sec: false}); disegna(); lista.lastChild.querySelector('input').focus(); }), el('button', {class: 'forte'}, 'Salva'), s && bottone('Elimina', 'togli', () => { d.close(); D.metti({...b, tolta: true, ...(s && {nome: s.nome, esercizi: s.esercizi})}); C.avviso('Eliminata.', () => D.metti({...s, v: 2})); })));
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

// ---------- Navigazione ----------
const PAGINE = {oggi: ['Oggi', 'M4 5h16M7 5v5M17 5v5M7 10l5 3 5-3M12 13v7', paginaOggi], scheda: ['Scheda', 'M4 9v6M7 6v12M17 6v12M20 9v6M7 12h10', paginaScheda], progressi: ['Progressi', 'M4 19h16M6 15l4-5 4 3 5-8', paginaProgressi], regole: ['Regole', 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h3', paginaRegole]};
function vai(p, resta) { if (p === 'oggi' && !resta) g = C.giorno(); aperta = null; pagina = p; mostra(); scrollTo(0, 0); }
function mostra(resta) {
  const y = scrollY; nav.hidden = Boolean(aperta); window.Ponte?.sessione(Boolean(aperta));
  nav.replaceChildren(...Object.entries(PAGINE).map(([id, [nome, d]]) => el('button', {type: 'button', 'aria-current': id === pagina && 'page', onclick: () => vai(id)}, C.icona(d), window.Ponte && id === 'progressi' ? 'Numeri' : nome)));
  const [testata, ...resto] = (aperta ? paginaSeduta : PAGINE[pagina][2])(); vista.replaceChildren(...[testata, ...(aperta ? [] : D.avvisi()), ...resto].filter(Boolean)); if (resta) scrollTo(0, y);
}
D.quandoCambia(() => { window.Ponte?.cambiato(); if (fermo) return; const id = document.activeElement?.id; mostra(true); if (id && document.activeElement === document.body) document.getElementById(id)?.focus({preventScroll: true}); });
let visto = C.giorno(); document.addEventListener('visibilitychange', () => { if (!document.hidden && visto !== C.giorno()) { if (g === visto) g = C.giorno(); visto = C.giorno(); mostra(); } });
D.pronto.then(() => { mostra(); window.Ponte?.cambiato(); });
navigator.serviceWorker?.register('sw.js').catch(() => {});
window.D = D; // per le prove e per il ponte
window.Sbarra = {vai, mostra: () => mostra(true), apri: (id, giorno) => { const s = B.schede(D, giorno).find(x => x.id === id); if (s) { pagina = 'oggi'; g = giorno; apri(s); } }};
}
