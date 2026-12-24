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
      suHome ? C.el('button', {type: 'button', class: 'debole', onclick: D.incolla}, 'Incolla i dati dal browser') : mobile && D.tastoCopia('Copia i dati per l\'icona sulla Home', 'debole', () => C.avviso('Copiati: ora incollali nell\'icona.')),
      C.el('details', {}, C.el('summary', {}, 'Copie automatiche'), C.el('p', {}, 'Una al giorno, le ultime dieci. Servono se cancelli qualcosa per sbaglio.'), lista));
  };
  // Dal browser all'icona sulla Home: iOS dà a ognuno i suoi dati, gli appunti sono il ponte. Il testo si prepara prima del tocco: Safari non aspetta.
  const suHome = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches, mobile = /iPhone|iPad/.test(navigator.userAgent), chiuso = `${nome}-passati`;
  D.incolla = async () => {
    let t; try { t = await navigator.clipboard.readText(); } catch { return C.avviso('Non ho potuto leggere gli appunti: tocca di nuovo e scegli Incolla.'); }
    try { const l = await D.leggiCopia(t.trim()), n = D.nuoveIn(l); await D.unisci(l); C.avviso(n ? `Fatto: ${n} ${n === 1 ? 'voce' : 'voci'}.` : 'Le avevi già tutte.'); navigator.clipboard.writeText('').catch(() => {}); }
    catch { C.avviso('Negli appunti non ci sono i dati: prima copiali dalla pagina nel browser.'); }
  };
  D.passaggio = () => {
    if (suHome) return !voci.size && C.el('p', {class: 'promemoria passaggio'}, 'I tuoi dati sono nel browser? Copiali lì, poi:', C.el('button', {type: 'button', onclick: D.incolla}, 'Incolla i dati'));
    let gia = false; try { gia = localStorage[chiuso] === '1'; } catch {}
    if (!mobile || gia || !conta([...voci.values()])) return false;
    const n = C.el('p', {class: 'promemoria passaggio'}, 'L\'icona sulla Home è vuota?', D.tastoCopia('Copia i dati', '', () => n.replaceChildren('Copiati. Ora apri l\'icona sulla Home e tocca "Incolla i dati".')));
    return n;
  };
  D.tastoCopia = (nome, classe, fatto) => {
    let testo = ''; D.esporta().then(t => { testo = t; }, () => {});
    return C.el('button', {type: 'button', class: classe, onclick: async () => {
      try { if (!testo) throw 0; await navigator.clipboard.writeText(testo); } catch { return C.avviso('Copia non riuscita: tocca di nuovo.'); }
      try { localStorage[chiuso] = '1'; } catch {} fatto();
    }}, nome);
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
