{
const {el} = C, vista = document.querySelector('#vista'), nav = document.querySelector('#nav');
let pagina = 'banco', testo = '', rete = '192.168.1.20/24', modo = 0o755, lunga = 20, quali = Object.keys(L.SEGNI), chiara = false;
const copia = async t => { try { await navigator.clipboard.writeText(t); C.avviso('Copiato.'); } catch { C.avviso('Non riesco a copiare: tieni premuto sul testo.'); } };
const esito = (t, nome = 'il risultato') => el('div', {class: 'esito'}, el('code', {}, t), el('button', {type: 'button', 'aria-label': `Copia ${nome}`, onclick: () => copia(t)}, 'Copia'));
const tabella = r => el('dl', {class: 'dati'}, r.filter(Boolean).map(([a, b]) => el('div', {}, el('dt', {}, a), el('dd', {}, String(b)))));
const testata = (t, x, ...altro) => el('header', {class: 'campo'}, el('h1', {}, t), el('p', {}, x), ...altro);
const quando = d => d.toLocaleString('it-IT', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit'});

// ---------- Banco: incolli una cosa qualsiasi e dice che cos'è ----------
const PROVE = [['Un link', 'https://paypal.com.verifica-conto.top/login'], ['Testo codificato', 'NTM2ZjZlNmYyMDZlNjE3MzYzNmY3Mzc0NmYyMDczNmY3NDc0NmYyMDY0NzU2NTIwNzM3NDcyNjE3NDY5'], ['Un token', 'eyJhbGciOiJub25lIn0.eyJ1dGVudGUiOiJhbm5hIiwiYWRtaW4iOmZhbHNlLCJleHAiOjE3NjcyMjU2MDB9.'], ['Un\'impronta', '5f4dcc3b5aa765d61d8327deb882cf99'], ['Un indirizzo', '10.0.4.77/22'], ['Permessi', '-rwsr-xr-x']];
const bloccoLink = r => { const g = r.indizi[0]?.[0] || 0; return el('section', {class: `verdetto g${g}`}, el('h2', {}, g === 2 ? 'Non aprirlo' : g ? 'Vacci piano' : 'Niente di strano nel nome'), r.dominio && el('p', {class: 'sito'}, 'Il sito vero è ', el('b', {}, r.dominio)),
  r.indizi.length ? el('ul', {}, r.indizi.map(([, t, x]) => el('li', {}, el('b', {}, t), x))) : el('p', {}, 'Guardo solo com\'è scritto l\'indirizzo: non prova che il sito sia onesto. Se chiede una password, arrivaci tu dall\'app o scrivendo il nome.')); };
const bloccoRete = r => [el('p', {class: 'grosso'}, `${r.usabili.toLocaleString('it-IT', {useGrouping: 'always'})} ${r.usabili === 1 ? 'indirizzo usabile' : 'indirizzi usabili'}`), el('p', {}, `${r.ip}: ${r.tipo}.${r.scritta ? '' : ' Non hai scritto la maschera: uso /24, la più comune.'}`),
  el('div', {class: 'bit', role: 'img', 'aria-label': `I primi ${r.cidr} bit indicano la rete, gli altri ${32 - r.cidr} il dispositivo`}, [0, 8, 16, 24].map(k => el('span', {}, [...r.bit.slice(k, k + 8)].map((b, i) => el('i', {class: k + i < r.cidr ? 'su' : ''}, b))))), el('p', {class: 'piccolo'}, `Neri i ${r.cidr} bit della rete, chiari i ${32 - r.cidr} del dispositivo.`),
  tabella([['Rete', `${r.rete}/${r.cidr}`], ['Maschera', r.maschera], ['Primo', r.primo], ['Ultimo', r.ultimo], r.broadcast && ['Broadcast', r.broadcast], ['Maschera inversa', r.inversa]])];
const bloccoPermessi = n => [el('p', {class: 'grosso mono'}, `${L.ottale(n)}  ${L.rwx(n)}`), tabella(['Proprietario', 'Gruppo', 'Tutti gli altri'].map((c, i) => { const b = n >> 6 - i * 3 & 7; return [c, [b & 4 && 'legge', b & 2 && 'scrive', b & 1 && 'esegue'].filter(Boolean).join(', ') || 'niente']; })), L.rischi(n).map(x => el('p', {class: 'nota'}, x))];
function riconosci(s) {
  const t = s.trim(), r = []; if (!t) return r;
  const jwt = L.jwt(t); if (jwt) { const sc = jwt.corpo.exp && new Date(jwt.corpo.exp * 1000); return [el('section', {}, el('h2', {}, 'Token JWT'), el('p', {}, 'Un tesserino che un sito ti dà quando entri. Non è cifrato: chi lo ha lo legge, e finché vale può entrare al posto tuo.'), esito(JSON.stringify(jwt.testa, null, 2), 'la testata'), esito(JSON.stringify(jwt.corpo, null, 2), 'il contenuto'),
    sc && !isNaN(sc) && el('p', {class: 'nota'}, `${sc < new Date() ? 'Scaduto' : 'Scade'} ${quando(sc)}.`), String(jwt.testa.alg).toLowerCase() === 'none' && el('p', {class: 'nota'}, 'Algoritmo "none": dice di non essere firmato. Un sito che lo accetta è bucato, perché chiunque può scriversi il proprio.'), el('p', {class: 'piccolo'}, 'Qui la firma non viene controllata: serve la chiave del sito.'))]; }
  const lk = L.link(t); if (lk) r.push(bloccoLink(lk));
  const rt = L.rete(t); if (rt) return [el('section', {}, el('h2', {}, 'Rete IPv4'), bloccoRete(rt))];
  const pm = L.permessi(t); if (pm != null) r.push(el('section', {}, el('h2', {}, 'Permessi di Linux'), bloccoPermessi(pm)));
  const o = L.ora(t); if (o) r.push(el('section', {}, el('h2', {}, 'Ora Unix'), el('p', {class: 'grosso'}, quando(o)), el('p', {}, 'I computer contano i secondi dal primo gennaio 1970.')));
  const im = L.impronta(t); if (im) return [el('section', {}, el('h2', {}, 'Impronta (hash)'), el('p', {class: 'grosso'}, im), el('p', {}, 'Non si decodifica: va in una direzione sola. Si può solo provare tanti testi e vedere quale dà la stessa impronta, per questo una password comune cade subito.'), /MD5|SHA-1$/.test(im) && el('p', {class: 'nota'}, 'È un tipo vecchio e superato: non va usato per le password.'))];
  const st = lk || pm != null || o ? [] : L.strati(t);
  if (st.length) r.push(el('section', {}, el('h2', {}, st.length > 1 ? `${st.length} strati: ${st.map(x => x.nome).join(', poi ')}` : `Codificato in ${st[0].nome}`), esito(st.at(-1).testo), st.length > 1 && el('details', {}, el('summary', {}, 'I passaggi'), st.map(x => [el('p', {class: 'piccolo'}, `Da ${x.nome}`), esito(x.testo)])), el('p', {class: 'piccolo'}, 'Codificare non è cifrare: chiunque può tornare indietro senza chiave.')), ...riconosci(st.at(-1).testo).slice(0, 1).filter(() => L.link(st.at(-1).testo) || L.jwt(st.at(-1).testo)));
  return r;
}
let turno = 0;
function trasforma(t) {
  const q = ++turno, hash = el('div'); Promise.all(['SHA-256', 'SHA-1', 'SHA-512'].map(async h => [h, await L.hash(h, t)])).then(l => { if (q === turno) hash.replaceChildren(...l.flatMap(([h, x]) => [el('p', {class: 'piccolo'}, h), esito(x, h)])); }, () => hash.replaceChildren('Le impronte non sono disponibili qui.'));
  return el('details', {}, el('summary', {}, 'Trasformalo'), [['Base64', L.inBase64(t)], ['Esadecimale', L.hex(new TextEncoder().encode(t))], ['URL', encodeURIComponent(t.isWellFormed?.() === false ? '' : t)], ['ROT13', L.rot13(t)]].map(([n, x]) => [el('p', {class: 'piccolo'}, n), esito(x, n)]), hash);
}
function controllaFile() {
  const atteso = el('input', {id: 'atteso', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'L\'impronta scritta sul sito'}), esce = el('div', {'aria-live': 'polite'}); let h = '';
  const dice = () => { if (!h) return; const a = atteso.value.trim().toLowerCase().split(/\s/)[0]; esce.replaceChildren(esito(h, 'l\'impronta'), ...(a ? [el('p', {class: 'nota'}, a === h ? 'Uguali: il file è quello.' : a.length !== 64 ? 'Quella che hai scritto non è una SHA-256: deve avere 64 cifre.' : 'Diverse: il file è cambiato o rovinato. Non aprirlo.')] : [])); }; atteso.oninput = dice;
  return el('section', {}, el('h2', {}, 'Un file è quello originale?'), el('p', {}, 'Calcolo la sua impronta SHA-256 e la confronto con quella del sito. Il file non esce da qui.'), el('label', {}, 'File', el('input', {id: 'file', type: 'file', onchange: async ev => { const f = ev.target.files[0]; h = ''; if (!f) return; if (f.size > 3e8) return esce.replaceChildren(el('p', {class: 'nota'}, 'Oltre 300 MB il telefono non regge. Su Mint scrivi: sha256sum nomefile')); esce.replaceChildren(el('p', {}, 'Calcolo.')); try { h = await L.hash('SHA-256', await f.arrayBuffer()); dice(); } catch { esce.replaceChildren(el('p', {class: 'nota'}, 'Non riesco a leggere il file.')); } }})), el('label', {}, 'Impronta attesa', atteso), esce);
}
function paginaBanco() {
  const esce = el('div', {class: 'risultati', 'aria-live': 'polite'}), t = el('textarea', {id: 'pezzo', rows: 4, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Testo da esaminare', placeholder: 'Incolla qui', value: testo, oninput: () => { testo = t.value; guarda(); }});
  const guarda = () => { const v = testo.trim(), r = riconosci(testo); togli.hidden = !v; esce.replaceChildren(...(!v ? [] : [...(r.length ? r : [el('section', {}, el('h2', {}, 'Testo normale'), el('p', {}, `${[...v].length} caratteri. Non riconosco link, codifiche, reti o impronte.`))]), trasforma(testo)])); };
  const togli = el('button', {type: 'button', class: 'svuota', onclick: () => { t.value = testo = ''; guarda(); t.focus(); }}, 'Svuota'); guarda();
  return [testata('Che cos\'è?', 'Un link, un codice strano, un token, un\'impronta: te lo dico io.', el('div', {class: 'casella'}, t, togli), el('div', {class: 'prove', role: 'group', 'aria-label': 'Esempi'}, PROVE.map(([n, x]) => el('button', {type: 'button', onclick: () => { t.value = testo = x; guarda(); }}, n)))), el('div', {class: 'foglio'}, esce, controllaFile(), el('p', {class: 'piccolo'}, 'Tutto succede su questo dispositivo: niente viene inviato né salvato.'))];
}
function paginaRete() {
  const esce = el('div', {class: 'risultati'}), i = el('input', {id: 'ip', autocomplete: 'off', inputmode: 'decimal', 'aria-label': 'Indirizzo', value: rete.split('/')[0]}), c = el('input', {id: 'cidr', type: 'range', min: 0, max: 32, value: rete.split('/')[1], 'aria-label': 'Lunghezza della rete'}), n = el('output', {});
  const conta = () => { n.textContent = `/${c.value}`; const r = L.rete(`${i.value.trim().replace(/,/g, '.')}/${c.value}`); if (r) rete = `${r.ip}/${r.cidr}`; esce.replaceChildren(...(r ? bloccoRete(r) : [el('p', {class: 'nota'}, 'Servono quattro numeri da 0 a 255, separati da punti.')])); }; i.oninput = c.oninput = conta; conta();
  return [testata('Sottoreti', 'Sposta il cursore: vedi quanto è grande la rete.', el('div', {class: 'riga'}, i, n), c), el('div', {class: 'foglio'}, esce)];
}
function paginaPermessi() {
  const esce = el('div', {class: 'risultati'}), i = el('input', {id: 'modo', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Permessi, per esempio 755 o rwxr-xr-x', value: L.ottale(modo), oninput: () => { const n = L.permessi(i.value); i.setAttribute('aria-invalid', String(n == null)); if (n != null) { modo = n; disegna(); } }});
  const tasto = (nome, bit, che) => el('button', {type: 'button', 'aria-pressed': 'false', 'data-bit': bit, 'aria-label': che, onclick: () => { modo ^= bit; i.value = L.ottale(modo); i.setAttribute('aria-invalid', 'false'); disegna(); }}, nome);
  const chi = ['Proprietario', 'Gruppo', 'Altri'], griglia = el('div', {class: 'permessi'}, chi.map((c, a) => [el('span', {}, c), ['Legge', 'Scrive', 'Esegue'].map((x, b) => tasto(x, 1 << 8 - a * 3 - b, `${c}: ${x.toLowerCase()}`))])), speciali = el('div', {class: 'speciali'}, tasto('setuid', 0o4000, 'setuid'), tasto('setgid', 0o2000, 'setgid'), tasto('sticky', 0o1000, 'sticky'));
  const disegna = () => { for (const b of [...griglia.querySelectorAll('button'), ...speciali.children]) b.setAttribute('aria-pressed', String(Boolean(modo & b.dataset.bit))); esce.replaceChildren(...bloccoPermessi(modo).flat(), esito(`chmod ${L.ottale(modo)} nomefile`, 'il comando'), el('p', {class: 'piccolo'}, 'chmod = change mode, cambia modo. Le tre cifre sono proprietario, gruppo e altri: 4 legge, 2 scrive, 1 esegue, e si sommano.')); }; disegna();
  return [testata('Permessi', 'Tocca, o scrivi 755 oppure rwxr-xr-x.', i, griglia, speciali), el('div', {class: 'foglio'}, esce)];
}
function paginaPassword() {
  const p = el('output', {class: 'chiave'}), quanto = el('p', {class: 'grosso'}), nota = el('p'), n = el('b', {}, String(lunga)); let ora = '';
  const nuova = () => { const r = L.password(lunga, quali, chiara); ora = r.testo; p.textContent = ora; quanto.textContent = `${r.bit} bit`; nota.textContent = `Per trovarla provando a caso, a 100 miliardi di tentativi al secondo: ${L.durata(r.bit)}.`; };
  const spunta = (t, si, f) => el('label', {class: 'spunta'}, el('input', {type: 'checkbox', checked: si, onchange: f}), t); nuova();
  return [testata('Password', 'A caso davvero, fatta qui.', p, el('div', {class: 'fila'}, el('button', {type: 'button', class: 'forte', onclick: () => copia(ora)}, 'Copia'), el('button', {type: 'button', class: 'debole', onclick: nuova}, 'Un\'altra'))),
    el('div', {class: 'foglio'}, el('label', {}, el('span', {}, 'Lunghezza ', n), el('input', {id: 'lunga', type: 'range', min: 8, max: 64, value: lunga, oninput: ev => { lunga = Number(ev.target.value); n.textContent = lunga; nuova(); }})),
      el('div', {class: 'spunte'}, Object.keys(L.SEGNI).map(q => spunta(q[0].toUpperCase() + q.slice(1), quali.includes(q), ev => { const x = ev.target.checked ? [...quali, q] : quali.filter(y => y !== q); if (!x.length) { ev.target.checked = true; return C.avviso('Almeno un tipo ci vuole.'); } quali = x; nuova(); })), spunta('Senza segni che si confondono', chiara, ev => { chiara = ev.target.checked; nuova(); })), quanto, nota,
      el('p', {class: 'piccolo'}, 'Non la salvo. Mettila nell\'app Password dell\'iPhone, e usane una diversa per ogni sito.'))];
}
const PAGINE = {banco: ['Banco', 'M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12M14.5 14.5L20 20', paginaBanco], rete: ['Reti', 'M12 4v6M5 20v-5h14v5M12 10v5M9 4h6M3 20h4M17 20h4', paginaRete], permessi: ['Permessi', 'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v9H5z', paginaPermessi], password: ['Password', 'M8 12a4 4 0 1 0 0 .1M12 12h9M18 12v4', paginaPassword]};
function mostra() { nav.replaceChildren(...Object.entries(PAGINE).map(([id, [nome, d]]) => el('button', {type: 'button', 'aria-current': id === pagina && 'page', onclick: () => { pagina = id; mostra(); scrollTo(0, 0); }}, C.icona(d), nome))); vista.replaceChildren(...PAGINE[pagina][2]()); }
mostra();
navigator.serviceWorker?.register('sw.js').catch(() => {});
}
