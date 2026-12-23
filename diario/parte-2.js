(()=>{
const vera=window.document,ospite=vera.getElementById('sbarra'),dentro=ospite.attachShadow({mode:'open'});dentro.append(vera.getElementById('sbarra-pezzi').content);const corpo=dentro.querySelector('.pezzo');
const document={body:corpo,get hidden(){return vera.hidden},get activeElement(){return dentro.activeElement||corpo},createElement:n=>vera.createElement(n),createElementNS:(a,n)=>vera.createElementNS(a,n),querySelector:q=>dentro.querySelector(q),querySelectorAll:q=>dentro.querySelectorAll(q),getElementById:i=>dentro.getElementById(i),
  addEventListener:(t,f,o)=>(['focusout','close'].includes(t)?dentro:vera).addEventListener(t,f,o)};
// Pezzi usati da Risparmi e Base: memoria sul telefono, copie di sicurezza, piccoli aiuti per l'interfaccia.
window.C = {};
{
C.el = (nome, attributi = {}, ...figli) => {
  const n = document.createElement(nome);
  for (const [k, v] of Object.entries(attributi)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (k === 'value' || k === 'checked') n[k] = v;
    else if (k === 'stile') for (const [p, x] of Object.entries(v)) n.style.setProperty(p, x);
    else n.setAttribute(k, v === true ? '' : v);
  }
  n.append(...figli.flat(9).filter(f => f != null && f !== false)); // il testo resta testo, mai HTML
  return n;
};
const due = n => String(n).padStart(2, '0');
C.giorno = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}`; };
C.data = g => { const [a, m, d] = g.split('-').map(Number); return new Date(a, m - 1, d); };
C.sposta = (g, n) => { const d = C.data(g); d.setDate(d.getDate() + n); return C.giorno(d); };
C.eGiorno = g => typeof g === 'string' && /^\d{4}-\d\d-\d\d$/.test(g) && C.giorno(C.data(g)) === g;
C.scrivi = (g, o) => { const s = C.data(g).toLocaleDateString('it-IT', o); return s[0].toUpperCase() + s.slice(1); };
C.quale = g => g === C.giorno() ? 'Oggi' : g === C.sposta(C.giorno(), -1) ? 'Ieri' : C.scrivi(g, {weekday: 'long', day: 'numeric', month: 'long'});
// "1.234,56" e "12.50" diventano numeri; quello che non è un numero diventa null
C.numero = s => {
  s = String(s).replace(/[€\s]/g, '');
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return /^\d+(\.\d*)?$|^\.\d+$/.test(s) ? Number(s) : null;
};

const impronta = async x => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(x))))].map(b => due(b.toString(16))).join('');

// Ogni voce è {id, tipo, m, ...}: m è l'ora dell'ultima modifica. Una voce tolta resta come segno {via: true},
// così un'importazione di una copia vecchia non la fa ricomparire.
C.apri = ({nome, app, valida, prima = []}) => {
  let voci = new Map(), ascolta = () => {};
  const base = new Promise((ok, no) => {
    const r = indexedDB.open(nome, 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('voci', {keyPath: 'id'}); r.result.createObjectStore('versioni', {keyPath: 't'}); };
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  });
  base.catch(() => {});
  const transazione = async (nomi, modo, f) => { const db = await base; return new Promise((ok, no) => {
    const t = db.transaction(nomi, modo); let v; const r = f(...nomi.map(n => t.objectStore(n)));
    if (r) r.onsuccess = () => { v = r.result; };
    t.oncomplete = () => ok(v); t.onerror = t.onabort = () => no(t.error); }); };
  const buona = v => Boolean(v && typeof v === 'object' && typeof v.id === 'string' && v.id && typeof v.m === 'number' && (v.via === true || valida(v)));
  const conta = l => l.filter(v => !v.via).length;
  const D = {
    salvataggio: true, scartate: 0,
    quandoCambia: f => { ascolta = f; },
    tutte: tipo => [...voci.values()].filter(v => !v.via && v.tipo === tipo),
    uno: id => { const v = voci.get(id); return v && !v.via ? v : null; },
    metti: v => D.mettiTutte([v])[0],
    mettiTutte: l => {
      l = l.map(v => ({...v, id: v.id || `${v.tipo}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`, m: Date.now()}));
      if (!l.every(buona)) throw new Error('Dati non validi');
      l.forEach(v => voci.set(v.id, v));
      transazione(['voci'], 'readwrite', s => { l.forEach(v => s.put(v)); }).then(() => { D.salvataggio = true; }, () => { D.salvataggio = false; ascolta(); });
      ascolta(); return l;
    },
    togli: id => { const v = voci.get(id); D.metti({id, tipo: v.tipo, via: true}); return () => { const {m, ...prima} = v; D.metti(prima); }; },
    creaVersione: async motivo => {
      const l = [...voci.values()]; if (!l.length) return;
      await transazione(['versioni'], 'readwrite', s => { s.put({t: Date.now(), motivo, voci: l}); });
      const k = await transazione(['versioni'], 'readonly', s => s.getAllKeys());
      await transazione(['versioni'], 'readwrite', s => { k.slice(0, -10).forEach(x => s.delete(x)); });
    },
    versioni: async () => (await transazione(['versioni'], 'readonly', s => s.getAll())).reverse(),
    ripristina: async t => {
      const v = await transazione(['versioni'], 'readonly', s => s.get(t));
      if (!v?.voci.every(buona)) throw new Error('Questa copia è danneggiata: non la uso.');
      await D.creaVersione('prima di un ripristino');
      await transazione(['voci'], 'readwrite', s => { s.clear(); v.voci.forEach(x => s.put(x)); });
      voci = new Map(v.voci.map(x => [x.id, x])); ascolta();
    },
    esporta: async () => { const l = [...voci.values()]; return JSON.stringify({app, creato: new Date().toISOString(), impronta: await impronta(l), voci: l}); },
    // Legge un file senza toccare niente e dice che cosa cambierebbe.
    leggiCopia: async testo => {
      let j; try { j = JSON.parse(testo); } catch { throw new Error(`Questo file non è una copia di ${app}, oppure è incompleto.`); }
      if (![app, ...prima].includes(j?.app) || !Array.isArray(j.voci)) throw new Error(`Questo file non è una copia di ${app}.`);
      if (await impronta(j.voci) !== j.impronta) throw new Error('Il file è stato modificato o danneggiato: non lo carico.');
      if (!j.voci.every(buona)) throw new Error('Il file contiene dati che non riconosco: non lo carico.');
      return j.voci;
    },
    nuoveIn: l => conta(l.filter(v => !(voci.get(v.id)?.m >= v.m))),
    unisci: async l => {
      const n = l.filter(v => !(voci.get(v.id)?.m >= v.m)); // vince la modifica più recente
      await D.creaVersione('prima di un\'importazione');
      await transazione(['voci'], 'readwrite', s => { n.forEach(v => s.put(v)); });
      n.forEach(v => voci.set(v.id, v)); ascolta(); return conta(n);
    },
    rileggi: async () => {
      const l = await transazione(['voci'], 'readonly', s => s.getAll()), b = l.filter(buona);
      D.scartate = l.length - b.length; voci = new Map(b.map(v => [v.id, v]));
    }
  };
  D.pronto = (async () => {
    try {
      await D.rileggi();
      const k = await transazione(['versioni'], 'readonly', s => s.getAllKeys());
      if (C.giorno(k.at(-1) || 0) !== C.giorno()) await D.creaVersione('automatica');
      navigator.storage?.persist?.();
    } catch { D.salvataggio = false; }
  })();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !document.querySelector('dialog[open]')) D.rileggi().then(() => ascolta(), () => {}); });

  D.condividi = async (testo, file, tipo = 'application/json') => {
    const f = new File([testo], file, {type: tipo});
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({files: [f]})) { try { await navigator.share({files: [f]}); } catch (e) { if (e.name === 'AbortError') return false; throw e; } }
    else { const a = C.el('a', {href: URL.createObjectURL(f), download: file}); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); }
    return true;
  };
  const chiave = `${nome}-copia`, ultima = () => { try { return Number(localStorage[chiave]) || 0; } catch { return 0; } };
  const inizio = () => { try { return Number(localStorage[`${nome}-inizio`] ||= Date.now()); } catch { return Date.now(); } };
  D.salvaCopia = async () => {
    try { if (await D.condividi(await D.esporta(), `${nome}-${C.giorno()}.json`)) { try { localStorage[chiave] = Date.now(); } catch {} C.avviso('Copia pronta.'); ascolta(); } }
    catch { C.avviso('Non sono riuscito a creare la copia.'); }
  };
  D.copiaVecchia = () => conta([...voci.values()]) > 5 && Date.now() - Math.max(ultima(), inizio()) > 7 * 864e5;
  D.scegliFile = letto => {
    const i = C.el('input', {type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => {
      const f = i.files[0]; i.remove(); if (!f) return;
      try { await letto(await f.text()); } catch (e) { C.finestra('File non caricato', C.el('p', {}, e.message)); }
    }});
    document.body.append(i); i.click();
  };
  D.carica = () => D.scegliFile(async t => D.chiediUnione(await D.leggiCopia(t)));
  D.chiediUnione = l => {
    const n = D.nuoveIn(l);
    if (!n) return C.avviso('Nel file non c\'è niente di nuovo.');
    const d = C.finestra('Carica i dati', C.el('p', {}, `Il file aggiunge o aggiorna ${n} ${n === 1 ? 'voce' : 'voci'}. Quello che hai già resta.`),
      C.el('button', {type: 'button', class: 'forte', onclick: async () => { try { await D.unisci(l); d.close(); C.avviso('Dati caricati.'); } catch { C.avviso('Non riesco a salvare i dati.'); } }}, 'Carica'));
  };
  D.paginaCopie = () => {
    const lista = C.el('ul', {class: 'elenco'});
    D.versioni().then(l => lista.replaceChildren(...(l.length ? l.map(v => C.el('li', {}, C.el('span', {}, new Date(v.t).toLocaleString('it-IT', {day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'}), C.el('small', {}, `${v.motivo}, ${conta(v.voci)} voci`)),
      C.el('button', {type: 'button', onclick: async () => { try { await D.ripristina(v.t); C.avviso('Ripristinata. La situazione di prima è fra le copie.'); } catch (e) { C.avviso(e.message); } }}, 'Ripristina'))) : [C.el('li', {}, 'Ancora nessuna: la prima si crea da sola domani.')])), () => {});
    const u = ultima();
    return C.el('section', {class: 'copie'}, C.el('h2', {}, 'I tuoi dati'),
      C.el('p', {}, `Stanno solo su questo dispositivo. ${u ? `Ultima copia salvata: ${C.quale(C.giorno(u)).toLowerCase()}.` : 'Non hai ancora salvato una copia.'}`),
      C.el('div', {class: 'fila'}, C.el('button', {type: 'button', class: 'forte', onclick: D.salvaCopia}, 'Salva una copia'), C.el('button', {type: 'button', class: 'debole', onclick: D.carica}, 'Rimetti una copia')),
      C.el('details', {}, C.el('summary', {}, 'Copie automatiche'), C.el('p', {}, 'Una al giorno, le ultime dieci. Servono se cancelli qualcosa per sbaglio.'), lista));
  };
  D.avvisi = () => [!D.salvataggio && C.el('p', {class: 'allarme', role: 'alert'}, 'Non riesco a salvare su questo dispositivo: lo spazio potrebbe essere finito. Salva una copia prima di chiudere.'),
    D.scartate > 0 && C.el('p', {class: 'allarme'}, `${D.scartate} voci illeggibili non sono mostrate.`),
    D.copiaVecchia() && C.el('p', {class: 'promemoria'}, 'Più di una settimana senza una copia dei dati.', C.el('button', {type: 'button', onclick: D.salvaCopia}, 'Salva una copia'))];
  return D;
};

let orologio;
C.avviso = (testo, annulla) => {
  document.querySelector('.avvisino')?.remove(); clearTimeout(orologio);
  const n = C.el('div', {class: 'avvisino', role: 'status'}, C.el('span', {}, testo), annulla && C.el('button', {type: 'button', onclick: () => { annulla(); n.remove(); }}, 'Annulla'));
  (document.querySelector('dialog[open]') || document.body).append(n); orologio = setTimeout(() => n.remove(), annulla ? 7000 : 3000);
};
C.finestra = (titolo, ...dentro) => {
  const d = C.el('dialog', {'aria-label': titolo, onclose: () => d.remove(), onclick: e => { if (e.target === d) d.close(); }},
    C.el('div', {class: 'testa'}, C.el('h2', {}, titolo), C.el('button', {type: 'button', 'aria-label': 'Chiudi', onclick: () => d.close()}, C.icona('M6 6l12 12M18 6L6 18'))), C.el('div', {class: 'corpo'}, ...dentro));
  document.body.append(d); d.showModal(); return d;
};
C.icona = d => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS(s.namespaceURI, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); s.append(p); return s; };
C.svg = (nome, attributi = {}, ...figli) => { const n = document.createElementNS('http://www.w3.org/2000/svg', nome); for (const [k, v] of Object.entries(attributi)) n.setAttribute(k, v); n.append(...figli); return n; };
}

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
    const lento = setTimeout(() => { if (ultima?.docs.length) { arriva(ultima); parti(); } else dice('Non riesco a leggere i dati: chiudi e riapri.'); }, 10000);
    claude.use('db').then(x => {
      if (!x) { clearTimeout(lento); return dice('La memoria del dispositivo non risponde: chiudi e riapri.'); }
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
  D.paginaCopie = () => C.el('section', {class: 'copie'}, C.el('h2', {}, 'I tuoi dati'), C.el('p', {}, 'Stanno solo su questo dispositivo. La copia completa si fa dal Profilo.'),
    C.el('div', {class: 'fila'}, C.el('button', {type: 'button', class: 'debole', onclick: D.salvaCopia}, 'Scarica una copia')));
  D.avvisi = () => [!D.salvataggio && C.el('p', {class: 'allarme', role: 'alert'}, 'Non sto salvando: lo spazio potrebbe essere finito. Riprovo da solo.'),
    D.vecchi && C.el('p', {class: 'allarme'}, 'Senza rete: questi dati potrebbero non essere gli ultimi.'),
    D.scartate > 0 && C.el('p', {class: 'allarme'}, `${D.scartate} voci illeggibili non sono mostrate.`)];
  return D;
};
}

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

// Regole generali, variante per variante, e frasi. Nessuna scheda qui: si incolla nell'app e resta sul telefono.
{
B.LIVELLI = [['Frog stand a braccia tese', 'Ginocchia sui tricipiti, poi distendi le braccia e porti il peso avanti.'], ['Tuck con elastico verde', 'Elastico appeso alla sbarra, sotto le anche.'], ['Tuck con elastici intermedi', 'Un elastico alla volta, dal più spesso al più sottile.'], ['Tuck con elastico rosso', 'L\'ultimo aiuto prima della versione libera.'], ['Tuck planche', 'Anche all\'altezza delle spalle, braccia bloccate.'], ['Advanced tuck planche', 'Schiena piatta, ginocchia lontane dal petto.'], ['Straddle, poi full planche', 'Obiettivo a lungo termine.']];
B.REGOLE = [['Skill sempre per prima.', 'Tuck planche e planche lean a inizio seduta. Se sei stanco fai la variante facile, non la salti.'], ['Tenuta storta, serie finita.', 'Gomiti piegati o bacino che cade: chiudi lì. Meglio 6 s puliti che 12 storti.'], ['Mai planche a polsi freddi.', 'Il riscaldamento non si salta. Nemmeno di fretta.'], ['Peso sotto controllo.', 'Massimo mezzo chilo in più al mese. Pesati una volta a settimana.'], ['Una progressione alla volta.', 'Carico, ripetizioni o variante. Mai tutto nella stessa settimana.'], ['Scarico ogni quinta settimana.', 'Anche se ti senti bene. I tendini si mettono in pari.'], ['Cadute dalla handstand.', 'Cinque ogni mattina, all\'inizio.'], ['Il dolore a un\'articolazione non è fatica.', 'Il bruciore è normale. Una fitta no: ti fermi.'], ['Le ripetizioni parziali non contano.', 'Se non le chiudi, togli peso finché sono complete.'], ['Filmati ogni settimana.', 'Di lato: planche lean, tuck, handstand. Il video non mente.']];
B.FRASI = ['Non ti serve la voglia. Ti serve iniziare.', 'La sbarra non ha mai ascoltato una scusa.', 'Sei stanco? Bene. Adesso comincia.', 'Hai trovato il tempo per il telefono. Trovalo per questo.', 'Nessuno farà le tue trazioni al posto tuo.', 'Domani è la parola preferita di chi molla.', 'La planche se ne frega di come ti senti.', 'Volevi essere forte. Dimostralo quando non ti va.', 'La motivazione è per i principianti. Tu hai una scheda.', 'Mezza ripetizione vale zero. Come mezza promessa.', 'Quando vuoi mollare sei appena all\'inizio.', 'Il muro è lì. La sbarra pure. Manchi tu.', 'Smettila di prepararti. Fallo.', 'Fai schifo oggi? Allenati facendo schifo. Conta lo stesso.', 'Le mani fanno male a chi le usa.', 'Un giorno saltato è un errore. Due sono una scelta.', 'Meno teatro, più serie.', 'Ti lamenti da quando sei entrato. Scaldati i polsi.', 'Il divano non ti ha mai reso forte.', 'Scrivi i numeri veri. Mentire a un\'app è da disperati.', 'La serie che non vuoi fare è l\'unica che conta.'];
B.FINITO = ['Fatto. Non aspettarti un applauso.', 'Era il minimo. Domani si rifà.', 'Finito. Vedi che le scuse erano solo scuse?', 'Bene. Adesso mangia, dormi e torna.', 'Una in più di chi è rimasto sul divano.'];
}

{
const {el, svg} = C, D = C.apri({nome: 'base', app: 'Sbarra', prima: ['Base'], valida: B.valida}), nav = document.querySelector('#nav'), vista = document.querySelector('#vista');
let pagina = 'oggi', g = C.giorno(), aperta = null, grafico = '';
// Salva senza ridisegnare: chi esce da un campo toccandone un altro non perde il tocco.
let fermo = false; const zitto = f => { fermo = true; try { f(); } finally { fermo = false; } };
const n0 = (x, d = 0) => x.toLocaleString('it-IT', {maximumFractionDigits: d, useGrouping: 'always'});
const bottone = (testo, classe, onclick, altro = {}) => el('button', {type: 'button', class: classe, onclick, ...altro}, testo);

// ---------- Le figure: tratti spessi, una posa per ogni tipo di allenamento ----------
const POSE = {
  planche: ['M60 200H240', 'M104 166H138M108 166V200M134 166V200', [[66, 84]], ['M98 96L172 92', 34], ['M172 92L126 116L176 130', 22], ['M98 94L120 162', 18]],
  verticale: ['M70 200H230', '', [[150, 160]], ['M150 128V72', 38], ['M144 70L146 8M157 70L154 8', 20], ['M136 126L126 194M164 126L174 194', 17]],
  trazione: ['', 'M50 26H250', [[150, 36]], ['M150 76V126', 40], ['M143 128L134 166L142 206M158 128L166 166L160 206', 20], ['M136 72L98 92L112 26M164 72L202 92L188 26', 17]],
  gambe: ['M50 200H250', 'M196 154H248M206 154V200M240 154V200', [[116, 34]], ['M120 66L132 116', 36], ['M130 120L86 138L92 192M134 120L172 172L216 146', 22], ['M118 66L106 96L118 124', 16]],
  riposo: ['M30 200H270', '', [[58, 172]], ['M92 180H156', 34], ['M160 182L196 132L220 192', 22], ['M90 172L62 148L42 176', 15]]
};
function figura(posa) {
  const [terra, attrezzo, [[x, y]], ...arti] = POSE[posa] || POSE.riposo;
  return svg('svg', {viewBox: '20 0 260 210', class: 'figura', 'aria-hidden': 'true'}, svg('ellipse', {cx: 150, cy: 201, rx: 92, ry: 5, class: 'ombra'}), svg('path', {d: terra || 'M0 0', class: 'terra'}), svg('path', {d: attrezzo || 'M0 0', class: 'attrezzo'}),
    svg('path', {d: arti[2][0], class: 'pelle', 'stroke-width': arti[2][1]}), svg('path', {d: arti[1][0], class: 'calzoni', 'stroke-width': arti[1][1]}), svg('path', {d: arti[0][0], class: 'maglia', 'stroke-width': arti[0][1]}), svg('circle', {cx: x, cy: y, r: 18, class: 'testa-f'}));
}
const scegliGiorno = () => el('div', {class: 'giorni'}, bottone(C.icona('M15 5l-7 7 7 7'), '', () => { g = C.sposta(g, -1); mostra(); }, {'aria-label': 'Giorno prima'}), el('span', {}, C.quale(g)), bottone(C.icona('M9 5l7 7-7 7'), '', () => { g = C.sposta(g, 1); mostra(); }, {'aria-label': 'Giorno dopo', disabled: g >= C.giorno()}));

const frase = x => B.FRASI[Math.round(C.data(x) / 864e5) % B.FRASI.length];

// Quando Sbarra sta nella stessa app del diario del cibo, window.Ponte racconta che cosa hai mangiato.
const piatto = () => { const c = window.Ponte?.cibo(g); return c && [bottone([el('span', {}, el('b', {}, c.titolo), el('small', {}, c.conto)), C.icona('M9 5l7 7-7 7')], 'banda piatto', () => Ponte.apriCibo(g)), ...c.avvisi.map(t => el('p', {class: 'banda'}, t))]; };
// ---------- Oggi ----------
const stato = (s, sed) => { const a = B.avanti(sed, s); return a.finita ? 'Fatto' : a.n ? `${a.n} serie su ${a.tot}` : `${s.esercizi.length} esercizi`; };
function incolla(primo) {
  const t = el('textarea', {id: 'incolla', rows: 6, 'aria-label': 'Testo della scheda', placeholder: '# Lunedì sera: Spinta (planche)\nDips | 4x6-8 | 120 | Discesa controllata'}), no = el('p', {class: 'dritta', role: 'alert', hidden: true});
  return el('form', {class: 'modulo', onsubmit: ev => { ev.preventDefault(); let l; try { l = B.leggiScheda(t.value); } catch (x) { no.textContent = x.message; no.hidden = false; return; }
    const id = new Set(l.map(s => s.id)), prima = B.tutte(D); D.mettiTutte([...prima.filter(s => !id.has(s.id)).map(s => ({...s, tolta: true})), ...l]); g = C.giorno(); vai('oggi');
    C.avviso(`${l.length} allenamenti a settimana. Niente scuse.`, primo ? null : () => { const vecchi = new Set(prima.map(s => s.id)); D.mettiTutte([...prima, ...l.filter(s => !vecchi.has(s.id)).map(s => ({...s, tolta: true}))]); }); }}, t, no, el('button', {class: primo ? 'nero' : 'forte'}, primo ? 'È questa. Si parte.' : 'Sostituisci la scheda'));
}
function paginaOggi() {
  if (!B.tutte(D).length) return [el('header', {class: 'campo'}, el('div', {class: 'quadro'}, figura('planche'), el('div', {}, el('h1', {}, 'Dov\'è la scheda?'), el('p', {class: 'frase'}, 'Senza non vai da nessuna parte. Incollala qui, una volta sola.'), incolla(true))))];
  const oggi = C.giorno(), schede = B.schede(D, g), manca = schede.filter(s => !B.avanti(B.seduta(D, g, s), s).finita), ora = g === oggi && new Date().getHours() >= 14, prossima = (ora && manca.find(s => s.momento === 'Sera')) || manca[0] || schede.at(-1);
  const ieri = C.sposta(oggi, -1), primo = B.primo(D), conto = g === oggi && primo && primo <= ieri ? B.iniziate(D, ieri) : null, fila = B.striscia(D, oggi), sett = B.settimana(D, g), finito = schede.length > 0 && !manca.length, dopo = schede.length ? null : [1, 2, 3, 4].map(i => C.sposta(g, i)).find(x => B.schede(D, x).length);
  return [el('header', {class: 'campo'}, scegliGiorno(), el('div', {class: 'quadro'}, figura(prossima?.posa || 'riposo'), el('div', {}, el('h1', {}, prossima ? prossima.nome : 'Riposo'),
      el('p', {class: 'frase'}, finito ? B.FINITO[Math.round(C.data(g) / 864e5) % B.FINITO.length] : schede.length ? frase(g) : `Riposare è in programma. Mollare no.${dopo ? ` Si riparte ${C.scrivi(dopo, {weekday: 'long'}).toLowerCase()}.` : ''}`),
      el('div', {class: 'sedute'}, schede.map(s => { const a = B.avanti(B.seduta(D, g, s), s); return bottone([el('span', {}, el('b', {}, s.momento), el('small', {}, s === prossima ? stato(s, B.seduta(D, g, s)) : `${s.nome}, ${stato(s, B.seduta(D, g, s)).toLowerCase()}`)), el('em', {}, a.finita ? 'Fatto' : a.n ? 'Riprendi' : 'Inizia')], a.finita ? 'finita' : '', () => apri(s)); }))))),
    ...(piatto() || []),
    sett === 5 && el('p', {class: 'banda'}, 'Settimana di scarico: serie già ridotte. Non fare l\'eroe.'),
    conto?.saltate.length > 0 && el('p', {class: 'banda'}, conto.n ? `Ieri hai saltato ${conto.saltate[0].nome}. Se avevi un motivo, bene. Se avevi una scusa, no.` : 'Ieri zero. Niente recuperi doppi: oggi fai quello di oggi. Tutto.'),
    el('dl', {class: 'numeri'}, el('div', {}, el('dt', {}, 'Giorni di fila'), el('dd', {}, String(fila))), el('div', {}, el('dt', {}, 'Settimana'), el('dd', {}, `${sett}/5`)), el('div', {}, el('dt', {}, 'Allenamenti'), el('dd', {}, String(D.tutte('seduta').filter(x => Object.values(x.fatti).some(f => f.serie.some(y => y != null))).length)))),
    prossima && el('div', {class: 'foglio'}, el('h2', {}, 'Cosa ti aspetta'), righe(prossima))];
}
const righe = s => el('ul', {class: 'elenco'}, s.esercizi.map(e => el('li', {}, el('span', {}, e.nome, e.carico === 'giacca' && el('i', {class: 'zav'}, 'zav.')), el('b', {class: 'dosi'}, minuti(e) ? e.quanto : `${e.serie} × ${e.quanto}`))));
const minuti = e => e.serie === 1 && / min\b/.test(e.quanto);

// ---------- Allenamento in corso ----------
let recupero = null, tenuta = null, schermo = null, audio = null;
function suona() { try { audio.resume(); for (const t of [0, .25, .5]) { const o = audio.createOscillator(), v = audio.createGain(); o.frequency.value = 880; o.connect(v).connect(audio.destination); v.gain.setValueAtTime(.4, audio.currentTime + t); v.gain.exponentialRampToValueAtTime(.001, audio.currentTime + t + .2); o.start(audio.currentTime + t); o.stop(audio.currentTime + t + .2); } } catch {} navigator.vibrate?.([200, 100, 200]); }
const tempo = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
setInterval(() => {
  const b = document.querySelector('#recupero'); if (b) { const s = recupero ? Math.ceil((recupero - Date.now()) / 1000) : 0; if (recupero && s <= 0) { recupero = null; suona(); } b.hidden = !recupero; if (recupero) b.querySelector('b').textContent = tempo(s); }
  if (tenuta) { const s = Math.floor((Date.now() - tenuta.da) / 1000); document.querySelectorAll('.tenendo').forEach(x => { x.textContent = `Ferma: ${s} s`; }); }
}, 200);
const sveglio = async () => { if (aperta && !document.hidden) try { schermo = await navigator.wakeLock?.request('screen'); } catch {} };
document.addEventListener('visibilitychange', sveglio);
function apri(s) { aperta = {id: s.id, g}; audio ||= new (window.AudioContext || window.webkitAudioContext || function () {})(); audio.resume?.(); sveglio(); mostra(); scrollTo(0, 0); }
function chiudi() { aperta = null; recupero = tenuta = null; schermo?.release?.(); schermo = null; mostra(); scrollTo(0, 0); }
const ordine = f => { const l = (f?.serie || []).filter(x => x != null); return l.length ? `${l.map(x => n0(x, 1)).join(', ')}${f.kg ? ` con ${n0(f.kg, 1)} kg` : ''}` : ''; };
function paginaSeduta() {
  const s = B.schede(D, aperta.g).find(x => x.id === aperta.id); if (!s) { aperta = null; return paginaOggi(); }
  const sed = B.seduta(D, aperta.g, s), a = B.avanti(sed, s);
  const segna = (e, i, v) => { const f = B.seduta(D, aperta.g, s), x = f.fatti[e.nome] || {serie: []}, l = Array.from({length: e.serie}, (_, k) => x.serie[k] ?? null); l[i] = v; if (v != null && e.rec) recupero = Date.now() + e.rec * 1000; D.metti({...f, fatti: {...f.fatti, [e.nome]: {...x, serie: l}}}); };
  return [el('header', {class: 'campo'}, el('div', {class: 'giorni'}, bottone(C.icona('M15 5l-7 7 7 7'), '', chiudi, {'aria-label': 'Torna a oggi'}), el('span', {}, `${s.momento}, ${C.quale(aperta.g).toLowerCase()}`), el('b', {class: 'conta'}, `${a.n}/${a.tot}`)), el('div', {class: 'quadro stretto'}, figura(s.posa), el('h1', {}, s.nome)), el('i', {class: 'barra'}, el('i', {stile: {width: `${a.tot ? a.n / a.tot * 100 : 0}%`}}))),
    el('div', {id: 'recupero', class: 'recupero', hidden: !recupero}, el('span', {}, 'Recupero'), el('b', {}, recupero ? tempo(Math.max(0, Math.ceil((recupero - Date.now()) / 1000))) : ''), bottone('+30 s', '', () => { recupero += 3e4; }), bottone('Basta', '', () => { recupero = null; })),
    el('div', {class: 'foglio'}, !a.finita && s.momento === 'Sera' && window.Ponte?.cibo(aperta.g).poco && el('p', {class: 'dritta'}, Ponte.cibo(aperta.g).poco), s.esercizi.map(e => {
      const f = sed.fatti[e.nome] || {serie: []}, prima = B.ultima(D, e.nome, aperta.g), dritta = B.consiglio(D, e, aperta.g), liv = e.nome === 'Tuck planche' && B.ciclo(D).livello, i = Array.from({length: e.serie}, (_, k) => f.serie[k] ?? null).indexOf(null), attiva = tenuta?.nome === e.nome;
      const suggerito = f.serie.filter(x => x != null).at(-1) ?? prima?.serie[Math.max(0, i)] ?? prima?.serie.at(-1) ?? (parseInt(e.quanto.match(/\d+/)?.[0]) || 1);
      const v = el('input', {inputmode: 'decimal', 'aria-label': `${e.sec ? 'Secondi' : 'Ripetizioni'} di ${e.nome}`, value: n0(suggerito, 1).replace(/\./g, '')}), piu = k => { v.value = Math.max(0, (C.numero(v.value) || 0) + k); };
      const kg = el('input', {inputmode: 'decimal', 'aria-label': `Carico di ${e.nome} in kg`, placeholder: prima?.kg ? n0(prima.kg, 1) : '0', value: f.kg ? n0(f.kg, 1) : '', onchange: () => { const x = kg.value.trim() ? C.numero(kg.value) : null; if (x > 1000 || kg.value.trim() && x == null) return C.avviso('Controlla il carico.'); const q = B.seduta(D, aperta.g, s); zitto(() => D.metti({...q, fatti: {...q.fatti, [e.nome]: {...(q.fatti[e.nome] || {serie: []}), kg: x}}})); }});
      return el('article', {class: i < 0 ? 'esercizio completo' : 'esercizio'}, el('h3', {}, e.nome), el('p', {class: 'dose'}, `${minuti(e) ? e.quanto : `${e.serie} × ${e.quanto}`}${e.rec ? `, recupero ${e.rec >= 120 ? `${n0(e.rec / 60, 1)} min` : `${e.rec} s`}` : ''}`), typeof liv === 'number' && el('p', {class: 'dose'}, `Variante: ${B.LIVELLI[liv][0]}`), e.nota && el('p', {class: 'tecnica'}, e.nota), prima && !minuti(e) && el('p', {class: 'prima'}, `L'ultima volta: ${ordine(prima)}`), dritta && el('p', {class: 'dritta'}, dritta),
        minuti(e) ? bottone(i < 0 ? 'Fatto' : 'Segna come fatto', i < 0 ? 'ok largo' : 'debole', () => segna(e, 0, i < 0 ? null : parseInt(e.quanto)), {'aria-pressed': String(i < 0)}) : [
        el('div', {class: 'serie'}, Array.from({length: e.serie}, (_, k) => f.serie[k] != null ? bottone(n0(f.serie[k], 1), 'ok', () => segna(e, k, null), {'aria-label': `Serie ${k + 1}: ${f.serie[k]}. Tocca per cancellare`}) : el('span', {class: k === i ? 'ora' : ''}, String(k + 1)))),
        i >= 0 && el('div', {class: 'comandi'}, bottone('−', 'tondo', () => piu(-1), {'aria-label': 'Meno uno'}), v, bottone('+', 'tondo', () => piu(1), {'aria-label': 'Più uno'}), bottone('Segna', 'forte', () => { const x = C.numero(v.value); if (x == null || x > 1e5) return C.avviso('Scrivi un numero.'); segna(e, i, x); })),
        i >= 0 && e.sec && bottone(attiva ? 'Ferma: 0 s' : 'Cronometra la tenuta', attiva ? 'debole tenendo' : 'debole', () => { if (attiva) { const x = Math.floor((Date.now() - tenuta.da) / 1000); tenuta = null; segna(e, i, x); } else { tenuta = {nome: e.nome, da: Date.now()}; recupero = null; mostra(true); } }),
        (e.carico || f.kg) && el('label', {class: 'carico'}, e.carico === 'giacca' ? 'Giacca (kg)' : 'Carico (kg)', kg)]);
    }), el('label', {}, 'Note', el('textarea', {id: 'nota-seduta', rows: 3, value: sed.nota || '', onchange: ev => zitto(() => D.metti({...B.seduta(D, aperta.g, s), nota: ev.target.value}))})), bottone(a.finita ? 'Finito' : 'Chiudi, resta salvato', 'forte', chiudi), !a.finita && bottone('Voglio mollare', 'debole', mollo))];
}

function mollo() {
  const d = C.finestra('Sei al 40%', el('p', {class: 'grosso'}, 'Il resto è nella testa. Fai la prossima serie, poi decidi.'), bottone('La faccio', 'forte', () => d.close()),
    bottone('Mi fa male un\'articolazione', 'debole', () => { d.close(); const x = C.finestra('Allora fermati', el('p', {class: 'grosso'}, 'Una fitta a un\'articolazione non è fatica. Chiudi qui, senza discussioni. Se torna, fatti vedere.'), bottone('Chiudo', 'forte', () => { x.close(); chiudi(); })); }), bottone('Mollo', 'togli', () => { d.close(); chiudi(); C.avviso('Le serie fatte restano segnate. Domani niente storie.'); }));
}

// ---------- Scheda e progressi ----------
const GIORNI = [1, 2, 3, 4, 5, 6, 0], nomeG = i => C.scrivi(`2024-01-0${i || 7}`, {weekday: 'long'});
function paginaScheda() {
  const schede = B.tutte(D), oggi = C.data(C.giorno()).getDay();
  return [el('header', {class: 'campo basso'}, el('h1', {}, 'La scheda'), el('p', {class: 'frase'}, 'Quello che c\'è scritto si fa.')),
    el('div', {class: 'foglio'}, GIORNI.map(i => { const x = schede.filter(s => s.giorno === i).sort((a, b) => a.momento < b.momento ? -1 : 1); return x.length > 0 && el('section', {class: 'gruppo'}, el('h2', {}, nomeG(i), i === oggi && el('i', {class: 'zav'}, 'oggi')), x.map(s => el('details', {}, el('summary', {}, el('span', {}, s.nome, el('small', {}, `${s.momento}, ${s.esercizi.length} esercizi`))), righe(s), bottone('Modifica', 'debole', () => modificaScheda(s))))); }), bottone('Nuovo allenamento', 'debole', () => modificaScheda()), el('details', {}, el('summary', {}, 'Incolla una scheda nuova'), incolla()))];
}
function paginaProgressi() {
  const nomi = [...new Set(D.tutte('seduta').flatMap(s => Object.keys(s.fatti)))].filter(x => B.storia(D, x).length).sort(), l = nomi.includes(grafico) ? grafico : nomi.includes('Tuck planche') ? 'Tuck planche' : nomi[0], st = l ? B.storia(D, l) : [], e = B.tutte(D).flatMap(s => s.esercizi).find(x => x.nome === l), unita = e?.sec ? 's' : e && minuti(e) ? 'min' : 'ripetizioni';
  const lun = B.lunedi(C.giorno()), sett = [-3, -2, -1, 0].map(k => Array.from({length: 7}, (_, i) => C.sposta(lun, k * 7 + i))), record = st.reduce((a, x) => !a || x[1] > a[1] ? x : a, null);
  return [el('header', {class: 'campo basso'}, el('h1', {}, window.Ponte ? 'I numeri' : 'Progressi'), window.Ponte ? el('p', {class: 'frase'}, 'Il calendario è in Progressi, insieme al cibo.') : [el('div', {class: 'mesetto'}, ['L', 'M', 'M', 'G', 'V', 'S', 'D'].map(x => el('span', {}, x)), sett.flat().map(x => { const {tot, n} = B.iniziate(D, x), dopo = x > C.giorno() || x < (B.primo(D) || C.giorno()); return bottone(String(Number(x.slice(8))), !tot ? 'riposo' : dopo ? 'dopo' : n === tot ? 'pieno' : n ? 'mezzo' : 'vuoto', () => { g = x; vai('oggi', true); }, {disabled: dopo, 'aria-label': `${C.quale(x)}: ${n} allenamenti su ${tot}`}); })), el('p', {class: 'frase'}, 'Pieno: tutto fatto. Mezzo: a metà. Vuoto: lo sai tu.')]),
    el('div', {class: 'foglio'}, l ? [el('h2', {}, 'I numeri non mentono'), el('select', {id: 'quale-es', 'aria-label': 'Esercizio', onchange: ev => { grafico = ev.target.value; mostra(true); }}, nomi.map(x => el('option', {value: x, selected: x === l}, x))), el('p', {class: 'grosso'}, `Record: ${n0(record[1], 1)} ${unita}`), linea(st, unita, `Serie migliore di ${l}`)] : [el('h2', {}, 'Ancora niente'), el('p', {}, 'Qui finiscono i tuoi numeri. Prima però devi farli.')])];
}
function paginaRegole() {
  const c = B.ciclo(D), sett = B.settimana(D, C.giorno());
  return [el('header', {class: 'campo basso'}, el('h1', {}, 'Le regole'), el('p', {class: 'frase'}, 'Dieci. Niente trattative.')), el('div', {class: 'foglio'}, el('ol', {class: 'regole'}, B.REGOLE.map(([t, x]) => el('li', {}, el('b', {}, t), el('span', {}, x)))),
    el('section', {}, el('h2', {}, 'Carichi'), el('p', {}, el('b', {}, 'Giacca zavorrata. '), 'Solo dove leggi "zav.". Otto ripetizioni pulite a corpo libero: metti la giacca e torni a 4-8. Massimo in tutte le serie per due sedute di fila: 1-2,5 kg in più.'), el('p', {}, el('b', {}, 'Manubri. '), 'Niente giacca. Massimo in tutte le serie: 1-2 kg in più. Le skill sempre senza carico. Quando tocca a te aumentare, te lo dico io durante l\'allenamento.')),
    el('section', {}, el('h2', {}, 'Dove sei con la planche'), el('p', {}, 'Scegli la variante che tieni pulita per 8-12 s.'), el('div', {class: 'livelli', role: 'group'}, B.LIVELLI.map(([t, x], i) => bottone([el('b', {}, String(i + 1)), el('span', {}, t, el('small', {}, x))], '', () => D.metti({...c, livello: i}), {'aria-pressed': String(c.livello === i)}))), el('p', {class: 'nulla'}, 'Gomiti bloccati, scapole in fuori, spalle lontane dalle orecchie, bacino in retroversione, mani ruotate verso l\'esterno.')),
    el('section', {}, el('h2', {}, 'Il ciclo'), el('p', {}, 'Quattro settimane si spinge, la quinta si scarica. Ora sei alla:'), el('div', {class: 'scambio'}, [1, 2, 3, 4, 5].map(k => bottone(String(k), '', () => D.metti({...c, da: C.sposta(B.lunedi(C.giorno()), -7 * (k - 1))}), {'aria-pressed': String(k === sett), 'aria-label': `Settimana ${k}`})))), !window.Ponte && D.paginaCopie())];
}
function modificaScheda(s) {
  const b = s ? {...structuredClone(B.tutte(D).find(x => x.id === s.id)), v: 2} : {tipo: 'scheda', v: 2, nome: '', giorno: C.data(g).getDay(), momento: 'Sera', posa: 'trazione', esercizi: []}, lista = el('div', {class: 'righe'});
  const scelta = (id, nome, voci, val, metti) => el('label', {}, nome, el('select', {id, onchange: ev => metti(ev.target.value)}, voci.map(([v, t]) => el('option', {value: v, selected: String(v) === String(val)}, t))));
  const disegna = () => lista.replaceChildren(...b.esercizi.map((e, i) => el('fieldset', {}, el('div', {class: 'testata'}, el('input', {'aria-label': 'Esercizio', placeholder: 'Esercizio', value: e.nome, oninput: ev => { e.nome = ev.target.value; }}), bottone(C.icona('M12 19V5M6 11l6-6 6 6'), '', () => { if (i) { b.esercizi.splice(i - 1, 0, ...b.esercizi.splice(i, 1)); disegna(); } }, {'aria-label': 'Sposta su', disabled: !i}), bottone(C.icona('M6 6l12 12M18 6L6 18'), '', () => { b.esercizi.splice(i, 1); disegna(); }, {'aria-label': `Togli ${e.nome}`})),
    el('div', {class: 'tre'}, el('label', {}, 'Serie', el('input', {inputmode: 'numeric', value: String(e.serie), oninput: ev => { e.serie = Number(ev.target.value); }})), el('label', {}, 'Quanto', el('input', {value: e.quanto, placeholder: '8-12', oninput: ev => { e.quanto = ev.target.value; }})), el('label', {}, 'Recupero (s)', el('input', {inputmode: 'numeric', value: String(e.rec || 0), oninput: ev => { e.rec = Number(ev.target.value); }}))),
    el('label', {class: 'spunta'}, el('input', {type: 'checkbox', checked: e.sec, onchange: ev => { e.sec = ev.target.checked; }}), 'Si misura in secondi'))));
  disegna();
  const d = C.finestra(s ? 'Modifica' : 'Nuovo allenamento', el('form', {class: 'modulo', onsubmit: ev => { ev.preventDefault(); b.nome = b.nome.trim(); b.esercizi.forEach(e => { e.nome = e.nome.trim(); }); const nomi = b.esercizi.map(e => e.nome);
      if (!b.nome || !nomi.length || nomi.includes('')) return C.avviso('Servono un nome e almeno un esercizio.'); if (new Set(nomi).size < nomi.length) return C.avviso('Due esercizi hanno lo stesso nome.');
      try { D.metti(b); d.close(); } catch { C.avviso('Controlla serie (da 1 a 20) e recupero.'); } }},
    el('label', {}, 'Nome', el('input', {id: 's-nome', value: b.nome, maxlength: 80, oninput: ev => { b.nome = ev.target.value; }})), el('div', {class: 'tre'}, scelta('s-giorno', 'Giorno', GIORNI.map(i => [i, nomeG(i)]), b.giorno, v => { b.giorno = Number(v); }), scelta('s-mom', 'Quando', [['Mattina', 'Mattina'], ['Sera', 'Sera']], b.momento, v => { b.momento = v; }), scelta('s-posa', 'Figura', B.POSE.map(x => [x, x]), b.posa, v => { b.posa = v; })),
    lista, bottone('Aggiungi esercizio', 'debole', () => { b.esercizi.push({nome: '', serie: 3, quanto: '8-12', rec: 90, nota: '', sec: false}); disegna(); lista.lastChild.querySelector('input').focus(); }), el('button', {class: 'forte'}, 'Salva'), s && bottone('Elimina', 'togli', () => { d.close(); D.metti({...b, tolta: true, ...(s && {nome: s.nome, esercizi: s.esercizi})}); C.avviso('Eliminata.', () => D.metti({...s, v: 2})); })));
}
// Una linea sola con i valori; toccando si legge il punto più vicino. meta: riga di arrivo facoltativa.
function linea(punti, unita, nome, meta, medie) {
  if (punti.length < 2) return el('p', {class: 'nulla'}, punti.length ? `Finora: ${n0(punti[0][1], 1)} ${unita}. Con la seconda volta parte il grafico.` : 'Ancora nessun dato.');
  const L = 340, H = 190, x0 = C.data(punti[0][0]), x1 = C.data(punti.at(-1)[0]), val = [...punti.map(p => p[1]), ...(meta ? [meta] : [])]; let giu = Math.min(...val), su = Math.max(...val); const m = (su - giu || 1) * .15; giu = Math.max(0, giu - m); su += m;
  const X = q => 40 + (C.data(q) - x0) / (x1 - x0 || 1) * (L - 52), Y = v => H - 26 - (v - giu) / (su - giu) * (H - 44), traccia = l => l.map(([q, v], i) => `${i ? 'L' : 'M'}${X(q).toFixed(1)} ${Y(v).toFixed(1)}`).join(''), testo = (x, y, t, a = 'start') => Object.assign(svg('text', {x, y, 'text-anchor': a}), {textContent: t});
  const detto = el('p', {class: 'letto', role: 'status'}), segno = svg('circle', {r: 6, class: 'segno'}), asta = svg('path', {class: 'asta'}), l = medie || punti;
  const mira = i => { const [q, v] = l[i]; segno.setAttribute('cx', X(q)); segno.setAttribute('cy', Y(v)); asta.setAttribute('d', `M${X(q)} 14V${H - 26}`); detto.textContent = `${C.scrivi(q, {day: 'numeric', month: 'long'})}: ${n0(v, 1)} ${unita}${medie ? ` di media, ${n0(punti[i][1], 1)} quel giorno` : ''}`; };
  const vicino = ev => { const r = s.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * L; mira(l.reduce((a, p, i) => Math.abs(X(p[0]) - x) < Math.abs(X(l[a][0]) - x) ? i : a, 0)); };
  const s = svg('svg', {viewBox: `0 0 ${L} ${H}`, class: 'linea', role: 'img', 'aria-label': nome}, ...[giu + m, su - m].map(v => svg('path', {class: 'griglia-l', d: `M40 ${Y(v)}H${L - 12}`})), testo(34, Y(giu + m) + 4, n0(giu + m, 1), 'end'), testo(34, Y(su - m) + 4, n0(su - m, 1), 'end'), testo(40, H - 6, C.scrivi(punti[0][0], {day: 'numeric', month: 'short'})), testo(L - 12, H - 6, C.scrivi(punti.at(-1)[0], {day: 'numeric', month: 'short'}), 'end'),
    ...(meta ? [svg('path', {class: 'meta', d: `M40 ${Y(meta)}H${L - 12}`}), testo(L - 12, Y(meta) - 5, 'obiettivo', 'end')] : []), ...(medie ? punti.map(p => svg('circle', {class: 'pesata', r: 2.5, cx: X(p[0]), cy: Y(p[1])})) : []), svg('path', {class: 'tratto', d: traccia(l)}), asta, segno);
  s.addEventListener('pointerdown', vicino); s.addEventListener('pointermove', vicino); mira(l.length - 1);
  return el('div', {class: 'figurina'}, detto, s, el('details', {}, el('summary', {}, 'I numeri in tabella'), el('ul', {class: 'elenco'}, punti.slice().reverse().slice(0, 60).map(([q, v]) => el('li', {}, C.scrivi(q, {day: 'numeric', month: 'long', year: 'numeric'}), el('b', {}, `${n0(v, 1)} ${unita}`))))));
}

// ---------- Navigazione ----------
const PAGINE = {oggi: ['Oggi', 'M4 5h16M7 5v5M17 5v5M7 10l5 3 5-3M12 13v7', paginaOggi], scheda: ['Scheda', 'M4 9v6M7 6v12M17 6v12M20 9v6M7 12h10', paginaScheda], progressi: ['Progressi', 'M4 19h16M6 15l4-5 4 3 5-8', paginaProgressi], regole: ['Regole', 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h3', paginaRegole]};
function vai(p, resta) { if (p === 'oggi' && !resta) g = C.giorno(); aperta = null; pagina = p; mostra(); scrollTo(0, 0); }
function mostra(resta) {
  const y = scrollY; nav.hidden = Boolean(aperta); window.Ponte?.sessione(Boolean(aperta));
  nav.replaceChildren(...Object.entries(PAGINE).map(([id, [nome, d]]) => el('button', {type: 'button', 'aria-current': id === pagina && 'page', onclick: () => vai(id)}, C.icona(d), window.Ponte && id === 'progressi' ? 'Numeri' : nome)));
  const [testata, ...resto] = (aperta ? paginaSeduta : PAGINE[pagina][2])(); vista.replaceChildren(...[testata, ...(aperta ? [] : D.avvisi()), ...resto].filter(Boolean)); if (resta) scrollTo(0, y);
}
D.quandoCambia(() => { window.Ponte?.cambiato(); if (fermo) return; const id = document.activeElement?.id; mostra(true); if (id && document.activeElement === document.body) document.getElementById(id)?.focus({preventScroll: true}); });
let visto = C.giorno(); document.addEventListener('visibilitychange', () => { if (!document.hidden && visto !== C.giorno()) { if (g === visto) g = C.giorno(); visto = C.giorno(); mostra(); } });
D.pronto.then(() => { mostra(); window.Ponte?.cambiato(); });
window.D = D; // per le prove e per il ponte
window.Sbarra = {vai, mostra: () => mostra(true), apri: (id, giorno) => { const s = B.schede(D, giorno).find(x => x.id === id); if (s) { pagina = 'oggi'; g = giorno; apri(s); } }};
}

})();
