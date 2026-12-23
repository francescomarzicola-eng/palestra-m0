// Mette un'app in un file solo, da pubblicare come pagina privata dentro Claude. Uso: node nuvola/monta.mjs risparmi uscita.html
import fs from 'node:fs';
const [app, uscita] = process.argv.slice(2), leggi = f => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const DICE = {
  risparmi: 'Risparmi: quaderno delle spese personali in italiano. Si scrive una riga come "12,50 pizza" e la spesa finisce da sola nella categoria giusta; una torta mostra dove vanno i soldi, con budget, spese fisse e andamento dei mesi. Verde acceso e rosa. Expense tracker, budget app.',
  base: 'Sbarra: diario di allenamento in italiano, dal tono duro. Mostra la scheda del giorno, segna le serie, cronometra recuperi e tenute, disegna i progressi e avvisa quando aumentare il carico. Nero e rosso, scritte strette. Workout log, training tracker.'
};
const html = leggi(`${app}/index.html`), titolo = html.match(/<title>(.*?)<\/title>/)[1];
let css = leggi('comune/comune.css') + leggi(`${app}/stile.css`).replace(/url\((font\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${fs.readFileSync(new URL(`../${app}/${f}`, import.meta.url)).toString('base64')})`);
css += '\n:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}.attesa{padding:calc(40vh - 40px) 24px;text-align:center;font-weight:600}';
if (app === 'base') css += ':root[data-theme]{color-scheme:dark}'; // Sbarra è sempre scura
const js = [...html.matchAll(/<script src="(.*?)">/g)].map(m => m[1].startsWith('../') ? m[1].slice(3) : `${app}/${m[1]}`).flatMap(f => f === 'comune/comune.js' ? [f, 'nuvola/nuvola.js'] : [f]);
const codice = js.map(f => `<script>\n${leggi(f).replace(/^navigator\.serviceWorker.*\n/m, '').replaceAll('</script', '<\\/script')}</script>`).join('\n');
fs.writeFileSync(uscita, `<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8">
<title>${titolo}</title>
<meta name="claude:search" content="${DICE[app].replaceAll('"', '&quot;')}">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<style>${css}</style>
</head>
<body>
<main id="vista"></main>
<nav id="nav" aria-label="Sezioni"></nav>
${codice}
</body>
</html>
`);
