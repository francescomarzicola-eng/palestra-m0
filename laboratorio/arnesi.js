// I calcoli del Laboratorio, separati dalla grafica. Niente esce dal dispositivo.
window.L = {};
{
const utf8 = new TextDecoder('utf-8', {fatal: true}), byte = t => new TextEncoder().encode(t);
L.hex = b => [...b].map(x => x.toString(16).padStart(2, '0')).join('');
const inTesto = b => { try { const t = utf8.decode(b); return t && !/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f\ufffd]/.test(t) ? t : null; } catch { return null; } };
L.daBase64 = s => {
  s = s.replace(/\s/g, ''); if (!/^[A-Za-z0-9+/_-]+={0,2}$/.test(s) || s.replace(/=+$/, '').length % 4 === 1) return null;
  try { return Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '')), c => c.charCodeAt(0)); } catch { return null; }
};
L.inBase64 = t => btoa(Array.from(byte(t), x => String.fromCharCode(x)).join(''));
L.rot13 = t => t.replace(/[a-z]/gi, c => { const a = c <= 'Z' ? 65 : 97; return String.fromCharCode((c.charCodeAt(0) - a + 13) % 26 + a); });
L.hash = async (tipo, b) => L.hex(new Uint8Array(await crypto.subtle.digest(tipo, typeof b === 'string' ? byte(b) : b)));

// ---------- Decodifica a strati: un testo può essere codificato più volte ----------
const STRATI = [
  ['binario', s => { const p = s.replace(/\s/g, ''); return /^[01]+$/.test(p) && p.length >= 8 && p.length % 8 === 0 ? inTesto(Uint8Array.from(p.match(/.{8}/g), x => parseInt(x, 2))) : null; }],
  ['esadecimale', s => { const p = s.replace(/0x|\\x|[\s:,]/gi, ''); return /^[0-9a-f]+$/i.test(p) && p.length >= 4 && p.length % 2 === 0 ? inTesto(Uint8Array.from(p.match(/../g), x => parseInt(x, 16))) : null; }],
  ['URL', s => { if (!/%[0-9a-f]{2}/i.test(s)) return null; try { return decodeURIComponent(s); } catch { return null; } }],
  ['Base64', s => { if (s.replace(/[\s=]/g, '').length < 6) return null; const b = L.daBase64(s); return b && inTesto(b); }]
];
L.strati = s => {
  const giro = []; let t = s.trim();
  while (giro.length < 8) { let x = null; for (const [nome, f] of STRATI) { const r = f(t); if (r && r !== t) { x = {nome, testo: r}; break; } } if (!x) break; giro.push(x); t = x.testo.trim(); }
  return giro;
};
L.jwt = s => {
  const p = s.trim().replace(/^Bearer\s+/i, '').split('.'); if (p.length !== 3 || !p[0].startsWith('eyJ')) return null;
  try { const [testa, corpo] = p.slice(0, 2).map(x => JSON.parse(utf8.decode(L.daBase64(x)))); return testa && corpo && typeof corpo === 'object' ? {testa, corpo, firma: Boolean(p[2])} : null; } catch { return null; }
};
// Dalla sola lunghezza si può dire quale impronta può essere, non quale è.
L.impronta = s => { s = s.trim(); if (/^\$2[aby]\$\d\d\$.{53}$/.test(s)) return 'bcrypt'; if (/^\$argon2(id|i|d)\$/.test(s)) return 'Argon2'; if (/^\$6\$/.test(s)) return 'SHA-512 crypt, quello dei file shadow di Linux'; if (/^\$y\$/.test(s)) return 'yescrypt, quello dei Linux recenti'; return /^[0-9a-f]+$/i.test(s) ? {32: 'MD5 o NTLM', 40: 'SHA-1', 56: 'SHA-224', 64: 'SHA-256', 96: 'SHA-384', 128: 'SHA-512'}[s.length] || null : null; };
L.ora = s => { s = s.trim(); if (!/^\d{10}(\d{3})?$/.test(s)) return null; const d = new Date(Number(s) * (s.length === 10 ? 1000 : 1)); return d.getFullYear() >= 2001 && d.getFullYear() < 2100 ? d : null; };

// ---------- Reti IPv4 ----------
const numero = ip => { const p = ip.split('.'); return p.length === 4 && p.every(x => /^(0|[1-9]\d{0,2})$/.test(x) && Number(x) < 256) ? p.reduce((a, x) => a * 256 + Number(x), 0) : null; };
const punti = n => [24, 16, 8, 0].map(k => Math.floor(n / 2 ** k) % 256).join('.');
const SPECIALI = [['127.0.0.0/8', 'questo stesso computer (loopback)'], ['10.0.0.0/8', 'rete privata'], ['172.16.0.0/12', 'rete privata'], ['192.168.0.0/16', 'rete privata, quella tipica di casa'], ['169.254.0.0/16', 'indirizzo di ripiego: il router non ha risposto'], ['100.64.0.0/10', 'rete condivisa dell\'operatore (CGNAT)'], ['224.0.0.0/4', 'multicast'], ['0.0.0.0/8', 'riservato'], ['240.0.0.0/4', 'riservato']];
L.rete = s => {
  let [ip, dopo, ...x] = s.trim().split(/\s*\/\s*|\s+/), n = numero(ip || ''); if (n == null || x.length) return null;
  let cidr = 24; const scritta = dopo != null;
  if (scritta) { if (/^\d{1,2}$/.test(dopo)) cidr = Number(dopo); else { const m = numero(dopo); if (m == null) return null; const b = m.toString(2).padStart(32, '0'); if (!/^1*0*$/.test(b)) return null; cidr = b.replace(/0/g, '').length; } if (cidr > 32) return null; }
  const quanti = 2 ** (32 - cidr), rete = Math.floor(n / quanti) * quanti, fine = rete + quanti - 1, maschera = 2 ** 32 - quanti;
  const tipo = SPECIALI.find(([r]) => { const [a, c] = r.split('/'), q = 2 ** (32 - c); return Math.floor(n / q) * q === numero(a); });
  return {ip, cidr, scritta, rete: punti(rete), maschera: punti(maschera), inversa: punti(quanti - 1), broadcast: cidr < 31 ? punti(fine) : null, primo: punti(cidr < 31 ? rete + 1 : rete), ultimo: punti(cidr < 31 ? fine - 1 : fine), usabili: cidr < 31 ? quanti - 2 : quanti, quanti, bit: n.toString(2).padStart(32, '0'), tipo: tipo ? tipo[1] : 'indirizzo pubblico, visibile su internet'};
};

// ---------- Permessi di Linux ----------
L.permessi = s => {
  s = s.trim().replace(/^chmod\s+/, '').split(/\s/)[0]; if (/^[0-7]{3,4}$/.test(s)) return parseInt(s, 8);
  if (/^[-dlbcps][-rwxsStT]{9}[.+@]?$/.test(s)) s = s.slice(1, 10); if (!/^([r-][w-][xsS-]){2}[r-][w-][xtT-]$/.test(s)) return null;
  let n = 0; [...s].forEach((c, i) => { if (/[rwxst]/.test(c)) n |= 1 << 8 - i; if (/[sS]/.test(c)) n |= i === 2 ? 0o4000 : 0o2000; if (/[tT]/.test(c)) n |= 0o1000; }); return n;
};
L.rwx = n => [...'rwxrwxrwx'].map((c, i) => { const si = n >> 8 - i & 1, sp = i === 2 ? n & 0o4000 : i === 5 ? n & 0o2000 : i === 8 ? n & 0o1000 : 0; return sp ? si ? i === 8 ? 't' : 's' : i === 8 ? 'T' : 'S' : si ? c : '-'; }).join('');
L.ottale = n => n.toString(8).padStart(3, '0');
L.rischi = n => [n & 0o4000 && (n & 0o100 ? 'setuid: il programma gira con i poteri del proprietario, non di chi lo avvia. Se il proprietario è root e c\'è un difetto, chiunque può diventare root.' : 'setuid senza esecuzione: non ha effetto.'), n & 0o2000 && 'setgid: il programma prende i poteri del gruppo. Su una cartella, i file nuovi ereditano il gruppo.', n & 0o002 && !(n & 0o1000) && 'Chiunque può modificarlo. Su un file eseguibile vuol dire che chiunque può decidere cosa esegui.', n & 0o002 && n & 0o1000 && 'Sticky bit: in una cartella aperta a tutti, ognuno cancella solo i propri file. È il caso di /tmp.', (n & 0o777) === 0o600 && 'Giusto per una chiave SSH privata: la legge solo il proprietario.', n & 0o004 && !(n & 0o002) && 'Tutti gli utenti del computer possono leggerlo: non metterci password o chiavi.'].filter(Boolean);

// ---------- Link ----------
const DOPPI = 'co.uk org.uk ac.uk gov.uk com.br com.au com.tr com.cn com.mx com.ar co.jp co.kr co.in co.za co.nz gov.it edu.it github.io gitlab.io pages.dev workers.dev web.app firebaseapp.com netlify.app vercel.app blogspot.com herokuapp.com'.split(' ');
const ACCORCIA = 'bit.ly tinyurl.com t.co goo.gl is.gd cutt.ly rebrand.ly ow.ly buff.ly shorturl.at t.ly rb.gy tiny.cc s.id qrco.de'.split(' ');
const MARCHI = 'paypal poste posteitaliane postepay intesasanpaolo unicredit bancobpm fineco revolut nexi satispay apple icloud amazon google gmail microsoft outlook netflix facebook instagram whatsapp telegram spotify binance coinbase inps spid agenziaentrate bartolini vodafone wind3 iliad ebay subito vinted booking'.split(' ');
const NOTI = 'amazonaws googleapis googleusercontent googlevideo googleblog microsoftonline appleinsider facebookmail outlookmobile'.split(' ');
const distanza = (a, b) => { let r = Array.from({length: b.length + 1}, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(r[j] + 1, q[j - 1] + 1, r[j - 1] + (a[i - 1] !== b[j - 1])); r = q; } return r[b.length]; };
L.link = s => {
  s = s.trim(); if (/\s/.test(s)) return null;
  if (/^(javascript|data|vbscript):/i.test(s)) return {dominio: '', sito: '', indizi: [[2, 'Non è un indirizzo: è codice', 'Aprirlo può eseguire istruzioni nella pagina in cui ti trovi.']]};
  const schema = /^https?:\/\//i.test(s); if (!schema && !/^([\p{L}\p{N}-]+\.)+\p{L}{2,}([/?#:].*)?$/u.test(s)) return null;
  let u; try { u = new URL(schema ? s : `https://${s}`); } catch { return null; }
  const h = u.hostname.replace(/\.$/, ''), p = h.split('.'), ip = /^[\d.]+$|^\[/.test(h), k = DOPPI.includes(p.slice(-2).join('.')) ? 3 : 2, dominio = ip ? h : p.slice(-k).join('.'), nome = ip ? '' : p.slice(-k)[0], sotto = ip ? [] : p.slice(0, -k), l = [];
  const no = (g, t, x) => l.push([g, t, x]);
  if (schema && u.protocol === 'http:') no(1, 'Non è cifrato', 'Con http chi sta sulla stessa rete può leggere e cambiare quello che passa.');
  if (u.username || u.password) no(2, 'Chiocciola prima del sito', `Quello che sta prima di @ è solo decorazione: il sito vero è ${dominio}.`);
  if (ip) no(2, 'Numeri al posto del nome', 'Un sito serio usa un nome. Va bene solo per cose di casa tua, come il router.');
  if (p.some(x => x.startsWith('xn--'))) no(2, 'Lettere di un altro alfabeto', `Alcune lettere possono sembrare quelle normali e non esserlo. Il nome vero è ${h}.`);
  if (ACCORCIA.includes(dominio)) no(1, 'Link accorciato', 'Non si vede dove porta finché non lo apri.');
  if (!ip) {
    const pulito = nome.replace(/0/g, 'o').replace(/[1!]/g, 'l').replace(/3/g, 'e').replace(/5/g, 's').replace(/rn/g, 'm').replace(/vv/g, 'w'), pezzi = nome.split('-');
    const intero = MARCHI.includes(nome) || NOTI.includes(nome), dentro = MARCHI.find(m => pezzi.length > 1 && pezzi.includes(m) || m.length > 6 && nome.includes(m)), finto = !intero && MARCHI.find(m => m.length > 4 && (pulito === m || nome.length > 4 && distanza(nome, m) === 1)), davanti = MARCHI.find(m => m !== nome && sotto.some(x => x.split('-').includes(m)));
    if (finto) no(2, `Somiglia a ${finto}, ma non lo è`, `Il nome è scritto ${nome}.`); else if (!intero && dentro) no(2, `Usa il nome ${dentro}`, `Il sito è ${dominio}: chiunque può registrare un nome che contiene un marchio.`);
    if (!intero && davanti) no(2, `${davanti} è solo una scritta davanti`, `Conta la parte finale: il sito è ${dominio}.`);
    if (MARCHI.includes(nome) && !/^(com|it|eu|net|org|gov\.it|co\.uk|de|fr|es)$/.test(p.slice(-k + 1).join('.'))) no(2, `Finale insolito per ${nome}`, `Di solito finisce in .it o .com, non in .${p.slice(-k + 1).join('.')}.`);
    if (/^(zip|mov|top|xyz|tk|ml|ga|cf|gq|icu|click|cam|rest|cfd|sbs|quest|buzz|monster|bond)$/.test(p.at(-1))) no(1, `Finale .${p.at(-1)}`, 'Costa poco ed è molto usato nelle truffe. Da solo non basta a dirlo.');
    if (sotto.length > 3) no(1, 'Troppi pezzi nel nome', `Serve spesso a nascondere il sito vero, che è ${dominio}.`);
    if (pezzi.length > 3) no(1, 'Molti trattini nel nome', 'Tipico dei nomi creati in fretta.');
  }
  if (u.port) no(1, `Porta ${u.port}`, 'I siti normali non la mostrano.');
  if ([...u.searchParams.values()].some(v => /^https?:\/\/|^\/\//i.test(v))) no(1, 'Porta a un altro indirizzo', `Dentro c'è un secondo link: ${[...u.searchParams.values()].find(v => /^https?:\/\/|^\/\//i.test(v))}`);
  if (/\.(exe|msi|scr|bat|cmd|ps1|vbs|apk|dmg|pkg|iso|img|jar|hta|lnk|mobileconfig)$/i.test(u.pathname)) no(2, 'Scarica un file che si può eseguire', `Finisce in ${u.pathname.match(/\.\w+$/)[0]}. Aprilo solo se l'hai cercato tu.`);
  return {dominio, sito: h, indizi: l.sort((a, b) => b[0] - a[0])};
};

// ---------- Password ----------
L.SEGNI = {minuscole: 'abcdefghijklmnopqrstuvwxyz', maiuscole: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', numeri: '0123456789', simboli: '!#$%&*+-=?@_'};
// Il resto della divisione favorirebbe i primi segni: i valori in eccesso si scartano.
const acaso = n => { const b = new Uint32Array(1), max = Math.floor(2 ** 32 / n) * n; do crypto.getRandomValues(b); while (b[0] >= max); return b[0] % n; };
L.password = (lunga, quali, chiara) => {
  const g = quali.map(q => [...L.SEGNI[q]].filter(c => !chiara || !'Il1O0o'.includes(c))), tutti = g.flat(); let p;
  do p = Array.from({length: lunga}, () => tutti[acaso(tutti.length)]); while (!g.every(x => p.some(c => x.includes(c))));
  return {testo: p.join(''), bit: Math.floor(lunga * Math.log2(tutti.length))};
};
L.durata = bit => { const s = 2 ** (bit - 1) / 1e11, a = s / 31557600; return s < 1 ? 'meno di un secondo' : s < 3600 ? `${Math.ceil(s / 60)} min` : s < 86400 * 2 ? `${Math.round(s / 3600)} ore` : a < 1 ? `${Math.round(s / 86400)} giorni` : a < 1e6 ? `${Math.round(a).toLocaleString('it-IT')} anni` : 'milioni di anni e oltre'; };
}
