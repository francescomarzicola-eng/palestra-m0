// Editor Python leggero, pensato per le dita: area di testo vera, colori dietro, barra dei simboli.
{
const esc = P.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const RE = /(#.*)|((?:\b[fFrRbB]{1,2})?(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?))|\b(def|return|if|elif|else|for|while|in|break|continue|and|or|not|is|import|from|as|class|try|except|finally|raise|with|pass|lambda|global|assert|async|await|yield)\b|\b(True|False|None|\d[\d_]*\.?\d*)\b|\b([A-Za-z_]\w*)(?=\()/g;
P.colora = src => {
  let o = '', i = 0;
  for (const m of src.matchAll(RE)) {
    o += esc(src.slice(i, m.index)); i = m.index + m[0].length;
    o += `<i class="${m[1] ? 'c' : m[2] ? 's' : m[3] ? 'k' : m[4] ? 'n' : 'f'}">${esc(m[0])}</i>`;
  }
  return o + esc(src.slice(i));
};
const TASTI = ['rientro', 'indietro', ':', '()', '[]', '""', "''", '=', '_', '{}', '#', '+', '-', '*', '/', '%', '<', '>', '!', '.', ','];
P.editor = (nodo, valore, cambia, nome = 'Editor Python') => {
  nodo.className = 'editor';
  nodo.innerHTML = `<div class="foglio"><pre class="num" aria-hidden="true"></pre><div class="strati"><pre class="col" aria-hidden="true"></pre><textarea aria-label="${esc(nome)}" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off"></textarea></div></div>
  <div class="tasti" role="toolbar" aria-label="Simboli">${TASTI.map(t => `<button type="button" data-k="${esc(t)}" ${t === 'indietro' ? 'aria-label="Togli rientro"' : t === 'rientro' ? 'aria-label="Aggiungi rientro"' : ''}>${t === 'rientro' ? '&#8677;' : t === 'indietro' ? '&#8676;' : esc(t)}</button>`).join('')}</div>`;
  const ta = nodo.querySelector('textarea'), col = nodo.querySelector('.col'), num = nodo.querySelector('.num');
  let segnata = 0;
  const disegna = () => {
    const r = ta.value.split('\n');
    col.innerHTML = P.colora(ta.value) + '\n';
    num.innerHTML = r.map((_, i) => `<span${i + 1 === segnata ? ' class="male"' : ''}>${i + 1}</span>`).join('\n');
    const righe = Math.max(r.length, 5);
    ta.style.height = col.style.minHeight = righe * 1.55 + 1.6 + 'em';
    ta.style.width = '100%'; ta.style.width = Math.max(ta.parentNode.clientWidth, col.scrollWidth) + 'px';
  };
  const mossa = () => { segnata = 0; disegna(); cambia?.(ta.value); };
  const metti = (testo, sel = testo.length) => { const a = ta.selectionStart; ta.setRangeText(testo, a, ta.selectionEnd, 'end'); ta.setSelectionRange(a + sel, a + sel); mossa(); };
  const rientra = verso => {
    const a = ta.selectionStart, b = ta.selectionEnd, v = ta.value, da = v.lastIndexOf('\n', a - 1) + 1;
    if (a === b && verso > 0) return metti(' '.repeat(4 - (a - da) % 4));
    const pezzo = v.slice(da, b), nuovo = pezzo.split('\n').map(r => verso > 0 ? '    ' + r : r.replace(/^ {1,4}/, '')).join('\n');
    const tolti = pezzo.split('\n')[0].match(/^ {0,4}/)[0].length;
    ta.setRangeText(nuovo, da, b, 'preserve');
    ta.setSelectionRange(Math.max(da, a + (verso > 0 ? 4 : -tolti)), b + nuovo.length - pezzo.length); mossa();
  };
  ta.addEventListener('input', () => {
    // La tastiera di iPhone può sostituire gli apici: Python vuole quelli dritti.
    if (/[\u2018\u2019\u201c\u201d\u00a0]/.test(ta.value)) {
      const p = ta.selectionStart;
      ta.value = ta.value.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\u00a0/g, ' '); ta.setSelectionRange(p, p);
    }
    mossa();
  });
  let libera = false;
  ta.addEventListener('keydown', e => {
    if (e.key === 'Escape') { libera = true; return; }
    if (e.key === 'Tab' && !libera) { e.preventDefault(); rientra(e.shiftKey ? -1 : 1); }
    else if (e.key === 'Enter' && !e.isComposing && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      const riga = ta.value.slice(ta.value.lastIndexOf('\n', ta.selectionStart - 1) + 1, ta.selectionStart);
      metti('\n' + riga.match(/^ */)[0] + (/:\s*(#.*)?$/.test(riga) ? '    ' : ''));
    }
    if (e.key !== 'Shift') libera = false;
  });
  const barra = nodo.querySelector('.tasti');
  barra.addEventListener('pointerdown', e => { if (e.target.closest('button')) e.preventDefault(); });
  barra.addEventListener('mousedown', e => e.preventDefault());
  barra.addEventListener('click', e => {
    const k = e.target.closest('button')?.dataset.k; if (!k) return;
    ta.focus({preventScroll: true});
    k === 'rientro' ? rientra(1) : k === 'indietro' ? rientra(-1) : metti(k, k.length === 2 ? 1 : k.length);
  });
  ta.value = valore; disegna(); requestAnimationFrame(disegna);
  return {get valore() { return ta.value; }, set valore(v) { ta.value = v; mossa(); }, segna: n => { segnata = n || 0; disegna(); }, inserisci: metti, ta};
};
}
