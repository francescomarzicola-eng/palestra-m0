# Prove di M0

Due tabelle separate, da non confondere. La prima **non dice nulla di certo su Safari**: usa un motore diverso (Chromium).

## A. Fatte al computer: Chromium su Linux, finestra grande come un iPhone

| Prova | Esito |
|---|---|
| Python pronto | circa 1,5 s |
| Programmi, funzioni ricorsive, accenti, errori con riga giusta | riuscita |
| Prova "Python è reale" | 3 su 3 |
| Ciclo infinito | fermato a 10 s, poi Python riparte |
| Riapertura del browser con il server spento | riuscita: codice recuperato, Python funziona |
| Processo ucciso di colpo, 1 s dopo l'ultima modifica | codice recuperato |
| Aggiornamento di versione | entra solo dopo la chiusura, codice conservato |
| Pubblicazione in una sottocartella, come su GitHub Pages | riuscita |
| Richieste a siti esterni | nessuna |

**Non provati qui:** Safari, installazione sulla Home, tastiera di iOS, memoria dell'iPhone, GitHub Pages vero, Linux Mint.

## B. Da fare sul tuo iPhone 16 Pro

Versione di iOS: 26.7.3  Data: 23 dicembre 2026

"Rapporto" = letto nel rapporto copiato dall'app. "Riferito" = visto da chi ha fatto la prova, senza rapporto.

| N. | Che cosa fare | Si passa se | Esito |
|---|---|---|---|
| 1 | Installa dalla condivisione di Safari e apri dalla Home | "Aperta da: schermata Home" e nessuna barra di Safari | | superata (rapporto) |
| 2 | Aspetta lo Stato | "pronto, tutti i file sono copiati"; Python entro 5 s | | superata: 1,7 s (rapporto) |
| 3 | Avvia "Python è reale?" | 3 riuscite su 3 | | superata: 3 su 3 (rapporto) |
| 4 | Modalità aereo **e Wi-Fi spento**. Chiudi l'app dal selettore, riapri. 5 volte | si apre 5 su 5 ed esegue un programma | | funziona (riferito); 5 riaperture non documentate |
| 5 | Scrivi una riga, aspetta 1 s, chiudi dal selettore, riapri | la riga c'è | | funziona (riferito) |
| 6 | Scrivi una riga e chiudi **subito** | annota quanto si è perso | |
| 7 | Vai in un'altra app per 10 minuti, torna, esegui | funziona; annota se l'app si è ricaricata | |
| 8 | Scrivi un programma di 15 righe con la tastiera del telefono | cursore sempre visibile, apici dritti | |
| 9 | Premi Esegui 20 volte, riapri l'app 10 volte | nessuna chiusura improvvisa | |
| 10 | `while True:` e sotto, rientrato, `pass` | si ferma a 10 s e poi Python riparte | |
| 11 | Riapri dopo 8 giorni | il codice c'è ancora (non blocca la revisione) | |

"Aperture e chiusure" registra tutto da solo. Una fine "in primo piano" è un indizio di chiusura improvvisa, non una
certezza: iOS non avvisa sempre. Alla fine tocca "Copia il rapporto" e incollalo dove vuoi: contiene modello del browser, stato e
orari, non il tuo codice.

**Se falliscono la 2, la 3 o la 4, l'architettura va rivista prima di M1.**
