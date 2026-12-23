# Radar

Un giornale personale: AI, tecnologia, sicurezza, mondo. Le fonti le scegli tu e l'edizione finisce.

Indirizzo: https://francescomarzicola-eng.github.io/palestra-m0/radar/

## Come funziona
1. Quattro volte al giorno GitHub avvia `raccogli.py` (lo dice `.github/workflows/radar.yml`).
2. Il programma legge i feed RSS elencati in `fonti.json`: sono elenchi di notizie che i siti pubblicano apposta per essere
   letti da programmi. RSS sta per "Really Simple Syndication", distribuzione davvero semplice.
3. Scrive l'edizione nel file `notizie.json`, sul ramo `dati`.
4. L'app la scarica e ne tiene una copia: senza rete rileggi quella.

Titoli e riassunti arrivano dai siti, abbreviati. Notizie salvate, lette e fonti spente restano sul tuo dispositivo.

## Aggiungere o togliere una fonte
Modifica `fonti.json`: servono nome, indirizzo del feed e lingua. Dopo il salvataggio su GitHub l'edizione si rifà da sola.
`giorni` dice quanto può essere vecchia una notizia in quell'argomento.

## Provarlo su Linux Mint
Dentro la cartella `radar`:

```bash
python3 raccogli.py /tmp/notizie.json
```

`python3` avvia Python versione 3; `/tmp` sta per "temporary", la cartella dei file provvisori. Stampa quali fonti hanno
risposto e scrive l'edizione. Non serve installare nulla.

## Limiti
- Gli orari di GitHub sono indicativi: può arrivare in ritardo.
- GitHub sospende le attività pianificate se il repository resta fermo a lungo (60 giorni). L'app avvisa quando l'edizione è vecchia;
  si riattiva dalla pagina Actions del repository.
- Se cambi un file dell'app, cambia anche `VERSIONE` in `sw.js`.

## Traduzione

`traduci.py` gira su GitHub dopo la raccolta e traduce titoli e riassunti inglesi con Opus-MT (Università di Helsinki), gratuito e senza chiavi. È una traduzione automatica: l'app la segna come "tradotta" e il bottone "Originale" mostra il testo inglese. Se cambi le regole, aumenta `VERSIONE` in `traduci.py`. Se la traduzione non riesce, l'edizione esce in lingua originale.

## Le foto

Le foto non stanno in questo repository: l'edizione contiene solo il loro indirizzo e il telefono le prende dal sito della notizia, che quindi vede la richiesta. Si spengono in Fonti, "Mostra le foto".

Logo: disegnato in `icona-scura.svg`, sul grigio delle icone di iPhone in modalità scura. Quello di prima è rimasto nella cartella: `icona.png`.
