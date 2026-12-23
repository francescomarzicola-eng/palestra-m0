// Prova davvero ogni contenuto. Uso: node strumenti/controlla.mjs
import fs from 'fs'; import path from 'path'; import vm from 'vm'; import {spawnSync} from 'child_process'; import {fileURLToPath} from 'url';
const R = path.dirname(path.dirname(fileURLToPath(import.meta.url))), T = [], err = [];
const P = {aggiungi: t => T.push(t), aggiungiA: (id, l) => T.find(t => t.id === id).esercizi.push(...l)}; const ctx = vm.createContext({P, window: {P}, console, structuredClone, TextEncoder});
const mostra = process.argv.includes('--mostra'), dati = process.argv.slice(2).filter(x => x !== '--mostra');
const files = dati.length ? dati : fs.readdirSync(R + '/content').filter(f => f.endsWith('.js')).sort((a, b) => (a === 'indagini.js') - (b === 'indagini.js')).map(f => R + '/content/' + f);
if (fs.existsSync(R + '/js/terminale.js')) vm.runInContext(fs.readFileSync(R + '/js/terminale.js', 'utf8'), ctx);
for (const f of files) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, {filename: f});
const ids = new Set(), tipi = {codice:1,modifica:1,bug:1,uscita:1,cambio:1,riga:1,errore:1,scelta:1,perche:1,missione:1,indagine:1};
const emoji = /\p{Extended_Pictographic}/u;
for (const t of T) {
  for (const k of ['id','area','ordine','titolo','sommario','richiede','teoria','esempio','scoperte','esercizi']) if (t[k] === undefined) err.push(`${t.id}: manca ${k}`);
  if (emoji.test(JSON.stringify(t))) err.push(`${t.id}: contiene emoji`);
  for (const e of t.esercizi) {
    if (ids.has(e.id)) err.push(`id doppio ${e.id}`); ids.add(e.id);
    if (!tipi[e.tipo]) err.push(`${e.id}: tipo ${e.tipo}`);
    if (!['guidato','autonomo','verifica','reverse','indagine'].includes(e.fase)) err.push(`${e.id}: fase ${e.fase}`);
    if ((e.indizi || []).length < 2) err.push(`${e.id}: pochi indizi`);
    if (!e.chiede || !e.titolo || !e.livello) err.push(`${e.id}: campi mancanti`);
    if (e.scelte && !(e.giusta >= 0 && e.giusta < e.scelte.length)) err.push(`${e.id}: giusta non valida`);
    if (e.tipo === 'perche' && (!e.criteri?.length || !e.modello)) err.push(`${e.id}: criteri/modello`);
    if (e.tipo === 'missione') {
      if (!P.Terminale) { err.push('terminale.js assente'); continue; }
      const s = new P.Terminale(e.mondo);
      e.obiettivi.forEach(o => { if (!o.garanzia && o.fatto(s)) err.push(`${e.id}: obiettivo già fatto: ${o.x}`); });
      for (const c of e.soluzione) { const r = s.esegui(c); if (r.stato) console.log(`  ${e.id}: "${c}" -> stato ${r.stato}: ${r.uscita}`); }
      e.obiettivi.forEach(o => { if (!o.fatto(s)) err.push(`${e.id}: la soluzione non raggiunge: ${o.x}`); });
    }
  }
}
// Linux: esempi, uscite e modifiche si provano nel terminale simulato. Con --mostra scrive le risposte, da rileggere a occhio.
const corri = (mondo, src) => { const s = new P.Terminale(mondo || {}); return src.split('\n').map(r => { const x = s.esegui(r); return {r, ...x}; }); };
for (const t of T.filter(t => t.area === 'linux')) {
  const n = t.esempio.codice.split('\n').length; if (t.esempio.passi.length !== n || t.esempio.passi.some((p, i) => p.riga !== i + 1)) err.push(`${t.id}: passi dell'esempio`);
  for (const x of corri(t.esempio.mondo, t.esempio.codice)) if (/questo simulatore|qui non|comando non trovato/.test(x.uscita)) err.push(`${t.id} esempio: ${x.r}: ${x.uscita}`); else if (mostra) console.log(`${t.id}$ ${x.r}\n${x.uscita}`);
  for (const e of t.esercizi.filter(e => ['uscita', 'cambio'].includes(e.tipo))) for (const v of e.varianti || [{}]) {
    const put = s => s.replace(/\{\{(\w+)\}\}/g, (_, k) => v[k]), l = put(e.codice).split('\n'), prima = corri(e.mondo, l.join('\n')).map(x => x.uscita).join('');
    if (e.cambia) l[e.cambia.riga - 1] = put(e.cambia.con); const esce = corri(e.mondo, l.join('\n')), out = esce.map(x => x.uscita).join('');
    if (!out.trim() || /non trovato|qui non/.test(out)) err.push(`${e.id}: uscita ${JSON.stringify(out)}`); if (e.cambia && prima === out) err.push(`${e.id}: la modifica non cambia niente`); if (mostra) console.log(`${e.id} ${JSON.stringify(v)}\n${out}`);
  }
}
for (const x of err) console.log('ERRORE', x);
const py = spawnSync('python3', [R + '/strumenti/controlla.py', R + '/py'], {input: JSON.stringify(T.filter(t => t.area !== 'linux')), encoding: 'utf8', timeout: 120000});
process.stdout.write(py.stdout + py.stderr);
const n = {}; T.forEach(t => t.esercizi.forEach(e => n[t.id + ' ' + e.fase] = (n[t.id + ' ' + e.fase] || 0) + 1)); console.log(n);
process.exit(err.length || py.status ? 1 : 0);
