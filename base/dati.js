// Regole dei dati e calcoli di Base, separati dalla grafica.
window.B = {};
{
const num = (n, max) => n == null || typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= max, testo = s => typeof s === 'string' && s.length < 2e4;
B.PASTI = ['Colazione', 'Pranzo', 'Spuntini', 'Cena'];
B.POSE = ['planche', 'verticale', 'trazione', 'gambe', 'riposo'];
const alimento = v => v && testo(v.nome) && num(v.gr, 1e4) && num(v.k, 1e5) && num(v.p, 1e4);
const REGOLE = {
  scheda: v => testo(v.nome) && Number.isInteger(v.giorno) && v.giorno >= 0 && v.giorno <= 6 && testo(v.momento) && B.POSE.includes(v.posa) && Array.isArray(v.esercizi) && v.esercizi.every(e => e && testo(e.nome) && Number.isInteger(e.serie) && e.serie > 0 && e.serie <= 20 && testo(e.quanto) && num(e.rec, 3600) && testo(e.nota || '') && typeof e.sec === 'boolean'),
  seduta: v => C.eGiorno(v.g) && testo(v.scheda) && testo(v.nome) && testo(v.nota || '') && v.fatti && typeof v.fatti === 'object' && Object.values(v.fatti).every(f => f && Array.isArray(f.serie) && f.serie.every(x => num(x, 1e5)) && num(f.kg, 1e3)),
  giorno: v => C.eGiorno(v.g) && num(v.peso, 500) && num(v.appeso, 1e5) && num(v.corsa, 500) && num(v.corda, 1e3) && num(v.passi, 2e5) && testo(v.nota || '') && (v.presi == null || Array.isArray(v.presi) && v.presi.every(testo)),
  pasto: v => C.eGiorno(v.g) && B.PASTI.includes(v.quando) && alimento(v),
  cibo: v => testo(v.nome) && num(v.k, 1e3) && num(v.p, 100) && num(v.porzione, 1e4),
  preferito: v => testo(v.nome) && Array.isArray(v.voci) && v.voci.every(alimento),
  nota: v => testo(v.testo), fare: v => testo(v.testo) && typeof v.fatto === 'boolean' && (v.g == null || C.eGiorno(v.g)),
  profilo: v => num(v.riposo, 2e4) && num(v.allena, 2e4) && num(v.prot, 1e3) && num(v.peso, 500) && Array.isArray(v.integratori) && v.integratori.every(testo)
};
B.valida = v => Object.hasOwn(REGOLE, v.tipo) && Boolean(REGOLE[v.tipo](v));
B.profilo = D => D.uno('profilo') || {id: 'profilo', tipo: 'profilo', riposo: null, allena: null, prot: null, peso: null, integratori: []};
B.giorno = (D, g) => D.uno(`g-${g}`) || {id: `g-${g}`, tipo: 'giorno', g};
B.schede = (D, g) => D.tutte('scheda').filter(s => s.giorno === C.data(g).getDay()).sort((a, b) => a.momento < b.momento ? -1 : 1);
B.seduta = (D, g, s) => D.uno(`sed-${g}-${s.id}`) || {id: `sed-${g}-${s.id}`, tipo: 'seduta', g, scheda: s.id, nome: s.nome, fatti: {}};
B.avanti = (sed, s) => { const tot = s.esercizi.reduce((a, e) => a + e.serie, 0), n = s.esercizi.reduce((a, e) => a + Math.min(e.serie, (sed.fatti[e.nome]?.serie || []).filter(x => x != null).length), 0); return {tot, n, finita: tot > 0 && n >= tot}; };
B.ultima = (D, nome, g) => D.tutte('seduta').filter(s => s.g < g && s.fatti[nome]?.serie.some(x => x != null)).sort((a, b) => a.g < b.g ? 1 : -1)[0]?.fatti[nome] || null;
B.storia = (D, nome) => D.tutte('seduta').filter(s => s.fatti[nome]?.serie.some(x => x != null)).map(s => [s.g, Math.max(...s.fatti[nome].serie.filter(x => x != null))]).sort((a, b) => a[0] < b[0] ? -1 : 1);
B.cibo = (D, g) => { const l = D.tutte('pasto').filter(p => p.g === g); return {voci: l, k: Math.round(l.reduce((a, v) => a + (v.k || 0), 0)), p: Math.round(l.reduce((a, v) => a + (v.p || 0), 0))}; };
B.allenaOggi = (D, g) => B.giorno(D, g).allena ?? B.schede(D, g).some(s => s.momento === 'Sera');
B.obiettivo = (D, g) => { const p = B.profilo(D); return {k: B.allenaOggi(D, g) ? p.allena || p.riposo : p.riposo, p: p.prot}; };
B.pesi = D => D.tutte('giorno').filter(v => v.peso).map(v => [v.g, v.peso]).sort((a, b) => a[0] < b[0] ? -1 : 1);
B.media7 = l => l.map(([g]) => { const da = C.sposta(g, -6), x = l.filter(([h]) => h >= da && h <= g); return [g, x.reduce((a, v) => a + v[1], 0) / x.length]; });
// Legge il backup del "Diario dieta e progressi" fatto su Claude. m: 1 = non sovrascrive mai ciò che hai cambiato qui.
B.daDiario = testo => {
  let j; try { j = JSON.parse(testo); } catch { return null; }
  if (j?.app !== 'diario' || !j.dati || typeof j.dati !== 'object') return null;
  const l = [], n = x => typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : null, s = x => String(x ?? '').slice(0, 5000), metti = v => { v = {...v, m: 1}; if (B.valida(v)) l.push(v); };
  const NOMI = {colazione: 'Colazione', pranzo: 'Pranzo', spuntini: 'Spuntini', cena: 'Cena'}, INT = {creatina: 'Creatina', multi: 'Multivitaminico', omega3: 'Omega 3', magnesio: 'Magnesio'}, voce = i => ({nome: s(i?.n), gr: n(i?.g), k: n(i?.k), p: n(i?.p)});
  for (const [id, d] of Object.entries(j.dati)) {
    if (!d || typeof d !== 'object') continue;
    if (id.startsWith('d-') && C.eGiorno(d.date)) {
      const v = {id: `g-${d.date}`, tipo: 'giorno', g: d.date, peso: n(d.w), appeso: n(d.hg), corsa: n(d.rk), corda: n(d.cr), passi: n(d.st), presi: Object.keys(INT).filter(k => d.sup?.[k]).map(k => INT[k]), nota: [d.hate, d.dnote, d.amnote].filter(Boolean).map(s).join('\n')};
      if (typeof d.tr === 'boolean') v.allena = d.tr;
      if (v.peso || v.appeso || v.corsa || v.corda || v.passi || v.presi.length || v.nota || 'allena' in v) metti(v);
      for (const [q, o] of Object.entries(d.meals || {})) if (NOMI[q] && o) {
        const x = Array.isArray(o.items) && o.items.length ? o.items.map(voce) : o.t || o.k ? [{nome: s(o.t) || 'Pasto', gr: null, k: n(o.k), p: n(o.p)}] : [];
        x.forEach((a, i) => metti({id: `dia-${d.date}-${q}-${i}`, tipo: 'pasto', g: d.date, quando: NOMI[q], ...a}));
      }
    } else if (id === 'profile') metti({id: 'profilo', tipo: 'profilo', riposo: n(d.kcal), allena: n(d.kon), prot: n(d.prot), peso: n(d.goal), integratori: Object.values(INT)});
    else if (id === 'foods' && Array.isArray(d.list)) d.list.forEach((f, i) => Array.isArray(f) && metti({id: `dia-cibo-${i}`, tipo: 'cibo', nome: s(f[0]), k: n(f[1]), p: n(f[2]), porzione: n(f[3])}));
    else if (id === 'favs' && Array.isArray(d.list)) d.list.forEach((f, i) => f && Array.isArray(f.items) && metti({id: `dia-pref-${i}`, tipo: 'preferito', nome: s(f.n), voci: f.items.map(voce)}));
    else if (id === 'jar' && Array.isArray(d.list) && d.list.length) metti({id: 'dia-barattolo', tipo: 'nota', testo: `Il barattolo\n${d.list.map(x => `${x?.d}: ${s(x?.t)}`).join('\n')}`});
  }
  return l;
};
}
