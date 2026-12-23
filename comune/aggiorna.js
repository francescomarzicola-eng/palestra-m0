// L'app funziona dalla copia sul dispositivo e intanto cerca la versione nuova. Quando c'è, passa da sola:
// subito se hai appena aperto, altrimenti la prossima volta che ci torni, per non toglierti le cose da sotto le dita.
{
const s = navigator.serviceWorker;
if (s) {
  const cera = Boolean(s.controller); let pronta = false, fatto = false;
  const passa = () => { if (!fatto) { fatto = true; location.reload(); } }, occupato = () => document.querySelector('dialog[open]') || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
  s.addEventListener('controllerchange', () => { if (!cera) return; if (performance.now() < 15000 && !occupato()) passa(); else pronta = true; });
  s.register('sw.js').then(r => document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (pronta && !occupato()) passa(); else r.update().catch(() => {}); }), () => {});
}
}
