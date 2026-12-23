// Costruisci molecole con le dita: gli atomi si legano se si toccano e hanno ancora posti liberi.
window.M = {};
{
const POSTI = {H: 1, C: 4, N: 3, O: 2, Cl: 1}, R = {H: 21, C: 31, N: 30, O: 29, Cl: 34};
M.TINTE = {H: ['#ffffff', '#1d0f3a'], C: ['#1d0f3a', '#ffffff'], N: ['#4fb4ff', '#1d0f3a'], O: ['#ff4f7b', '#ffffff'], Cl: ['#3fdc8c', '#1d0f3a']};
// La firma è l'elenco degli atomi con quanti vicini ha ciascuno: distingue anche come sono collegati. Il terzo dato è l'ordine dei legami fra atomi pesanti.
M.NOTE = {
  H1H1: ['Idrogeno', 'H₂', 1, 'La molecola più piccola che esista.'], O1O1: ['Ossigeno', 'O₂', 2, 'Quello che stai respirando.'], N1N1: ['Azoto', 'N₂', 3, 'Quasi quattro quinti dell\'aria.'], Cl1Cl1: ['Cloro', 'Cl₂', 1, 'Gas verde e velenoso. Disinfetta le piscine.'],
  H1H1O2: ['Acqua', 'H₂O', 1, 'Senza, niente vita.'], H1H1O2O2: ['Acqua ossigenata', 'H₂O₂', 1, 'Un ossigeno di troppo: vuole liberarsene, e per questo frizza.'], O1O1O2: ['Ozono', 'O₃', 1.5, 'L\'odore dopo un fulmine.'],
  C1O1: ['Monossido di carbonio', 'CO', 3, 'Non si sente e uccide. Nasce dalle fiamme che bruciano male.'], C2O1O1: ['Anidride carbonica', 'CO₂', 2, 'Le bollicine della gazzosa.'],
  H1H1H1N3: ['Ammoniaca', 'NH₃', 1, 'Pungente. Ci si fanno i fertilizzanti.'], Cl1H1: ['Acido cloridrico', 'HCl', 1, 'Quello del tuo stomaco.'], C2H1N1: ['Acido cianidrico', 'HCN', 3, 'Veleno, con odore di mandorle amare.'],
  C4H1H1H1H1: ['Metano', 'CH₄', 1, 'Il gas dei fornelli.'], C2C2H1H1: ['Acetilene', 'C₂H₂', 3, 'Brucia a oltre 3000 gradi con l\'ossigeno: salda i metalli.'], C3C3H1H1H1H1: ['Etilene', 'C₂H₄', 2, 'Fa maturare le banane.'], C4C4H1H1H1H1H1H1: ['Etano', 'C₂H₆', 1, 'Sta nel gas naturale insieme al metano.'],
  C3H1H1O1: ['Formaldeide', 'CH₂O', 2, 'Conserva i preparati di anatomia.'], C4H1H1H1H1O2: ['Metanolo', 'CH₃OH', 1, 'Sembra alcol, ma rende ciechi.'], C4Cl1H1H1H1: ['Clorometano', 'CH₃Cl', 1, 'Un tempo raffreddava i frigoriferi.'], C4Cl1Cl1Cl1H1: ['Cloroformio', 'CHCl₃', 1, 'Fu uno dei primi anestetici.']
};
M.firma = (s, g) => s.map((x, i) => x + g[i]).sort().join('');
M.crea = ({tela, trovata, dice}) => {
  let atomi = [], legami = [], preso = null, larga = 0, alta = 0, festa = null, ultimo = 0, scossa = 0;
  const gradi = a => legami.filter(l => l.includes(a)).length, liberi = a => POSTI[a.s] - gradi(a);
  const gruppo = a => { const g = [a]; for (const x of g) for (const l of legami) if (l.includes(x)) { const y = l[0] === x ? l[1] : l[0]; if (!g.includes(y)) g.push(y); } return g; };
  const nota = g => g.length > 1 ? M.NOTE[M.firma(g.map(a => a.s), g.map(gradi))] : null;
  const aggiungi = (s, x, y) => { if (atomi.length >= 24) return dice('Il banco è pieno: svuotalo o unisci quelli che ci sono.'); const a = {s, r: R[s], x: x ?? 50 + Math.random() * Math.max(1, larga - 100), y: y ?? 50 + Math.random() * Math.max(1, alta - 100), vx: 0, vy: 0, n: 0}; atomi.push(a); return a; };
  const lega = (a, b) => { if (legami.some(l => l.includes(a) && l.includes(b)) || !liberi(a) || !liberi(b) || gruppo(a).includes(b)) return false; legami.push([a, b]); navigator.vibrate?.(12); const g = gruppo(a), k = nota(g); if (k) { festa = {g, t: 0}; trovata(M.firma(g.map(x => x.s), g.map(gradi)), k); } else { const m = g.reduce((t, x) => t + liberi(x), 0); dice(m ? `Ancora ${m} ${m === 1 ? 'posto libero' : 'posti liberi'}.` : 'I posti sono tutti pieni, ma questa molecola non è nella raccolta.'); } return true; };
  const stacca = a => { if (!legami.some(l => l.includes(a))) return; legami = legami.filter(l => !l.includes(a)); festa = null; a.vx = (Math.random() - .5) * 400; a.vy = -300; dice('Staccato.'); };
  const disegna = (g, w, h, dt) => {
    larga = w; alta = h; const q = Math.min(dt, .032);
    for (const a of atomi) { a.n = Math.min(1, a.n + dt * 4); if (a === preso?.a) continue; a.vx += Math.sin(a.y * .03 + ultimo) * 9 * q; a.vy += Math.cos(a.x * .03 + ultimo * 1.3) * 9 * q; } ultimo += dt;
    for (let i = 0; i < atomi.length; i++) for (let j = i + 1; j < atomi.length; j++) { const a = atomi[i], b = atomi[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, uniti = legami.some(l => l.includes(a) && l.includes(b)), lungo = a.r + b.r + 13; let f = 0; if (uniti) f = (d - lungo) * 26; else { const parenti = gruppo(a).includes(b), m = parenti ? lungo * 1.5 : a.r + b.r + 4; if (d < m) f = (d - m) * (parenti ? 9 : 20); } const fx = dx / d * f * q * 10, fy = dy / d * f * q * 10; a.vx += fx; a.vy += fy; b.vx -= fx; b.vy -= fy; }
    for (const a of atomi) { if (a === preso?.a) { a.x = preso.x; a.y = preso.y; a.vx = a.vy = 0; continue; } const fr = Math.exp(-4.5 * q); a.vx = Math.max(-900, Math.min(900, a.vx * fr)); a.vy = Math.max(-900, Math.min(900, a.vy * fr)); a.x += a.vx * q; a.y += a.vy * q; if (a.x < a.r) { a.x = a.r; a.vx = Math.abs(a.vx); } if (a.x > w - a.r) { a.x = w - a.r; a.vx = -Math.abs(a.vx); } if (a.y < a.r) { a.y = a.r; a.vy = Math.abs(a.vy); } if (a.y > h - a.r) { a.y = h - a.r; a.vy = -Math.abs(a.vy); } }
    if (preso) for (const b of atomi) if (b !== preso.a && Math.hypot(b.x - preso.a.x, b.y - preso.a.y) < b.r + preso.a.r + 9 && lega(preso.a, b)) break;
    if (festa) { festa.t += dt; const cx = festa.g.reduce((t, a) => t + a.x, 0) / festa.g.length, cy = festa.g.reduce((t, a) => t + a.y, 0) / festa.g.length; if (festa.t < 1.1) for (const k of [0, .22]) { const t = Math.max(0, festa.t - k); g.beginPath(); g.arc(cx, cy, 40 + t * 210, 0, 7); g.strokeStyle = `rgb(212 255 63 / ${Math.max(0, 1 - t)})`; g.lineWidth = 7 * Math.max(0, 1 - t); g.stroke(); } }
    g.lineCap = 'round'; for (const [a, b] of legami) { const k = nota(gruppo(a)), pes = a.s !== 'H' && b.s !== 'H', n = pes && k ? Math.ceil(k[2]) : 1, L = Math.hypot(b.x - a.x, b.y - a.y) || 1, px = -(b.y - a.y) / L, py = (b.x - a.x) / L; for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 10; g.beginPath(); g.setLineDash(k?.[2] === 1.5 && i ? [2, 9] : []); g.moveTo(a.x + px * o, a.y + py * o); g.lineTo(b.x + px * o, b.y + py * o); g.strokeStyle = '#d4ff3f'; g.lineWidth = n > 1 ? 5 : 9; g.stroke(); } } g.setLineDash([]);
    for (const a of atomi) { const [c, t] = M.TINTE[a.s], r = a.r * (1 - (1 - a.n) ** 3) * (a === preso?.a ? 1.12 : 1); if (r <= 0) continue;
      const f = liberi(a), miei = legami.filter(l => l.includes(a)).map(l => { const b = l[0] === a ? l[1] : l[0]; return Math.atan2(b.y - a.y, b.x - a.x); }), sat = nota(gruppo(a)); if (!sat) for (let i = 0, k = 0; i < POSTI[a.s] * 4 && k < f; i++) { const an = -Math.PI / 2 + i * 2 * Math.PI / POSTI[a.s] + Math.floor(i / POSTI[a.s]) * .5; if (miei.some(m => Math.abs(Math.atan2(Math.sin(m - an), Math.cos(m - an))) < .6)) continue; miei.push(an); k++; g.beginPath(); g.arc(a.x + Math.cos(an) * (r + 7), a.y + Math.sin(an) * (r + 7), 4.5, 0, 7); g.fillStyle = '#ffb3e0'; g.fill(); }
      g.beginPath(); g.arc(a.x, a.y, r, 0, 7); g.fillStyle = c; g.fill(); if (a.s === 'C') { g.lineWidth = 2.5; g.strokeStyle = '#b79cff'; g.stroke(); } g.beginPath(); g.ellipse(a.x - r * .36, a.y - r * .42, r * .25, r * .14, -.7, 0, 7); g.fillStyle = a.s === 'H' ? '#e3d8ff' : '#ffffff70'; g.fill();
      g.fillStyle = t; g.font = `700 ${Math.round(r * .82)}px Grotesk,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(a.s, a.x, a.y + 2); }
  };
  const c = tela('Banco per costruire molecole: aggiungi gli atomi e trascinali uno contro l\'altro', disegna), dove = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, sotto = (x, y) => atomi.findLast(a => Math.hypot(a.x - x, a.y - y) < Math.max(26, a.r + 6)); let tocco = null;
  // Il dito che parte da un atomo lo trascina; quello che parte dal vuoto continua a scorrere la pagina.
  c.addEventListener('touchstart', e => { const [x, y] = dove(e.touches[0]); if (sotto(x, y)) e.preventDefault(); }, {passive: false});
  c.onpointerdown = e => { const [x, y] = dove(e), a = sotto(x, y); if (!a) return; if (tocco?.a === a && e.timeStamp - tocco.t < 350) { tocco = null; return stacca(a); } tocco = {a, t: e.timeStamp}; preso = {a, x, y}; c.setPointerCapture(e.pointerId); };
  c.onpointermove = e => { if (preso) { const [x, y] = dove(e); preso.x = Math.max(preso.a.r, Math.min(larga - preso.a.r, x)); preso.y = Math.max(preso.a.r, Math.min(alta - preso.a.r, y)); } else if (e.pointerType === 'mouse') c.style.cursor = sotto(...dove(e)) ? 'grab' : ''; };
  c.onpointerup = c.onpointercancel = () => { preso = null; };
  return {c, aggiungi, svuota: () => { atomi = []; legami = []; festa = null; }, stato: () => ({atomi, legami}),
    unisciVicini: () => { for (const a of atomi) if (liberi(a)) { const b = atomi.filter(x => x !== a && liberi(x) && !gruppo(a).includes(x)).sort((p, q) => liberi(q) - liberi(p) || Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0]; if (b) return lega(a, b); } dice('Non c\'è niente da unire: aggiungi atomi.'); }};
};
}
