// I calcoli, separati dalla grafica. Tutti gli importi sono in centesimi interi: niente errori di arrotondamento.
window.K = {};
{
K.CATEGORIE = ['Casa', 'Cibo', 'Trasporti', 'Svago', 'Shopping', 'Regali', 'Salute', 'Abbonamenti', 'Altro'];
K.FONTI = ['Stipendio', 'Vendite', 'Sito dropshipping', 'Altro'];
const cent = n => Number.isSafeInteger(n) && n >= 0 && n < 1e10;
const mese = s => typeof s === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(s);
K.valida = v => {
  if (v.tipo === 'spesa') return cent(v.c) && C.eGiorno(v.g) && K.CATEGORIE.includes(v.cat) && typeof v.nota === 'string' && ['Carta', 'Contanti'].includes(v.con);
  if (v.tipo === 'entrata') return cent(v.c) && C.eGiorno(v.g) && typeof v.nota === 'string' && typeof v.stipendio === 'boolean' && (v.fonte == null || K.FONTI.includes(v.fonte));
  if (v.tipo === 'piano') return mese(v.mese) && cent(v.stipendio) && cent(v.risparmio) && v.cat && K.CATEGORIE.every(c => v.cat[c] == null || cent(v.cat[c])) && Array.isArray(v.fisse) && v.fisse.every(f => f && typeof f.nome === 'string' && cent(f.c));
  if (v.tipo === 'obiettivo') return typeof v.nome === 'string' && cent(v.meta) && cent(v.ora);
  return false;
};
K.euro = (c, tondo) => new Intl.NumberFormat('it-IT', {style: 'currency', currency: 'EUR', useGrouping: 'always', ...(tondo && {maximumFractionDigits: 0})}).format(c / 100);
K.cent = s => { const n = C.numero(s), c = n == null ? NaN : Math.round(n * 100); return cent(c) ? c : null; };
K.mesePiu = (m, n) => { const [a, b] = m.split('-').map(Number), d = new Date(a, b - 1 + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
K.vuoto = {stipendio: 0, risparmio: 0, cat: Object.fromEntries(K.CATEGORIE.map(c => [c, 0])), fisse: []};
// Da dove arriva un'entrata. Quelle segnate prima delle fonti si riconoscono dal nome.
K.tredicesima = t => /tredicesima|quattordicesima/i.test(t); // è paga, ma non prende il posto dello stipendio del mese
K.fonteDa = t => /stipendio|busta paga|tredicesima|quattordicesima/i.test(t) ? 'Stipendio' : /drop ?ship|shopify|\bsito\b|\becommerce|e-commerce/i.test(t) ? 'Sito dropshipping' : /vendu|vendit|vinted|subito|ebay|wallapop/i.test(t) ? 'Vendite' : 'Altro';
K.fonte = v => v.fonte || (v.stipendio ? 'Stipendio' : K.fonteDa(v.nota));
const somma = l => l.reduce((a, v) => a + v.c, 0);
// Ogni mese usa l'ultimo piano deciso fino a quel mese: cambiare il budget oggi non cambia i mesi passati.
K.piano = (D, m) => {
  const l = D.tutte('piano').sort((a, b) => a.mese < b.mese ? -1 : 1);
  return l.filter(p => p.mese <= m).at(-1) || l[0] || K.vuoto;
};
K.mese = (D, m, oggi = C.giorno()) => {
  const p = K.piano(D, m), nel = v => v.g.startsWith(m), spese = D.tutte('spesa').filter(nel), entrate = D.tutte('entrata').filter(nel);
  const paga = entrate.filter(e => e.stipendio), r = {m, piano: p, spese, entrate, speso: somma(spese), fisse: somma(p.fisse), risparmio: p.risparmio, previsto: !paga.length};
  r.stipendio = paga.length ? somma(paga) : p.stipendio;
  r.extra = somma(entrate.filter(e => !e.stipendio));
  r.entrato = r.stipendio + r.extra;
  r.incassato = somma(entrate);
  r.fonti = K.FONTI.map(nome => { const l = entrate.filter(v => K.fonte(v) === nome); return {nome, c: somma(l), voci: l}; });
  r.resta = r.entrato - r.fisse - r.risparmio - r.speso;
  r.budget = K.CATEGORIE.reduce((a, c) => a + (p.cat[c] || 0), 0);
  r.cat = K.CATEGORIE.map(c => { const l = spese.filter(s => s.cat === c); return {nome: c, speso: somma(l), budget: p.cat[c] || 0, quante: l.length}; });
  r.contanti = somma(spese.filter(s => s.con === 'Contanti'));
  const giorni = new Date(...m.split('-').map(Number), 0).getDate();
  r.giorniRimasti = oggi.startsWith(m) ? giorni - Number(oggi.slice(8)) + 1 : 0;
  r.alGiorno = r.giorniRimasti ? Math.max(0, Math.floor((r.budget - r.speso) / r.giorniRimasti)) : 0;
  return r;
};
// Consigli ricavati solo dai suoi numeri. Il primo è il più utile.
K.consigli = (D, m, oggi) => {
  const r = K.mese(D, m, oggi), l = [], e = K.euro, sopra = r.cat.filter(c => c.budget && c.speso > c.budget).sort((a, b) => b.speso - b.budget - a.speso + a.budget);
  for (const c of sopra.slice(0, 2)) l.push([`${c.nome}: ${e(c.speso - c.budget)} oltre il budget`, c.quante === 1 ? 'È una spesa sola: se non si ripete, il budget può restare com\'è.' : `Sono ${c.quante} spese. Toccala per vedere quali, e decidi se il budget era troppo basso.`]);
  const abb = r.piano.fisse.filter(f => /abbon/i.test(f.nome)).reduce((a, f) => a + f.c, 0) + r.cat.find(c => c.nome === 'Abbonamenti').speso;
  if (abb) l.push([`Abbonamenti: ${e(abb)} questo mese`, `Se restano così sono ${e(abb * 12, true)} in un anno. Uno che non hai aperto nell'ultimo mese si può disdire.`]);
  const una = r.fonti[3].c + somma(r.fonti[0].voci.filter(v => !v.stipendio)); if (una) l.push([`${e(una)} di entrate in più`, 'Forse non torneranno il mese prossimo: spostali subito sul fondo, prima che si mescolino alle spese.']);
  const piccole = r.spese.filter(s => s.c <= 1000);
  if (piccole.length >= 5) l.push([`${piccole.length} spese sotto i 10 €`, `Insieme fanno ${e(somma(piccole))}.`]);
  const prima = K.mese(D, K.mesePiu(m, -1), oggi);
  if (prima.spese.length && !r.giorniRimasti) { const d = r.speso - prima.speso; l.push([d > 0 ? `${e(d)} in più del mese prima` : `${e(-d)} in meno del mese prima`, `Speso ${e(r.speso)}, prima ${e(prima.speso)}.`]); }
  if (r.resta > 0 && !r.giorniRimasti && r.spese.length) l.push([`Sono avanzati ${e(r.resta)}`, 'Spostali sul fondo, così il mese nuovo riparte da zero.']);
  if (r.resta < 0) l.unshift([`Sei sotto di ${e(-r.resta)}`, 'Le uscite di questo mese superano le entrate.']);
  return l;
};
// ---------- Capire quello che scrivi ----------
// Radici di parole per categoria. Vince la prima parola riconosciuta nella frase.
const PAROLE = {
  Casa: 'bollett affitt condomin luce gas acqua enel tari imu internet wifi fibra detersiv mobil ikea lampad idraulic elettricist casa',
  Cibo: 'spesa supermerc pizz panin caff cialde colazion pranz cena bar gelat ristorant trattor sushi kebab fritt coca acqua birr lidl conad coop eurospin esselunga carrefour md aldi pane frutta verdur carne pesce latte snack mcdonald burger glovo deliveroo justeat merend cornett aperitiv',
  Trasporti: 'benzin gasolio diesel carburant casello autostrad telepass parchegg tren autobus bus metro taxi uber aereo vol gomm batteri auto macchin moto meccanic tagliand revision multa bollo viagg',
  Svago: 'cinema film concert discotec pub gioc videogioc steam playstation bowling museo libr uscit serata vacanz hotel stadio partit',
  Shopping: 'amazon vestit scarp magliett felp pantalon giacca zalando shein vinted ripetitor cuffi telefon cover cavo cavett monitor tastier mouse computer elettronic',
  Regali: 'regal compleann natal matrimon battesim fior',
  Salute: 'farmac medic dentist visit ticket analis occhial fisioterap barbier parrucch palestr integrator creatin protein',
  Abbonamenti: 'abboname capcut netflix spotify claude chatgpt openai google icloud disney prime dazn kena iliad vodafone lovable canva'
};
const liscio = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), parole = t => liscio(t).match(/[a-z]{2,}/g) || [];
// Prima impara da come hai già catalogato le stesse parole, poi usa l'elenco.
K.indovina = (D, nome) => {
  const p = parole(nome), gia = D.tutte('spesa').sort((a, b) => b.m - a.m), uguale = gia.find(s => liscio(s.nota) === liscio(nome));
  if (uguale) return uguale.cat;
  for (const w of p) for (const [c, l] of Object.entries(PAROLE)) if (l.split(' ').some(r => r.length < 4 ? w === r : w.startsWith(r))) return c;
  const simile = gia.find(s => s.cat !== 'Altro' && parole(s.nota).some(w => w.length > 3 && p.includes(w)));
  return simile?.cat || 'Altro';
};
// "12,50 pizza", "ieri 30 benzina contanti", "13/12/2026 - 29,99€ - CapCut - Carta - nota", "stipendio 1500 al mese", "budget cibo 120"
K.leggiRiga = (D, riga, oggi = C.giorno()) => {
  let t = ` ${riga.trim()} `, g = oggi, noto = false;
  const data = t.match(/(?<!\d)(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,5}))?(?![\d,.€])/);
  if (data) {
    const [tutto, a, b, y] = data, anno = !y || y.length === 5 || y.length === 3 ? oggi.slice(0, 4) : y.length === 2 ? `20${y}` : y, d = `${anno}-${b.padStart(2, '0')}-${a.padStart(2, '0')}`;
    if (C.eGiorno(d)) { g = !y && d > oggi ? `${anno - 1}${d.slice(4)}` : d; t = t.replace(tutto, ' | '); noto = true; }
  } else { const q = t.match(/\b(ieri|oggi|l'altro ieri|altroieri)\b/i); if (q) { g = C.sposta(oggi, /altro/i.test(q[1]) ? -2 : /ieri/i.test(q[1]) ? -1 : 0); t = t.replace(q[0], ' '); } }
  const im = t.match(/€\s*(\d[\d.]*(?:,\d{1,2})?)|(\d[\d.]*(?:,\d{1,2})?)\s*(?:€|euro\b)/i) || t.match(/(?<![\w.,])(\d+(?:\.\d{3})*[.,]\d{1,2})(?![\w.,])/) || [...t.matchAll(/(?<![\w.,])(\d+(?:\.\d{3})*)(?![\w,])/g)].at(-1);
  if (!im) return null;
  const c = K.cent(im[1] || im[2]); if (!c) return null;
  t = t.replace(im[0], ' | ');
  const mensile = /\b(al mese|mensil\w*|ogni mese)\b/i.test(t), contanti = /\bcontant[ei]\b|\bcash\b/i.test(t);
  t = t.replace(/\b(al mese|mensil[ei]|ogni mese)\b/gi, ' ').replace(/(^|[\s|-])(in |con |con la )?(contant[ei]|cash|carta|bancomat)(?=[\s|-]|$)/gi, '$1');
  const pezzi = t.split(/\||\s[-–]\s?|\s?[-–]\s/).map(x => x.replace(/\s+/g, ' ').replace(/^[\s,.;:!-]+|[\s,;:!-]+$/g, '')).filter(Boolean), nome = (pezzi[0] || '').slice(0, 120), det = pezzi.slice(1).join(', ').slice(0, 300);
  const cat = K.CATEGORIE.find(x => new RegExp(`^budget (per )?${x}$`, 'i').test(nome));
  if (cat) return {genere: 'budget', cat, c, nome};
  if (mensile) return {genere: /^stipendio/i.test(nome) ? 'stipendio' : /^(salvadanaio|risparmi)/i.test(nome) ? 'risparmio' : 'fissa', c, nome: nome || 'Spesa fissa'};
  if (/^(incass|stipendio|busta paga|tredicesima|quattordicesima|entrat[ae]\b|accredit|rimborso ricevuto|regalo ricevuto|ricevut|guadagn|vendut|vendit|bonus|(sito )?drop ?ship|vinted incass)/i.test(nome)) { const fonte = K.fonteDa(nome); return {tipo: 'entrata', c, g, nota: nome, det, stipendio: fonte === 'Stipendio' && !K.tredicesima(nome), fonte, noto}; }
  return {tipo: 'spesa', c, g, nota: nome, det, cat: K.indovina(D, nome || det), con: contanti ? 'Contanti' : 'Carta', noto};
};
K.leggi = (D, testo, oggi) => { const r = {buone: [], no: []}; for (const x of testo.split(/\n+/)) if (x.trim()) { const v = K.leggiRiga(D, x, oggi); v ? r.buone.push(v) : r.no.push(x.trim()); } return r; };
// Salva tutto insieme. Se incolli una lista due volte, quello che c'è già (stesso giorno, importo e nome) non si ripete.
K.aggiungi = (D, voci, lista, oggi = C.giorno()) => {
  const chiave = v => `${v.tipo}|${v.g}|${v.c}|${liscio(v.nota)}`, gia = new Set(lista ? [...D.tutte('spesa'), ...D.tutte('entrata')].map(chiave) : []);
  const nuove = voci.filter(v => v.tipo && !gia.has(chiave(v))).map(({noto, ...v}) => v), piano = voci.filter(v => v.genere), m = oggi.slice(0, 7);
  if (piano.length) {
    const {id, m: _, ...p} = structuredClone(K.piano(D, m));
    for (const v of piano) { if (v.genere === 'budget') p.cat[v.cat] = v.c; else if (v.genere !== 'fissa') p[v.genere] = v.c; else { const f = p.fisse.find(f => liscio(f.nome) === liscio(v.nome)); f ? f.c = v.c : p.fisse.push({nome: v.nome, c: v.c}); } }
    nuove.push({...p, id: `piano-${m}`, tipo: 'piano', mese: m});
  }
  if (nuove.length) D.mettiTutte(nuove);
  return {messe: nuove.length - (piano.length ? 1 : 0), piano: piano.length, ripetute: voci.filter(v => v.tipo).length - nuove.filter(v => v.tipo !== 'piano').length};
};
K.csv = D => {
  // Un apostrofo davanti a = + - @ impedisce al foglio di calcolo di eseguire il testo come formula.
  const q = s => `"${String(s).replace(/^([=+\-@\t])/, "'$1").replace(/"/g, '""')}"`, n = c => (c / 100).toFixed(2).replace('.', ',');
  return '\ufeffData;Tipo;Importo;Categoria;Pagato con;Nota\r\n' + [...D.tutte('spesa'), ...D.tutte('entrata')].sort((a, b) => a.g < b.g ? -1 : 1)
    .map(v => [v.g.split('-').reverse().join('/'), v.tipo === 'spesa' ? 'Spesa' : 'Entrata', n(v.c), v.cat || K.fonte(v), v.con || '', q([v.nota, v.det].filter(Boolean).join('. '))].join(';')).join('\r\n');
};
}
