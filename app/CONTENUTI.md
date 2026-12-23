# Come si scrivono i contenuti - Codice

Chi studia: adulto italiano che riparte da zero, vuole CAPIRE e non copiare. Regole: tutto in italiano corretto (accenti giusti),
tono diretto e adulto, "tu", frasi brevi. MAI emoji. Niente esempi presi dal lavoro.
Esempi da: palestra, cucina, musica, viaggi, giochi, spese di casa. Ogni comando di terminale va spiegato: a cosa serve e da dove viene
il nome (pwd = print working directory; -l = long).
Mai rivelare la soluzione in teoria, prompt, indizi o messaggi di prova: gli indizi vanno dal generico al preciso, UNO alla volta,
e nemmeno l'ultimo contiene il codice finale.

I file sono script semplici (niente import/export) che chiamano `P.aggiungi({...})`. Stringhe multilinea con backtick: attento a
`${`, backtick e backslash (usa String.raw se serve). I testi sono TESTO, non HTML; il codice in linea si scrive tra `backtick`
(l'app lo rende), quindi in JS usa stringhe tra virgolette doppie per i testi.

## Argomento
{ id:"py-variabili", area:"python"|"linux", ordine:1, titolo, sommario (una frase), richiede:["id"...],
  teoria:[ {t:"titolo",x}, {t:"p",x}, {t:"codice",x,esce:"uscita vera"}, {t:"nota",x} ],   // 6-12 blocchi, breve
  esempio:{ codice, passi:[{riga:1, x:"spiegazione"}...] },     // per linux: codice = sessione di terminale
  scoperte:[ {nome:"print", firma:"print(valore, ...)", cosa:"...", origine:"da dove viene il nome", esempio:"print('ciao')"} ],
  esercizi:[ ... ] }
`nome` delle scoperte Python: funzione "len", metodo ".upper", oppure costrutto fra: if for while def return break continue f-string.

## Esercizi: campi comuni
{ id:"py-variabili-1" (unico, stabile), tipo, fase:"guidato"|"autonomo"|"verifica"|"reverse", livello:1|2|3, titolo, chiede:"testo",
  indizi:["generico","più preciso","quasi"] (3), spiega:"perché, mostrata DOPO la risposta" }

### tipo "codice" (scrivere) e "modifica" (cambiare un programma già scritto) e "bug" (trovare e correggere)
 parte:"codice iniziale nell'editor" (per codice: solo commenti o quasi; mai mezza soluzione),
 prove:[{nome:"cosa controlla", codice:"assert ... , 'messaggio che aiuta senza dare la soluzione'", ingressi:["3"] opz.}],
 soluzione:"codice completo", note:["spiegazione della soluzione, passo per passo"]
 Nelle prove: `out` (testo dei print), `ns` (variabili/funzioni del programma, es. ns['doppio'](4)), `src`, `r.err`,
 `esegui(ingressi=[...], codice=src)` -> oggetto con .out .ns .err. Le prove devono accettare soluzioni diverse ma corrette,
 e bocciare chi stampa il risultato fisso (varia gli ingressi, o riesegui con `src` modificato, o chiama la funzione con altri valori).
 Per "modifica"/"bug" il codice di partenza deve FALLIRE almeno una prova.
### tipo "uscita": prevedi l'uscita.  codice, varianti:[{A:"3",B:"4"},...] opz. (almeno 3 quando possibile)
 nel codice {{A}} è sostituito. La risposta giusta NON si scrive: la calcola l'app eseguendo. Uscita corta (1-5 righe), deterministica, senza errori.
 `spiega` deve valere per tutte le varianti (può usare {{A}}).
### tipo "cambio": cosa succede se cambio... codice, cambia:{riga:2, con:"nuova riga completa"} (varianti ammesse) -> chi studia prevede la NUOVA uscita, che deve differire dalla vecchia
### tipo "riga": quale istruzione viene eseguita. codice, passo:1 -> chi studia tocca la riga; la risposta è la passo-esima riga tracciata
 (attenzione: anche `def` è un'istruzione eseguita)
### tipo "errore": perché dà errore. codice (deve davvero sollevare `eccezione:"TypeError"`), eccezione, scelte:[4 testi], giusta:indice, spiega
### tipo "scelta": domanda concettuale. codice opz., scelte:[3-4], giusta, spiega
### tipo "perche": domanda aperta. codice opz., criteri:["punto che una buona risposta tocca"...], modello:"risposta esemplare"
### tipo "missione" (solo linux)
 mondo:{ utente:"ada", dir:"/home/ada", file:{ "/home/ada/note.txt":{x:"testo", modo:"644"}, "/home/ada/foto/":{modo:"755"} } },
 obiettivi:[{x:"testo", fatto:(s)=>boolean}], soluzione:["comando",...], note:[...]
 `s` è lo stato del terminale: s.esiste(p) s.cartella(p) s.leggi(p) s.modo(p)->"644" s.dir s.storia (array di {riga, uscita, stato}).
 Un obiettivo di osservazione va verificato sull'uscita dei comandi, non sul comando esatto; più strade corrette devono valere.
 Gli obiettivi non devono essere già soddisfatti all'inizio, tranne quelli di tipo "non perdere X", segnati con garanzia:true.

### tipo "indagine" (Debugging Detective, in content/indagini.js, fase "indagine")
 codice (guasto), riga (dove sta il difetto), sano (versione corretta), causa, prove, note,
 prova:{modo:"ingressi"|"chiamata", buono:[dato, atteso]}: un test che distingue i due programmi; serve solo al controllo, l'app non lo mostra.

## Quanti esercizi per argomento
Python: 1-2 guidato, 2-3 autonomo, 2 verifica (tipo codice, nuovi rispetto agli altri), 7-9 reverse di tipi vari
(sempre: 2+ uscita con varianti, 1+ cambio, 1 riga, 1 errore, 1 perche, 1+ modifica o bug). Un argomento usa solo ciò che è già
stato insegnato in esso o nei precedenti. Linux: 1-2 guidato, 2 autonomo, 2 verifica (missione), 3-4 reverse (uscita e cambio si provano nel terminale simulato: `mondo` dà cartelle e file di partenza).

## Controllo
`node strumenti/controlla.mjs` prova ogni contenuto davvero. Deve finire senza errori.
