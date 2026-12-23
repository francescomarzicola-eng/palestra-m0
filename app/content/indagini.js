// Debugging Detective: programmi guasti da diagnosticare.
// prova.modo: "ingressi" (risposte a input e uscita attesa) oppure "chiamata" (chiamata di funzione e valore atteso).
// prova.buono serve solo al controllo automatico: non viene mai mostrato.
P.aggiungiA("py-stringhe", [
  { id: "py-stringhe-ind1", tipo: "indagine", fase: "indagine", livello: 2, titolo: "La spesa che esplode",
    chiede: "Il programma chiede quante uova hai e quante ne compri, poi dice il totale.\n**Il reclamo:** \"Avevo 6 uova, ne ho comprate 4 e mi dice che ne ho 64.\"",
    codice: "in_casa = input(\"Uova in casa? \")\ncomprate = input(\"Uova comprate? \")\ntotale = in_casa + comprate\nprint(totale)", riga: 3,
    sano: "in_casa = input(\"Uova in casa? \")\ncomprate = input(\"Uova comprate? \")\ntotale = int(in_casa) + int(comprate)\nprint(totale)",
    prova: { modo: "ingressi", buono: ["2\n3", "5"] },
    causa: "`input` restituisce sempre testo. Fra due testi `+` non somma: li attacca. Il difetto si vede alla riga 3, ma nasce da come sono arrivati i dati.",
    indizi: ["6 e 4 che diventano 64: che operazione produce quel risultato?", "Chiediti di che tipo sono i due valori quando arrivano alla riga 3.", "Il segno `+` si comporta in modo diverso con numeri e con testo. Che cosa restituisce `input`?"],
    prove: [{ nome: "6 e 4 fanno 10", codice: "assert out.strip() == '10', 'Con 6 e 4 non esce 10.'", ingressi: ["6", "4"] }, { nome: "Funziona con altri numeri", codice: "assert out.strip() == '30', 'Con 12 e 18 il totale non torna.'", ingressi: ["12", "18"] }],
    note: ["I due testi vengono convertiti in numeri interi con `int` prima di essere sommati.", "Si può convertire anche subito, attorno a `input`: il risultato è lo stesso."],
    spiega: "Un numero sbagliato in modo strano (64 invece di 10) è spesso un problema di tipo, non di calcolo." }
]);
P.aggiungiA("py-condizioni", [
  { id: "py-condizioni-ind1", tipo: "indagine", fase: "indagine", livello: 2, titolo: "Il cinema e i ragazzi di 14 anni",
    chiede: "Regola del cinema: fino a 13 anni compresi il biglietto è `ridotto`, da 14 anni in su è `intero`.\n**Il reclamo:** \"Con mia figlia di 12 anni va bene, con mio nipote di 13 ho pagato intero.\"",
    codice: "eta = int(input(\"Quanti anni hai? \"))\nif eta < 13:\n    print(\"ridotto\")\nelse:\n    print(\"intero\")", riga: 2,
    sano: "eta = int(input(\"Quanti anni hai? \"))\nif eta <= 13:\n    print(\"ridotto\")\nelse:\n    print(\"intero\")",
    prova: { modo: "ingressi", buono: ["13", "ridotto"] },
    causa: "La riga 2 usa `<`, che esclude il 13. La regola dice \"compresi\".",
    indizi: ["Per quasi tutte le età il programma funziona. Per quali potrebbe sbagliare?", "Gli errori nelle condizioni si nascondono sul confine fra un caso e l'altro.", "Rileggi la parola \"compresi\" nella regola e poi il confronto alla riga 2."],
    prove: [{ nome: "Al confine, 13 anni", codice: "assert out.strip() == 'ridotto', 'A 13 anni il biglietto deve essere ridotto.'", ingressi: ["13"] }, { nome: "Subito dopo il confine", codice: "assert out.strip() == 'intero', 'A 14 anni il biglietto deve essere intero.'", ingressi: ["14"] }, { nome: "Un bambino piccolo", codice: "assert out.strip() == 'ridotto', 'A 5 anni il biglietto deve essere ridotto.'", ingressi: ["5"] }],
    note: ["Il confronto ora include il 13.", "Scrivere `eta < 14` è altrettanto corretto, con le età intere."],
    spiega: "I test più utili stanno sul confine: un'età a caso, come 30, non avrebbe scoperto nulla." },
  { id: "py-condizioni-ind2", tipo: "indagine", fase: "indagine", livello: 3, titolo: "Il voto sempre basso",
    chiede: "Il programma traduce un punteggio: da 90 in su `ottimo`, da 60 in su `sufficiente`, sotto 60 `da rifare`.\n**Il reclamo:** \"Ho fatto 95 e mi scrive solo sufficiente.\"",
    codice: "punti = int(input(\"Punti? \"))\nif punti >= 60:\n    print(\"sufficiente\")\nelif punti >= 90:\n    print(\"ottimo\")\nelse:\n    print(\"da rifare\")", riga: 2,
    sano: "punti = int(input(\"Punti? \"))\nif punti >= 90:\n    print(\"ottimo\")\nelif punti >= 60:\n    print(\"sufficiente\")\nelse:\n    print(\"da rifare\")",
    prova: { modo: "ingressi", buono: ["92", "ottimo"] },
    causa: "95 soddisfa già la condizione della riga 2, quindi Python non arriva mai a controllare la riga 4. Ogni condizione è giusta: è sbagliato l'ordine.",
    indizi: ["Prese una per una, le due condizioni sono corrette. Allora che cosa resta da guardare?", "Segui il numero 95 riga per riga: dove si ferma?", "In una catena `if`/`elif` vince la prima condizione vera."],
    prove: [{ nome: "95 è ottimo", codice: "assert out.strip() == 'ottimo', 'Con 95 deve uscire ottimo, e soltanto quello.'", ingressi: ["95"] }, { nome: "90 è già ottimo", codice: "assert out.strip() == 'ottimo', 'Il 90 è compreso in ottimo.'", ingressi: ["90"] }, { nome: "75 è sufficiente", codice: "assert out.strip() == 'sufficiente', 'Con 75 deve uscire sufficiente.'", ingressi: ["75"] }, { nome: "40 è da rifare", codice: "assert out.strip() == 'da rifare', 'Con 40 deve uscire da rifare.'", ingressi: ["40"] }],
    note: ["La condizione più severa va controllata per prima.", "Un'alternativa è scrivere entrambi i limiti: da 60 a 89."],
    spiega: "Righe tutte giuste possono formare un programma sbagliato: conta anche l'ordine." }
]);
P.aggiungiA("py-cicli", [
  { id: "py-cicli-ind1", tipo: "indagine", fase: "indagine", livello: 2, titolo: "L'ultimo giorno sparito",
    chiede: "Il programma somma i numeri da 1 al numero scelto, compreso. Con 4 deve fare 1 + 2 + 3 + 4.\n**Il reclamo:** \"Con 4 mi dà 6. Con 1 mi dà 0.\"",
    codice: "fine = int(input(\"Fino a che numero? \"))\ntotale = 0\nfor n in range(1, fine):\n    totale = totale + n\nprint(totale)", riga: 3,
    sano: "fine = int(input(\"Fino a che numero? \"))\ntotale = 0\nfor n in range(1, fine + 1):\n    totale = totale + n\nprint(totale)",
    prova: { modo: "ingressi", buono: ["3", "6"] },
    causa: "`range` si ferma prima del secondo numero: alla riga 3 l'ultimo valore non viene mai visitato.",
    indizi: ["Quanto manca al risultato giusto? Quel numero ti ricorda qualcosa?", "Elenca a mano i valori che `n` prende quando `fine` vale 4.", "Il secondo numero dato a `range` è compreso o escluso?"],
    prove: [{ nome: "Fino a 4 fa 10", codice: "assert out.strip() == '10', 'Con 4 il totale deve essere 10.'", ingressi: ["4"] }, { nome: "Fino a 1 fa 1", codice: "assert out.strip() == '1', 'Con 1 il totale deve essere 1.'", ingressi: ["1"] }, { nome: "Fino a 10 fa 55", codice: "assert out.strip() == '55', 'Con 10 il totale deve essere 55.'", ingressi: ["10"] }],
    note: ["Spostando in avanti di uno la fine, anche l'ultimo numero viene visitato."],
    spiega: "È l'errore di uno: il più comune nei cicli. Provare il caso più piccolo, 1, lo smaschera subito." }
]);
P.aggiungiA("py-funzioni", [
  { id: "py-funzioni-ind1", tipo: "indagine", fase: "indagine", livello: 2, titolo: "La funzione che si arrende presto",
    chiede: "`conta_a(parola)` deve restituire quante lettere `a` ci sono nella parola.\n**Il reclamo:** \"Con `banana` mi risponde 0, con `ala` mi risponde 1.\"",
    codice: "def conta_a(parola):\n    quante = 0\n    for lettera in parola:\n        if lettera == \"a\":\n            quante = quante + 1\n        return quante", riga: 6,
    sano: "def conta_a(parola):\n    quante = 0\n    for lettera in parola:\n        if lettera == \"a\":\n            quante = quante + 1\n    return quante",
    prova: { modo: "chiamata", buono: ["conta_a('banana')", "3"] },
    causa: "Il `return` della riga 6 è dentro il ciclo: la funzione termina dopo la prima lettera.",
    indizi: ["Con `ala` risponde 1 e con `banana` 0. Che cosa distingue l'inizio delle due parole?", "Quante lettere vengono davvero esaminate?", "Guarda i rientri: quali istruzioni appartengono al ciclo?"],
    prove: [{ nome: "banana ne ha 3", codice: "assert ns['conta_a']('banana') == 3, 'Con banana il risultato deve essere 3.'" }, { nome: "ala ne ha 2", codice: "assert ns['conta_a']('ala') == 2, 'Con ala il risultato deve essere 2.'" }, { nome: "Parola senza a", codice: "assert ns['conta_a']('sole') == 0, 'Con sole il risultato deve essere 0.'" }, { nome: "Parola vuota", codice: "assert ns['conta_a']('') == 0, 'Con una parola vuota il risultato deve essere 0.'" }],
    note: ["Con un rientro in meno, `return` si esegue a ciclo finito."],
    spiega: "`return` chiude la funzione all'istante, ovunque si trovi. In Python anche uno spazio cambia il significato." },
  { id: "py-funzioni-ind2", tipo: "indagine", fase: "indagine", livello: 3, titolo: "Lo sconto fantasma",
    chiede: "`prezzo_finale(prezzo, sconto)` toglie dal prezzo la percentuale di sconto. Con 200 e 10 deve restituire 180.\n**Il reclamo:** \"Con 100 euro è sempre giusto. Con gli altri prezzi no.\"",
    codice: "def prezzo_finale(prezzo, sconto):\n    da_togliere = sconto\n    finale = prezzo - da_togliere\n    return finale", riga: 2,
    sano: "def prezzo_finale(prezzo, sconto):\n    da_togliere = prezzo * sconto / 100\n    finale = prezzo - da_togliere\n    return finale",
    prova: { modo: "chiamata", buono: ["prezzo_finale(50, 10)", "45"] },
    causa: "La riga 2 tratta la percentuale come se fosse una cifra in euro. Con 100 le due cose coincidono, e il difetto resta nascosto.",
    indizi: ["Perché proprio con 100 il conto torna?", "Calcola a mano il 10 per cento di 200 e confrontalo con quello che toglie la funzione.", "Una percentuale dipende dal prezzo. Quale riga dovrebbe tenerne conto?"],
    prove: [{ nome: "200 con il 10 per cento", codice: "assert abs(ns['prezzo_finale'](200, 10) - 180) < 0.001, 'Con 200 e 10 deve restituire 180.'" }, { nome: "50 con il 20 per cento", codice: "assert abs(ns['prezzo_finale'](50, 20) - 40) < 0.001, 'Con 50 e 20 deve restituire 40.'" }, { nome: "Senza sconto", codice: "assert ns['prezzo_finale'](80, 0) == 80, 'Con sconto 0 il prezzo non cambia.'" }],
    note: ["La cifra da togliere è una parte del prezzo: prezzo per sconto diviso 100."],
    spiega: "Un test può passare per coincidenza. Scegli valori che non si somiglino: 100 è comodo, e proprio per questo inganna." }
]);
