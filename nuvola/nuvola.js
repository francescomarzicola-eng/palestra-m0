// Versione di C.apri per le app dentro Claude: i dati stanno nel database privato della pagina, uguali su ogni dispositivo.
// Offre le stesse funzioni di comune.js. Una voce per documento, nella raccolta "voci".
{
C.apri = ({nome, app, valida}) => {
  let voci = new Map(), ascolta = () => {}, db = null, rimandato = false, pronte = false;
  const attesa = new Map(), inCorso = new Set(); // scritture non ancora confermate, una alla volta per voce
  const buona = v => Boolean(v && typeof v.id === 'string' && typeof v.m === 'number' && (v.via === true || valida(v)));
  // Non ridisegna mentre scrivi o hai una finestra aperta: lo fa appena finisci.
  const occupato = () => document.querySelector('dialog[open]') || document.activeElement?.matches('input,textarea,select');
  const avvisa = () => { if (!pronte) return; if (occupato()) rimandato = true; else { rimandato = false; ascolta(); } };
  const riprova = () => setTimeout(() => { if (rimandato) avvisa(); }, 300);
  document.addEventListener('focusout', riprova); document.addEventListener('close', riprova, true);

  async function scrivi(id) {
    if (inCorso.has(id)) return; inCorso.add(id);
    for (let giro = 0; attesa.has(id);) {
      const v = attesa.get(id);
      try { await db.doc(`voci/${id}`).set(v); if (attesa.get(id) === v) attesa.delete(id); giro = 0; if (!D.salvataggio && !attesa.size) { D.salvataggio = true; avvisa(); } }
      catch { if (D.salvataggio) { D.salvataggio = false; avvisa(); } await new Promise(r => setTimeout(r, Math.min(30, 2 ** ++giro) * 1000)); }
    }
    inCorso.delete(id);
  }
  function arriva(s) {
    let cambia = D.vecchi !== s.metadata.fromCache; D.vecchi = s.metadata.fromCache; D.scartate = 0;
    const qui = new Set();
    for (const x of s.docs) {
      const v = x.data(); if (!buona(v)) { D.scartate++; continue; }
      qui.add(v.id); const mia = voci.get(v.id);
      if (!mia || v.m > mia.m) { voci.set(v.id, structuredClone(v)); cambia = true; }
    }
    if (!D.vecchi) for (const id of voci.keys()) if (!qui.has(id) && !attesa.has(id)) { voci.delete(id); cambia = true; }
    return cambia;
  }
  const D = {
    salvataggio: true, scartate: 0, vecchi: false,
    quandoCambia: f => { ascolta = f; },
    tutte: tipo => [...voci.values()].filter(v => !v.via && v.tipo === tipo),
    uno: id => { const v = voci.get(id); return v && !v.via ? v : null; },
    metti: v => D.mettiTutte([v])[0],
    mettiTutte: l => {
      l = l.map(v => JSON.parse(JSON.stringify({...v, id: v.id || `${v.tipo}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`, m: Math.max(Date.now(), (voci.get(v.id)?.m || 0) + 1)})));
      if (!l.every(buona)) throw new Error('Dati non validi');
      for (const v of l) { voci.set(v.id, v); attesa.set(v.id, v); scrivi(v.id); }
      ascolta(); return l;
    },
    togli: id => { const v = voci.get(id); D.metti({id, tipo: v.tipo, via: true}); return () => { const {m, ...prima} = v; D.metti(prima); }; }
  };
  D.pronto = new Promise(ok => {
    const vista = document.querySelector('#vista'), dice = t => { if (!pronte) vista.replaceChildren(C.el('p', {class: 'attesa', role: 'status'}, t)); };
    const parti = () => { if (!pronte) { pronte = true; ok(); } };
    let ultima = null; dice('Prendo i tuoi dati.');
    const lento = setTimeout(() => { if (ultima?.docs.length) { arriva(ultima); parti(); } else dice('Non riesco a leggere i dati. Controlla la rete: appena torna, parto da solo.'); }, 10000);
    claude.use('db').then(x => {
      if (!x) { clearTimeout(lento); return dice('Apri questa pagina con il tuo account Claude: i dati sono lì.'); }
      db = x;
      db.collection('voci').onSnapshot(s => {
        ultima = s; if (!pronte && s.metadata.fromCache) return; // una copia vecchia si mostra solo se la rete non risponde
        clearTimeout(lento); if (arriva(s) && pronte) avvisa(); parti();
      }, () => { clearTimeout(lento); if (pronte) { D.salvataggio = false; avvisa(); } else dice('Non riesco a leggere i dati. Chiudi e riapri la pagina.'); });
    }, () => dice('Non riesco a leggere i dati. Chiudi e riapri la pagina.'));
  });

  D.condividi = async (testo, file, tipo = 'application/json') => {
    const s = await claude.use('downloads'); if (!s) throw new Error('non disponibile');
    try { await s.save({filename: file, data: new Blob([testo], {type: tipo})}); return true; } catch (e) { if (/declin|cancel|abort|denied/i.test(`${e?.code} ${e?.name}`)) return false; throw e; }
  };
  D.salvaCopia = async () => {
    try { if (await D.condividi(JSON.stringify({app, creato: new Date().toISOString(), voci: [...voci.values()]}), `${nome}-${C.giorno()}.json`)) C.avviso('Copia pronta.'); }
    catch { C.avviso('Non sono riuscito a creare la copia.'); }
  };
  D.paginaCopie = () => C.el('section', {class: 'copie'}, C.el('h2', {}, 'I tuoi dati'), C.el('p', {}, 'Li vedi solo tu, con il tuo account Claude, e sono gli stessi su telefono e computer. Si salvano da soli.'),
    C.el('div', {class: 'fila'}, C.el('button', {type: 'button', class: 'debole', onclick: D.salvaCopia}, 'Scarica una copia')));
  D.avvisi = () => [!D.salvataggio && C.el('p', {class: 'allarme', role: 'alert'}, 'Non sto salvando: controlla la rete e lascia aperta la pagina. Riprovo da solo.'),
    D.vecchi && C.el('p', {class: 'allarme'}, 'Senza rete: questi dati potrebbero non essere gli ultimi.'),
    D.scartate > 0 && C.el('p', {class: 'allarme'}, `${D.scartate} voci illeggibili non sono mostrate.`)];
  return D;
};
}
