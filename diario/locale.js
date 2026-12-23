// Memoria del diario su questo dispositivo. Offre le funzioni che la pagina si aspetta: documenti, foto, copie.
window.Locale = {};
{
const base = new Promise((ok, no) => { const r = indexedDB.open('diario', 1); r.onupgradeneeded = () => { r.result.createObjectStore('doc', {keyPath: 'k'}); r.result.createObjectStore('foto', {keyPath: 'id'}); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
base.catch(() => {});
const con = async (dove, modo, f) => { const db = await base; return new Promise((ok, no) => { const t = db.transaction(dove, modo), r = f(t.objectStore(dove)); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); }); };
const url = {}, vuota = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 120"><rect width="90" height="120" fill="#222"/><text x="45" y="64" fill="#aaa" font-family="sans-serif" font-size="10" text-anchor="middle">Foto non qui</text></svg>');
const foto = con('foto', 'readonly', s => s.getAll()).then(l => l.forEach(x => { url[x.id] = URL.createObjectURL(x.b); }), () => {});
window.Foto = id => url[id] || vuota;
const altre = 'BroadcastChannel' in window ? new BroadcastChannel('diario') : null;
const metti = l => con('doc', 'readwrite', s => { l.forEach(x => s.put(x)); });

function raccolta(nome) {
  const ascolta = new Set(), tutti = () => con('doc', 'readonly', s => s.getAll(IDBKeyRange.bound(`${nome}/`, `${nome}/\uffff`))); let prima = new Set();
  const dai = async f => { const l = await tutti(), docs = l.map(x => ({id: x.k.slice(nome.length + 1), data: () => x.v})), ora = new Set(docs.map(d => d.id)), via = [...prima].filter(id => !ora.has(id)); prima = ora; f({docs, metadata: {fromCache: false}, docChanges: () => via.map(id => ({type: 'removed', doc: {id}}))}); };
  altre?.addEventListener('message', e => { if (e.data === nome) ascolta.forEach(f => dai(f).catch(() => {})); });
  return {onSnapshot: (f, no) => { ascolta.add(f); dai(f).catch(no); return () => ascolta.delete(f); }, doc: id => documento(`${nome}/${id}`)};
}
const documento = k => ({set: v => metti([{k, v, t: Date.now()}]).then(() => altre?.postMessage(k.split('/')[0])), delete: () => con('doc', 'readwrite', s => { s.delete(k); }).then(() => altre?.postMessage(k.split('/')[0]))});
const db = {collection: raccolta, doc: documento};
const assets = {upload: async b => { const id = crypto.randomUUID(); await con('foto', 'readwrite', s => { s.put({id, b}); }); url[id] = URL.createObjectURL(b); return {id}; }};
const downloads = {save: async ({filename, data}) => {
  const f = new File([data], filename, {type: 'application/json'});
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({files: [f]})) return navigator.share({files: [f]});
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
}};
window.claude = {use: async n => { if (n === 'db') { await base; await foto; navigator.storage?.persist?.(); return db; } return {assets, downloads}[n] || null; }};

const inTesto = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
Locale.copia = async () => {
  const l = await con('doc', 'readonly', s => s.getAll()), f = await con('foto', 'readonly', s => s.getAll()), dati = {}, ore = {};
  for (const x of l) if (x.k.startsWith('diario/')) { dati[x.k.slice(7)] = x.v; ore[x.k.slice(7)] = x.t; }
  return JSON.stringify({app: 'diario', creato: new Date().toISOString(), dati, ore, allenamento: l.filter(x => x.k.startsWith('voci/')).map(x => x.v), foto: await Promise.all(f.map(async x => ({id: x.id, b: await inTesto(x.b)})))});
};
// Aggiunge una copia a quello che c'è: per ogni giorno e ogni voce vince la più recente. Dice quante ne ha cambiate.
Locale.unisci = async j => {
  const t0 = Date.parse(j?.creato), ogg = v => v && typeof v === 'object' && !Array.isArray(v);
  if (j?.app !== 'diario' || !ogg(j.dati) || !t0) throw new Error('Questo file non è una copia del Diario.');
  const buona = k => /^((d|c)-\d{4}-\d\d-\d\d|profile|favs|foods|mirror|jar|[a-z]\w{0,30})$/.test(k), ho = new Map((await con('doc', 'readonly', s => s.getAll())).map(x => [x.k, x]));
  const nuovi = [...Object.entries(j.dati).filter(([k, v]) => buona(k) && ogg(v)).map(([k, v]) => ({k: `diario/${k}`, v, t: j.ore?.[k] || t0})),
    ...(Array.isArray(j.allenamento) ? j.allenamento : []).filter(v => ogg(v) && typeof v.id === 'string' && typeof v.m === 'number').map(v => ({k: `voci/${v.id}`, v, t: v.m}))]
    .filter(x => { const y = ho.get(x.k); return !y || x.t > (x.k.startsWith('voci/') ? y.v.m : y.t); });
  for (const x of Array.isArray(j.foto) ? j.foto : []) if (typeof x.id === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(x.b)) { const [testa, corpo] = x.b.split(','), b = new Blob([Uint8Array.from(atob(corpo), c => c.charCodeAt(0))], {type: testa.slice(5, -7)}); await con('foto', 'readwrite', s => { s.put({id: x.id, b}); }); }
  await metti(nuovi); return nuovi.length;
};
}
