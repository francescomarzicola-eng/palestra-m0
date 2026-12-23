// Dà a un artefatto di claude.ai un'icona propria. Aperta dall'icona, la pagina passa subito all'app; aperta nel browser, offre di installarla.
const daIcona = new URLSearchParams(location.search).has('apri') || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
if (daIcona) document.documentElement.classList.add('parte');
let invito = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); invito = e; pronto(); });
addEventListener('appinstalled', () => { invito = null; pronto(); dillo('Installata. Aprila dalla sua icona.'); });
const pronto = () => { const b = document.querySelector('#installa'); if (b) { b.hidden = !invito; document.querySelector('#come').hidden = Boolean(invito); } };
const dillo = t => { const c = document.querySelector('#come'); c.textContent = t; c.hidden = false; };
addEventListener('DOMContentLoaded', () => {
  if (daIcona) { location.replace(document.querySelector('#apri').href); return; }
  pronto();
  document.querySelector('#installa').onclick = async () => { const i = invito; invito = null; if (i) await i.prompt(); pronto(); };
});
