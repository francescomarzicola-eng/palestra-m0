{
const {el, svg} = C, $ = q => document.querySelector(q), vista = $('#vista'), nav = $('#nav');
const OGNI = [1, 3, 7, 16, 35], TUTTE = LEZIONI.flatMap(l => l.domande.map(d => ({l, id: d[0], testo: d[1], risposta: d[2], aiuto: d[3], perche: d[4], unita: d[5], tol: d[6] || 0})));
const D = C.apri({nome: 'laboratorio', app: 'Laboratorio', valida: v => v.tipo === 'risposta' && Number.isInteger(v.liv) && C.eGiorno(v.poi)});
const n1 = (x, c = 2) => x.toLocaleString('it-IT', {maximumFractionDigits: c}), sotto = f => f.replace(/([A-Za-z)])(\d+)/g, (_, a, b) => a + [...b].map(c => String.fromCharCode(8320 + Number(c))).join(''));
const fermo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const COLORI = {H: '#f7f7f2', C: '#3a3a3a', N: '#2f62e8', O: '#e0262f', F: '#7ed957', Cl: '#27a844', Na: '#8d4bd1', Mg: '#4d9b6a', S: '#f0c400', P: '#ff8a1f', Fe: '#d9632b', Ca: '#6f9e9b'}, chiaro = s => ['H', 'S', 'F'].includes(s);
const FAM = {a: '#ff5a4e', t: '#ff9d3c', d: '#ffdb1f', p: '#b9d44a', s: '#4fc58a', n: '#4cc4e8', x: '#5b9bff', g: '#b28cff', l: '#ff9ccf', c: '#e07ab8', i: '#c9c6ba'};
const cursore = (nome, min, max, step, val, f, dice) => { const o = el('b', {}, dice(val)); return el('label', {class: 'cursore'}, el('span', {}, nome, o), el('input', {type: 'range', min, max, step, value: val, oninput: e => { o.textContent = dice(Number(e.target.value)); f(Number(e.target.value)); }})); };
const scelta = (voci, ora, f, nome) => { const g = el('div', {class: 'scelta', role: 'group', 'aria-label': nome}); voci.forEach(([id, t]) => g.append(el('button', {type: 'button', 'aria-pressed': String(id === ora), onclick: e => { for (const b of g.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); f(id); }}, t))); return g; };
// Disegna a ogni fotogramma finché la tela è nella pagina
function tela(nome, passo) {
  const c = el('canvas', {role: 'img', 'aria-label': nome}), g = c.getContext('2d'); let prima = 0, nata = false;
  const giro = t => { if (c.isConnected) nata = true; else if (nata) return; if (nata && !document.hidden) { const w = c.clientWidth, h = c.clientHeight, r = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); } g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); passo(g, w, h, Math.min(.05, (t - prima) / 1000)); } prima = t; requestAnimationFrame(giro); };
  requestAnimationFrame(giro); return c;
}
function sfere(prendi) {
  let ax = -.35, ay = .5, preso = null;
  const c = tela('Modello della molecola: trascina per girarlo', (g, w, h, dt) => {
    const m = prendi(), leg = m.leg ||= K.legami(m), grande = m.a.length > 20; if (!preso && !fermo) ay += dt * .45;
    const cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay);
    const mx = [1, 2, 3].map(k => m.a.reduce((s, a) => s + a[k], 0) / m.a.length), raggio = Math.max(...m.a.map(a => Math.hypot(a[1] - mx[0], a[2] - mx[1], a[3] - mx[2]))) + .75, k = Math.min(w, h) / 2 / raggio * .96;
    const p = m.a.map(a => { const x = a[1] - mx[0], y = a[2] - mx[1], z = a[3] - mx[2], X = x * cy + z * sy, Z = z * cy - x * sy, Y = y * cx - Z * sx, W = Z * cx + y * sx, s = 1 + W / raggio * .16; return {s: a[0], x: w / 2 + X * k * s, y: h / 2 - Y * k * s, z: W, r: (a[0] === 'H' ? .3 : a[0] === 'Na' ? .55 : a[0] === 'Cl' && grande ? .85 : .44) * k * s * (grande && a[0] === 'C' ? .8 : 1)}; });
    const pezzi = [...p.map(a => ({z: a.z, a})), ...leg.map(([i, j, n]) => ({z: (p[i].z + p[j].z) / 2 - .01, l: [p[i], p[j], n]}))].sort((a, b) => a.z - b.z);
    for (const q of pezzi) if (q.l) { const [a, b, n] = q.l, dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, lungo = Math.hypot(dx, dy, (b.z - a.z) * k), u = dx / lungo * .85, w1 = dy / lungo * .85; for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * .2 * k; g.beginPath(); g.moveTo(a.x + u * a.r - dy / L * o, a.y + w1 * a.r + dx / L * o); g.lineTo(b.x - u * b.r - dy / L * o, b.y - w1 * b.r + dx / L * o); g.strokeStyle = '#121212'; g.lineWidth = Math.max(2, (m.lega ? .05 : n > 1 ? .1 : .17) * k); g.lineCap = 'round'; g.stroke(); } }
    else { const {x, y, r, s} = q.a; g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = COLORI[s]; g.fill(); g.lineWidth = Math.max(1.5, k * .04); g.strokeStyle = '#121212'; g.stroke(); g.beginPath(); g.ellipse(x - r * .35, y - r * .4, r * .26, r * .16, -.7, 0, 7); g.fillStyle = s === 'H' ? '#fff' : '#ffffff80'; g.fill(); if (!grande && r > 13) { g.fillStyle = chiaro(s) ? '#121212' : '#fff'; g.font = `700 ${Math.round(r * .8)}px Grotesk,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y + r * .08); } }
  });
  c.className = 'gira'; c.onpointerdown = e => { preso = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); }; c.onpointermove = e => { if (!preso) return; ay += (e.clientX - preso[0]) * .011; ax = Math.max(-1.5, Math.min(1.5, ax + (e.clientY - preso[1]) * .011)); preso = [e.clientX, e.clientY]; }; c.onpointerup = c.onpointercancel = () => { preso = null; };
  return c;
}
const dati = r => el('dl', {class: 'dati'}, r.filter(Boolean).map(([a, ...b]) => el('div', {}, el('dt', {}, a), el('dd', {}, ...b))));

// ---------- Banco: ogni esperimento restituisce i suoi pezzi ----------
function gusciSvg(g, simbolo, colore) {
  const s = svg('svg', {viewBox: '-110 -110 220 220', role: 'img', 'aria-label': `Gusci: ${g.join(', ')} elettroni`, class: 'gusci'}), passo = Math.min(20, 76 / Math.max(1, g.length));
  g.forEach((n, i) => { const r = 30 + passo * (i + 1); s.append(svg('circle', {r, class: 'orbita'})); for (let k = 0; k < n; k++) { const a = k / n * 2 * Math.PI - Math.PI / 2 + i * .3; s.append(svg('circle', {cx: r * Math.cos(a), cy: r * Math.sin(a), r: g.length > 5 ? 2.6 : 4.5, class: 'elettrone'})); } });
  const t = svg('text', {'text-anchor': 'middle', y: 9}); t.textContent = simbolo; s.append(svg('circle', {r: 25, fill: colore, class: 'nucleo'}), t); return s;
}
let atomo = [6, 6, 6];
function provaAtomo() {
  const f = el('div', {class: 'scena'}), d = el('div', {class: 'dice', 'aria-live': 'polite'});
  const numeri = ['Protoni', 'Neutroni', 'Elettroni'].map((nome, i) => { const b = el('b', {}); const muovi = x => { const v = atomo[i] + x; if (v < (i ? 0 : 1) || v > (i === 1 ? 28 : 20)) return; atomo[i] = v; disegna(); }; return {b, n: el('div', {class: `passi q${i}`}, el('span', {}, nome), el('div', {}, el('button', {type: 'button', 'aria-label': `Togli da ${nome.toLowerCase()}`, onclick: () => muovi(-1)}, '−'), b, el('button', {type: 'button', 'aria-label': `Aggiungi a ${nome.toLowerCase()}`, onclick: () => muovi(1)}, '+')))}; });
  const disegna = () => { const [p, n, e] = atomo, x = ELEMENTI[p - 1], q = p - e, si = K.stabile(p, p + n); numeri.forEach((y, i) => { y.b.textContent = atomo[i]; }); f.replaceChildren(gusciSvg(e ? K.gusci(e) : [], x.s, FAM[x.fam]));
    d.replaceChildren(el('h3', {}, `${x.nome}-${p + n}`), el('p', {}, q ? `Ione ${x.s}${Math.abs(q) > 1 ? Math.abs(q) : ''}${q > 0 ? '+' : '−'}: ${Math.abs(q)} ${Math.abs(q) === 1 ? 'elettrone' : 'elettroni'} in ${q > 0 ? 'meno' : 'più'}.` : 'Atomo neutro: cariche pari.', ' ', si ? 'Il nucleo è stabile.' : 'Con questi neutroni il nucleo non è stabile: è radioattivo o non riesce nemmeno a formarsi.'), ...(Math.abs(q) > 3 ? [el('p', {class: 'piccolo'}, 'Uno ione così carico in natura non si incontra.')] : [])); };
  disegna(); return [el('div', {class: 'affianca'}, f, el('div', {}, numeri.map(x => x.n), d))];
}
function provaMolecole(k = 0) {
  let m = K.MOLECOLE[k]; const d = el('div', {class: 'dice', 'aria-live': 'polite'}), c = sfere(() => m), dice = () => d.replaceChildren(el('h3', {}, m.nome, ' ', el('span', {class: 'formula'}, sotto(m.f))), el('p', {class: 'forma'}, m.forma), el('p', {}, m.x)); dice();
  return [el('div', {class: 'affianca'}, el('div', {class: 'scena'}, c), el('div', {}, scelta(K.MOLECOLE.map((x, i) => [i, x.nome]), k, i => { m = K.MOLECOLE[i]; dice(); }, 'Molecole'), d))];
}
let quale = 0;
function provaBilancia() {
  const box = el('div', {class: 'bilancia'});
  const monta = () => { const r = K.REAZIONI[quale], n = [...r.da, ...r.a].map(() => 1), piatti = el('div', {class: 'piatti'}), esito = el('p', {class: 'esito', 'aria-live': 'polite'});
    const blocco = (f, i) => { const b = el('b', {}, '1'), muovi = x => { const v = n[i] + x; if (v < 1 || v > 12) return; n[i] = v; b.textContent = v; conta(); }; return el('div', {class: 'blocco'}, el('button', {type: 'button', 'aria-label': `Più ${f}`, onclick: () => muovi(1)}, '+'), el('span', {}, b, ' ', sotto(f)), el('button', {type: 'button', 'aria-label': `Meno ${f}`, onclick: () => muovi(-1)}, '−')); };
    const conta = () => { const a = K.conta(r.da, n), b = K.conta(r.a, n.slice(r.da.length)), e = K.bilanciata(r, n); piatti.replaceChildren(...Object.keys(a).map(s => el('div', {class: a[s] === b[s] ? 'pari' : ''}, el('i', {class: 'atomi'}, Array.from({length: Math.min(24, a[s])}, () => el('u', {stile: {'--k': COLORI[s] || '#999'}}))), el('b', {}, el('span', {}, String(a[s])), el('em', {}, s), el('span', {}, String(b[s]))), el('i', {class: 'atomi'}, Array.from({length: Math.min(24, b[s])}, () => el('u', {stile: {'--k': COLORI[s] || '#999'}}))))));
      esito.textContent = e === 'si' ? `Pari. ${r.x}` : e === 'doppia' ? 'Pari, ma si può scrivere con numeri più piccoli: dividi tutto.' : 'Non è pari: guarda gli elementi in rosso.'; esito.className = `esito ${e}`; };
    const fila = l => l.flatMap(([f, i], k) => [k > 0 && el('em', {}, '+'), blocco(f, i)]); conta();
    box.replaceChildren(el('div', {class: 'reazione'}, fila(r.da.map((f, i) => [f, i])), el('em', {}, '→'), fila(r.a.map((f, i) => [f, i + r.da.length]))), piatti, esito); };
  monta(); return [scelta(K.REAZIONI.map((r, i) => [i, r.nome]), quale, i => { quale = i; monta(); }, 'Reazioni'), box];
}
function provaMole() {
  const f = el('input', {id: 'formula', value: 'H2O', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false'}), g = el('input', {id: 'grammi', value: '18', inputmode: 'decimal'}), v = el('input', {id: 'litri', value: '1', inputmode: 'decimal'}), d = el('div', {class: 'dice', 'aria-live': 'polite'});
  const conta = () => { const c = K.leggi(f.value), gr = C.numero(g.value), li = C.numero(v.value); f.setAttribute('aria-invalid', String(!c)); if (!c) return d.replaceChildren(el('p', {}, 'Non è una formula che riconosco. Attenzione alle maiuscole: NaCl, Ca(OH)2, C6H12O6.')); const m = K.massa(c), mol = gr == null ? null : gr / m;
    d.replaceChildren(el('h3', {}, `${sotto(f.value.trim())}: ${n1(m, 2)} g/mol`), el('div', {class: 'barra', role: 'img', 'aria-label': 'Quanto pesa ogni elemento'}, Object.entries(c).map(([s, q]) => el('span', {stile: {'flex-grow': K.per[s].m * q, background: COLORI[s] || FAM[K.per[s].fam], color: COLORI[s] && !chiaro(s) ? '#fff' : '#121212'}}))),
      dati([...Object.entries(c).map(([s, q]) => [`${K.per[s].nome}, ${q} ${q === 1 ? 'atomo' : 'atomi'}`, `${n1(K.per[s].m * q / m * 100, 1)}% del peso`]), mol != null && ['Moli', n1(mol, 4)], mol > 0 && [K.MOLECOLE.some(x => x.nome === 'Sale da cucina' && x.f === f.value.trim()) ? 'Unità' : 'Molecole o unità', (() => { const [a, b] = (mol * K.AVOGADRO).toExponential(2).split('e'); return [a.replace('.', ','), ' × 10', el('sup', {}, b.replace('+', ''))]; })()].flat(), mol != null && li > 0 && ['Concentrazione', `${n1(mol / li, 3)} mol/L`]])); };
  f.oninput = g.oninput = v.oninput = conta; conta(); return [el('div', {class: 'campi'}, el('label', {}, 'Formula', f), el('label', {}, 'Grammi', g), el('label', {}, 'Litri di soluzione', v)), d];
}
function provaGas() {
  let t = 300, v = 25; const N = 46, q = Array.from({length: N}, () => [Math.random(), Math.random(), ...(a => [Math.cos(a), Math.sin(a)])(Math.random() * 6.28), .7 + Math.random() * .6]), d = el('div', {class: 'dice'}), ago = el('i');
  const dice = () => { const p = K.pressione(t, v); d.replaceChildren(el('h3', {}, `${n1(p, 2)} atmosfere`), el('div', {class: 'manometro'}, ago), el('p', {class: 'piccolo'}, 'Una mole di gas perfetto. L\'aria intorno a te preme circa 1 atmosfera.')); ago.style.width = `${Math.min(100, p / 5 * 100)}%`; };
  const c = tela('Particelle di gas in un cilindro con il pistone', (g, w, h, dt) => { const alto = h * (.15 + .85 * (v - 8) / 32), y0 = h - alto + 14, r = 6, vel = Math.sqrt(t / 300) * 150 * (fermo ? .25 : 1); g.fillStyle = '#121212'; g.fillRect(0, y0 - 14, w, 12); g.fillRect(w / 2 - 6, 0, 12, y0 - 12);
    for (const p of q) { p[0] += p[2] * p[4] * vel * dt / (w - 2 * r); p[1] += p[3] * p[4] * vel * dt / Math.max(10, h - y0 - 2 * r); for (const i of [0, 1]) if (p[i] < 0) { p[i] = 0; p[i + 2] = Math.abs(p[i + 2]); } else if (p[i] > 1) { p[i] = 1; p[i + 2] = -Math.abs(p[i + 2]); } g.beginPath(); g.arc(r + p[0] * (w - 2 * r), y0 + r + p[1] * Math.max(0, h - y0 - 2 * r), r, 0, 7); g.fillStyle = `rgb(${Math.round(40 + Math.min(1, t / 600) * 190)} 38 ${Math.round(230 - Math.min(1, t / 600) * 190)})`; g.fill(); } });
  dice(); return [el('div', {class: 'affianca'}, el('div', {class: 'scena'}, c), el('div', {}, cursore('Temperatura', 100, 600, 5, t, x => { t = x; dice(); }, x => `${x} K, ${x - 273} °C`), cursore('Volume', 8, 40, .5, v, x => { v = x; dice(); }, x => `${n1(x, 1)} litri`), d))];
}
const COSE = [['Succo di limone', 2.3], ['Aceto', 2.8], ['Vino', 3.5], ['Pomodoro', 4.3], ['Caffè', 5], ['Latte', 6.6], ['Acqua pura', 7], ['Acqua di mare', 8.1], ['Bicarbonato', 8.3], ['Sapone', 9.8], ['Ammoniaca', 11.5], ['Candeggina', 12.5], ['Sgorgante', 14]];
const becher = colore => svg('svg', {viewBox: '0 0 200 210', role: 'img', 'aria-label': 'Bicchiere con il liquido colorato', class: 'becher'}, svg('path', {d: 'M34 84H166V176Q166 192 150 192H50Q34 192 34 176Z', fill: colore}), svg('path', {d: 'M20 16Q34 22 34 34V176Q34 192 50 192H150Q166 192 166 176V34Q166 22 180 16', class: 'vetro'}), svg('path', {d: 'M34 60H54M34 90H64M34 120H54M34 150H64', class: 'tacche'}));
function provaPh() {
  let ind = 'cavolo', modo = 'cose', cosa = 1, v = 0, forte = true; const s = el('div', {class: 'scena'}), sotto2 = el('div', {}), d = el('div', {class: 'dice', 'aria-live': 'polite'});
  const disegna = () => { const ph = modo === 'cose' ? COSE[cosa][1] : K.titola(v, forte ? 0 : 1.8e-5), [nome, f] = K.INDICATORI[ind]; s.replaceChildren(becher(f(ph)));
    d.replaceChildren(el('h3', {}, `pH ${n1(ph, 1)}`), el('div', {class: 'scala', role: 'img', 'aria-label': `Colori di ${nome.toLowerCase()} da pH 0 a 14`, stile: {background: `linear-gradient(90deg,${Array.from({length: 29}, (_, i) => f(i / 2)).join(',')})`}}, el('i', {stile: {left: `${ph / 14 * 100}%`}})), el('p', {}, ph < 6.5 ? 'Acido' : ph <= 7.5 ? 'Quasi neutro' : 'Basico', `. ${ph < 6.95 ? `H⁺ circa ${n1(10 ** (7 - ph), ph < 5 ? 0 : 1)} volte l'acqua pura.` : ph > 7.05 ? `H⁺ circa ${n1(10 ** (ph - 7), ph > 9 ? 0 : 1)} volte meno dell'acqua pura.` : 'Tanti H⁺ quanti OH⁻.'}`));
    if (modo === 'goccia') { const pt = Array.from({length: 101}, (_, i) => `${i * 3},${(140 - K.titola(i / 2, forte ? 0 : 1.8e-5) * 10).toFixed(1)}`).join(' '); d.append(svg('svg', {viewBox: '-6 -6 312 152', role: 'img', 'aria-label': 'Curva del pH mentre aggiungi la soda', class: 'curva'}, svg('path', {d: 'M0 0V140H300', class: 'assi'}), svg('path', {d: 'M0 70H300', class: 'sette'}), svg('polyline', {points: pt}), svg('circle', {cx: v * 6, cy: 140 - ph * 10, r: 6})), el('p', {class: 'piccolo'}, '25 mL di acido 0,1 mol/L. In orizzontale la soda aggiunta, da 0 a 50 mL; in verticale il pH. La linea sottile è pH 7.')); }
    else if (COSE[cosa][0] === 'Candeggina') d.append(el('p', {class: 'piccolo'}, 'Dal vero la candeggina scolora anche l\'indicatore. E non va mai unita a un acido.')); else if (ind === 'fenol' && ph > 13) d.append(el('p', {class: 'piccolo'}, 'Dal vero, in una base così forte la fenolftaleina dopo un po\' torna trasparente.')); };
  const parte = () => { sotto2.replaceChildren(...(modo === 'cose' ? [scelta(COSE.map(([n], i) => [i, n]), cosa, i => { cosa = i; disegna(); }, 'Che cosa provi')] : [scelta([[true, 'Acido cloridrico'], [false, 'Acido acetico']], forte, x => { forte = x; disegna(); }, 'Quale acido'), cursore('Soda aggiunta', 0, 50, .1, v, x => { v = x; disegna(); }, x => `${n1(x, 1)} mL`)])); disegna(); };
  parte(); return [scelta([['cose', 'Cose di casa'], ['goccia', 'Goccia a goccia']], modo, x => { modo = x; parte(); }, 'Tipo di prova'), el('div', {class: 'affianca'}, s, el('div', {}, scelta(Object.entries(K.INDICATORI).map(([k, [n]]) => [k, n]), ind, x => { ind = x; disegna(); }, 'Indicatore'), sotto2, d)), el('p', {class: 'piccolo'}, 'I valori delle cose di casa sono tipici: cambiano con la marca.')];
}
const TINTE = {Mg: '#cfd2d6', Al: '#dfe3e8', Zn: '#a9b7c6', Fe: '#7d7f86', Ni: '#c9c3a8', Sn: '#d5d8dc', Pb: '#6e7483', Cu: '#d9793b', Ag: '#eef0f2'};
function provaPila() {
  const m = ['Zn', 'Cu'], s = el('div', {class: 'scena'}), d = el('div', {class: 'dice', 'aria-live': 'polite'}), per = x => K.METALLI.find(y => y[0] === x), nome = x => K.per[x].nome;
  const disegna = () => { const [a, b] = m.map(per), volt = Math.abs(a[1] - b[1]), giu = a[1] < b[1] ? 0 : 1, luce = Math.min(1, volt / 2), acceso = volt > .001;
    s.replaceChildren(svg('svg', {viewBox: '0 0 300 250', role: 'img', 'aria-label': `Pila con ${nome(m[0])} e ${nome(m[1])}`, class: 'pila'}, svg('path', {d: 'M30 130V225Q30 240 45 240H255Q270 240 270 225V130', class: 'liquido'}), svg('path', {d: 'M82 100V36H128M172 36H218V100', class: 'filo'}), acceso && svg('path', {d: giu ? 'M218 100V36H172M128 36H82V100' : 'M82 100V36H128M172 36H218V100', class: 'corre'}) || '', svg('circle', {cx: 150, cy: 36, r: 24, fill: `rgb(255 219 31 / ${luce})`, class: 'lampada'}), svg('path', {d: 'M126 36H138L144 26L150 46L156 26L162 36H174', class: 'filamento'}), ...m.map((x, i) => svg('rect', {x: i ? 196 : 60, y: 94, width: 44, height: 128, rx: 3, fill: TINTE[x], class: 'lastra'})), ...m.map((x, i) => { const t = svg('text', {x: i ? 218 : 82, y: 166, 'text-anchor': 'middle'}); t.textContent = x; return t; })));
    d.replaceChildren(el('h3', {}, `${volt.toLocaleString('it-IT', {minimumFractionDigits: 2, maximumFractionDigits: 2})} volt`), acceso ? el('p', {}, `Gli elettroni vanno da ${nome(m[giu]).toLowerCase()} a ${nome(m[1 - giu]).toLowerCase()} lungo il filo. ${nome(m[giu])} si ossida e si consuma: è il polo negativo.`) : el('p', {}, 'Due metalli uguali: nessuno cede più dell\'altro, niente corrente.'), el('p', {class: 'piccolo'}, 'Valore teorico, con ogni metallo immerso nella soluzione dei suoi ioni. Dal vero è più basso, soprattutto con magnesio e alluminio, che si coprono di ossido.')); };
  disegna(); const tutti = K.METALLI.map(([x]) => [x, nome(x)]); return [el('div', {class: 'affianca'}, s, el('div', {}, el('p', {class: 'forma'}, 'A sinistra'), scelta(tutti, m[0], x => { m[0] = x; disegna(); }, 'Metallo a sinistra'), el('p', {class: 'forma'}, 'A destra'), scelta(tutti, m[1], x => { m[1] = x; disegna(); }, 'Metallo a destra'), d))];
}
const FIAMME = [['Litio', '#e8113c', 'Rosso carminio'], ['Sodio', '#ffb000', 'Giallo: lo vedi anche quando l\'acqua della pasta trabocca sul fornello'], ['Potassio', '#b48cf0', 'Lilla'], ['Calcio', '#ff5a1f', 'Arancione'], ['Stronzio', '#ff1d1d', 'Rosso vivo: quello dei fuochi d\'artificio'], ['Bario', '#9be04a', 'Verde chiaro'], ['Rame', '#12c2a0', 'Verde e blu']];
function provaFiamma() {
  let k = 1; const s = el('div', {class: 'scena notte'}), d = el('div', {class: 'dice', 'aria-live': 'polite'}), disegna = () => { const [n, c, x] = FIAMME[k]; s.replaceChildren(svg('svg', {viewBox: '0 0 200 240', role: 'img', 'aria-label': `Fiamma: ${x}`, class: 'fiamma'}, svg('path', {d: 'M100 12C112 62 152 92 152 142A52 52 0 0 1 48 142C48 100 90 74 100 12Z', fill: c}), svg('path', {d: 'M100 92C107 118 126 130 126 156A26 26 0 0 1 74 156C74 132 95 122 100 92Z', fill: '#fff', opacity: .75}), svg('path', {d: 'M84 200H116V240H84Z', fill: '#8b8f98'}))); d.replaceChildren(el('h3', {}, n), el('p', {}, `${x}.`), el('p', {}, 'Il calore spinge un elettrone più in alto. Quando ricade restituisce l\'energia come luce, e ogni elemento ha i suoi salti: cioè i suoi colori. Così si sa di che cosa sono fatte le stelle.')); };
  disegna(); return [el('div', {class: 'affianca'}, s, el('div', {}, scelta(FIAMME.map(([n], i) => [i, n]), k, i => { k = i; disegna(); }, 'Metallo'), d))];
}
const PROVE = {atomo: ['Costruisci un atomo', 'Protoni, neutroni, elettroni', provaAtomo, '#ff5a4e'], molecole: ['Molecole in 3D', 'Da girare con un dito', provaMolecole, '#4cc4e8'], bilancia: ['Bilancia le reazioni', 'Stessi atomi dai due lati', provaBilancia, '#b9d44a'], ph: ['Acidi e basi', 'Indicatori e goccia a goccia', provaPh, '#ff9ccf'], gas: ['Gas e pistone', 'Caldo, spazio, pressione', provaGas, '#ff9d3c'], pila: ['Fai una pila', 'Due metalli e un filo', provaPila, '#ffdb1f'], fiamma: ['Colori della fiamma', 'Come si riconosce un metallo', provaFiamma, '#b28cff'], mole: ['Pesa e conta', 'Formule, moli, concentrazione', provaMole, '#4fc58a']};

// ---------- Tavola periodica ----------
function apriElemento(e) {
  const g = K.gusci(e.z), pos = K.posto(e.z);
  C.finestra(e.nome, el('div', {class: 'elemento', stile: {'--k': FAM[e.fam]}}, el('span', {}, String(e.z)), el('b', {}, e.s), el('span', {}, FAMIGLIE[e.fam])), el('p', {class: 'dove'}, e.dove), gusciSvg(g, e.s, FAM[e.fam]),
    dati([['Massa', `${Number.isInteger(e.m) && e.z > 42 ? 'circa ' : ''}${n1(e.m, 4)}`], ['A 25 gradi è', K.stato(e.z)], ['Gusci', g.join(', ')], ['Configurazione', K.configurazione(e.z).map(([q, n]) => [q, el('sup', {}, String(n)), ' '])], ['Periodo', String(pos.p)], !pos.f && ['Gruppo', String(pos.col)]]), e.z > 99 && el('p', {class: 'piccolo'}, 'Per gli elementi così pesanti gusci e configurazione sono previsti dalla teoria.'));
}
function tavola() {
  let fam = ''; const griglia = el('div', {class: 'tavola'}), nota = el('p', {class: 'piccolo', 'aria-live': 'polite'});
  const caselle = ELEMENTI.map(e => { const {riga, col} = K.posto(e.z); return el('button', {type: 'button', 'aria-label': `${e.nome}, ${e.z}`, stile: {'--k': FAM[e.fam], 'grid-row': riga, 'grid-column': col}, onclick: () => apriElemento(e)}, el('small', {}, String(e.z)), e.s); }); griglia.append(...caselle, ...[[6, '57-71'], [7, '89-103']].map(([r, t]) => el('span', {stile: {'grid-row': r, 'grid-column': 3}}, t)));
  const cerca = el('input', {id: 'cerca', type: 'search', placeholder: 'Nome, simbolo o numero', 'aria-label': 'Cerca un elemento', autocomplete: 'off', oninput: () => filtra(true)});
  const filtra = vai => { const q = cerca.value.trim().toLowerCase(), si = ELEMENTI.filter(e => (!fam || e.fam === fam) && (!q || e.nome.toLowerCase().startsWith(q) || e.s.toLowerCase() === q || String(e.z) === q)); caselle.forEach((c, i) => c.classList.toggle('spenta', !si.includes(ELEMENTI[i]))); nota.textContent = q || fam ? si.length ? si.length < 4 ? si.map(e => e.nome).join(', ') : `${si.length} elementi` : 'Nessun elemento.' : ''; if (vai && q && si.length) { const c = caselle[si[0].z - 1]; griglia.parentElement.scrollTo({left: c.offsetLeft - griglia.parentElement.clientWidth / 2 + 24}); } };
  return [cerca, nota, el('div', {class: 'scorri', tabindex: 0, role: 'region', 'aria-label': 'Tavola periodica, scorre di lato'}, griglia), scelta([['', 'Tutti'], ...Object.entries(FAMIGLIE)], '', x => { fam = x; filtra(); }, 'Famiglie')];
}

// ---------- Domande: un errore dà un aiuto e fa tornare la domanda domani ----------
const voce = id => D.uno(`r-${id}`), daRipassare = () => TUTTE.filter(q => voce(q.id) && voce(q.id).poi <= C.giorno()), sapute = l => l.domande.filter(d => voce(d[0])?.liv > 0).length;
function quiz(lista, fine) {
  const box = el('section', {class: 'quiz'}); let i = 0, bene = 0;
  const avanti = () => { if (i >= lista.length) return box.replaceChildren(...fine(bene, lista.length)); const q = lista[i], num = typeof q.risposta === 'number'; let errori = 0, chiusa = false;
    const dopo = el('div', {class: 'dopo', 'aria-live': 'polite'});
    const chiudi = giusto => { chiusa = true; const v = voce(q.id), primo = giusto && !errori, liv = primo ? Math.min(OGNI.length, (v?.liv || 0) + 1) : 0; if (primo) bene++; if (!(primo && v && v.poi > C.giorno())) D.metti({id: `r-${q.id}`, tipo: 'risposta', liv, poi: C.sposta(C.giorno(), OGNI[Math.max(0, liv - 1)])});
      dopo.className = `dopo ${giusto ? 'si' : ''}`; dopo.replaceChildren(el('h3', {}, giusto ? 'Giusto' : `Era: ${num ? `${n1(q.risposta)} ${q.unita || ''}` : q.risposta[0]}`), el('p', {}, q.perche), el('button', {type: 'button', class: 'forte', onclick: () => { i++; avanti(); box.scrollIntoView({block: 'start'}); }}, i + 1 < lista.length ? 'Avanti' : 'Finisci')); };
    const sbagliata = () => { errori++; dopo.replaceChildren(el('h3', {}, 'No'), el('p', {}, q.aiuto), el('button', {type: 'button', class: 'debole', onclick: () => { corpo.querySelectorAll('button,input').forEach(b => { b.disabled = true; }); chiudi(false); }}, 'Mostrami la risposta')); };
    let corpo; if (num) { const x = el('input', {id: 'risposta', inputmode: 'decimal', autocomplete: 'off', 'aria-label': 'La tua risposta'}); corpo = el('form', {class: 'numero', onsubmit: e => { e.preventDefault(); if (chiusa) return; const v = C.numero(x.value); if (v == null) return C.avviso('Scrivi un numero.'); if (Math.abs(v - q.risposta) <= q.tol + 1e-9) { x.disabled = true; x.blur(); chiudi(true); } else sbagliata(); }}, x, el('span', {}, q.unita || ''), el('button', {class: 'forte'}, 'Rispondi')); }
    else { const o = [...q.risposta]; for (let k = o.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [o[k], o[j]] = [o[j], o[k]]; } corpo = el('div', {class: 'risposte'}, o.map(t => el('button', {type: 'button', onclick: e => { if (chiusa) return; if (t === q.risposta[0]) { e.currentTarget.classList.add('giusta'); corpo.querySelectorAll('button').forEach(b => { b.disabled = true; }); chiudi(true); } else { e.currentTarget.classList.add('errata'); e.currentTarget.disabled = true; sbagliata(); } }}, t))); }
    box.replaceChildren(el('div', {class: 'punti', role: 'img', 'aria-label': `Domanda ${i + 1} di ${lista.length}`}, lista.map((_, k) => el('i', {class: k < i ? 'fatto' : k === i ? 'ora' : ''}))), el('h2', {}, q.testo), corpo, dopo); };
  avanti(); return box;
}

// ---------- Pagine ----------
const testata = (t, x, ...altro) => el('header', {class: 'campo'}, el('h1', {}, t), x && el('p', {}, x), ...altro), indietro = (t, dove) => el('button', {type: 'button', class: 'torna', onclick: () => vai(dove)}, t);
function paginaImpara() {
  const r = daRipassare(), ora = LEZIONI.find(l => sapute(l) < l.domande.length && !l.domande.every(d => voce(d[0]))) || LEZIONI.find(l => sapute(l) < l.domande.length), tot = LEZIONI.reduce((a, l) => a + sapute(l), 0), alcol = K.MOLECOLE[9];
  return [el('header', {class: 'campo eroe'}, el('div', {}, el('h1', {}, 'Laboratorio'), el('p', {}, ora ? tot ? `Sai ${tot} risposte su ${TUTTE.length}. Prossima lezione: ${ora.nome}.` : 'La chimica da zero, provando le cose.' : 'Le hai fatte tutte. Ora conta il ripasso.'), el('div', {class: 'fila'}, ora && el('button', {type: 'button', class: 'forte', onclick: () => vai(`l-${ora.id}`)}, tot ? 'Continua' : 'Comincia'), r.length > 0 && el('button', {type: 'button', class: 'debole', onclick: () => vai('ripasso')}, `Ripassa ${r.length} ${r.length === 1 ? 'domanda' : 'domande'}`))), sfere(() => alcol)), D.avvisi(),
    el('div', {class: 'foglio'}, el('ol', {class: 'lezioni'}, LEZIONI.map(l => { const s = sapute(l); return el('li', {}, el('button', {type: 'button', onclick: () => vai(`l-${l.id}`)}, el('b', {}, l.nome), el('span', {class: 'tacchette', role: 'img', 'aria-label': `${s} su ${l.domande.length}`}, l.domande.map((_, i) => el('i', {class: i < s ? 'fatto' : ''}))))); })), D.paginaCopie())];
}
function paginaLezione(l) {
  const k = LEZIONI.indexOf(l), dopo = LEZIONI[k + 1], zona = el('div', {}), parti = () => zona.replaceChildren(quiz(TUTTE.filter(q => q.l === l), (b, n) => [el('h2', {}, `${b} su ${n} al primo colpo`), el('p', {}, b === n ? 'Fra qualche giorno te le richiedo, per vedere se restano.' : 'Quelle sbagliate tornano domani nel ripasso.'), el('div', {class: 'fila'}, dopo && el('button', {type: 'button', class: 'forte', onclick: () => vai(`l-${dopo.id}`)}, dopo.nome), el('button', {type: 'button', class: 'debole', onclick: () => vai('impara')}, 'Tutte le lezioni'))]));
  const p = PROVE[l.prova]; parti();
  return [testata(l.nome, null, indietro('Tutte le lezioni', 'impara')), el('div', {class: 'foglio lezione'}, el('div', {class: 'leggi'}, l.testo.map(t => el('p', {}, t))), l.prova && el('section', {class: 'prova', stile: {'--k': p ? p[3] : '#4cc4e8'}}, el('h2', {}, p ? p[0] : 'La tavola periodica'), p ? p[2](l.molecola) : tavola()), zona)];
}
const paginaBanco = () => [testata('Banco', 'Prova quello che vuoi: qui non si rompe niente.'), el('div', {class: 'foglio'}, el('ul', {class: 'banchi'}, Object.entries(PROVE).map(([id, [n, x, , c]]) => el('li', {}, el('button', {type: 'button', stile: {'--k': c}, onclick: () => vai(`p-${id}`)}, el('b', {}, n), el('span', {}, x))))))];
const paginaRipasso = () => { const r = daRipassare(); return [testata('Ripasso', null, indietro('Impara', 'impara')), el('div', {class: 'foglio lezione'}, r.length ? quiz(r, (b, n) => [el('h2', {}, `${b} su ${n} al primo colpo`), el('button', {type: 'button', class: 'forte', onclick: () => vai('impara')}, 'Fatto')]) : el('p', {}, 'Oggi niente da ripassare.'))]; };
const VOCI = {impara: ['Impara', 'M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z'], tavola: ['Tavola', 'M4 5v14h16V9h-4V5h-1v4H9V5zM9 9v10M15 9v10M4 14h16'], banco: ['Banco', 'M10 4v6L5 19h14l-5-9V4M8 4h8M8 14h8']};
let pagina = 'impara';
function vai(p) { pagina = p; mostra(); scrollTo(0, 0); }
function mostra() {
  const [a, b] = [pagina.slice(0, 2), pagina.slice(2)], sez = a === 'p-' ? 'banco' : VOCI[pagina] ? pagina : 'impara';
  nav.replaceChildren(...Object.entries(VOCI).map(([id, [n, d]]) => el('button', {type: 'button', 'aria-current': id === sez && 'page', onclick: () => vai(id)}, C.icona(d), n)));
  const p = a === 'l-' ? paginaLezione(LEZIONI.find(l => l.id === b)) : a === 'p-' ? [testata(PROVE[b][0], PROVE[b][1], indietro('Tutto il banco', 'banco')), el('div', {class: 'foglio prova', stile: {'--k': PROVE[b][3]}}, PROVE[b][2]())] : pagina === 'tavola' ? [testata('Tavola', 'Tocca un elemento.'), el('div', {class: 'foglio'}, tavola())] : pagina === 'banco' ? paginaBanco() : pagina === 'ripasso' ? paginaRipasso() : paginaImpara();
  vista.replaceChildren(...p.flat(9).filter(Boolean));
}
D.quandoCambia(() => { if (pagina === 'impara') mostra(); });
D.pronto.then(mostra); navigator.serviceWorker?.register('sw.js').catch(() => {});
}
