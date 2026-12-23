> Qui ci sono otto app, ognuna nella sua cartella con il suo `LEGGIMI.md`: **Codice** (`app/`), **Radar** (`radar/`), **Risparmi** (`risparmi/`), **Diario** (`diario/`), **Sbarra** (`base/`), **Root** (`root/`, sicurezza e reti), **Laboratorio** (`laboratorio/`, chimica) e **Circuito** (`circuito/`, Arduino e schede). `comune/` contiene i pezzi condivisi, `nuvola/` monta Risparmi e Sbarra in una pagina privata dentro Claude. Qui sotto c'è la prova tecnica M0.

# Palestra M0: prova tecnica

M0 risponde a una sola domanda: **un iPhone 16 Pro regge Python offline dentro un'app web installata?**
Non è l'inizio dell'app completa: niente lezioni, esercizi o progressi.

Non dipende da Claude né da servizi a pagamento. Tutto quello che serve è in questa cartella.

## 1. Aprirla su Linux Mint

Apri il terminale nella cartella in cui hai scaricato lo zip.

```bash
unzip palestra-m0.zip
```
`unzip` = "un-zip", apri la compressione. Estrae la cartella `palestra-m0`.

```bash
cd palestra-m0
```
`cd` = *change directory*, cambia cartella.

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```
Accende un piccolo server web con il Python già presente in Mint.
- `python3` = l'interprete Python, versione 3.
- `-m` = *module*: esegue un modulo della libreria, qui `http.server`.
- `8000` = la porta su cui ascolta.
- `--bind 127.0.0.1` = *bind*, legare: risponde solo a questo computer.

Apri `http://localhost:8000` nel browser. Per spegnere il server premi Ctrl+C.

Aprire `index.html` con un doppio clic **non funziona**: i browser permettono moduli, worker e service worker
solo da un indirizzo web (`https`, oppure `localhost`).

## 2. Modificarla

Ogni file è testo: puoi usare `xed nomefile` (l'editor di Mint) o quello che preferisci. Non c'è nulla da compilare.

**Dopo ogni modifica cambia `VERSIONE` in `sw.js`** (per esempio da `m0-1` a `m0-2`), ricarica, poi chiudi tutte le
schede dell'app e riaprila. Altrimenti continui a vedere la copia vecchia: è l'effetto voluto di "nessun aggiornamento
a sorpresa". Mentre fai esperimenti, in Chromium puoi spuntare "Bypass for network" (F12, Application, Service workers).

Se aggiungi un file, aggiungilo anche all'elenco `FILE` in `sw.js`, o mancherà senza rete.

## 3. Metterla sull'iPhone

Serve un indirizzo `https`. Con GitHub Pages è gratis; **con il piano gratuito il repository deve essere pubblico**, quindi
non metterci nulla di privato. Il codice che scrivi nell'app resta sul telefono e non finisce lì.

1. Su github.com crea un repository pubblico, per esempio `palestra-m0`.
2. Scegli "uploading an existing file" e trascina **il contenuto** della cartella, compresa `py`. Conferma con "Commit changes".
3. In Settings, Pages: "Deploy from a branch", ramo `main`, cartella `/ (root)`, Save.
4. Dopo qualche minuto la pagina mostra l'indirizzo, del tipo `https://tuonome.github.io/palestra-m0/`.
5. Aprilo **in Safari** sull'iPhone, poi Condividi, Aggiungi alla schermata Home.
6. Apri l'app **dalla schermata Home con la rete attiva** e aspetta "pronto, tutti i file sono copiati". È importante:
   l'app installata può avere una memoria separata da Safari.

Poi segui `PROVE.md`.

## 4. Struttura

| File | Compito |
|---|---|
| `index.html` | Che cosa c'è nella pagina |
| `stile.css` | Che aspetto ha |
| `app.js` | Collega i pezzi: editor, pulsanti, registro, prove |
| `memoria.js` | Salva e rilegge dal database del browser |
| `python.js` | Accende Python, gli manda il codice, lo spegne se non finisce |
| `lavoratore.js` | Gira a parte ed esegue Python |
| `sw.js` | Copia i file e li serve senza rete |
| `manifest.webmanifest` | Nome, icona e modo di apertura dell'app installata |
| `icona.png` | Icona |
| `py/` | Pyodide: Python compilato per il browser. Non va modificato |
| `PROVE.md` | Cosa è stato provato e cosa devi provare tu |

### Il viaggio di un programma

```
tocchi Esegui -> app.js -> python.js -> [messaggio] -> lavoratore.js -> Pyodide
                                                                          |
schermo <------- app.js <- python.js <- [messaggio] <------- uscita, errore
```

`python.js` e `lavoratore.js` non condividono variabili: si scambiano solo messaggi. Per questo la pagina può spegnere
Python quando un ciclo non finisce mai, e riaccenderlo.

## 5. Dipendenze

| Dipendenza | Versione | Licenza | Dove |
|---|---|---|---|
| Pyodide (contiene CPython 3.14.2) | 314.0.8, bloccata | MPL-2.0; CPython: PSF | `py/`, dal pacchetto npm `pyodide`, file non modificati |

Nessun'altra libreria, nessun font esterno, nessuna chiamata a siti esterni. Per sviluppare bastano un browser e Python 3.

## 6. Limiti noti

- `input()` non è gestito: Python risponde con `EOFError`.
- **Rete falsa:** in Pyodide un socket può sembrare connesso senza esserlo davvero. Non fidarti: M0 non lo blocca ancora.
- Processi (`subprocess`) e thread non esistono nel browser. Per quelli serve il Python di Linux Mint.
- Un programma viene fermato dopo 10 secondi.
- Il salvataggio parte 0,3 secondi dopo l'ultimo tasto: ciò che scrivi in quell'istante può andare perso.
- Il codice è salvato solo su quel dispositivo. Esportazione e copie di riserva non fanno parte di M0: ciò che ti interessa, copialo altrove.

## 7. Domande per la revisione

Prima di M1 prova a rispondere con parole tue. Se una non ti torna, ci si ferma lì.

1. Perché Python gira in un worker e non nella pagina?
2. Che cosa succede, passo per passo, quando un ciclo non finisce mai?
3. Al secondo avvio senza rete, chi fornisce i file al browser?
4. Perché modificare `app.js` senza toccare `sw.js` non cambia quello che vedi?
5. Dove si trova il tuo codice salvato? In quali casi puoi perderlo?
6. Perché JavaScript rifà il calcolo nella prova "Python è reale"? Che cosa dimostra, e che cosa no?
