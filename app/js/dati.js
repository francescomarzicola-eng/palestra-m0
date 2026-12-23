// Contenuti, memoria locale, sincronizzazione e calcolo dei progressi.
window.P = window.P || {};
P.argomenti = [];
P.aggiungi = t => P.argomenti.push(t);
P.aggiungiA = (id, l) => P.argomenti.find(t => t.id === id).esercizi.push(...l);
{
const GIORNO = 864e5, VERSIONI_MAX = 10;
// ---- Database locale (IndexedDB) ----
// "docs" contiene i dati correnti, un documento per chiave. "versioni" contiene copie complete precedenti.
let docs = {}, cache = null, scarta = 0;
const seduta = Math.random().toString(36).slice(2, 10); // ogni apertura scrive nei propri documenti: due schede non si pestano i piedi
const daScrivere = new Set(), ascolta = new Set();
P.salvataggio = true;
P.quandoCambia = f => ascolta.add(f);
const avvisa = fuori => { cache = null; ascolta.forEach(f => f(fuori)); };

const base = new Promise((ok, no) => {
  const r = indexedDB.open('palestra', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('docs'); r.result.createObjectStore('versioni'); };
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
let aperto = null; base.then(d => { aperto = d; }, () => {}); // già aperto: si scrive subito, anche mentre la pagina si chiude
// Una transazione riesce tutta o non cambia nulla: è la protezione dalle scritture a metà.
const transazione = async (nomi, modo, f) => { const db = aperto || await base; return new Promise((ok, no) => {
  const t = db.transaction(nomi, modo); let v; const r = f(...nomi.map(n => t.objectStore(n)));
  if (r) r.onsuccess = () => { v = r.result; };
  t.oncomplete = () => ok(v); t.onerror = t.onabort = () => no(t.error); }); };

let sveglia = 0, coda = Promise.resolve();
function salvaOra() {
  clearTimeout(sveglia); sveglia = 0;
  const id = [...daScrivere]; if (!id.length) return coda;
  daScrivere.clear();
  const scritta = transazione(['docs'], 'readwrite', s => { id.forEach(i => s.put(docs[i], i)); s.transaction.commit?.(); })
    .then(() => { P.salvataggio = true; }, () => { P.salvataggio = false; id.forEach(i => daScrivere.add(i)); }).then(() => P.mostraStato?.());
  return coda = Promise.all([coda, scritta]);
}
function tocca(id) { daScrivere.add(id); if (!sveglia) sveglia = setTimeout(salvaOra, 250); }
addEventListener('pagehide', salvaOra);
document.addEventListener('visibilitychange', () => { if (document.hidden) salvaOra(); });

const giornoDi = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
P.giornoDi = giornoDi;
const idDoc = s => s.replace(/[^A-Za-z0-9_.-]/g, c => '~' + c.codePointAt(0).toString(16) + '~');

// I progressi sono un registro a cui si aggiunge soltanto. Bozze e funzioni salvate tengono l'ultima versione.
P.evento = e => {
  e = {...e, t: Date.now(), i: seduta + Date.now().toString(36) + Math.random().toString(36).slice(2, 5)};
  let n = 0, id;
  do id = `ev-${giornoDi(e.t)}-${seduta}-${n++}`; while (docs[id]?.e.length >= 300);
  docs[id] = {k: 'ev', e: [...(docs[id]?.e || []), e]};
  tocca(id); avvisa(false);
};
P.metti = (nome, v) => { const id = 'kv-' + idDoc(nome); docs[id] = {k: 'kv', n: nome, t: Date.now(), v}; tocca(id); };
P.prendi = nome => docs['kv-' + idDoc(nome)]?.v ?? null;
P.elenco = pre => Object.values(docs).filter(d => d.k === 'kv' && d.n.startsWith(pre) && d.v != null).map(d => ({nome: d.n.slice(pre.length), t: d.t, v: d.v}));

const valido = (id, d) => /^(ev|kv)-[\w.~-]+$/.test(id) && d && (d.k === 'ev' && Array.isArray(d.e) && d.e.every(e => e && typeof e.t === 'number' && typeof e.i === 'string') || d.k === 'kv' && typeof d.n === 'string' && typeof d.t === 'number');

// ---- Copie di sicurezza ----
const impronta = async x => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(x))))].map(b => b.toString(16).padStart(2, '0')).join('');
const conta = d => ({prove: Object.values(d).filter(x => x.k === 'ev').flatMap(x => x.e).filter(e => e.k === 'prova').length, funzioni: Object.values(d).filter(x => x.k === 'kv' && x.n.startsWith('fn:') && x.v).length});
P.creaVersione = async motivo => {
  const d = JSON.parse(JSON.stringify(docs)), v = {t: Date.now(), motivo, impronta: await impronta(d), docs: d};
  await transazione(['versioni'], 'readwrite', s => { s.put(v, v.t); });
  const chiavi = await transazione(['versioni'], 'readonly', s => s.getAllKeys());
  await transazione(['versioni'], 'readwrite', s => { chiavi.slice(0, -VERSIONI_MAX).forEach(k => s.delete(k)); });
};
P.versioni = async () => (await transazione(['versioni'], 'readonly', s => s.getAll())).reverse().map(v => ({t: v.t, motivo: v.motivo, ...conta(v.docs)}));
P.ripristina = async t => {
  const v = await transazione(['versioni'], 'readonly', s => s.get(t));
  if (!v || await impronta(v.docs) !== v.impronta) throw new Error('Questa copia è danneggiata: non la uso.');
  await salvaOra(); await P.creaVersione('prima di un ripristino');
  await transazione(['docs'], 'readwrite', s => { s.clear(); for (const id in v.docs) s.put(v.docs[id], id); });
  docs = v.docs; avvisa(true);
};
P.esporta = async () => JSON.stringify({palestra: 1, creato: new Date().toISOString(), impronta: await impronta(docs), docs});
// Legge un file senza toccare nulla e dice che cosa aggiungerebbe.
P.leggiCopia = async testo => {
  let j; try { j = JSON.parse(testo); } catch { throw new Error('Questo file non è una copia di Codice, oppure è incompleto.'); }
  if (j?.palestra !== 1 || !j.docs || typeof j.docs !== 'object') throw new Error('Questo file non è una copia di Codice.');
  if (await impronta(j.docs) !== j.impronta) throw new Error('Il file è stato modificato o danneggiato: non lo carico.');
  for (const [id, d] of Object.entries(j.docs)) if (!valido(id, d)) throw new Error('Il file contiene dati che non riconosco: non lo carico.');
  const nostri = new Set(P.eventi().map(e => e.i)), nuovi = Object.values(j.docs).filter(d => d.k === 'ev').flatMap(d => d.e).filter(e => !nostri.has(e.i));
  return {docs: j.docs, creato: j.creato, nuove: nuovi.filter(e => e.k === 'prova').length, ...conta(j.docs)};
};
// Unisce: le prove si sommano senza doppioni, per bozze e funzioni vince la più recente.
P.unisci = async copia => {
  await salvaOra(); await P.creaVersione("prima di un'importazione");
  for (const [id, r] of Object.entries(copia.docs)) {
    const l = docs[id];
    if (!l) docs[id] = r;
    else if (l.k === 'kv') { if (r.t > l.t) docs[id] = r; }
    else { const m = new Map([...r.e, ...l.e].map(e => [e.i, e])); docs[id] = {k: 'ev', e: [...m.values()].sort((a, b) => a.t - b.t)}; }
    daScrivere.add(id);
  }
  await salvaOra(); avvisa(true);
  if (!P.salvataggio) throw new Error('I dati sono uniti ma non riesco a salvarli su questo dispositivo.');
};

P.caricato = (async () => {
  try {
    const [chiavi, valori] = await Promise.all([transazione(['docs'], 'readonly', s => s.getAllKeys()), transazione(['docs'], 'readonly', s => s.getAll())]);
    const letti = {}; chiavi.forEach((k, i) => { if (valido(k, valori[i])) letti[k] = valori[i]; else scarta++; });
    docs = {...letti, ...docs};
    P.scartati = scarta;
    const ultime = await transazione(['versioni'], 'readonly', s => s.getAllKeys());
    if (chiavi.length && giornoDi(ultime.at(-1) || 0) !== giornoDi(Date.now())) await P.creaVersione('automatica');
    await navigator.storage?.persist?.();
  } catch { P.salvataggio = false; }
})();

// ---- Progressi ----
const PASSI = [1, 3, 7, 16, 35, 80]; // giorni fra un ripasso e il successivo
const inizioGiorno = t => new Date(t).setHours(0, 0, 0, 0);
P.eventi = () => Object.values(docs).filter(d => d.k === 'ev').flatMap(d => d.e).sort((a, b) => a.t - b.t);
P.esercizio = id => { for (const t of P.argomenti) { const e = t.esercizi.find(e => e.id === id); if (e) return {t, e}; } return null; };

// Un tentativo conta come dimostrazione solo se è il primo della seduta, riuscito, senza indizi e senza soluzione vista di recente.
P.progressi = () => {
  if (cache) return cache;
  const es = {}, arg = {}, err = {}, giorni = {}, scoperte = {}, ora = Date.now();
  let sicuriSbagliati = 0, sicuri = 0, secondi = 0;
  P.argomenti.forEach(t => arg[t.id] = {verifica: 0, reverse: 0, superato: 0, compreso: 0, letto: 0, fatti: 0});
  for (const v of P.eventi()) {
    if (v.sec) { secondi += v.sec; const g = giornoDi(v.t); giorni[g] = (giorni[g] || 0) + v.sec; }
    if (v.k === 'uso') { for (const n of v.nomi) scoperte[n] ||= v.t; continue; }
    if (v.k === 'letto') { if (arg[v.arg]) arg[v.arg].letto ||= v.t; continue; }
    const x = P.esercizio(v.es); if (!x) continue;
    const s = es[v.es] ||= {box: 0, scade: 0, prove: 0, riuscite: 0, vista: 0, ultimo: 0, sicuroErrato: false};
    s.ultimo = v.t;
    if (v.k === 'soluzione') { s.vista = v.t; s.box = 0; s.scade = inizioGiorno(v.t) + GIORNO; continue; }
    if (v.k !== 'prova') continue;
    s.prove++; if (v.ok) s.riuscite++;
    if (v.err) (err[v.err] ||= []).push(v);
    if (!v.ok) (err._ ||= []).push(v);
    if (!v.prima) continue;
    if (v.fid === 3) { sicuri++; if (!v.ok) sicuriSbagliati++; }
    if (!v.ok) { s.box = 0; s.scade = inizioGiorno(v.t) + GIORNO; s.sicuroErrato = v.fid === 3; continue; }
    s.sicuroErrato = false;
    const pulito = !v.ind && !(s.vista && v.t - s.vista < 7 * GIORNO);
    if (!pulito) { s.scade = inizioGiorno(v.t) + GIORNO; continue; }
    if (!s.scade || v.t >= s.scade) { s.scade = inizioGiorno(v.t) + PASSI[Math.min(s.box, PASSI.length - 1)] * GIORNO; s.box++; }
    const a = arg[x.t.id];
    if (a.superato && !a.compreso && inizioGiorno(v.t) - inizioGiorno(a.superato) >= 3 * GIORNO) a.compreso = v.t;
    if (x.e.fase === 'verifica') a.verifica ||= v.t;
    if (x.e.fase === 'reverse') a.reverse ||= v.t;
    if (a.verifica && a.reverse) a.superato ||= v.t;
  }
  for (const t of P.argomenti) {
    const a = arg[t.id];
    a.fatti = t.esercizi.filter(e => es[e.id]?.riuscite).length;
    a.aperto = t.richiede.every(r => arg[r]?.superato);
    a.stato = a.compreso ? 'compreso' : a.superato ? 'superato' : a.letto || t.esercizi.some(e => es[e.id]) ? 'corso' : 'nuovo';
  }
  const ripassi = Object.entries(es).filter(([, s]) => s.scade && s.scade <= ora).sort((a, b) => b[1].sicuroErrato - a[1].sicuroErrato || a[1].scade - b[1].scade).map(([id]) => id);
  return cache = {es, arg, err, giorni, scoperte, ripassi, sicuri, sicuriSbagliati, secondi};
};
}
