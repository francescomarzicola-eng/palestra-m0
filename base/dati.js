// Regole dei dati e calcoli di Sbarra, separati dalla grafica.
// pasto, cibo, preferito, nota, fare e profilo servono solo ad accettare le copie della prima versione.
window.B = {};
{
const num = (n, max) => n == null || typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= max, testo = s => typeof s === 'string' && s.length < 2e4;
B.PASTI = ['Colazione', 'Pranzo', 'Spuntini', 'Cena'];
B.POSE = ['planche', 'verticale', 'trazione', 'gambe', 'riposo'];
const alimento = v => v && testo(v.nome) && num(v.gr, 1e4) && num(v.k, 1e5) && num(v.p, 1e4);
const REGOLE = {
  scheda: v => testo(v.nome) && Number.isInteger(v.giorno) && v.giorno >= 0 && v.giorno <= 6 && testo(v.momento) && B.POSE.includes(v.posa) && Array.isArray(v.esercizi) && v.esercizi.every(e => e && testo(e.nome) && Number.isInteger(e.serie) && e.serie > 0 && e.serie <= 20 && testo(e.quanto) && num(e.rec, 3600) && testo(e.nota || '') && typeof e.sec === 'boolean' && (e.carico == null || testo(e.carico))),
  ciclo: v => (v.da == null || C.eGiorno(v.da)) && (v.livello == null || Number.isInteger(v.livello) && v.livello >= 0 && v.livello < 7),
  seduta: v => C.eGiorno(v.g) && testo(v.scheda) && testo(v.nome) && testo(v.nota || '') && v.fatti && typeof v.fatti === 'object' && Object.values(v.fatti).every(f => f && Array.isArray(f.serie) && f.serie.every(x => num(x, 1e5)) && num(f.kg, 1e3)),
  giorno: v => C.eGiorno(v.g) && num(v.peso, 500) && num(v.appeso, 1e5) && num(v.corsa, 500) && num(v.corda, 1e3) && num(v.passi, 2e5) && testo(v.nota || '') && (v.presi == null || Array.isArray(v.presi) && v.presi.every(testo)),
  pasto: v => C.eGiorno(v.g) && B.PASTI.includes(v.quando) && alimento(v),
  cibo: v => testo(v.nome) && num(v.k, 1e3) && num(v.p, 100) && num(v.porzione, 1e4),
  preferito: v => testo(v.nome) && Array.isArray(v.voci) && v.voci.every(alimento),
  nota: v => testo(v.testo), fare: v => testo(v.testo) && typeof v.fatto === 'boolean' && (v.g == null || C.eGiorno(v.g)),
  profilo: v => num(v.riposo, 2e4) && num(v.allena, 2e4) && num(v.prot, 1e3) && num(v.peso, 500) && Array.isArray(v.integratori) && v.integratori.every(testo)
};
B.valida = v => Object.hasOwn(REGOLE, v.tipo) && Boolean(REGOLE[v.tipo](v));
// v: 2 = scritta o incollata in questa versione. Le schede caricate con la prima versione non contano più.
B.tutte = D => D.tutte('scheda').filter(s => s.v === 2 && !s.tolta);
// Legge una scheda scritta a righe:
//   # Lunedì sera: Spinta (planche)      un allenamento; fra parentesi la figura
//   Dips | 4x6-8 | 120 | Discesa controllata | giacca      nome, serie x quanto, recupero in secondi, nota, carico
//   = Polsi e handstand    apre un blocco da riusare;   + Polsi e handstand    lo mette dentro un allenamento
B.leggiScheda = testo => {
  const giorni = ['domenica', 'lunedi', 'martedi', 'mercoledi', 'giovedi', 'venerdi', 'sabato'], liscio = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(), blocchi = {}, schede = []; let qui = null;
  for (const [i, riga] of testo.split('\n').entries()) {
    const r = riga.trim(), no = perche => { throw new Error(`Riga ${i + 1}: ${perche}`); }; if (!r) continue;
    if (r[0] === '=') { qui = blocchi[liscio(r.slice(1))] = []; continue; }
    if (r[0] === '#') {
      const m = r.match(/^#\s*(\S+)\s+(mattina|sera)\s*:\s*(.+?)\s*(?:\((\w+)\))?$/i), giorno = m ? giorni.indexOf(liscio(m[1])) : -1; if (giorno < 0) no('scrivi per esempio "# Lunedì sera: Spinta (planche)".');
      const momento = liscio(m[2]) === 'sera' ? 'Sera' : 'Mattina'; schede.push({id: `scheda-${giorni[giorno].slice(0, 3)}-${momento[0].toLowerCase()}`, tipo: 'scheda', v: 2, giorno, momento, nome: m[3], posa: B.POSE.includes(m[4]) ? m[4] : 'trazione', esercizi: qui = []}); continue;
    }
    if (!qui) no('prima serve un giorno, per esempio "# Lunedì sera: Spinta".');
    if (r[0] === '+') { const x = blocchi[liscio(r.slice(1))]; if (!x) no(`non trovo il blocco "${r.slice(1).trim()}".`); qui.push(...x.map(e => ({...e}))); continue; }
    const p = r.split('|').map(x => x.trim()), [, serie = '1', quanto] = (p[1] || '').match(/^(?:(\d+)\s*[x×]\s*)?(.+)$/) || []; if (!p[0] || !quanto) no('servono nome e quantità, per esempio "Dips | 4x6-8".');
    const e = {nome: p[0], serie: Number(serie), quanto, rec: 0, nota: '', sec: / s\b/.test(quanto)};
    for (const x of p.slice(2)) if (/^\d+$/.test(x)) e.rec = Number(x); else if (x === 'giacca' || x === 'manubri') e.carico = x; else if (x === 'secondi') e.sec = true; else if (x) e.nota = x;
    qui.push(e);
  }
  if (!schede.length) throw new Error('Non trovo nessun allenamento: le righe dei giorni iniziano con #.');
  for (const s of schede) { if (!s.esercizi.length) throw new Error(`${s.nome} è vuoto.`); if (new Set(s.esercizi.map(e => e.nome)).size < s.esercizi.length) throw new Error(`In ${s.nome} un esercizio compare due volte.`); if (!B.valida(s)) throw new Error(`In ${s.nome} serie o recupero sono fuori misura.`); }
  if (new Set(schede.map(s => s.id)).size < schede.length) throw new Error('Due allenamenti hanno lo stesso giorno e momento.');
  return schede;
};
B.lunedi = g => C.sposta(g, -((C.data(g).getDay() + 6) % 7));
B.ciclo = D => D.uno('ciclo') || {id: 'ciclo', tipo: 'ciclo', da: null, livello: null};
// Settimana da 1 a 5: la quinta è di scarico. Parte dal primo allenamento segnato, o da dove dici tu.
B.settimana = (D, g) => { const da = B.ciclo(D).da || D.tutte('seduta').map(s => s.g).sort()[0]; if (!da) return 1; return ((Math.round((C.data(B.lunedi(g)) - C.data(B.lunedi(da))) / 6048e5) % 5) + 5) % 5 + 1; };
B.schede = (D, g) => { const scarico = B.settimana(D, g) === 5; return B.tutte(D).filter(s => s.giorno === C.data(g).getDay()).sort((a, b) => a.momento < b.momento ? -1 : 1).map(s => scarico ? {...s, esercizi: s.esercizi.map(e => ({...e, serie: Math.max(1, Math.round(e.serie * .6))}))} : s); };
B.seduta = (D, g, s) => D.uno(`sed-${g}-${s.id}`) || {id: `sed-${g}-${s.id}`, tipo: 'seduta', g, scheda: s.id, nome: s.nome, fatti: {}};
B.avanti = (sed, s) => { const tot = s.esercizi.reduce((a, e) => a + e.serie, 0), n = s.esercizi.reduce((a, e) => a + Math.min(e.serie, (sed.fatti[e.nome]?.serie || []).filter(x => x != null).length), 0); return {tot, n, finita: tot > 0 && n >= tot}; };
B.ultima = (D, nome, g) => D.tutte('seduta').filter(s => s.g < g && s.fatti[nome]?.serie.some(x => x != null)).sort((a, b) => a.g < b.g ? 1 : -1)[0]?.fatti[nome] || null;
B.storia = (D, nome) => D.tutte('seduta').filter(s => s.fatti[nome]?.serie.some(x => x != null)).map(s => [s.g, Math.max(...s.fatti[nome].serie.filter(x => x != null))]).sort((a, b) => a[0] < b[0] ? -1 : 1);
// Le regole di progressione della scheda, applicate a quello che hai segnato.
B.consiglio = (D, e, g) => {
  const max = Number((e.quanto.match(/\d+/g) || []).at(-1)), fatte = D.tutte('seduta').filter(s => s.g < g && s.fatti[e.nome]?.serie.some(x => x != null)).sort((a, b) => a.g < b.g ? 1 : -1).map(s => ({kg: s.fatti[e.nome].kg || 0, l: s.fatti[e.nome].serie.filter(x => x != null)}));
  if (!max || !fatte.length || B.settimana(D, g) === 5) return '';
  const piena = f => f && f.l.length >= Math.min(3, e.serie) && f.l.every(x => x >= max), [a, b] = fatte;
  if (e.nome === 'Tuck planche') return piena(a) && piena(b) ? 'Due sedute piene: passa alla variante successiva.' : a.l.some(x => x < 8) ? 'Sotto gli 8 secondi: torna alla variante prima.' : '';
  if (e.carico === 'giacca') { if (!a.kg) return a.l.length >= Math.min(3, e.serie) && a.l.every(x => x >= 8) ? 'Otto pulite in ogni serie: metti la giacca e riparti da 4-8.' : ''; return piena(a) && piena(b) && b.kg === a.kg ? 'Due sedute piene: aggiungi 1-2,5 kg.' : ''; }
  return e.carico === 'manubri' && piena(a) ? 'Tutte al massimo: aggiungi 1-2 kg.' : '';
};
B.iniziate = (D, g) => { const l = B.schede(D, g); const fatta = s => B.avanti(B.seduta(D, g, s), s).n > 0 || Boolean(window.Ponte?.altrove(g, s)); return {tot: l.length, n: l.filter(fatta).length, saltate: l.filter(s => !fatta(s))}; };
B.primo = D => D.tutte('seduta').filter(s => Object.values(s.fatti).some(f => f.serie.some(x => x != null))).map(s => s.g).sort()[0];
// Giorni di allenamento di fila senza buchi. Il riposo previsto non spezza la serie, oggi conta solo se è già iniziato.
B.striscia = (D, oggi) => { const primo = B.primo(D); if (!primo) return 0; let n = B.iniziate(D, oggi).n ? 1 : 0; for (let g = C.sposta(oggi, -1); g >= primo; g = C.sposta(g, -1)) { const x = B.iniziate(D, g); if (!x.tot) continue; if (!x.n) break; n++; } return n; };
}
