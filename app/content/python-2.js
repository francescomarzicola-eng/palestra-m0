P.aggiungi({
  id: "py-cicli", area: "python", ordine: 4, titolo: "Cicli",
  sommario: "Far ripetere le istruzioni al computer, sapendo sempre quante volte e perché si ferma.",
  richiede: ["py-condizioni"],
  teoria: [
    { t: "p", x: "Un ciclo ripete un blocco di istruzioni. Come con `if`, il blocco è la parte rientrata sotto i due punti: ciò che è rientrato si ripete, ciò che torna a sinistra si esegue una volta sola, a ciclo finito." },
    { t: "titolo", x: "while: ripeti finché la condizione è vera" },
    { t: "codice", x: `bicchieri = 0
while bicchieri < 3:
    bicchieri = bicchieri + 1
    print("Bevuti:", bicchieri)
print("Basta così")`, esce: `Bevuti: 1
Bevuti: 2
Bevuti: 3
Basta così` },
    { t: "nota", x: "Python controlla la condizione prima di ogni giro, non a metà. Se è falsa già all'inizio, il blocco non parte mai. Se nel blocco nulla la fa diventare falsa, il ciclo non finisce più: chiediti sempre quale riga avvicina la fine." },
    { t: "titolo", x: "for e range: ripeti un numero noto di volte" },
    { t: "p", x: "`for` prende i valori uno alla volta e li mette in una variabile. `range(5)` produce 0, 1, 2, 3, 4: cinque numeri, ma il 5 non c'è. `range(2, 5)` parte da 2 e si ferma prima di 5. `range(2, 10, 3)` avanza di 3 alla volta: 2, 5, 8. Con un passo negativo si scende: `range(3, 0, -1)` dà 3, 2, 1." },
    { t: "codice", x: `for serie in range(1, 4):
    print("Serie", serie)

for lettera in "do":
    print(lettera)`, esce: `Serie 1
Serie 2
Serie 3
d
o` },
    { t: "titolo", x: "Contatori e accumulatori" },
    { t: "p", x: "Un contatore aumenta di 1 quando succede qualcosa. Un accumulatore raccoglie: somma numeri o attacca pezzi di testo. Entrambi hanno bisogno di un valore di partenza. `totale += 5` è la forma breve di `totale = totale + 5`." },
    { t: "codice", x: `totale = 0
for spesa in range(10, 40, 10):
    totale += spesa
print(totale)`, esce: `60` },
    { t: "p", x: "`break` esce subito dal ciclo. `continue` abbandona solo il giro in corso e passa al successivo. Di solito stanno dentro un `if`." },
    { t: "codice", x: `for piano in range(1, 6):
    if piano == 2:
        continue
    if piano == 4:
        break
    print("Piano", piano)`, esce: `Piano 1
Piano 3` },
    { t: "nota", x: "Un ciclo può contenerne un altro. Per ogni giro di quello esterno, quello interno ricomincia da capo e fa tutti i suoi giri. `break` e `continue` agiscono solo sul ciclo più vicino che li contiene." }
  ],
  esempio: {
    codice: `parola = "banana"
quante = 0
nuova = ""
for lettera in parola:
    if lettera == "a":
        quante += 1
        nuova = nuova + "o"
    else:
        nuova = nuova + lettera
print(quante, nuova)`,
    passi: [
      { riga: 2, x: "Il contatore parte da 0, prima del ciclo: ancora non abbiamo visto nessuna lettera." },
      { riga: 3, x: "L'accumulatore di testo parte dalla stringa vuota, che è lo zero dei testi." },
      { riga: 4, x: "A ogni giro `lettera` riceve il carattere successivo: b, a, n, a, n, a. Sei caratteri, sei giri." },
      { riga: 5, x: "La domanda viene rifatta per ogni carattere, con il valore di quel giro." },
      { riga: 6, x: "Solo quando la lettera è una a il contatore sale di 1." },
      { riga: 7, x: "Al posto della a attacchiamo una o in fondo al testo costruito finora." },
      { riga: 9, x: "Le altre lettere vengono ricopiate così come sono." },
      { riga: 10, x: "Questa riga non è rientrata: si esegue una volta sola, a ciclo finito. Stampa 3 bonono." }
    ]
  },
  scoperte: [
    { nome: "while", firma: "while condizione:", cosa: "Ripete il blocco finché la condizione è vera.", origine: "In inglese while significa mentre, finché.", esempio: "n = 3\nwhile n > 0:\n    print(n)\n    n -= 1" },
    { nome: "for", firma: "for variabile in valori:", cosa: "Fa un giro per ogni valore, mettendolo nella variabile.", origine: "In inglese for significa per: per ogni valore, fai questo.", esempio: "for lettera in 'ciao':\n    print(lettera)" },
    { nome: "range", firma: "range(inizio, fine, passo)", cosa: "Produce numeri interi da inizio fino a prima di fine. Con un solo argomento parte da 0.", origine: "In inglese range significa intervallo.", esempio: "for n in range(1, 10, 2):\n    print(n)" },
    { nome: "break", firma: "break", cosa: "Esce subito dal ciclo più vicino.", origine: "In inglese break significa rompere, interrompere.", esempio: "for n in range(10):\n    if n == 3:\n        break\n    print(n)" },
    { nome: "continue", firma: "continue", cosa: "Salta il resto del giro in corso e passa al prossimo.", origine: "In inglese continue significa continuare: il ciclo prosegue.", esempio: "for n in range(5):\n    if n == 2:\n        continue\n    print(n)" }
  ],
  esercizi: [
    {
      id: "py-cicli-1", tipo: "codice", fase: "guidato", livello: 1, titolo: "Conto alla rovescia",
      chiede: "Prima di una serie serve un conto alla rovescia. Chiedi con `input` un numero intero, stampa i numeri da quello fino a 1, uno per riga, poi stampa `Via!` una volta sola.",
      parte: `# 1. chiedi il numero e trasformalo in intero
# 2. ripeti: stampa e scendi di uno
# 3. alla fine, una volta sola, il via
`,
      prove: [
        { nome: "Partendo da 3", ingressi: ["3"], codice: `righe = out.split()
assert righe, 'Non hai stampato nulla.'
assert righe[0] == '3', 'Il primo numero stampato deve essere quello scritto da chi usa il programma.'
assert '0' not in righe, 'Lo zero non va stampato: controlla quando il ciclo si ferma.'
assert righe.count('Via!') == 1, 'Via! deve comparire una volta sola: guarda se la sua riga è dentro o fuori dal ciclo.'
assert righe == ['3', '2', '1', 'Via!'], 'La sequenza non è quella richiesta: rileggi i numeri stampati uno per uno.'` },
        { nome: "Partendo da 5", ingressi: ["5"], codice: `assert out.split() == ['5', '4', '3', '2', '1', 'Via!'], 'Con un altro numero di partenza la sequenza non torna.'` },
        { nome: "Partendo da 1", ingressi: ["1"], codice: `assert out.split() == ['1', 'Via!'], 'Con 1 deve uscire un solo numero, poi il via.'` }
      ],
      indizi: ["Una variabile contiene il numero attuale. Che cosa deve succederle a ogni giro?", "Puoi usare `while` con una condizione che resta vera finché ci sono numeri da stampare, oppure `range` con un passo negativo.", "Se usi `while`, nel blocco servono due azioni: stampare, poi togliere 1. Se usi `range`, ricorda che la fine è esclusa anche quando si scende."],
      soluzione: `n = int(input("Da quanto parto? "))
while n > 0:
    print(n)
    n -= 1
print("Via!")`,
      note: ["`int` serve perché `input` restituisce sempre testo.", "La condizione `n > 0` è vera per 1 e falsa per 0: per questo l'ultimo numero stampato è 1.", "`n -= 1` è la riga che porta verso la fine. Senza, il ciclo non terminerebbe.", "`Via!` non è rientrato, quindi si stampa solo a ciclo finito."],
      spiega: "Un `while` ha tre parti da controllare sempre: il valore di partenza, la condizione e la riga che cambia il valore."
    },
    {
      id: "py-cicli-2", tipo: "codice", fase: "guidato", livello: 1, titolo: "Allenamento a scala",
      chiede: "In un allenamento a scala fai 1 ripetizione nella prima serie, 2 nella seconda, 3 nella terza e così via. Chiedi quante serie farai e stampa solo il totale delle ripetizioni. Con 3 serie il totale è 6.",
      parte: `# 1. chiedi il numero di serie
# 2. prepara un totale
# 3. a ogni serie, aggiungi le sue ripetizioni
# 4. stampa il totale
`,
      prove: [
        { nome: "Con 4 serie", ingressi: ["4"], codice: `v = out.split()
assert v, 'Non hai stampato nulla.'
assert len(v) == 1, 'Va stampato solo il totale finale: controlla il rientro di print e togli altri testi.'
assert v[0] != '6', 'Manca l\\'ultima serie: ricorda dove si ferma range.'
assert v[0] == '10', 'Il totale non torna: fai il conto a mano, giro per giro.'` },
        { nome: "Con 10 serie", ingressi: ["10"], codice: `assert out.strip() == '55', 'Con 10 serie il totale non torna.'` },
        { nome: "Con 1 serie", ingressi: ["1"], codice: `assert out.strip() == '1', 'Con una serie sola il totale è una ripetizione.'` }
      ],
      indizi: ["Serve un accumulatore: quanto vale prima che inizi l'allenamento?", "Il numero della serie coincide con le ripetizioni da aggiungere. Fai in modo che la variabile del `for` valga 1, poi 2, poi 3.", "`range` esclude la fine: perché l'ultima serie sia compresa, la fine deve cadere subito dopo di essa. Il `print` va fuori dal ciclo."],
      soluzione: `serie = int(input("Quante serie? "))
totale = 0
for ripetizioni in range(1, serie + 1):
    totale += ripetizioni
print(totale)`,
      note: ["`totale = 0` sta prima del ciclo, così viene eseguito una volta sola.", "`range(1, serie + 1)` arriva fino a `serie` compresa.", "A ogni giro il totale tiene ciò che aveva e aggiunge il numero nuovo."],
      spiega: "Lo schema è sempre lo stesso: parti da un valore neutro, aggiungi nel ciclo, usa il risultato dopo il ciclo."
    },
    {
      id: "py-cicli-3", tipo: "codice", fase: "autonomo", livello: 1, titolo: "Conta una lettera",
      chiede: "Chiedi una parola, poi chiedi una lettera. Stampa solo quante volte la lettera compare nella parola. Per ora fai distinzione tra maiuscole e minuscole.",
      parte: `# prima input: la parola - seconda input: la lettera
`,
      prove: [
        { nome: "Lettera ripetuta", ingressi: ["mandolino", "o"], codice: `assert out.strip(), 'Non hai stampato nulla.'
assert len(out.split()) == 1, 'Stampa un solo numero, dopo aver guardato tutta la parola.'
assert out.strip() == '2', 'Il conteggio non torna: segui il contatore lettera per lettera.'` },
        { nome: "Lettera assente", ingressi: ["flauto", "z"], codice: `assert out.strip() == '0', 'Se la lettera non c\\'è, il risultato deve essere zero.'` },
        { nome: "Prima e ultima posizione", ingressi: ["arpa", "a"], codice: `assert out.strip() == '2', 'Controlla di guardare anche la prima e l\\'ultima lettera.'` }
      ],
      indizi: ["Devi guardare i caratteri della parola uno alla volta.", "Ti servono un contatore che parte da 0 e un `if` dentro il ciclo.", "Nel ciclo confronta il carattere del giro con la lettera cercata; solo se sono uguali il contatore cresce. Stampa quando il ciclo è finito."],
      soluzione: `parola = input("Parola: ")
cercata = input("Lettera: ")
quante = 0
for carattere in parola:
    if carattere == cercata:
        quante += 1
print(quante)`,
      note: ["`for carattere in parola` scorre la stringa senza bisogno di indici.", "Il contatore cambia solo nei giri in cui il confronto è vero.", "Se il confronto non è mai vero, resta il valore di partenza: 0, che è la risposta giusta."],
      spiega: "Contare significa scorrere tutto, porre una domanda a ogni elemento e aumentare il contatore solo quando la risposta è sì."
    },
    {
      id: "py-cicli-4", tipo: "codice", fase: "autonomo", livello: 2, titolo: "Soldi per il viaggio",
      chiede: "Vuoi mettere da parte dei soldi per un viaggio. Chiedi il costo del viaggio, poi quanto metti via ogni settimana (due interi positivi). Stampa solo dopo quante settimane hai abbastanza soldi. Con costo 100 e quota 30 servono 4 settimane.",
      parte: `# prima input: il costo - seconda input: la quota settimanale
`,
      prove: [
        { nome: "Quando avanza qualcosa", ingressi: ["100", "30"], codice: `assert out.strip(), 'Non hai stampato nulla.'
assert len(out.split()) == 1, 'Stampa un solo numero, alla fine.'
assert out.strip() == '4', 'Dopo quella settimana i soldi non bastano ancora, oppure bastavano già prima.'` },
        { nome: "Quando la cifra è esatta", ingressi: ["90", "30"], codice: `assert out.strip() == '3', 'Se la cifra raccolta è uguale al costo, basta: controlla il confronto nella condizione.'` },
        { nome: "Quando basta la prima settimana", ingressi: ["20", "50"], codice: `assert out.strip() == '1', 'Se la prima quota copre già il costo, serve una settimana.'` },
        { nome: "Con cifre più grandi", ingressi: ["1000", "35"], codice: `assert out.strip() == '29', 'Con altre cifre il numero di settimane non torna.'` }
      ],
      indizi: ["Non sai in anticipo quanti giri servono: quale dei due cicli è più adatto?", "Tieni due variabili: i soldi raccolti e le settimane passate. Cambiano entrambe a ogni giro.", "Continua finché i soldi raccolti sono meno del costo. Chiediti cosa deve succedere quando sono esattamente uguali."],
      soluzione: `costo = int(input("Costo del viaggio: "))
quota = int(input("Quota a settimana: "))
raccolti = 0
settimane = 0
while raccolti < costo:
    raccolti += quota
    settimane += 1
print(settimane)`,
      note: ["`raccolti` è un accumulatore, `settimane` un contatore.", "Con `<` il ciclo si ferma appena i soldi sono uguali o superiori al costo. Con `<=` farebbe un giro di troppo quando la cifra è esatta.", "Si può arrivare al risultato anche con la divisione, facendo attenzione al resto."],
      spiega: "Quando il numero di giri dipende da ciò che succede strada facendo, `while` esprime bene l'idea: continua finché non basta."
    },
    {
      id: "py-cicli-5", tipo: "codice", fase: "verifica", livello: 2, titolo: "Lo scontrino",
      chiede: "Chiedi quante spese ci sono (almeno una), poi chiedi l'importo di ciascuna: sono interi positivi. Alla fine stampa due righe: `Totale: ` seguito dalla somma e `Massima: ` seguito dalla spesa più alta. Le liste non servono.",
      parte: `# prima input: quante spese - poi una input per ogni spesa
`,
      prove: [
        { nome: "Massima in mezzo", ingressi: ["3", "5", "20", "7"], codice: `assert 'Totale: 32' in out, 'La riga del totale non torna. Controlla anche maiuscole e spazi.'
assert 'Massima: 20' in out, 'La spesa più alta non torna. Controlla anche maiuscole e spazi.'
assert len(out.strip().split(chr(10))) == 2, 'Vanno stampate due righe in tutto, alla fine.'` },
        { nome: "Massima all'inizio", ingressi: ["4", "50", "3", "9", "1"], codice: `assert 'Totale: 63' in out, 'Con quattro spese il totale non torna.'
assert 'Massima: 50' in out, 'La spesa più alta era la prima: una successiva l\\'ha sostituita per sbaglio?'` },
        { nome: "Massima alla fine", ingressi: ["2", "4", "11"], codice: `assert 'Totale: 15' in out, 'Controlla di sommare anche l\\'ultima spesa.'
assert 'Massima: 11' in out, 'Controlla di confrontare anche l\\'ultima spesa.'` },
        { nome: "Una spesa sola", ingressi: ["1", "8"], codice: `assert 'Totale: 8' in out and 'Massima: 8' in out, 'Con una spesa sola, totale e massima coincidono.'` }
      ],
      indizi: ["Mentre scorri le spese devi ricordare due cose diverse: quali?", "Una variabile accumula la somma. Un'altra conserva la spesa più alta vista finora.", "A ogni giro leggi un importo, aggiungilo alla somma, poi confrontalo con il record: quando deve prenderne il posto?"],
      soluzione: `quante = int(input("Quante spese? "))
totale = 0
massima = 0
for i in range(quante):
    spesa = int(input("Importo: "))
    totale += spesa
    if spesa > massima:
        massima = spesa
print(f"Totale: {totale}")
print(f"Massima: {massima}")`,
      note: ["`input` sta dentro il ciclo: ogni giro legge una spesa nuova nella stessa variabile.", "`massima` si comporta come un record: cambia solo quando arriva un valore più alto.", "Partire da 0 va bene perché gli importi sono positivi."],
      spiega: "Non serve conservare tutti i valori: basta aggiornare, a ogni giro, il riassunto che ti interessa."
    },
    {
      id: "py-cicli-6", tipo: "codice", fase: "verifica", livello: 3, titolo: "Tre tentativi",
      chiede: "La parola segreta del gioco è `chitarra`. Chiedi la parola al massimo tre volte. Appena è giusta stampa `Entri` e smetti di chiedere. Dopo tre errori stampa `Bloccato`. Deve uscire una sola delle due scritte, una volta sola.",
      parte: `# al massimo tre domande, ma ci si può fermare prima
`,
      prove: [
        { nome: "Giusta al primo colpo", ingressi: ["chitarra"], codice: `assert out.split() == ['Entri'], 'Con la parola giusta subito deve uscire solo Entri.'` },
        { nome: "Giusta al secondo tentativo", ingressi: ["flauto", "chitarra", "arpa"], codice: `assert out.split() == ['Entri'], 'Con la parola giusta al secondo tentativo deve uscire solo Entri, una volta.'` },
        { nome: "Giusta all'ultimo tentativo", ingressi: ["flauto", "arpa", "chitarra"], codice: `assert out.split() == ['Entri'], 'Anche il terzo tentativo è valido: non deve uscire Bloccato.'` },
        { nome: "Tre errori", ingressi: ["flauto", "arpa", "tromba", "chitarra"], codice: `assert 'Entri' not in out, 'Il quarto tentativo non deve esistere.'
assert out.split() == ['Bloccato'], 'Dopo tre errori deve uscire solo Bloccato, una volta sola e non a ogni errore.'` }
      ],
      indizi: ["Sai il massimo dei giri, ma puoi uscire prima: quale istruzione interrompe un ciclo?", "A ciclo finito devi sapere come è finito: parola trovata o tentativi esauriti. Una variabile può ricordarlo.", "Prepara prima del ciclo una variabile che vale `False`. Cambiala quando la parola è giusta, poi esci. Decidi cosa stampare solo dopo il ciclo."],
      soluzione: `trovata = False
for tentativo in range(3):
    parola = input("Parola segreta: ")
    if parola == "chitarra":
        trovata = True
        break
if trovata:
    print("Entri")
else:
    print("Bloccato")`,
      note: ["`range(3)` garantisce al massimo tre domande.", "`break` evita di chiedere ancora dopo la risposta giusta.", "`trovata` ricorda perché il ciclo è finito. Senza questa informazione, le due situazioni sarebbero indistinguibili dopo il ciclo."],
      spiega: "Un ciclo che può finire per due motivi diversi ha bisogno di qualcosa che ricordi quale dei due si è verificato."
    },
    {
      id: "py-cicli-7", tipo: "uscita", fase: "reverse", livello: 1, titolo: "Fin dove arriva range",
      chiede: "Che cosa stampa questo programma? Scrivi prima su un foglio i valori presi da `i`, uno per uno.",
      codice: `totale = 0
for i in range(1, {{A}}):
    totale += i
print(totale)
print(i)`,
      varianti: [{ A: "4" }, { A: "5" }, { A: "6" }],
      indizi: ["Il primo valore di `i` è 1. Qual è l'ultimo?", "Il secondo argomento di `range` dice dove fermarsi: quel numero è compreso oppure no?", "Somma i valori di `i`. Poi ricorda che, finito il ciclo, la variabile conserva l'ultimo valore ricevuto."],
      spiega: "`range(1, {{A}})` si ferma prima di {{A}}, quindi {{A}} non viene sommato. Dopo il ciclo `i` esiste ancora e contiene l'ultimo valore ricevuto, cioè {{A}} meno 1: non passa mai a {{A}}."
    },
    {
      id: "py-cicli-8", tipo: "uscita", fase: "reverse", livello: 2, titolo: "Due contatori",
      chiede: "Qui un ciclo sta dentro l'altro e i contatori sono due, creati in punti diversi. Prevedi tutta l'uscita.",
      codice: `totale = 0
for serie in range({{A}}):
    colpi = 0
    for ripetizione in range({{B}}):
        colpi += 1
        totale += 1
    print(serie, colpi)
print(totale)`,
      varianti: [{ A: "2", B: "3" }, { A: "3", B: "2" }, { A: "2", B: "5" }],
      indizi: ["Quante volte viene eseguita la riga `colpi = 0`? E la riga `totale = 0`?", "Il primo `print` è allineato al `for` interno: scatta una volta per ogni giro di quello esterno.", "Fai una tabella con una riga per ogni `serie`, partendo dal suo primo valore. In una colonna `colpi` riparte, nell'altra `totale` prosegue."],
      spiega: "`serie` parte da 0 e assume {{A}} valori. A ogni serie `colpi` torna a 0 e il ciclo interno lo riporta a {{B}}. `totale` invece è azzerato una volta sola, prima di tutto: alla fine conta tutti i giri interni, {{A}} per {{B}}."
    },
    {
      id: "py-cicli-9", tipo: "cambio", fase: "reverse", livello: 2, titolo: "Da continue a break",
      chiede: "Il programma conta le lettere di `chitarra` diverse da quella indicata. Se la riga 4 diventa `break`, che cosa stampa?",
      codice: `conta = 0
for lettera in "chitarra":
    if lettera == "{{A}}":
        continue
    conta += 1
print(conta)`,
      cambia: { riga: 4, con: "        break" },
      varianti: [{ A: "a" }, { A: "t" }, { A: "r" }],
      indizi: ["`continue` abbandona un giro. `break` che cosa abbandona?", "Trova la prima volta in cui il confronto diventa vero: dopo quel momento il ciclo fa altri giri?", "Conta solo le lettere di `chitarra` che vengono prima della prima `{{A}}`. L'ultima riga si esegue comunque."],
      spiega: "Con `continue` il ciclo saltava ogni {{A}} e contava tutte le altre lettere. Con `break` finisce alla prima {{A}}: restano contate soltanto le lettere che la precedono. Il `print` finale è fuori dal ciclo, quindi viene eseguito in entrambi i casi."
    },
    {
      id: "py-cicli-10", tipo: "riga", fase: "reverse", livello: 2, titolo: "Dopo l'ultimo giro",
      chiede: "Segui il programma un'istruzione alla volta, contando ogni riga eseguita, anche quando si ripete. Quale riga viene eseguita per sesta?",
      codice: `tazze = 0
while tazze < 2:
    tazze += 1
print("Colazione pronta")`,
      passo: 6,
      indizi: ["Ogni controllo della condizione conta come una riga eseguita.", "Scrivi la sequenza: prima la riga 1, poi il controllo, poi il blocco. Finito il blocco, dove si torna?", "Quando `tazze` diventa 2 siamo ancora nel blocco. Come fa Python a scoprire che il ciclo deve finire?"],
      spiega: "La sequenza è 1, 2, 3, 2, 3, 2, 4. La sesta è la riga 2: dopo il secondo giro `tazze` vale 2, ma Python lo scopre solo tornando a controllare la condizione. Il controllo viene fatto tre volte per due giri: l'ultimo è quello che risulta falso."
    },
    {
      id: "py-cicli-11", tipo: "errore", fase: "reverse", livello: 2, titolo: "Una lettera di troppo",
      chiede: "Il programma stampa correttamente tutte le lettere di `sale`, poi si ferma con un IndexError. Perché?",
      codice: `parola = "sale"
i = 0
while i <= len(parola):
    print(parola[i])
    i += 1`,
      eccezione: "IndexError",
      scelte: [
        "`i` parte da 0, ma la prima lettera di una stringa ha indice 1, quindi i conti sono sfasati fin dall'inizio.",
        "`len(parola)` cambia mentre il ciclo gira, perché ogni lettera stampata viene tolta dalla parola.",
        "La condizione è vera anche quando `i` vale 4, ma l'ultimo indice valido è 3.",
        "`i += 1` sta dopo il `print` invece che prima: per questo l'ultimo indice è sbagliato."
      ],
      giusta: 2,
      indizi: ["Quante lettere ha la parola? E quali sono i loro indici?", "Le lettere vengono stampate tutte: il problema è un giro in più. Quale valore ha `i` in quel giro?", "Prova la condizione con `i` uguale alla lunghezza della parola: è vera o falsa? Esiste una lettera a quell'indice?"],
      spiega: "`sale` è lunga 4, ma gli indici vanno da 0 a 3. Con `<=` il ciclo fa un quinto giro, con `i` uguale a 4, e quella posizione non esiste. Con `<` si fermerebbe in tempo. È l'errore di uno: la lunghezza non è mai un indice valido."
    },
    {
      id: "py-cicli-12", tipo: "perche", fase: "reverse", livello: 2, titolo: "Il totale che dimentica",
      chiede: "Chi ha scritto questo programma voleva i chilometri di tre giorni di viaggio: 10 + 20 + 30, cioè 60. Invece esce 30. Spiega con parole tue perché esce proprio 30 e che cosa cambieresti.",
      codice: `for giorno in range(1, 4):
    totale = 0
    totale += giorno * 10
print(totale)`,
      criteri: [
        "La riga `totale = 0` è dentro il ciclo, quindi viene eseguita a ogni giro",
        "Ogni giro cancella ciò che era stato accumulato nei giri precedenti",
        "Resta solo il contributo dell'ultimo giro, quando `giorno` vale 3: per questo 30",
        "L'azzeramento va messo prima del `for`, senza rientro"
      ],
      modello: "`totale = 0` è rientrata, quindi fa parte del blocco e viene eseguita tre volte. Nel primo giro il totale arriva a 10, ma il secondo lo riporta a 0 prima di aggiungere 20, e il terzo lo riporta a 0 prima di aggiungere 30. Alla stampa resta soltanto l'ultimo contributo. La riga va spostata prima del `for`, così il totale parte da 0 una volta sola e poi conserva ciò che riceve.",
      indizi: ["Quante volte viene eseguita la riga 2?", "Scrivi il valore di `totale` dopo ogni riga, per tutti e tre i giri.", "Confronta il 30 uscito con quello che viene aggiunto nell'ultimo giro. Che fine hanno fatto 10 e 20?"],
      spiega: "Il rientro decide quante volte una riga viene eseguita. Il valore di partenza va dato una volta, prima del ciclo; l'aggiornamento va fatto a ogni giro, dentro il ciclo."
    },
    {
      id: "py-cicli-13", tipo: "scelta", fase: "reverse", livello: 2, titolo: "Traduci il while in for",
      chiede: "Quale `for` stampa esattamente gli stessi numeri di questo programma?",
      codice: `n = 2
while n < 9:
    print(n)
    n += 3`,
      scelte: ["`for n in range(2, 8, 3): print(n)`", "`for n in range(2, 9, 3): print(n)`", "`for n in range(2, 3, 9): print(n)`", "`for n in range(5, 9, 3): print(n)`"],
      giusta: 1,
      indizi: ["Prima di guardare le risposte, scrivi i numeri stampati dal `while`.", "I tre argomenti di `range` corrispondono a tre parti del `while`: partenza, limite, avanzamento.", "Per ogni risposta scrivi i numeri prodotti. Fai attenzione a quella che si ferma proprio sull'ultimo numero che ti serve."],
      spiega: "Il `while` stampa 2, 5, 8. La partenza è 2, il limite escluso è 9, il passo è 3. `range(2, 8, 3)` perde l'8 perché la fine è esclusa. `range(2, 3, 9)` ha limite e passo scambiati e dà solo 2. Se parti da 5 perdi il primo numero."
    },
    {
      id: "py-cicli-14", tipo: "bug", fase: "reverse", livello: 2, titolo: "Il timer delle serie",
      chiede: "Il programma dovrebbe annunciare `Serie 1`, `Serie 2` e così via fino al numero scelto, e poi stampare `Finito` una volta sola. Non lo fa. Prima prevedi che cosa esce con 2, poi trova i difetti (sono due) e correggili.",
      parte: `serie = int(input("Quante serie? "))
for n in range(serie):
    print("Serie", n)
    print("Finito")`,
      prove: [
        { nome: "Numeri delle serie con 3", ingressi: ["3"], codice: `s = [x for x in out.strip().split(chr(10)) if x.startswith('Serie')]
assert s and s[0].strip() == 'Serie 1', 'La prima serie annunciata deve essere la numero 1.'
assert [x.strip() for x in s] == ['Serie 1', 'Serie 2', 'Serie 3'], 'Le serie annunciate non sono quelle richieste: controlla la prima e l\\'ultima.'` },
        { nome: "Finito una volta sola", ingressi: ["3"], codice: `assert out.count('Finito') == 1, 'Finito deve comparire una volta sola.'
assert out.strip().endswith('Finito'), 'Finito deve essere l\\'ultima riga.'` },
        { nome: "Con un altro numero di serie", ingressi: ["5"], codice: `assert out.split() == ['Serie', '1', 'Serie', '2', 'Serie', '3', 'Serie', '4', 'Serie', '5', 'Finito'], 'Con 5 serie l\\'uscita non è quella richiesta.'` }
      ],
      indizi: ["Esegui il programma e confronta: che cosa c'è di sbagliato nei numeri? E nell'ultima scritta?", "Un difetto riguarda da dove parte il conteggio, l'altro riguarda un rientro.", "Se sposti solo la partenza del conteggio, controlla che non sparisca l'ultima serie: la fine di `range` è esclusa."],
      soluzione: `serie = int(input("Quante serie? "))
for n in range(1, serie + 1):
    print("Serie", n)
print("Finito")`,
      note: ["`range(serie)` parte da 0: il numero dei giri era giusto, i valori no.", "Se cambi la partenza in 1 devi spostare anche la fine, altrimenti perdi un giro. In alternativa si può lasciare `range` com'era e stampare `n + 1`.", "`print(\"Finito\")` era rientrato: faceva parte del blocco e usciva a ogni giro."],
      spiega: "Due domande utili su ogni ciclo: quali valori prende la variabile, e quali righe appartengono davvero al blocco."
    },
    {
      id: "py-cicli-15", tipo: "modifica", fase: "reverse", livello: 3, titolo: "Dal rettangolo alla scala",
      chiede: "Questo programma disegna un rettangolo largo 3. Modificalo perché disegni una scala: un asterisco nella prima riga, due nella seconda, tre nella terza, e così via per tutte le righe chieste. Prima di toccare il codice, spiega a te stesso che cosa fa ogni ciclo.",
      parte: `righe = int(input("Quante righe? "))
for r in range(righe):
    disegno = ""
    for c in range(3):
        disegno = disegno + "*"
    print(disegno)`,
      prove: [
        { nome: "Scala di 3 righe", ingressi: ["3"], codice: `v = [x.strip() for x in out.split(chr(10)) if x.strip()]
assert len(v) == 3, 'Le righe disegnate devono essere 3: controlla che nessuna sia vuota.'
assert v[0] == '*', 'La prima riga deve avere un solo asterisco.'
assert v == ['*', '**', '***'], 'Ogni riga deve avere un asterisco in più della precedente.'` },
        { nome: "Scala di 5 righe", ingressi: ["5"], codice: `v = [x.strip() for x in out.split(chr(10)) if x.strip()]
assert v == ['*' * n for n in range(1, 6)], 'Con 5 righe la scala non è completa.'` },
        { nome: "Scala di 1 riga", ingressi: ["1"], codice: `assert out.strip() == '*', 'Con una riga sola deve uscire un solo asterisco.'` }
      ],
      indizi: ["Quale dei due cicli decide quante righe ci sono? E quale decide quanto è larga ciascuna?", "Ora la larghezza è sempre uguale. Quale variabile cambia già a ogni riga e può servirti?", "Nella prima riga quella variabile vale 0, ma ti serve un asterisco: tienine conto quando decidi quanti giri fa il ciclo interno."],
      soluzione: `righe = int(input("Quante righe? "))
for r in range(righe):
    disegno = ""
    for c in range(r + 1):
        disegno = disegno + "*"
    print(disegno)`,
      note: ["Il ciclo esterno sceglie la riga, quello interno la riempie.", "Il numero di giri interni ora dipende da `r`, che cambia a ogni riga.", "`r` parte da 0, quindi serve aggiungere 1 per non avere la prima riga vuota.", "`disegno = \"\"` resta dentro il ciclo esterno: qui l'azzeramento a ogni riga è voluto."],
      spiega: "Un ciclo interno può usare la variabile di quello esterno. E un azzeramento dentro un ciclo non è sempre un errore: dipende se vuoi ricominciare a ogni giro oppure no."
    }
  ]
});

P.aggiungi({
  id: "py-funzioni", area: "python", ordine: 5, titolo: "Funzioni",
  sommario: "Dare un nome a un pezzo di programma, passargli dei dati e riavere un risultato da riusare.",
  richiede: ["py-cicli"],
  teoria: [
    { t: "p", x: "Usi già funzioni scritte da altri: `len`, `input`, `print`. Con `def` scrivi le tue. La definizione prepara la ricetta, la chiamata la esegue: finché non chiami la funzione, le righe rientrate restano ferme." },
    { t: "codice", x: `def minuti_totali(serie, durata):
    """Restituisce i minuti totali di allenamento."""
    return serie * durata

risultato = minuti_totali(4, 3)
print(risultato)`, esce: `12` },
    { t: "p", x: "`serie` e `durata` sono i parametri: nomi che ricevono i valori della chiamata, nell'ordine. Il testo tra tre virgolette è la docstring: spiega a chi legge che cosa fa la funzione. Python non la stampa." },
    { t: "titolo", x: "return non è print" },
    { t: "p", x: "`print` mostra qualcosa a una persona. `return` consegna un valore al programma, che può salvarlo o usarlo in un altro calcolo. `return` fa anche finire subito la funzione: le righe successive non vengono eseguite. Una funzione che finisce senza `return` restituisce `None`, il valore che significa: niente." },
    { t: "codice", x: `def mostra(n):
    print("Valore:", n)

x = mostra(7)
print(x)`, esce: `Valore: 7
None` },
    { t: "titolo", x: "Valori predefiniti" },
    { t: "p", x: "Un parametro può avere un valore di riserva, usato quando la chiamata non lo indica. I parametri con valore predefinito vanno scritti dopo gli altri." },
    { t: "codice", x: `def ordina(piatto, porzioni=1):
    return f"{piatto} per {porzioni}"

print(ordina("Riso"))
print(ordina("Riso", 4))`, esce: `Riso per 1
Riso per 4` },
    { t: "p", x: "Le variabili create in una funzione, parametri compresi, sono locali: nascono con la chiamata e spariscono alla fine. Una variabile fuori con lo stesso nome è un'altra variabile. Per portare fuori un risultato si usa `return`." },
    { t: "p", x: "Una funzione può chiamarne un'altra. Python sospende la prima, esegue la seconda, poi riprende da dove era rimasto. Così puoi costruire funzioni grandi con funzioni piccole già provate." },
    { t: "nota", x: "In questa app una funzione che hai scritto si può salvare in \"Le mie funzioni\". Poi la riusi in un altro programma con `from mie_funzioni import nome`, mettendo il nome della tua funzione al posto di `nome`: `from` indica da dove prendere, `import` che cosa portare dentro. Funziona anche senza connessione. Se una funzione ne chiama un'altra tua, salvale entrambe." }
  ],
  esempio: {
    codice: `def prezzo_totale(prezzo, quantita=1):
    """Restituisce il costo di più pezzi uguali."""
    return prezzo * quantita

def messaggio(nome, prezzo, quantita):
    costo = prezzo_totale(prezzo, quantita)
    return f"{nome}: {costo} euro"

print(messaggio("Pane", 2, 3))
print(prezzo_totale(5))`,
    passi: [
      { riga: 1, x: "Python registra la funzione con il suo nome. Non esegue ancora il calcolo." },
      { riga: 5, x: "Registra anche la seconda funzione. Fin qui sullo schermo non è comparso nulla." },
      { riga: 9, x: "Per stampare serve il valore di `messaggio`: parte la chiamata, con Pane, 2 e 3 al posto dei parametri." },
      { riga: 6, x: "`messaggio` ha bisogno di `prezzo_totale`: si ferma e aspetta il suo risultato." },
      { riga: 3, x: "`prezzo_totale` calcola 2 per 3 e restituisce 6 a chi l'ha chiamata." },
      { riga: 7, x: "Ora `costo` vale 6. `messaggio` restituisce il testo completo, che la riga 9 stampa: Pane: 6 euro." },
      { riga: 10, x: "Qui manca la quantità: vale quella predefinita, 1. Stampa 5." }
    ]
  },
  scoperte: [
    { nome: "def", firma: "def nome(parametri):", cosa: "Definisce una funzione: dà un nome a un blocco di istruzioni da eseguire quando la chiami.", origine: "Abbreviazione dell'inglese define, definire.", esempio: "def doppio(n):\n    return n * 2" },
    { nome: "return", firma: "return valore", cosa: "Termina la funzione e consegna il valore a chi l'ha chiamata.", origine: "In inglese return significa restituire, tornare.", esempio: "def dimezza(n):\n    return n / 2\nprint(dimezza(9))" }
  ],
  esercizi: [
    {
      id: "py-funzioni-1", tipo: "codice", fase: "guidato", livello: 1, titolo: "La tua prima funzione",
      chiede: "Scrivi una funzione `in_secondi` che riceve un numero di minuti e restituisce i secondi corrispondenti. Il risultato va restituito, non stampato. Fuori dalla funzione puoi chiamarla e stampare per provarla.",
      parte: `# 1. la riga di definizione: nome e parametro
# 2. rientrato: calcola e restituisci
# 3. fuori: una chiamata di prova
`,
      prove: [
        { nome: "La funzione restituisce un valore", codice: `v = ns['in_secondi'](1)
assert v is not None, 'La funzione restituisce None: il risultato viene consegnato a chi la chiama o solo mostrato?'` },
        { nome: "Il calcolo è giusto", codice: `f = ns['in_secondi']
assert f(1) == 60, 'Con 1 minuto il risultato non torna.'
assert f(4) == 240, 'Con 4 minuti il risultato non torna: usi il parametro nel calcolo?'
assert f(0) == 0, 'Con 0 minuti il risultato deve essere 0.'` }
      ],
      indizi: ["La definizione inizia con `def`. Poi vengono nome, parentesi, due punti.", "Tra le parentesi serve un nome per i minuti: il calcolo deve usare quel nome, non un numero fisso.", "Il blocco può essere una riga sola: la parola che consegna il risultato, seguita dalla moltiplicazione."],
      soluzione: `def in_secondi(minuti):
    return minuti * 60

print(in_secondi(3))`,
      note: ["`minuti` riceve il valore scritto nella chiamata.", "`return` consegna il risultato; è la chiamata fuori dalla funzione a decidere di stamparlo."],
      spiega: "Una funzione che restituisce si può riusare ovunque: in una stampa, in una somma, dentro un'altra funzione."
    },
    {
      id: "py-funzioni-2", tipo: "codice", fase: "guidato", livello: 1, titolo: "Quale peso è maggiore",
      chiede: "Scrivi una funzione `piu_pesante` che riceve due pesi e restituisce il maggiore dei due. Se sono uguali, restituisce quel valore.",
      parte: `# 1. definisci la funzione con due parametri
# 2. confronta i due valori
# 3. restituisci quello giusto in ogni caso
`,
      prove: [
        { nome: "Primo maggiore", codice: `v = ns['piu_pesante'](20, 8)
assert v is not None, 'In questo caso la funzione non restituisce nulla.'
assert v == 20, 'Quando il maggiore è il primo il risultato non torna.'` },
        { nome: "Secondo maggiore", codice: `v = ns['piu_pesante'](5, 12)
assert v is not None, 'In questo caso la funzione finisce senza restituire nulla.'
assert v == 12, 'Quando il maggiore è il secondo il risultato non torna.'` },
        { nome: "Pesi uguali", codice: `v = ns['piu_pesante'](10, 10)
assert v is not None, 'Con pesi uguali la funzione non restituisce nulla: c\\'è un caso scoperto.'
assert v == 10, 'Con pesi uguali va restituito quel valore.'` }
      ],
      indizi: ["Serve una scelta tra due strade: è il lavoro di `if`.", "Ogni strada deve arrivare a un `return`, altrimenti in quel caso la funzione dà `None`.", "Confronta i due parametri: se il primo vince lo restituisci. In tutti gli altri casi, pareggio compreso, quale dei due va bene?"],
      soluzione: `def piu_pesante(a, b):
    if a > b:
        return a
    return b`,
      note: ["Se `a > b`, il primo `return` chiude la funzione.", "Si arriva a `return b` solo se la condizione era falsa: `b` è maggiore oppure uguale. Per questo `else` si può omettere."],
      spiega: "`return` interrompe la funzione, quindi ciò che segue vale automaticamente per tutti gli altri casi."
    },
    {
      id: "py-funzioni-3", tipo: "codice", fase: "autonomo", livello: 2, titolo: "Il prezzo in saldo",
      chiede: "Scrivi una funzione `prezzo_scontato` con due parametri: il prezzo e la percentuale di sconto. Se la percentuale non viene indicata, vale 10. La funzione restituisce il prezzo dopo lo sconto: con 50 e 20 il risultato è 40.",
      parte: `# definisci prezzo_scontato
`,
      prove: [
        { nome: "Con la percentuale indicata", codice: `f = ns['prezzo_scontato']
v = f(50, 20)
assert v is not None, 'La funzione non restituisce nulla.'
assert abs(v - 40) < 0.001, 'Con 50 e 20 il risultato deve essere 40: stai restituendo lo sconto o il prezzo finale?'
assert abs(f(80, 50) - 40) < 0.001, 'Con uno sconto della metà il risultato non torna.'` },
        { nome: "Senza la percentuale", codice: `try:
    v = ns['prezzo_scontato'](200)
except TypeError:
    raise AssertionError('Chiamata con il solo prezzo, la funzione si lamenta: manca un valore predefinito.')
assert abs(v - 180) < 0.001, 'Senza percentuale lo sconto deve essere del 10 per cento.'` },
        { nome: "Sconto zero", codice: `assert abs(ns['prezzo_scontato'](30, 0) - 30) < 0.001, 'Con sconto 0 il prezzo non deve cambiare.'` }
      ],
      indizi: ["Dividi il lavoro in due: quanto vale lo sconto in euro? E quanto resta da pagare?", "Il valore predefinito si scrive nella riga di `def`, accanto al nome del secondo parametro.", "Lo sconto in euro è il prezzo per la percentuale, diviso 100. La funzione deve restituire ciò che resta dopo averlo tolto."],
      soluzione: `def prezzo_scontato(prezzo, percento=10):
    """Restituisce il prezzo dopo lo sconto in percentuale."""
    sconto = prezzo * percento / 100
    return prezzo - sconto`,
      note: ["`percento=10` entra in gioco solo quando la chiamata non dà il secondo valore.", "`sconto` è una variabile locale: serve al calcolo e sparisce alla fine della chiamata."],
      spiega: "Un valore predefinito rende breve il caso comune senza togliere la possibilità di cambiare."
    },
    {
      id: "py-funzioni-4", tipo: "codice", fase: "autonomo", livello: 2, titolo: "Funzioni che collaborano",
      chiede: "Devi comprare un tappeto per la stanza degli allenamenti. Scrivi `area(base, altezza)`, che restituisce l'area di un rettangolo. Poi scrivi `costo_tappeto(base, altezza, prezzo)`, che restituisce area per prezzo al metro quadro e, per l'area, chiama la prima funzione invece di rifare il calcolo.",
      parte: `# prima area, poi costo_tappeto
`,
      prove: [
        { nome: "area", codice: `v = ns['area'](3, 4)
assert v is not None, 'area non restituisce nulla.'
assert v == 12 and ns['area'](5, 2) == 10, 'Il calcolo dell\\'area non torna.'` },
        { nome: "costo_tappeto", codice: `v = ns['costo_tappeto'](3, 4, 10)
assert v is not None, 'costo_tappeto non restituisce nulla.'
assert v == 120 and ns['costo_tappeto'](2, 5, 7) == 70, 'Il costo non torna.'` },
        { nome: "costo_tappeto usa area", codice: `ns['area'] = lambda *a, **k: 100
assert ns['costo_tappeto'](3, 4, 2) == 200, 'costo_tappeto dà risultati giusti, ma rifà il calcolo per conto suo: deve chiedere l\\'area all\\'altra funzione.'` }
      ],
      indizi: ["Scrivi e prova `area` da sola, prima di passare alla seconda.", "Il valore restituito da `area` si può salvare in una variabile, come faresti con `len`.", "In `costo_tappeto` chiama `area` passandole i primi due parametri, poi moltiplica ciò che ricevi per il terzo."],
      soluzione: `def area(base, altezza):
    """Restituisce l'area di un rettangolo."""
    return base * altezza

def costo_tappeto(base, altezza, prezzo):
    """Restituisce il costo di un tappeto rettangolare."""
    metri = area(base, altezza)
    return metri * prezzo`,
      note: ["`area(base, altezza)` dentro la seconda funzione è una chiamata normale: consegna un numero.", "Funziona solo perché `area` usa `return`. Se stampasse, `metri` conterrebbe `None`."],
      spiega: "Se un giorno il calcolo dell'area cambia, lo correggi in un punto solo e vale per tutte le funzioni che la usano."
    },
    {
      id: "py-funzioni-5", tipo: "codice", fase: "verifica", livello: 2, titolo: "Si legge anche al contrario",
      chiede: "Scrivi una funzione `palindroma` che riceve una parola e restituisce `True` se si legge uguale nei due versi, altrimenti `False`. Maiuscole e spazi all'inizio o alla fine non contano: `\" Anna \"` è palindroma.",
      parte: `# definisci palindroma
`,
      prove: [
        { nome: "Parole palindrome", codice: `f = ns['palindroma']
assert f('osso') is not None, 'La funzione non restituisce nulla.'
assert f('osso') is True, 'Con osso deve restituire True (il valore, non un testo).'
assert f('radar') is True, 'Con radar, che ha una lettera centrale, il risultato non torna.'` },
        { nome: "Parole non palindrome", codice: `f = ns['palindroma']
assert f('pane') is False, 'Con pane deve restituire False.'
assert f('alba') is False, 'Con alba deve restituire False: prima e ultima lettera uguali non bastano.'` },
        { nome: "Maiuscole e spazi ai bordi", codice: `f = ns['palindroma']
assert f('Anna') is True, 'Le maiuscole non devono contare.'
assert f('  Otto ') is True, 'Gli spazi all\\'inizio e alla fine non devono contare.'` }
      ],
      indizi: ["Ti serve la parola rovesciata: come puoi costruirla una lettera alla volta?", "Prima pulisci il testo ricevuto con i metodi che conosci, poi rovescialo, poi confronta.", "Nell'accumulatore di testo l'ordine conta: pensa a che cosa succede se la lettera nuova va davanti a ciò che hai già, invece che in fondo."],
      soluzione: `def palindroma(parola):
    """Dice se la parola si legge uguale nei due versi."""
    pulita = parola.strip().lower()
    rovescia = ""
    for lettera in pulita:
        rovescia = lettera + rovescia
    return pulita == rovescia`,
      note: ["`strip` toglie gli spazi ai bordi, `lower` rende tutto minuscolo.", "`lettera + rovescia` mette ogni lettera nuova davanti alle precedenti: alla fine il testo è rovesciato.", "Il confronto `==` produce già `True` o `False`: si può restituire direttamente, senza `if`."],
      spiega: "Dividi il problema in passi con un nome: pulire, rovesciare, confrontare. Ogni passo si può controllare da solo."
    },
    {
      id: "py-funzioni-6", tipo: "codice", fase: "verifica", livello: 3, titolo: "Dove si trova",
      chiede: "Scrivi una funzione `posizione` che riceve un testo e una lettera e restituisce l'indice della prima volta in cui la lettera compare, contando da 0. Se la lettera non c'è, restituisce `None`. Risolvila con un ciclo. Con `musica` e `s` il risultato è 2.",
      parte: `# definisci posizione
`,
      prove: [
        { nome: "Lettera presente", codice: `f = ns['posizione']
assert f('musica', 's') is not None, 'La lettera c\\'è, ma la funzione restituisce None: controlla quando e dove restituisci.'
assert f('musica', 's') == 2, 'Con musica e s il risultato deve essere 2.'
assert f('musica', 'a') == 5, 'L\\'ultima lettera va controllata anche lei.'` },
        { nome: "Lettera ripetuta e in prima posizione", codice: `f = ns['posizione']
assert f('banana', 'n') == 2, 'Se la lettera compare più volte, conta la prima.'
assert f('sale', 's') == 0, 'Una lettera in prima posizione ha indice 0.'` },
        { nome: "Lettera assente", codice: `f = ns['posizione']
assert f('pane', 'z') is None, 'Se la lettera non c\\'è, il risultato deve essere None.'
assert f('', 'a') is None, 'Con un testo vuoto la lettera non può esserci.'` }
      ],
      indizi: ["Appena trovi la lettera hai la risposta: ha senso continuare a cercare?", "Ti serve l'indice, non solo il carattere: fai scorrere i numeri da 0 alla lunghezza del testo.", "Confronta ogni carattere con la lettera e, se coincide, restituisci l'indice. Puoi dire che la lettera non c'è solo quando li hai guardati tutti: scegli bene il rientro di quella riga."],
      soluzione: `def posizione(testo, lettera):
    """Restituisce l'indice della prima lettera uguale, o None."""
    for i in range(len(testo)):
        if testo[i] == lettera:
            return i
    return None`,
      note: ["`range(len(testo))` produce proprio gli indici validi.", "`return i` chiude insieme il ciclo e la funzione, perciò trovi sempre la prima posizione.", "`return None` sta fuori dal ciclo: ci si arriva solo se nessun carattere andava bene. Python lo farebbe anche da solo, ma scriverlo rende chiara l'intenzione."],
      spiega: "Per dire che una cosa c'è basta trovarla. Per dire che non c'è bisogna averle guardate tutte: per questo la seconda risposta va dopo il ciclo."
    },
    {
      id: "py-funzioni-7", tipo: "uscita", fase: "reverse", livello: 2, titolo: "Pesante o leggero",
      chiede: "Prevedi tutta l'uscita, riga per riga, nell'ordine in cui compare.",
      codice: `def giudizio(chili):
    print("Controllo")
    if chili > 20:
        return "pesante"
        print("Fatica")
    print("Continuo")
    return "leggero"

print(giudizio({{A}}))`,
      varianti: [{ A: "35" }, { A: "20" }, { A: "8" }],
      indizi: ["Prima valuta la condizione con {{A}}: è vera o falsa?", "Che cosa succede alle righe che vengono dopo un `return` appena eseguito?", "Scrivi in ordine le scritte dei `print` raggiunti dentro la funzione. Per ultimo aggiungi il valore restituito, che è il `print` esterno a mostrare."],
      spiega: "Con {{A}} si valuta `{{A}} > 20`. Se è vero, la funzione consegna `pesante` e finisce lì: `Continuo` non compare. Se è falso si salta il blocco e si arriva a `leggero`. Con 20 la condizione è falsa, perché `>` non comprende l'uguaglianza. `Fatica` non esce mai: sta dopo un `return` nello stesso blocco."
    },
    {
      id: "py-funzioni-8", tipo: "uscita", fase: "reverse", livello: 2, titolo: "Mostrare o restituire",
      chiede: "Due funzioni simili, due comportamenti diversi. Che cosa esce, riga per riga?",
      codice: `def triplo(n):
    print(n * 3)

def doppio(n):
    return n * 2

a = triplo({{A}})
b = doppio({{A}})
print(a)
print(b)`,
      varianti: [{ A: "4" }, { A: "5" }, { A: "10" }],
      indizi: ["Quale delle due funzioni scrive sullo schermo già mentre viene chiamata?", "`a` riceve ciò che `triplo` restituisce, non ciò che stampa. C'è un `return` in `triplo`?", "Le righe in uscita sono tre: una nasce dentro una funzione, le altre due dai `print` finali. Pensa a quale valore dà Python quando `return` manca."],
      spiega: "`triplo({{A}})` stampa subito il risultato, ma non ha `return`: quindi `a` contiene `None`. `doppio({{A}})` non mostra nulla e consegna il numero a `b`. Escono allora il triplo di {{A}}, poi `None`, poi il doppio di {{A}}."
    },
    {
      id: "py-funzioni-9", tipo: "uscita", fase: "reverse", livello: 2, titolo: "Punti dentro e fuori",
      chiede: "Il nome `punti` compare dentro e fuori dalla funzione. Che cosa stampa il programma?",
      codice: `punti = {{A}}

def bonus(punti):
    punti = punti + {{B}}
    return punti

print(bonus(punti))
print(bonus(punti))
print(punti)`,
      varianti: [{ A: "10", B: "5" }, { A: "3", B: "4" }, { A: "20", B: "1" }],
      indizi: ["Il parametro `punti` è la stessa variabile di quella in alto, oppure ne riceve solo il valore?", "Il risultato di `bonus` viene stampato: viene anche salvato da qualche parte?", "Prima della seconda chiamata chiediti quanto vale il `punti` esterno. Una riga lo ha riassegnato?"],
      spiega: "Il parametro è una variabile locale: riceve il valore {{A}}, cresce di {{B}} e sparisce a fine chiamata. Il `punti` esterno resta {{A}}, perciò la seconda chiamata riparte da {{A}} e dà lo stesso risultato della prima. Per cambiarlo servirebbe assegnargli il valore restituito."
    },
    {
      id: "py-funzioni-10", tipo: "cambio", fase: "reverse", livello: 3, titolo: "Quattro spazi in più",
      chiede: "La funzione somma i numeri di un intervallo. Se la riga 5 viene rientrata di altri quattro spazi, ed entra così nel ciclo, che cosa stampa il programma?",
      codice: `def somma(inizio, fine):
    totale = 0
    for n in range(inizio, fine):
        totale += n
    return totale

print(somma({{A}}, {{B}}))`,
      cambia: { riga: 5, con: "        return totale" },
      varianti: [{ A: "3", B: "6" }, { A: "5", B: "8" }, { A: "2", B: "7" }],
      indizi: ["Ora `return` fa parte del blocco del `for`: in quale giro viene raggiunto?", "Che cosa succede ai giri rimasti quando la funzione finisce?", "Segui un solo giro: quanto vale `totale` prima, e quale numero gli viene aggiunto?"],
      spiega: "`return` chiude la funzione intera, non solo il giro. Con il nuovo rientro viene eseguito alla fine del primo giro, quando `totale` contiene soltanto il primo numero, {{A}}. Gli altri numeri non vengono mai raggiunti. Quattro spazi cambiano il significato del programma."
    },
    {
      id: "py-funzioni-11", tipo: "riga", fase: "reverse", livello: 2, titolo: "Che cosa succede dopo def",
      chiede: "La prima istruzione eseguita è `def`, alla riga 1. Quale riga viene eseguita per seconda?",
      codice: `def raddoppia(n):
    print("Calcolo")
    return n * 2

base = 5
totale = raddoppia(base) + 1
print(totale)`,
      passo: 2,
      indizi: ["Che cosa fa Python quando incontra `def`: esegue la ricetta o la registra?", "Le righe rientrate sotto `def` aspettano una chiamata. È già arrivata?", "Salta il blocco della funzione e cerca la prima istruzione non rientrata dopo di esso."],
      spiega: "La sequenza è 1, 5, 6, 2, 3, 7. Eseguire `def` significa solo registrare la funzione sotto un nome, quindi la seconda riga eseguita è la 5. Il corpo parte alla riga 6, con la chiamata; dopo il `return` si torna alla riga 6 per aggiungere 1 e salvare il risultato."
    },
    {
      id: "py-funzioni-12", tipo: "errore", fase: "reverse", livello: 2, titolo: "La funzione c'è, eppure",
      chiede: "Il programma si ferma con un NameError: dice che `saluta` non è definita. Ma la funzione è lì, scritta bene. Perché?",
      codice: `print(saluta("Ada"))

def saluta(nome):
    return f"Ciao, {nome}!"`,
      eccezione: "NameError",
      scelte: [
        "Quando si arriva alla riga 1, la riga con `def` non è ancora stata eseguita: quel nome non esiste ancora.",
        "`nome` è una variabile locale, e una variabile locale non può comparire dentro una f-string.",
        "Il valore di `saluta` andava prima salvato in una variabile: non si può chiamare una funzione dentro `print`.",
        "Il parametro si chiama `nome`, ma la chiamata passa `\"Ada\"`: i due nomi devono coincidere."
      ],
      giusta: 0,
      indizi: ["In quale ordine Python esegue le righe non rientrate?", "L'errore riguarda il nome `saluta`, non `nome`. A quale riga viene cercato?", "Per ogni riga, dall'alto, chiediti: a questo punto quali nomi sono già stati creati?"],
      spiega: "`def` è un'istruzione come le altre: il nome della funzione nasce quando viene eseguita. Qui la chiamata arriva prima. Basta spostare la definizione sopra. Conta l'ordine di esecuzione: dentro una funzione puoi citarne una scritta più in basso, purché sia già definita quando avviene la chiamata."
    },
    {
      id: "py-funzioni-13", tipo: "perche", fase: "reverse", livello: 3, titolo: "Vedo il numero, ma non ce l'ho",
      chiede: "Il programma mostra 15 sullo schermo, poi si ferma alla riga 6 con un TypeError. Chi l'ha scritto protesta: \"Il 15 c'è, l'ho visto!\". Spiega che cosa non ha capito e che cosa va cambiato.",
      codice: `def togli_buono(prezzo):
    nuovo = prezzo - 5
    print(nuovo)

finale = togli_buono(20)
print(finale * 2)`,
      criteri: [
        "`print` mostra il valore sullo schermo, ma non lo consegna al programma",
        "La funzione non ha `return`, quindi restituisce `None`",
        "`finale` contiene `None`, e `None` non si può moltiplicare per 2: da qui l'errore",
        "La funzione deve usare `return` per consegnare `nuovo`"
      ],
      modello: "Vedere un valore e averlo a disposizione sono due cose diverse. `print` scrive 15 per chi guarda, ma la funzione finisce senza `return` e quindi restituisce `None`. È `None` a finire in `finale`. L'errore compare alla riga 6, quando si prova a moltiplicarlo per 2, ma la causa è nella funzione: `nuovo` va restituito invece che stampato. Leggere `nuovo` da fuori non funzionerebbe, perché è una variabile locale.",
      indizi: ["Il 15 è stato scritto sullo schermo. Chi altro lo ha ricevuto?", "Che cosa contiene `finale` dopo la riga 5? Cerca nella funzione l'istruzione che decide il valore consegnato.", "L'errore compare alla riga 6, ma la causa può stare prima. Descrivi separatamente ciò che la funzione mostra e ciò che la funzione restituisce."],
      spiega: "Il punto in cui un errore compare non è sempre quello in cui nasce. Quando trovi un `None` inatteso, cerca la funzione che non ha restituito nulla."
    },
    {
      id: "py-funzioni-14", tipo: "bug", fase: "reverse", livello: 3, titolo: "La spesa che non si somma",
      chiede: "Il programma dovrebbe leggere tre spese e stampare la loro somma, ma stampa sempre 0. Nessun errore, solo un risultato sbagliato. Capisci perché, poi correggilo facendo in modo che sia la funzione `aggiungi` a consegnare il nuovo totale.",
      parte: `def aggiungi(totale, spesa):
    totale = totale + spesa

totale = 0
for i in range(3):
    spesa = int(input("Spesa: "))
    aggiungi(totale, spesa)
print(totale)`,
      prove: [
        { nome: "La funzione consegna il nuovo totale", ingressi: ["1", "1", "1"], codice: `v = ns['aggiungi'](10, 5)
assert v is not None, 'aggiungi calcola, ma non consegna il risultato a chi la chiama.'
assert v == 15, 'aggiungi deve dare il totale ricevuto più la spesa.'` },
        { nome: "Somma di tre spese", ingressi: ["12", "5", "8"], codice: `assert out.strip() != '0', 'Il totale stampato è ancora 0: che fine fa il risultato della chiamata?'
assert out.strip() == '25', 'La somma finale non torna: il totale viene aggiornato a ogni giro?'` },
        { nome: "Altre tre spese", ingressi: ["30", "0", "7"], codice: `assert out.strip() == '37', 'Con altre spese la somma non torna.'` }
      ],
      indizi: ["Il `totale` dentro la funzione e quello fuori sono la stessa variabile?", "Servono due correzioni: una nella funzione, una nel punto in cui viene chiamata.", "Quando la funzione consegna un valore, chi la chiama deve raccoglierlo. In quale variabile deve finire perché il giro successivo riparta da lì?"],
      soluzione: `def aggiungi(totale, spesa):
    return totale + spesa

totale = 0
for i in range(3):
    spesa = int(input("Spesa: "))
    totale = aggiungi(totale, spesa)
print(totale)`,
      note: ["Dentro la funzione `totale` è locale: cambiarlo non tocca quello esterno.", "`return` fa uscire il risultato dalla funzione.", "`totale = aggiungi(...)` lo raccoglie. Con il solo `return`, senza questa assegnazione, il valore andrebbe perso e uscirebbe ancora 0."],
      spiega: "I dati entrano in una funzione dai parametri ed escono con `return`. Se una delle due metà manca, il risultato si perde senza alcun messaggio di errore."
    },
    {
      id: "py-funzioni-15", tipo: "modifica", fase: "reverse", livello: 3, titolo: "Aggiungere senza rompere",
      chiede: "La funzione prepara una riga di scontrino. Aggiungi un terzo parametro `quantita`, facendo in modo che le chiamate già scritte continuino a funzionare e a dare lo stesso testo. Quando la quantità è maggiore di 1, la riga mostra anche la quantità e il costo complessivo: con `\"Mele\"`, 2 e 3 deve restituire `Mele x3: 6 euro`.",
      parte: `def riga_scontrino(nome, prezzo):
    return f"{nome}: {prezzo} euro"

print(riga_scontrino("Pane", 3))
print(riga_scontrino("Latte", 2))`,
      prove: [
        { nome: "Le vecchie chiamate funzionano ancora", codice: `try:
    v = ns['riga_scontrino']('Olio', 9)
except TypeError:
    raise AssertionError('Le chiamate con due soli valori non funzionano più: il nuovo parametro deve poter mancare.')
assert v == 'Olio: 9 euro', 'Con due valori il testo deve restare quello di prima.'` },
        { nome: "Con quantità maggiore di 1", codice: `try:
    v = ns['riga_scontrino']('Mele', 2, 3)
except TypeError:
    raise AssertionError('La funzione non accetta ancora un terzo valore.')
assert v is not None, 'In questo caso la funzione non restituisce nulla.'
assert '6' in v, 'Il costo deve tenere conto della quantità.'
assert v == 'Mele x3: 6 euro', 'Il testo non è identico a quello richiesto: controlla spazi e punteggiatura.'
assert ns['riga_scontrino']('Riso', 4, 2) == 'Riso x2: 8 euro', 'Con altri valori il testo non torna.'` },
        { nome: "Con quantità 1 e per nome", codice: `f = ns['riga_scontrino']
assert f('Pane', 3, 1) == 'Pane: 3 euro', 'Con quantità 1 non deve comparire la x.'
try:
    v = f('Uova', 1, quantita=5)
except TypeError:
    raise AssertionError('Il nuovo parametro deve chiamarsi quantita, senza accento.')
assert v == 'Uova x5: 5 euro', 'Con 5 pezzi il testo non torna.'` }
      ],
      indizi: ["Che cosa permette a un parametro di mancare nella chiamata?", "Scegli il valore predefinito che descrive le vecchie righe: quanti pezzi rappresentavano?", "Dentro la funzione i casi sono due: uno restituisce il testo di prima, l'altro calcola il costo complessivo e prepara un testo diverso."],
      soluzione: `def riga_scontrino(nome, prezzo, quantita=1):
    if quantita > 1:
        costo = prezzo * quantita
        return f"{nome} x{quantita}: {costo} euro"
    return f"{nome}: {prezzo} euro"

print(riga_scontrino("Pane", 3))
print(riga_scontrino("Latte", 2))
print(riga_scontrino("Mele", 2, 3))`,
      note: ["`quantita=1` va per ultimo e lascia valide le chiamate con due valori.", "Il caso nuovo ha il suo `return`; tutto il resto arriva alla riga che c'era già.", "Il costo si calcola dentro la funzione: chi la chiama passa solo prezzo e quantità."],
      spiega: "Un parametro con valore predefinito permette di far crescere una funzione senza dover correggere tutti i programmi che la usano già."
    }
  ]
});
