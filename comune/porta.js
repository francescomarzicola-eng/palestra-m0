// Riceve i dati dalla vecchia pagina: stanno nell'indirizzo dopo il #, la parte che il browser non manda mai al sito.
{
const $ = q => document.querySelector(q), dice = (t, x) => { $('h1').textContent = t; $('#x').textContent = x; };
const suHome = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches, apri = () => location.replace('./');
async function leggi(s) {
  const b = Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  return JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text());
}
(async () => {
  const s = location.hash.slice(1); if (!s) return apri();
  const segno = `porta-${document.body.dataset.app}`, chi = `${s.length}-${s.slice(-40)}`;
  try {
    let gia = false; try { gia = localStorage[segno] === chi; } catch {}
    if (gia && suHome) return apri();
    const j = await leggi(s); if (j.app !== document.body.dataset.app) throw new Error();
    await window.Porta(j); try { localStorage[segno] = chi; } catch {}
    if (suHome) return apri();
    dice('I tuoi dati sono qui', 'Da adesso l\'app si apre da sola, senza Claude.');
    $('#apri').hidden = false; if (/iPhone|iPad/.test(navigator.userAgent)) $('#casa').hidden = false;
  } catch { dice('Non ci sono riuscito', 'Il collegamento è incompleto. Torna alla vecchia pagina e premi di nuovo il pulsante. Non hai perso niente.'); }
})();
}
