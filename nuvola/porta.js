// Nella pagina privata dentro Claude: prepara il collegamento che porta i dati nell'app che si apre da sola.
{
const APP = '__APP__', NOME = '__NOME__', CASA = `https://francescomarzicola-eng.github.io/palestra-m0/${APP}/porta.html#`;
const n = document.createElement('div'); n.id = 'porta-fuori';
n.style.cssText = 'position:sticky;top:0;z-index:9999;background:#ffdb1f;color:#121212;padding:calc(12px + env(safe-area-inset-top)) 16px 14px;font:500 16px/1.4 system-ui,sans-serif;display:grid;gap:10px;justify-items:center;text-align:center';
const t = document.createElement('span'), a = document.createElement('a'), c = document.createElement('button');
t.textContent = `${NOME} ora si apre da sola, senza Claude. Preparo i tuoi dati.`;
a.style.cssText = 'display:grid;place-items:center;min-height:48px;padding:0 22px;border-radius:12px;background:#121212;color:#fff;font-weight:700;text-decoration:none'; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = `Porta i dati e apri ${NOME}`; a.hidden = c.hidden = true; a.style.display = c.style.display = 'none';
c.type = 'button'; c.textContent = 'Non si apre? Copia il collegamento'; c.style.cssText += ';background:none;border:0;color:#121212;font:inherit;text-decoration:underline;min-height:44px';
c.onclick = async () => { try { await navigator.clipboard.writeText(a.href); c.textContent = 'Copiato: incollalo in Safari o Chrome'; } catch { c.textContent = 'Copia non riuscita: tieni premuto il pulsante nero'; } };
n.append(t, a, c); document.body.prepend(n);
const dati = {}, togliFoto = v => { v = JSON.parse(JSON.stringify(v)); const giu = o => { if (!o || typeof o !== 'object') return; delete o.img; delete o.imgs; delete o.pics; Object.values(o).forEach(giu); }; giu(v); return v; };
const servono = APP === 'diario' ? ['diario', 'voci'] : ['voci']; let giro = 0;
async function prepara() {
  if (!servono.every(x => dati[x])) return; const mio = ++giro, creato = new Date().toISOString(), voci = dati.voci.map(d => d.data());
  const j = APP === 'diario' ? {app: APP, creato, dati: Object.fromEntries(dati.diario.map(d => [d.id, togliFoto(d.data())])), allenamento: voci} : {app: APP, creato, voci};
  const b = new Uint8Array(await new Response(new Blob([JSON.stringify(j)]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
  if (mio !== giro) return; let s = ''; for (const x of b) s += String.fromCharCode(x);
  a.href = CASA + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); a.hidden = c.hidden = false; a.style.display = 'grid'; c.style.display = '';
  t.textContent = `${NOME} ora si apre da sola, senza Claude. Premi una volta su ogni dispositivo.${APP === 'diario' ? ' Le foto restano qui.' : ''}`;
}
const guasto = () => { t.textContent = 'Non riesco a preparare i dati per la nuova app: chiudi e riapri la pagina.'; };
claude.use('db').then(db => { if (!db) return n.remove(); for (const x of servono) db.collection(x).onSnapshot(s => { if (s.metadata.fromCache) return; dati[x] = [...s.docs]; prepara().catch(guasto); }, guasto); }, guasto);
}
