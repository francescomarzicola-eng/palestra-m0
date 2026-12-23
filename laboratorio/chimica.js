// I calcoli, separati dalla grafica.
window.K = {};
{
K.per = Object.fromEntries(ELEMENTI.map(e => [e.s, e]));
const NOBILI = [0, 2, 10, 18, 36, 54, 86, 118];
// Posto nella tavola: riga e colonna. Lantanidi e attinidi stanno nelle righe 9 e 10.
K.posto = z => {
  const p = NOBILI.findIndex(n => z <= n), k = z - NOBILI[p - 1];
  if (p === 1) return {p, riga: 1, col: z === 1 ? 1 : 18};
  if (p < 4) return {p, riga: p, col: k <= 2 ? k : k + 10};
  if (p < 6 || k <= 2) return {p, riga: p, col: k};
  return k <= 17 ? {p, riga: p + 3, col: k, f: true} : {p, riga: p, col: k - 14};
};
// Elettroni: ordine di riempimento, poi gli elementi in cui un elettrone cambia posto davvero.
const ORDINE = ['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p', '5s', '4d', '5p', '6s', '4f', '5d', '6p', '7s', '5f', '6d', '7p'], POSTI = {s: 2, p: 6, d: 10, f: 14};
const SPOSTA = {24: '4s3d1', 29: '4s3d1', 41: '5s4d1', 42: '5s4d1', 44: '5s4d1', 45: '5s4d1', 46: '5s4d2', 47: '5s4d1', 57: '4f5d1', 58: '4f5d1', 64: '4f5d1', 78: '6s5d1', 79: '6s5d1', 89: '5f6d1', 90: '5f6d2', 91: '5f6d1', 92: '5f6d1', 93: '5f6d1', 96: '5f6d1', 103: '6d7p1'};
K.orbitali = z => {
  const o = {}; let r = z; for (const q of ORDINE) { if (!r) break; o[q] = Math.min(r, POSTI[q[1]]); r -= o[q]; }
  const x = SPOSTA[z]; if (x) { const [da, a, n] = [x.slice(0, 2), x.slice(2, 4), Number(x[4])]; o[da] -= n; o[a] = (o[a] || 0) + n; if (!o[da]) delete o[da]; }
  return o;
};
K.gusci = z => { const g = []; for (const [q, n] of Object.entries(K.orbitali(z))) g[q[0] - 1] = (g[q[0] - 1] || 0) + n; return g; };
K.configurazione = z => {
  const n = NOBILI.filter(x => x && x < z).at(-1), prima = n ? K.orbitali(n) : {};
  return [n && [`[${ELEMENTI[n - 1].s}]`, ''], ...Object.entries(K.orbitali(z)).filter(([q]) => !prima[q]).sort((a, b) => a[0][0] - b[0][0] || 'spdf'.indexOf(a[0][1]) - 'spdf'.indexOf(b[0][1]))].filter(Boolean);
};
K.stato = z => z > 99 ? 'non osservato: se ne fanno pochi atomi' : [35, 80].includes(z) ? 'liquido' : [1, 2, 7, 8, 9, 10, 17, 18, 36, 54, 86].includes(z) ? 'gas' : 'solido';
const STABILI = [, [1, 2], [3, 4], [6, 7], [9], [10, 11], [12, 13], [14, 15], [16, 17, 18], [19], [20, 21, 22], [23], [24, 25, 26], [27], [28, 29, 30], [31], [32, 33, 34, 36], [35, 37], [36, 38, 40], [39, 41], [40, 42, 43, 44, 46, 48]];
K.stabile = (z, a) => STABILI[z].includes(a);

// "Ca(OH)2" diventa {Ca: 1, O: 2, H: 2}; quello che non è una formula diventa null
K.leggi = f => {
  f = f.trim().replace(/[₀-₉]/g, c => c.charCodeAt(0) - 8320).replace(/\[/g, '(').replace(/\]/g, ')'); let i = 0;
  const numero = () => { const m = /^\d+/.exec(f.slice(i)); if (!m) return 1; i += m[0].length; return Number(m[0]); };
  const gruppo = dentro => { const c = {}; while (i < f.length) {
    if (f[i] === '(') { i++; const g = gruppo(true); if (!g || f[i++] !== ')') return null; const n = numero(); if (!n) return null; for (const [s, q] of Object.entries(g)) c[s] = (c[s] || 0) + q * n; }
    else if (f[i] === ')') { if (!dentro) return null; break; }
    else { const m = /^[A-Z][a-z]?/.exec(f.slice(i)); if (!m) return null; const s = K.per[m[0]] ? m[0] : K.per[m[0][0]] ? null : null; if (!s) return null; i += s.length; const n = numero(); if (!n) return null; c[s] = (c[s] || 0) + n; } }
    return Object.keys(c).length ? c : null; };
  const c = gruppo(false); return c && i === f.length ? c : null;
};
K.massa = c => Object.entries(c).reduce((a, [s, n]) => a + K.per[s].m * n, 0);
K.AVOGADRO = 6.02214076e23;

// Bilanciamento: la somma degli atomi a sinistra e a destra, coi numeri scelti
K.conta = (lista, n) => { const c = {}; lista.forEach((f, i) => { for (const [s, q] of Object.entries(K.leggi(f))) c[s] = (c[s] || 0) + q * n[i]; }); return c; };
const mcd = (a, b) => b ? mcd(b, a % b) : a;
K.bilanciata = (r, n) => { const a = K.conta(r.da, n), b = K.conta(r.a, n.slice(r.da.length)); return Object.keys(a).every(s => a[s] === b[s]) ? n.reduce(mcd) === 1 ? 'si' : 'doppia' : 'no'; };

// pH di 25 mL di acido 0,1 M a cui si aggiungono v mL di soda 0,1 M (ka nullo: acido forte)
K.titola = (v, ka) => {
  const tot = 25 + v, ca = 2.5 / tot, na = v * .1 / tot; let a = 0, b = 14;
  for (let i = 0; i < 60; i++) { const p = (a + b) / 2, h = 10 ** -p; h + na > 1e-14 / h + (ka ? ca * ka / (ka + h) : ca) ? a = p : b = p; }
  return (a + b) / 2;
};
const mescola = (scala, x) => { const i = Math.max(1, scala.findIndex(s => x <= s[0])), [p, a] = scala[i - 1], [q, b] = scala[i], t = Math.min(1, Math.max(0, (x - p) / (q - p))); return `rgb(${a.map((c, j) => Math.round(c + (b[j] - c) * t)).join(' ')})`; };
K.INDICATORI = {
  cavolo: ['Cavolo rosso', x => mescola([[0, [214, 24, 52]], [3, [226, 84, 140]], [5, [176, 92, 182]], [7, [96, 86, 188]], [8.5, [44, 116, 198]], [10.5, [30, 148, 122]], [12, [130, 178, 50]], [14, [232, 208, 44]]], x)],
  tornasole: ['Tornasole', x => mescola([[0, [214, 40, 52]], [4.5, [214, 40, 52]], [6.4, [140, 70, 150]], [8.3, [44, 84, 190]], [14, [44, 84, 190]]], x)],
  fenol: ['Fenolftaleina', x => mescola([[0, [226, 240, 246]], [8.2, [226, 240, 246]], [10, [232, 24, 128]], [14, [232, 24, 128]]], x)]
};
// Gas perfetto: atmosfere, con una mole
K.pressione = (t, v) => .082057 * t / v;
// Potenziali standard di riduzione, in volt
K.METALLI = [['Mg', -2.37, 2], ['Al', -1.66, 3], ['Zn', -.76, 2], ['Fe', -.44, 2], ['Ni', -.26, 2], ['Sn', -.14, 2], ['Pb', -.13, 2], ['Cu', .34, 2], ['Ag', .80, 1]];

// ---------- Molecole: coordinate in ångström ----------
const T = (x, y, z, n = 1.09) => [x, y, z].map(c => c / Math.sqrt(3) * n);
const esagono = (r, s) => Array.from({length: 6}, (_, i) => [s, r * Math.cos(i * Math.PI / 3), r * Math.sin(i * Math.PI / 3), 0]);
const sale = [], diamante = [], grafite = [];
for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) sale.push([(x + y + z) % 2 ? 'Na' : 'Cl', x * 2.82, y * 2.82, z * 2.82]);
for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) for (const [a, b, c] of [[0, 0, 0], [0, .5, .5], [.5, 0, .5], [.5, .5, 0]]) for (const d of [0, .25]) { const q = [x + a + d - .125, y + b + d - .125, z + c + d - .125].map(k => k * 3.567); if (Math.hypot(...q) < 3.4) diamante.push(['C', ...q]); }
for (const [z, dx] of [[-1.675, 0], [1.675, 1.42]]) for (let i = -3; i < 4; i++) for (let j = -3; j < 4; j++) for (const d of [0, 1.42]) { const x = 1.5 * 1.42 * i + d + dx - 1.4, y = 2.46 * (j + (i & 1) / 2); if (Math.hypot(x, y) < 4.1) grafite.push(['C', x, z, y]); }
K.MOLECOLE = [
  {f: 'H2O', nome: 'Acqua', a: [['O', 0, 0, 0], ['H', .757, .586, 0], ['H', -.757, .586, 0]], forma: 'Piegata, 104,5 gradi', x: 'L\'ossigeno tiene più stretti gli elettroni: un lato è un po\' negativo, l\'altro un po\' positivo. Per questo le molecole si attirano e l\'acqua bolle a 100 gradi, tantissimo per una molecola così piccola.'},
  {f: 'CO2', nome: 'Anidride carbonica', a: [['C', 0, 0, 0], ['O', 1.16, 0, 0], ['O', -1.16, 0, 0]], doppi: true, forma: 'Dritta, 180 gradi', x: 'I due lati tirano uguale in direzioni opposte e si annullano. È nelle bollicine, nel respiro e nei gas di scarico.'},
  {f: 'O2', nome: 'Ossigeno', a: [['O', .6, 0, 0], ['O', -.6, 0, 0]], doppi: true, forma: 'Due atomi, legame doppio', x: 'Nell\'aria l\'ossigeno viaggia in coppia. Un atomo solo non ci sta bene: gli mancano due elettroni.'},
  {f: 'N2', nome: 'Azoto', a: [['N', .55, 0, 0], ['N', -.55, 0, 0]], tripli: true, forma: 'Due atomi, legame triplo', x: 'Il legame triplo è così forte che l\'azoto dell\'aria non reagisce quasi con niente.'},
  {f: 'CH4', nome: 'Metano', a: [['C', 0, 0, 0], ['H', ...T(1, 1, 1)], ['H', ...T(1, -1, -1)], ['H', ...T(-1, 1, -1)], ['H', ...T(-1, -1, 1)]], forma: 'Tetraedro, 109,5 gradi', x: 'I quattro legami stanno il più lontano possibile l\'uno dall\'altro, e viene una piramide. È il gas dei fornelli.'},
  {f: 'NH3', nome: 'Ammoniaca', a: [['N', 0, .25, 0], ['H', .94, -.13, 0], ['H', -.47, -.13, .814], ['H', -.47, -.13, -.814]], forma: 'Piramide, 107 gradi', x: 'L\'azoto ha una coppia di elettroni libera che spinge in basso i tre idrogeni. È la base dei fertilizzanti.'},
  {f: 'HCl', nome: 'Acido cloridrico', a: [['Cl', -.3, 0, 0], ['H', .97, 0, 0]], forma: 'Due atomi', x: 'In acqua si spezza e cede H⁺. È l\'acido dello stomaco e dell\'acido muriatico.'},
  {f: 'O3', nome: 'Ozono', a: [['O', 0, -.3, 0], ['O', 1.09, .37, 0], ['O', -1.09, .37, 0]], forma: 'Piegata, 117 gradi', x: 'Tre ossigeni invece di due. In alto ferma i raggi ultravioletti, in basso irrita i polmoni.'},
  {f: 'C2H4', nome: 'Etilene', a: [['C', .67, 0, 0], ['C', -.67, 0, 0], ['H', 1.24, .93, 0], ['H', 1.24, -.93, 0], ['H', -1.24, .93, 0], ['H', -1.24, -.93, 0]], doppi: true, forma: 'Piatta, 120 gradi', x: 'Unendone migliaia in fila si ottiene il polietilene: sacchetti e bottiglie. È anche il gas con cui la frutta matura.'},
  {f: 'C2H5OH', nome: 'Alcol etilico', a: [['C', 0, 0, 0], ['C', 1.52, 0, 0], ['O', 2, 1.35, 0], ['H', 2.96, 1.35, 0], ['H', -.363, -1.028, 0], ['H', -.363, .514, .89], ['H', -.363, .514, -.89], ['H', 1.883, -.514, .89], ['H', 1.883, -.514, -.89]], forma: 'Catena di due carboni', x: 'Il gruppo OH somiglia all\'acqua: per questo l\'alcol ci si mescola in ogni proporzione.'},
  {f: 'CH3COOH', nome: 'Acido acetico', a: [['C', 0, 0, 0], ['C', 1.5, 0, 0], ['O', 2.1, 1.04, 0], ['O', 2.18, -1.18, 0], ['H', 3.125, -.96, 0], ['H', -.363, 1.028, 0], ['H', -.363, -.514, .89], ['H', -.363, -.514, -.89]], forma: 'Catena con gruppo acido COOH', x: 'È l\'aceto. Cede l\'idrogeno legato all\'ossigeno, ma solo a una molecola su cento circa: è un acido debole.'},
  {f: 'C6H6', nome: 'Benzene', a: [...esagono(1.39, 'C'), ...esagono(2.48, 'H')], forma: 'Anello piatto, 120 gradi', x: 'Sei elettroni girano su tutto l\'anello e lo rendono stabile. È cancerogeno, ma il suo anello c\'è in tantissimi farmaci.'},
  {f: 'NaCl', nome: 'Sale da cucina', a: sale, lega: 2.83, forma: 'Cristallo a cubi', x: 'Non è una molecola: sono ioni Na⁺ e Cl⁻ alternati, senza fine. Per questo i granelli di sale sono cubetti.'},
  {f: 'C', nome: 'Diamante', a: diamante, forma: 'Rete a tetraedri', x: 'Ogni carbonio ne tiene altri quattro in tutte le direzioni: è il materiale naturale più duro.'},
  {f: 'C', nome: 'Grafite', a: grafite, forma: 'Fogli di esagoni', x: 'Stessi atomi del diamante, messi a fogli. I fogli scivolano: ecco perché la matita scrive.'}
];
K.legami = m => { const l = []; m.a.forEach((a, i) => m.a.forEach((b, j) => { if (j <= i || a[0] === 'H' && b[0] === 'H') return; const d = Math.hypot(a[1] - b[1], a[2] - b[2], a[3] - b[3]); if (d < (m.lega || 1.75)) l.push([i, j, m.tripli ? 3 : m.doppi && a[0] !== 'H' && b[0] !== 'H' || m.f === 'CH3COOH' && i === 1 && j === 2 ? 2 : 1]); })); return l; };
K.REAZIONI = [
  {nome: 'L\'idrogeno brucia', da: ['H2', 'O2'], a: ['H2O'], x: 'Il fumo di un razzo a idrogeno è acqua.'},
  {nome: 'Nasce il sale', da: ['Na', 'Cl2'], a: ['NaCl'], x: 'Un metallo che reagisce con l\'acqua e un gas velenoso danno il sale da cucina.'},
  {nome: 'Il magnesio brucia', da: ['Mg', 'O2'], a: ['MgO'], x: 'Una luce bianca fortissima: era il flash delle prime macchine fotografiche.'},
  {nome: 'L\'acqua ossigenata frizza', da: ['H2O2'], a: ['H2O', 'O2'], x: 'Sulla ferita le bolle sono ossigeno.'},
  {nome: 'Si fa l\'ammoniaca', da: ['N2', 'H2'], a: ['NH3'], x: 'Il processo Haber-Bosch: da qui vengono i fertilizzanti che sfamano metà del mondo.'},
  {nome: 'Il gas sul fornello', da: ['CH4', 'O2'], a: ['CO2', 'H2O'], x: 'Quando l\'ossigeno scarseggia si forma monossido di carbonio, che non si sente e uccide.'},
  {nome: 'Aceto e bicarbonato', da: ['NaHCO3', 'CH3COOH'], a: ['CH3COONa', 'H2O', 'CO2'], x: 'Tutta la schiuma è anidride carbonica.'},
  {nome: 'L\'acido scioglie il calcare', da: ['CaCO3', 'HCl'], a: ['CaCl2', 'H2O', 'CO2'], x: 'È il principio degli anticalcare.'},
  {nome: 'Il ferro si ossida', da: ['Fe', 'O2'], a: ['Fe2O3'], x: 'La ruggine vera contiene anche acqua: qui è semplificata.'},
  {nome: 'La bombola del campeggio', da: ['C3H8', 'O2'], a: ['CO2', 'H2O'], x: 'Consiglio: prima il carbonio, poi l\'idrogeno, per ultimo l\'ossigeno.'},
  {nome: 'Il tuo corpo brucia zucchero', da: ['C6H12O6', 'O2'], a: ['CO2', 'H2O'], x: 'La respirazione delle cellule: la stessa equazione di un fuoco, ma a piccoli passi.'}
];
}
