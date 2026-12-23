// I calcoli, separati dalla grafica. Tutti gli importi sono in centesimi interi: niente errori di arrotondamento.
window.K = {};
{
K.CATEGORIE = ['Casa', 'Cibo', 'Trasporti', 'Svago', 'Shopping', 'Abbonamenti', 'Altro'];
const cent = n => Number.isSafeInteger(n) && n >= 0 && n < 1e10;
const mese = s => typeof s === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(s);
K.valida = v => {
  if (v.tipo === 'spesa') return cent(v.c) && C.eGiorno(v.g) && K.CATEGORIE.includes(v.cat) && typeof v.nota === 'string' && ['Carta', 'Contanti'].includes(v.con);
  if (v.tipo === 'entrata') return cent(v.c) && C.eGiorno(v.g) && typeof v.nota === 'string' && typeof v.stipendio === 'boolean';
  if (v.tipo === 'piano') return mese(v.mese) && cent(v.stipendio) && cent(v.risparmio) && v.cat && K.CATEGORIE.every(c => cent(v.cat[c])) && Array.isArray(v.fisse) && v.fisse.every(f => f && typeof f.nome === 'string' && cent(f.c));
  if (v.tipo === 'obiettivo') return typeof v.nome === 'string' && cent(v.meta) && cent(v.ora);
  return false;
};
K.euro = (c, tondo) => new Intl.NumberFormat('it-IT', {style: 'currency', currency: 'EUR', useGrouping: 'always', ...(tondo && {maximumFractionDigits: 0})}).format(c / 100);
K.cent = s => { const n = C.numero(s), c = n == null ? NaN : Math.round(n * 100); return cent(c) ? c : null; };
K.mesePiu = (m, n) => { const [a, b] = m.split('-').map(Number), d = new Date(a, b - 1 + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
K.vuoto = {stipendio: 0, risparmio: 0, cat: Object.fromEntries(K.CATEGORIE.map(c => [c, 0])), fisse: []};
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
  r.resta = r.entrato - r.fisse - r.risparmio - r.speso;
  r.budget = K.CATEGORIE.reduce((a, c) => a + p.cat[c], 0);
  r.cat = K.CATEGORIE.map(c => { const l = spese.filter(s => s.cat === c); return {nome: c, speso: somma(l), budget: p.cat[c], quante: l.length}; });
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
  if (r.extra) l.push([`${e(r.extra)} di entrate in più`, 'Non torneranno il mese prossimo: spostali subito sul fondo, prima che si mescolino alle spese.']);
  const piccole = r.spese.filter(s => s.c <= 1000);
  if (piccole.length >= 5) l.push([`${piccole.length} spese sotto i 10 €`, `Insieme fanno ${e(somma(piccole))}.`]);
  const prima = K.mese(D, K.mesePiu(m, -1), oggi);
  if (prima.spese.length && !r.giorniRimasti) { const d = r.speso - prima.speso; l.push([d > 0 ? `${e(d)} in più del mese prima` : `${e(-d)} in meno del mese prima`, `Speso ${e(r.speso)}, prima ${e(prima.speso)}.`]); }
  if (r.resta > 0 && !r.giorniRimasti && r.spese.length) l.push([`Sono avanzati ${e(r.resta)}`, 'Spostali sul fondo, così il mese nuovo riparte da zero.']);
  if (r.resta < 0) l.unshift([`Sei sotto di ${e(-r.resta)}`, 'Le uscite di questo mese superano le entrate.']);
  return l;
};
K.csv = D => {
  // Un apostrofo davanti a = + - @ impedisce al foglio di calcolo di eseguire il testo come formula.
  const q = s => `"${String(s).replace(/^([=+\-@\t])/, "'$1").replace(/"/g, '""')}"`, n = c => (c / 100).toFixed(2).replace('.', ',');
  return '\ufeffData;Tipo;Importo;Categoria;Pagato con;Nota\r\n' + [...D.tutte('spesa'), ...D.tutte('entrata')].sort((a, b) => a.g < b.g ? -1 : 1)
    .map(v => [v.g.split('-').reverse().join('/'), v.tipo === 'spesa' ? 'Spesa' : 'Entrata', n(v.c), v.cat || (v.stipendio ? 'Stipendio' : 'Altra entrata'), v.con || '', q(v.nota)].join(';')).join('\r\n');
};
}
