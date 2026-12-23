# Risparmi

Spese, entrate, budget e fondo. Si scrive "12,50 pizza" e la categoria la capisce da sola; una lista intera si può incollare. Funziona senza rete. I dati stanno solo nel dispositivo: in questa cartella non ce ne sono.

- `conti.js`: tutti i calcoli, in centesimi interi.
- `app.js`: le pagine. `../comune/`: memoria, copie di sicurezza e finestre, usate anche da altre app.
- `icona-moneta.png`: il logo, disegnato in `icona-moneta.svg`. `icona-torta.png` è quello di prima, tenuto da parte: per rimetterlo si cambia il nome in `index.html`, `porta.html`, `manifest.webmanifest` e `sw.js`.
- Il budget vale dal mese in cui lo salvi in poi: i mesi passati non cambiano.
- Se modifichi un file, anche in `../comune/`, cambia `VERSIONE` in `sw.js`.
