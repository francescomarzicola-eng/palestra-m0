# Circuito

Impara Arduino e le schede elettroniche senza comprare niente. Tutto gira nel browser, anche senza rete.

- **Impara**: 14 lezioni, 70 domande, ripasso a 1, 3, 7, 16 e 35 giorni.
- **Programma**: 15 sfide e programmi tuoi, su una Arduino Uno simulata con pezzi da collegare con il dito.
- **Schede**: un circuito stampato da esplorare e otto schede vere, dal Nano alla scheda madre del PC.
- **Attrezzi**: colori delle resistenze, resistenza per un LED, legge di Ohm, un byte.

## File

- `macchina.js`: legge il linguaggio di Arduino e simula la Uno. `sfide.js`: sfide, esempi e controlli. `banco.js`: scheda, fili, editor, seriale.
- `lezioni.js`, `schede.js`, `app.js`, `stile.css`: contenuti, disegni, pagine e aspetto.
- A ogni modifica qui o in `../comune/` alza `VERSIONE` in `sw.js`.

## Limiti

- Non è un compilatore C++ completo: niente classi proprie, puntatori o librerie oltre a Servo e LiquidCrystal_I2C.
- I tempi sono approssimati. Massa e 5 volt dei pezzi si danno per collegati.
- I disegni delle schede sono semplificati: per i collegamenti veri vale lo schema del produttore.

Caratteri: Bricolage Grotesque e JetBrains Mono, licenza OFL in `font/`.

Logo: disegnato in `icona-scura.svg`, sul grigio delle icone di iPhone in modalità scura. Quello di prima è rimasto nella cartella: `icona.png`.
