# Codice

App per imparare Python e il terminale di Linux capendo, non copiando. Funziona senza rete dopo la prima apertura, non usa account né servizi
a pagamento e non invia i tuoi dati a nessuno.

Indirizzo: https://francescomarzicola-eng.github.io/palestra-m0/app/

## Che cosa c'è
- Python, 5 argomenti: variabili, testo e tipi, condizioni, cicli, funzioni. 84 esercizi.
- Terminale Linux, 8 argomenti: muoversi, file, testo, tubi, permessi, ricerca, processi, script. 80 esercizi, 48 sono missioni da risolvere nel terminale.
- Un terminale libero in Laboratorio, con circa 80 comandi e un manuale in italiano (`man ls`).
- Reverse Engineering: prevedere l'uscita, seguire l'esecuzione, spiegare il perché.
- Debugging Detective: 6 casi. Prima l'ipotesi, poi un test che smascheri il guasto, infine la correzione.
- Ripassi dopo 1, 3, 7, 16, 35 e 80 giorni. Laboratorio libero, archivio delle tue funzioni, diario, copie di sicurezza.

Non ci sono ancora: Python intermedio, reti neurali, sincronizzazione automatica. Sicurezza ed elettronica sono in Root e Circuito.

## I file
| File | A che cosa serve |
|---|---|
| `index.html`, `stile.css`, `font/` | struttura e aspetto |
| `js/dati.js` | salvataggio (IndexedDB, con il vecchio nome `palestra` per non perdere i progressi), progressi, ripassi, copie di sicurezza |
| `js/app.js` | le schermate e gli esercizi |
| `js/terminale.js` | il computer Linux simulato: file, permessi, processi e i comandi |
| `js/editor.js` | l'editor di codice |
| `js/python.js`, `js/lavoratore.js` | accendono Python in un processo separato e lo fermano se non finisce |
| `py/motore.py` | esegue i tuoi programmi, controlla le prove, registra i passi |
| `py/` (gli altri) | Pyodide 314.0.8, cioè CPython 3.14.2 per il browser, non modificato |
| `content/` | lezioni ed esercizi: si modificano senza toccare il resto, vedi `CONTENUTI.md` |
| `sw.js` | copia i file sul dispositivo |
| `strumenti/` | controllano che ogni esercizio sia risolvibile |

Dipendenze: Pyodide (licenza MPL 2.0) e i caratteri Barlow (licenza OFL). Sono già dentro la cartella.

## Aprirla e modificarla su Linux Mint
Dentro la cartella `app`:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Avvia un piccolo server web, visibile solo dal tuo computer. `-m` sta per "module": esegue un modulo di Python come programma.
`--bind 127.0.0.1` lo lega all'indirizzo del computer stesso. Poi apri `http://localhost:8000`. Si ferma con Ctrl+C.

```bash
node strumenti/controlla.mjs
```

`node` esegue JavaScript fuori dal browser (va installato a parte): controlla tutti gli esercizi.

Dopo ogni modifica cambia `VERSIONE` in `sw.js`, altrimenti l'app continua a usare la copia vecchia.

## Limiti
- Il terminale è una simulazione: non esegue programmi veri e non ha rete. Mancano `awk`, `vim`, `ssh`, le funzioni di bash, `case`, `<<` e i processi con `&`: quando li scrivi, lo dice.
- Python gira nel browser: niente rete, niente programmi esterni. Per quelli serve Python su Linux.
- Un programma viene fermato se non finisce entro pochi secondi.
- Eliminare l'app elimina i progressi. Salva una copia dal Diario.
- Le soluzioni sono nei file di `content/`: l'app le nasconde, ma non è una cassaforte.
