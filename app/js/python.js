// Parla con il processo che esegue Python.
{
let w, n = 0, attese = new Map(), prontoOk;
P.pyStato = 'avvio'; // avvio | pronto | guasto
function accendi() {
  P.pyStato = 'avvio'; P.mostraStato?.();
  P.pyPronto = new Promise((ok, no) => { prontoOk = {ok, no}; });
  P.pyPronto.catch(() => {});
  try { w = new Worker('js/lavoratore.js', {type: 'module'}); }
  catch (e) { P.pyStato = 'guasto'; prontoOk.no(e); P.mostraStato?.(); return; }
  w.onmessage = ({data}) => {
    if (data.pronto) { P.pyStato = 'pronto'; prontoOk.ok(); P.mostraStato?.(); return; }
    if (data.n === undefined) { P.pyStato = 'guasto'; prontoOk.no(new Error(data.guasto)); P.mostraStato?.(); return; }
    const a = attese.get(data.n); if (!a) return;
    attese.delete(data.n); clearTimeout(a.h);
    data.guasto ? a.no(new Error(data.guasto)) : a.ok(data.v);
  };
  w.onerror = e => { P.pyStato = 'guasto'; prontoOk.no(new Error(e.message || 'avvio non riuscito')); P.mostraStato?.(); };
}
P.pyRiaccendi = accendi;
P.python = async (c, limite = 8000) => {
  if (P.pyStato === 'guasto') accendi();
  await P.pyPronto;
  if (/\bmie_funzioni\b/.test(c.src || '')) c.libreria = P.elenco('fn:').map(f => ({nome: f.nome, codice: f.v.codice}));
  return new Promise((ok, no) => {
    const id = ++n;
    const h = setTimeout(() => {
      w.terminate();
      const e = new Error('tempo'); e.tempo = true;
      for (const a of attese.values()) { clearTimeout(a.h); a.no(e); }
      attese.clear(); accendi();
    }, limite);
    attese.set(id, {ok, no, h}); w.postMessage({n: id, c});
  });
};
P.pyFerma = () => { w.terminate(); const e = new Error('fermato'); e.fermato = true; for (const a of attese.values()) { clearTimeout(a.h); a.no(e); } attese.clear(); accendi(); };
accendi();
}
