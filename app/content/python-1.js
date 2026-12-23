(() => {
// Strumenti comuni alle prove: leggono i numeri stampati e rieseguono il programma con valori iniziali diversi.
const AIUTI = `
import re
def numeri(t):
    return [float(x) for x in re.findall(r"-?[0-9]+(?:[.][0-9]+)?", t)]
def righe(t):
    return [x.strip() for x in t.splitlines() if x.strip()]
def cambia(**valori):
    albero = ast.parse(src)
    fatti = set()
    for n in albero.body:
        if isinstance(n, ast.Assign) and len(n.targets) == 1 and isinstance(n.targets[0], ast.Name):
            k = n.targets[0].id
            if k in valori and k not in fatti:
                n.value = ast.Constant(valori[k])
                fatti.add(k)
    for k in valori:
        assert k in fatti, "Non trovo la riga che crea la variabile " + k + ": scrivila da sola su una riga, con quel nome esatto."
    p = esegui(codice=ast.unparse(albero))
    assert not p.err, "Con altri valori di partenza il programma si ferma: " + str(p.err)
    return p
`;
const prova = (nome, codice, ingressi) => ingressi ? {nome, codice: AIUTI + codice, ingressi} : {nome, codice: AIUTI + codice};

P.aggiungi({
  id: "py-variabili", area: "python", ordine: 1,
  titolo: "Variabili e print",
  sommario: "Dare un nome ai valori, cambiarli, farci i conti e mostrare il risultato.",
  richiede: [],
  teoria: [
    {t: "p", x: "Un programma è una lista di istruzioni. Python le esegue una alla volta, dall'alto verso il basso. `print` mostra sullo schermo quello che metti tra le parentesi. Il testo va tra virgolette, i numeri no. Se separi più cose con una virgola, `print` le scrive sulla stessa riga con uno spazio in mezzo."},
    {t: "codice", x: `print("Riscaldamento")
print("Minuti:", 10)`, esce: `Riscaldamento
Minuti: 10`},
    {t: "titolo", x: "Assegnare un nome"},
    {t: "p", x: "Una variabile è un nome legato a un valore. In `serie = 4` il segno `=` non afferma che due cose sono uguali: è un ordine. Python prima calcola tutto quello che sta a destra, poi lega il risultato al nome che sta a sinistra. Se il nome aveva già un valore, quello vecchio va perso: si chiama riassegnamento."},
    {t: "codice", x: `monete = 10
monete = monete + 5
print(monete)`, esce: `15`},
    {t: "nota", x: "Una variabile conserva un valore, non la formula che lo ha prodotto. E un calcolo scritto da solo su una riga, senza `=` e senza `print`, viene fatto e buttato via."},
    {t: "titolo", x: "Numeri e operazioni"},
    {t: "p", x: "Gli interi si scrivono `7`, i decimali con il punto: `7.5`. Le operazioni sono `+`, `-`, `*` (per), `/` (diviso), `//` (quante volte ci sta per intero), `%` (il resto) e `**` (potenza). La divisione `/` dà sempre un decimale, anche quando il conto torna esatto."},
    {t: "codice", x: `print(9 / 3)
print(17 // 5)
print(17 % 5)
print(2 ** 3)`, esce: `3.0
3
2
8`},
    {t: "p", x: "Prima le potenze, poi moltiplicazioni e divisioni, infine somme e sottrazioni. Le parentesi tonde passano davanti a tutto: usale anche solo per rendere chiaro cosa vuoi dire."},
    {t: "nota", x: "Nei nomi puoi usare lettere, cifre e il trattino basso `_`, ma non spazi, e il primo carattere non può essere una cifra. Maiuscole e minuscole contano. Scegli nomi che dicono cosa c'è dentro: `costo_cena` è meglio di `c`."},
    {t: "p", x: "Quello che segue un `#` è un commento: serve a chi legge, Python lo ignora."}
  ],
  esempio: {
    codice: `# Spesa per una cena
pasta = 3
sugo = 5
totale = pasta + sugo
print("Totale:", totale)
persone = 4
print("A testa:", totale / persone)`,
    passi: [
      {riga: 1, x: "È un commento: Python passa oltre."},
      {riga: 2, x: "Nasce il nome `pasta`, legato al valore 3."},
      {riga: 3, x: "Nasce `sugo`, legato a 5."},
      {riga: 4, x: "Prima la destra: legge 3 e 5 e li somma. Poi lega 8 al nome `totale`."},
      {riga: 5, x: "Stampa il testo, uno spazio e il valore di `totale`: Totale: 8."},
      {riga: 6, x: "Nasce `persone`. Una variabile può nascere in qualunque punto, purché prima di essere usata."},
      {riga: 7, x: "Fa la divisione e stampa A testa: 2.0. È un decimale perché `/` dà sempre un decimale."}
    ]
  },
  scoperte: [
    {nome: "print", firma: "print(valore, ...)", cosa: "Mostra sullo schermo uno o più valori, separati da uno spazio, poi va a capo.", origine: "In inglese to print vuol dire stampare: i primi computer scrivevano i risultati su carta.", esempio: `print("Serie:", 4)`}
  ],
  esercizi: [
    {
      id: "py-variabili-1", tipo: "codice", fase: "guidato", livello: 1, titolo: "Quante ripetizioni",
      chiede: "Crea la variabile `serie` con valore 4 e la variabile `ripetizioni` con valore 12. Poi crea `totale`, calcolandolo a partire dalle altre due, e stampalo.",
      parte: `# 1. crea serie e ripetizioni
# 2. calcola totale usando i due nomi
# 3. stampa totale
`,
      prove: [
        prova("Le variabili di partenza", `
assert ns["serie"] == 4, "serie non ha il valore richiesto."
assert ns["ripetizioni"] == 12, "ripetizioni non ha il valore richiesto."`),
        prova("Il totale è giusto ed è stampato", `
assert ns["totale"] == 48, "totale non corrisponde: pensa a quante ripetizioni fai in tutto, sommando ogni serie."
assert numeri(out)[-1:] == [48], "Il valore di totale non compare sullo schermo."`),
        prova("Il totale segue i valori di partenza", `
p = cambia(serie=5, ripetizioni=10)
assert numeri(p.out)[-1:] == [50], "Ho cambiato serie e ripetizioni, ma il risultato non si è adeguato: il conto deve usare i nomi, non i numeri."`)
      ],
      indizi: ["Servono quattro istruzioni: tre assegnamenti e una stampa.", "In un assegnamento il nome nuovo sta a sinistra di `=`, il conto a destra.", "A destra di `totale =` metti i due nomi, uniti dall'operazione che ripete un numero tante volte."],
      soluzione: `serie = 4
ripetizioni = 12
totale = serie * ripetizioni
print(totale)`,
      note: ["Le prime due righe legano i nomi ai valori.", "La terza legge i due valori, li moltiplica e lega il risultato a `totale`.", "Usando i nomi invece di 4 e 12, se cambi scheda modifichi una sola riga."],
      spiega: "Il conto è scritto con i nomi, quindi resta valido per qualunque scheda."
    },
    {
      id: "py-variabili-2", tipo: "codice", fase: "guidato", livello: 1, titolo: "Una vita in meno",
      chiede: "In un gioco parti con la variabile `vite` uguale a 3. Stampala. Poi fai perdere una vita al giocatore aggiornando la stessa variabile, a partire dal valore che ha in quel momento, e stampala di nuovo.",
      parte: `# 1. crea vite e stampala
# 2. aggiorna vite
# 3. stampala di nuovo
`,
      prove: [
        prova("Prima e dopo", `
assert numeri(out) == [3, 2], "Mi aspetto due stampe: le vite all'inizio e quelle rimaste."
assert ns["vite"] == 2, "Alla fine la variabile vite non è stata aggiornata."`),
        prova("Funziona anche partendo da altre vite", `
p = cambia(vite=10)
assert numeri(p.out) == [10, 9] and p.ns["vite"] == 9, "Partendo da un altro numero di vite il risultato non torna: il nuovo valore deve dipendere da quello vecchio."`)
      ],
      indizi: ["Lo stesso nome può ricevere un nuovo valore quante volte vuoi.", "Il lato destro di `=` viene calcolato per primo e può leggere il valore attuale della variabile.", "Il nome `vite` deve comparire sia a sinistra sia a destra dello stesso `=`."],
      soluzione: `vite = 3
print(vite)
vite = vite - 1
print(vite)`,
      note: ["La terza riga legge il valore attuale, toglie 1 e riassegna il risultato allo stesso nome.", "Le due stampe sono identiche nel testo, ma avvengono in momenti diversi: per questo mostrano valori diversi."],
      spiega: "Il riassegnamento usa il valore vecchio per costruire quello nuovo."
    },
    {
      id: "py-variabili-3", tipo: "codice", fase: "autonomo", livello: 1, titolo: "Dividere le spese di casa",
      chiede: "Crea `affitto` (600), `bollette` (150) e `persone` (3). Ogni persona paga la stessa parte di tutte le spese: calcola la variabile `quota` e stampala.",
      parte: `# Le spese di un mese, divise in parti uguali
`,
      prove: [
        prova("La quota con i valori dati", `
assert abs(ns["quota"] - 250) < 0.001, "quota non è giusta: controlla che vengano divise tutte le spese, non solo una."
assert numeri(out)[-1:] == [250], "Stampa il valore di quota."`),
        prova("La quota con altre spese", `
p = cambia(affitto=100, bollette=50, persone=2)
assert numeri(p.out)[-1:] == [75], "Con altre spese la quota non torna: controlla quale operazione viene fatta per prima."`)
      ],
      indizi: ["Dividi il problema: prima quanto si spende in tutto, poi quanto tocca a ciascuno.", "In una riga con somma e divisione, la divisione viene fatta per prima.", "Puoi creare una variabile intermedia per la somma, oppure racchiudere la somma in modo che venga calcolata prima."],
      soluzione: `affitto = 600
bollette = 150
persone = 3
quota = (affitto + bollette) / persone
print(quota)`,
      note: ["Le parentesi obbligano Python a sommare prima di dividere.", "Senza parentesi verrebbero divise solo le bollette e l'affitto resterebbe intero.", "La stampa è 250.0 e non 250, perché `/` produce un decimale."],
      spiega: "L'ordine delle operazioni decide che cosa viene diviso."
    },
    {
      id: "py-variabili-4", tipo: "codice", fase: "autonomo", livello: 2, titolo: "Da minuti a ore",
      chiede: "Un viaggio dura 200 minuti: mettili nella variabile `minuti`. Stampa su una riga le ore intere e sulla riga successiva i minuti che avanzano. Il programma deve valere per qualunque durata.",
      parte: `# Durata del viaggio
`,
      prove: [
        prova("Duecento minuti", `
assert numeri(out) == [3, 20], "Mi aspetto due numeri: le ore complete e i minuti rimasti fuori."`),
        prova("Altre durate", `
for m in (135, 60, 45):
    p = cambia(minuti=m)
    assert numeri(p.out) == [m // 60, m % 60], "Con " + str(m) + " minuti il risultato non torna."`)
      ],
      indizi: ["Chiediti quante ore complete stanno dentro quei minuti e che cosa rimane.", "La divisione `/` darebbe un decimale. Nella teoria ci sono due operazioni pensate per le parti intere.", "Una operazione dà quante volte un numero ci sta per intero, l'altra dà il resto. Entrambe lavorano con quanti minuti ha un'ora."],
      soluzione: `minuti = 200
print(minuti // 60)
print(minuti % 60)`,
      note: ["`//` conta quante ore intere ci stanno.", "`%` dà quello che avanza dopo averle tolte.", "Le due operazioni vanno spesso in coppia: secondi in minuti, monete in banconote, uova in confezioni."],
      spiega: "Quoziente intero e resto descrivono insieme l'intera durata."
    },
    {
      id: "py-variabili-5", tipo: "codice", fase: "autonomo", livello: 3, titolo: "Scambio di bicchieri",
      chiede: "Le due variabili sono già pronte. Scambia i loro contenuti, senza riscrivere i testi a mano, poi stampa `sinistra` e, sulla riga dopo, `destra`.",
      parte: `sinistra = "acqua"
destra = "succo"
# scambia i contenuti, poi stampa sinistra e destra
`,
      prove: [
        prova("Lo scambio riesce", `
assert righe(out) == ["succo", "acqua"], "Le due righe stampate non mostrano i contenuti scambiati. Segui i valori dopo ogni riga: qualcuno è andato perso?"`),
        prova("Funziona con altre bevande", `
p = cambia(sinistra="latte", destra="caffè")
assert righe(p.out) == ["caffè", "latte"], "Con altri contenuti lo scambio non riesce: usa i nomi delle variabili, non i testi."`)
      ],
      indizi: ["Immagina due bicchieri veri: come fai a scambiare i liquidi senza mescolarli?", "Appena riassegni una variabile, il suo valore vecchio è perso, a meno che tu non lo abbia conservato.", "Prima di sovrascrivere il primo nome, salva il suo valore in una terza variabile. Poi pensa a chi deve riceverlo."],
      soluzione: `sinistra = "acqua"
destra = "succo"
appoggio = sinistra
sinistra = destra
destra = appoggio
print(sinistra)
print(destra)`,
      note: ["`appoggio` conserva il primo valore prima che venga sovrascritto.", "Poi `sinistra` riceve il valore di `destra`.", "Infine `destra` riceve quello messo al sicuro.", "Python permette anche `sinistra, destra = destra, sinistra`: calcola prima tutta la parte destra, poi assegna."],
      spiega: "Un riassegnamento cancella il valore vecchio: se ti serve ancora, va messo da parte prima."
    },
    {
      id: "py-variabili-6", tipo: "codice", fase: "verifica", livello: 2, titolo: "Biglietti del concerto",
      chiede: "Un biglietto costa 25 euro (`prezzo`). Su ogni biglietto si paga anche una commissione di 2 euro (`commissione`). Siete in 3 (`persone`). Calcola `totale`, la spesa di tutto il gruppo, e stampalo.",
      parte: `# Spesa del gruppo per il concerto
`,
      prove: [
        prova("La spesa del gruppo", `
assert ns["totale"] == 81, "totale non è giusto: rileggi su che cosa si paga la commissione."
assert numeri(out)[-1:] == [81], "Stampa il valore di totale."`),
        prova("Altri prezzi e altri gruppi", `
p = cambia(prezzo=10, commissione=1, persone=5)
assert numeri(p.out)[-1:] == [55], "Con altri valori il totale non torna."`)
      ],
      indizi: ["Parti da una domanda più piccola: quanto spende una sola persona?", "La commissione si ripete per ogni biglietto, non una volta sola per il gruppo.", "Controlla l'ordine: la spesa di una persona va calcolata tutta prima di ripeterla per il gruppo."],
      soluzione: `prezzo = 25
commissione = 2
persone = 3
totale = (prezzo + commissione) * persone
print(totale)`,
      note: ["Tra parentesi c'è la spesa di una persona.", "La moltiplicazione la ripete per tutto il gruppo.", "Senza parentesi verrebbe moltiplicato solo uno dei due importi."],
      spiega: "Tradurre bene il testo in operazioni conta più dell'operazione in sé."
    },
    {
      id: "py-variabili-7", tipo: "codice", fase: "verifica", livello: 2, titolo: "Il budget del viaggio",
      chiede: "Crea `budget` (100), `spesa` (35) e `rimborso` (10). Stampa il budget iniziale. Togli la spesa aggiornando `budget` e stampalo. Aggiungi il rimborso, sempre aggiornando `budget`, e stampalo ancora. In tutto tre stampe.",
      parte: `# Tre momenti dello stesso budget
`,
      prove: [
        prova("Le tre stampe", `
assert numeri(out) == [100, 65, 75], "Mi aspetto tre numeri: il budget all'inizio, dopo la spesa e dopo il rimborso."`),
        prova("La variabile è aggiornata davvero", `
assert ns["budget"] == 75, "Alla fine budget non contiene il valore aggiornato: stampare un conto non cambia la variabile."`),
        prova("Altri importi", `
p = cambia(budget=50, spesa=20, rimborso=5)
assert numeri(p.out) == [50, 30, 35] and p.ns["budget"] == 35, "Con altri importi i tre valori non tornano."`)
      ],
      indizi: ["Lo stesso nome assume tre valori, uno dopo l'altro.", "La posizione delle stampe conta: ognuna fotografa la variabile in quel momento.", "Alterna le azioni: stampa, aggiorna, stampa, aggiorna, stampa."],
      soluzione: `budget = 100
spesa = 35
rimborso = 10
print(budget)
budget = budget - spesa
print(budget)
budget = budget + rimborso
print(budget)`,
      note: ["Ogni aggiornamento parte dal valore attuale di `budget`.", "Le tre stampe sono uguali, ma il valore è cambiato tra l'una e l'altra."],
      spiega: "Una variabile racconta lo stato di adesso, non la sua storia."
    },
    {
      id: "py-variabili-8", tipo: "uscita", fase: "reverse", livello: 1, titolo: "Il doppio di che cosa?",
      chiede: "Che cosa stampa questo programma? Segui i valori riga per riga.",
      codice: `prezzo = {{A}}
doppio = prezzo * 2
prezzo = {{B}}
print(prezzo)
print(doppio)`,
      varianti: [{A: "5", B: "8"}, {A: "10", B: "3"}, {A: "7", B: "20"}],
      indizi: ["Fai una tabella con una colonna per ogni variabile e aggiornala a ogni riga.", "Chiediti in quale momento viene calcolato `doppio`, e quanto vale `prezzo` in quel momento.", "Nessuna riga dopo la seconda riassegna `doppio`."],
      spiega: "Quando Python esegue la riga 2, `prezzo` vale {{A}}: il risultato del conto viene legato a `doppio` e lì resta. La riga 3 cambia solo `prezzo`, che diventa {{B}}. `doppio` non ricorda la formula, quindi non si aggiorna da solo."
    },
    {
      id: "py-variabili-9", tipo: "uscita", fase: "reverse", livello: 2, titolo: "Una riga che non lascia traccia",
      chiede: "Che cosa stampa? Attenzione: non tutte le righe cambiano `x`.",
      codice: `x = {{A}}
x = x + 1
x = x * 2
print(x)
x + 10
print(x)`,
      varianti: [{A: "4"}, {A: "9"}, {A: "0"}],
      indizi: ["Per ogni riga chiediti: c'è un assegnamento?", "Nelle righe 2 e 3 calcola prima la destra con il valore attuale, poi aggiorna.", "Alla riga 5 il conto viene fatto, ma cerca dove finisce il risultato."],
      spiega: "`x` parte da {{A}}, aumenta di 1 e poi raddoppia: questo è il valore stampato per primo. La riga 5 calcola una somma ma non la assegna a nessun nome, quindi il risultato va perso. La seconda stampa è identica alla prima."
    },
    {
      id: "py-variabili-10", tipo: "uscita", fase: "reverse", livello: 2, titolo: "Tre modi di dividere",
      chiede: "Hai {{A}} uova da dividere in due cucine. Che cosa stampa esattamente il programma? Conta anche come è scritto il numero.",
      codice: `uova = {{A}}
print(uova / 2)
print(uova // 2)
print(uova % 2)`,
      varianti: [{A: "10"}, {A: "7"}, {A: "13"}],
      indizi: ["Sono tre operazioni diverse: rileggi che cosa risponde ciascuna.", "Una delle tre dà sempre un decimale, le altre due qui danno interi.", "Per l'ultima, immagina di distribuire le uova a coppie e guarda che cosa resta in mano."],
      spiega: "`/` dà sempre un decimale, perciò il primo numero ha il punto anche quando il conto è esatto. `//` conta quante volte il 2 ci sta per intero e tra interi dà un intero. `%` dà il resto: 0 se il numero è pari, 1 se è dispari."
    },
    {
      id: "py-variabili-11", tipo: "cambio", fase: "reverse", livello: 2, titolo: "Due parentesi in più",
      chiede: "La riga 3 viene sostituita con quella indicata. Che cosa stampa il programma dopo la modifica?",
      codice: `primo = {{A}}
secondo = {{B}}
media = primo + secondo / 2
print(media)`,
      cambia: {riga: 3, con: "media = (primo + secondo) / 2"},
      varianti: [{A: "6", B: "8"}, {A: "10", B: "4"}, {A: "5", B: "8"}],
      indizi: ["Confronta le due versioni della riga: quale operazione avviene per prima in ognuna?", "Nella versione nuova la divisione agisce sul risultato della somma.", "Ricorda come si presenta il risultato di `/`, anche quando il conto è esatto."],
      spiega: "Nella versione originale veniva diviso solo `secondo`: {{B}} / 2, e poi si aggiungeva {{A}}. Le parentesi fanno prima la somma e poi la dividono per 2, ed è questa la media vera. Il risultato ha sempre il punto perché nasce da `/`."
    },
    {
      id: "py-variabili-12", tipo: "riga", fase: "reverse", livello: 1, titolo: "Che cosa salta Python",
      chiede: "Python esegue il programma dall'alto. Tocca la riga che contiene la terza istruzione eseguita.",
      codice: `# Preparo la borsa
asciugamani = 1

bottiglie = 2  # acqua e tè
# bottiglie = 5
asciugamani = asciugamani + 1
print(bottiglie)`,
      passo: 3,
      indizi: ["Non tutte le righe sono istruzioni.", "Le righe vuote e quelle che iniziano con `#` non contano. Un commento in fondo a un'istruzione, invece, non la cancella.", "Numera su un foglio solo le righe che fanno davvero qualcosa."],
      spiega: "Le istruzioni sono alle righe 2, 4, 6 e 7. La riga 4 ha un commento in coda ma resta un'istruzione. La riga 5 è un'istruzione disattivata: con il `#` davanti è solo testo per chi legge."
    },
    {
      id: "py-variabili-13", tipo: "errore", fase: "reverse", livello: 1, titolo: "Un nome che non c'è",
      chiede: "Il programma si ferma con `NameError`. Perché?",
      codice: `serie = 3
print("Oggi faccio")
print(Serie)`,
      eccezione: "NameError",
      scelte: [
        "Perché `print` può mostrare soltanto testo tra virgolette, mentre qui riceve un numero.",
        "Perché `serie` viene stampata senza averla prima usata in un conto.",
        "Perché `Serie` e `serie` sono due nomi diversi, e il primo non ha mai ricevuto un valore.",
        "Perché le due stampe consecutive cancellano le variabili create in precedenza."
      ],
      giusta: 2,
      indizi: ["`NameError` parla di nomi, non di valori.", "Confronta lettera per lettera il nome creato e il nome usato.", "Rileggi nella teoria la nota su come si scrivono i nomi."],
      spiega: "Per Python maiuscole e minuscole sono caratteri diversi. Esiste `serie`, non `Serie`. La prima stampa avviene comunque: l'errore compare solo quando l'esecuzione arriva alla riga 3."
    },
    {
      id: "py-variabili-14", tipo: "perche", fase: "reverse", livello: 2, titolo: "Assurdo in matematica, normale in Python",
      chiede: "In matematica `giri = giri + 1` non ha soluzione. In Python funziona. Spiega con parole tue che cosa succede alla riga 2, in che ordine, e che cosa accadrebbe se mancasse la riga 1.",
      codice: `giri = 6
giri = giri + 1
print(giri)`,
      criteri: ["Il segno `=` è un ordine di assegnamento, non un'affermazione di uguaglianza.", "Prima viene calcolata la parte destra, con il valore vecchio.", "Poi il risultato viene legato al nome a sinistra e sostituisce il valore vecchio.", "Senza la riga 1 la parte destra non troverebbe alcun valore da leggere e ci sarebbe un errore (`NameError`)."],
      modello: "In Python `=` significa assegna. Alla riga 2 Python guarda prima la destra: legge il valore attuale di `giri`, 6, e aggiunge 1. Solo dopo lega il risultato, 7, al nome `giri`, e il 6 non c'è più. I due `giri` si riferiscono quindi a momenti diversi: a destra il valore di prima, a sinistra quello di dopo. Se mancasse la riga 1, Python non saprebbe che valore leggere a destra e si fermerebbe con `NameError`.",
      indizi: ["Dividi la riga 2 in due metà e chiediti quale viene elaborata per prima.", "Usa le parole prima e dopo nella spiegazione.", "Per l'ultima domanda: che cosa serve a Python per poter calcolare la parte destra?"],
      spiega: "Il punto è il tempo: lo stesso nome viene prima letto e poi aggiornato."
    },
    {
      id: "py-variabili-15", tipo: "bug", fase: "reverse", livello: 2, titolo: "Abbonamento troppo caro",
      chiede: "In palestra paghi 40 euro ogni mese e 30 euro di iscrizione una sola volta. Il programma dovrebbe stampare la spesa per 12 mesi, ma il numero è sbagliato. Trova il difetto e correggilo.",
      parte: `mensile = 40
iscrizione = 30
mesi = 12
totale = mensile + iscrizione * mesi
print(totale)`,
      prove: [
        prova("La spesa di un anno", `
assert numeri(out)[-1:] == [510], "Il totale non è giusto. Fai il conto a mano e confronta: che cosa si ripete ogni mese?"`),
        prova("Altri abbonamenti", `
p = cambia(mensile=20, iscrizione=50, mesi=3)
assert numeri(p.out)[-1:] == [110], "Con un altro abbonamento il totale non torna."
p = cambia(mensile=35, iscrizione=10, mesi=1)
assert numeri(p.out)[-1:] == [45], "Con un solo mese il totale non torna."`)
      ],
      indizi: ["Il programma non dà errore: è il ragionamento a essere sbagliato. Prova con 1 mese e poi con 2.", "Chiediti quale dei due importi viene ripetuto per ogni mese, così com'è scritta la formula.", "La moltiplicazione deve riguardare l'importo che paghi più volte, e solo quello."],
      soluzione: `mensile = 40
iscrizione = 30
mesi = 12
totale = mensile * mesi + iscrizione
print(totale)`,
      note: ["La formula originale moltiplicava l'iscrizione e contava il mensile una volta sola.", "Ora si ripete il mensile e l'iscrizione si aggiunge alla fine.", "Con 1 mese le due formule danno lo stesso risultato: una sola prova può nascondere un difetto."],
      spiega: "Un programma che non dà errori può comunque essere sbagliato: va provato con valori di cui conosci la risposta."
    },
    {
      id: "py-variabili-16", tipo: "modifica", fase: "reverse", livello: 3, titolo: "Punti arrivati tardi",
      chiede: "Il giocatore fa 10 punti e poi altri 20, ma il totale stampato non tiene conto degli ultimi 20. Modifica il programma perché li conti. Non aggiungere numeri nuovi: ti basta ragionare su quando avviene ogni cosa.",
      parte: `punti = 0
bonus = 5
punti = punti + 10
totale = punti + bonus
punti = punti + 20
print(totale)`,
      prove: [
        prova("Tutti i punti sono contati", `
assert numeri(out)[-1:] == [35], "Il totale stampato non comprende tutti i punti e il bonus, ciascuno contato una volta."`),
        prova("Vale anche con altri valori iniziali", `
p = cambia(punti=100, bonus=7)
assert numeri(p.out)[-1:] == [137], "Cambiando i punti iniziali e il bonus il totale non torna."`)
      ],
      indizi: ["Segna il valore di `punti` nel momento in cui viene calcolato `totale`.", "`totale` è una fotografia: quello che succede dopo lo scatto non si vede.", "Le istruzioni necessarie ci sono già tutte. È sbagliato l'ordine di due di loro."],
      soluzione: `punti = 0
bonus = 5
punti = punti + 10
punti = punti + 20
totale = punti + bonus
print(totale)`,
      note: ["`totale` viene calcolato quando `punti` è già completo.", "Non serve alcun conto in più: cambia solo il momento in cui la formula viene eseguita."],
      spiega: "In un programma l'ordine delle righe fa parte del significato."
    }
  ]
});

P.aggiungi({
  id: "py-stringhe", area: "python", ordine: 2,
  titolo: "Testo, tipi e conversioni",
  sommario: "Lavorare con il testo, distinguere i tipi e trasformare ciò che scrive l'utente.",
  richiede: ["py-variabili"],
  teoria: [
    {t: "p", x: "Un testo tra virgolette si chiama stringa. Ogni valore ha un tipo, e `type` te lo dice: `int` per gli interi, `float` per i decimali, `str` per le stringhe. Il tipo decide che cosa fanno le operazioni: `+` tra numeri somma, tra stringhe incolla; `*` tra una stringa e un intero ripete."},
    {t: "codice", x: `print("4" + "2")
print(4 + 2)
print("la" * 3)
print(type("4"))`, esce: `42
6
lalala
<class 'str'>`},
    {t: "titolo", x: "Convertire"},
    {t: "p", x: "`int`, `float` e `str` costruiscono un nuovo valore del tipo richiesto. Non cambiano la variabile che leggono: se vuoi tenere il risultato, assegnalo. `int` accetta solo testi che contengono un numero intero. Mescolare testo e numeri con `+` dà errore."},
    {t: "p", x: "`input` mostra una domanda, aspetta la risposta e la restituisce. La risposta è sempre una stringa, anche se l'utente scrive delle cifre."},
    {t: "codice", x: `anni = int(input("Quanti anni hai? "))
print("Tra dieci anni:", anni + 10)`},
    {t: "p", x: "Una f-string ha una `f` prima delle virgolette: tutto ciò che sta tra parentesi graffe viene calcolato e inserito nel testo, senza bisogno di convertirlo."},
    {t: "codice", x: `citta = "Lecce"
giorni = 3
print(f"{citta}: {giorni} giorni, {giorni * 24} ore")`, esce: `Lecce: 3 giorni, 72 ore`},
    {t: "p", x: "`len` conta i caratteri, spazi compresi. I metodi si scrivono dopo un punto: `.upper()` maiuscolo, `.lower()` minuscolo, `.strip()` toglie gli spazi ai bordi, `.replace(vecchio, nuovo)` sostituisce. Le stringhe non si modificano: ogni metodo ne restituisce una nuova."},
    {t: "titolo", x: "Prendere un pezzo"},
    {t: "p", x: "Ogni carattere ha una posizione, contata da 0. Gli indici negativi partono dal fondo: `-1` è l'ultimo. Con `[inizio:fine]` prendi una fetta: l'inizio è compreso, la fine no. Se ne ometti uno, si parte dal principio o si arriva in fondo."},
    {t: "codice", x: `piatto = "risotto"
print(piatto[0], piatto[-1])
print(piatto[0:3])
print(piatto[3:])
print(len(piatto))`, esce: `r o
ris
otto
7`}
  ],
  esempio: {
    codice: `nome = input("Come ti chiami? ")
nome = nome.strip()
serie = int(input("Quante serie? "))
totale = serie * 10
print(f"{nome}, farai {totale} ripetizioni")
print("Iniziale:", nome[0])`,
    ingressi: [" Ada ", "3"],
    passi: [
      {riga: 1, x: "Mostra la domanda e lega la risposta a `nome`. Supponi che arrivi Ada con uno spazio prima e uno dopo."},
      {riga: 2, x: "`.strip()` crea una stringa senza spazi ai bordi. Il riassegnamento la conserva."},
      {riga: 3, x: "Si parte dall'interno: `input` restituisce il testo \"3\", poi `int` ne ricava il numero 3."},
      {riga: 4, x: "Ora `serie` è un numero, quindi `*` moltiplica: 30."},
      {riga: 5, x: "La f-string inserisce i due valori nel testo: Ada, farai 30 ripetizioni."},
      {riga: 6, x: "La posizione 0 è il primo carattere: A."}
    ]
  },
  scoperte: [
    {nome: "type", firma: "type(valore)", cosa: "Dice di che tipo è un valore.", origine: "type vuol dire tipo.", esempio: `print(type(3.5))`},
    {nome: "int", firma: "int(valore)", cosa: "Costruisce un numero intero, per esempio da un testo fatto di cifre.", origine: "Abbreviazione di integer, intero.", esempio: `int("12") + 1`},
    {nome: "float", firma: "float(valore)", cosa: "Costruisce un numero decimale.", origine: "Da floating point, virgola mobile: il modo in cui il computer memorizza i decimali.", esempio: `float("2.5") * 2`},
    {nome: "str", firma: "str(valore)", cosa: "Costruisce il testo che rappresenta un valore.", origine: "Abbreviazione di string, stringa: una fila di caratteri.", esempio: `"Sala " + str(4)`},
    {nome: "input", firma: "input(domanda)", cosa: "Mostra una domanda, aspetta la risposta e la restituisce come testo.", origine: "input vuol dire ciò che entra: dati in ingresso.", esempio: `nome = input("Nome: ")`},
    {nome: "len", firma: "len(testo)", cosa: "Conta i caratteri di una stringa.", origine: "Abbreviazione di length, lunghezza.", esempio: `len("pane")`},
    {nome: ".upper", firma: "testo.upper()", cosa: "Restituisce una copia tutta in maiuscolo.", origine: "Da uppercase, maiuscolo.", esempio: `"olio".upper()`},
    {nome: ".lower", firma: "testo.lower()", cosa: "Restituisce una copia tutta in minuscolo.", origine: "Da lowercase, minuscolo.", esempio: `"SALE".lower()`},
    {nome: ".strip", firma: "testo.strip()", cosa: "Restituisce una copia senza spazi all'inizio e alla fine.", origine: "to strip vuol dire togliere, spogliare.", esempio: `"  pepe ".strip()`},
    {nome: ".replace", firma: "testo.replace(vecchio, nuovo)", cosa: "Restituisce una copia in cui ogni pezzo vecchio è sostituito da quello nuovo.", origine: "to replace vuol dire sostituire.", esempio: `"mare mosso".replace("mosso", "calmo")`},
    {nome: "f-string", firma: `f"testo {valore}"`, cosa: "Una stringa in cui le parti tra graffe vengono calcolate e inserite.", origine: "La f sta per formatted, formattata.", esempio: `f"Totale: {3 * 4}"`}
  ],
  esercizi: [
    {
      id: "py-stringhe-1", tipo: "codice", fase: "guidato", livello: 1, titolo: "Un saluto su misura",
      chiede: "Chiedi il nome con `input` e stampa un saluto. Se la risposta è Ada, deve comparire esattamente: Ciao, Ada!",
      parte: `# 1. chiedi il nome e conservalo in una variabile
# 2. stampa il saluto
`,
      prove: [
        prova("Saluta Ada", `
assert righe(out)[-1:] == ["Ciao, Ada!"], "Il saluto non coincide: controlla virgola, spazi e punto esclamativo."`, ["Ada"]),
        prova("Saluta un'altra persona", `
assert righe(out)[-1:] == ["Ciao, Leo!"], "Con un altro nome il saluto non cambia nel modo giusto: usa la risposta ricevuta."`, ["Leo"])
      ],
      indizi: ["La risposta di `input` va conservata in una variabile, altrimenti è persa.", "Una f-string ti lascia mettere una variabile in mezzo al testo senza aggiungere spazi indesiderati.", "Scrivi il saluto completo come f-string e, al posto del nome, metti la variabile tra graffe."],
      soluzione: `nome = input("Come ti chiami? ")
print(f"Ciao, {nome}!")`,
      note: ["`input` restituisce la risposta, l'assegnamento la conserva.", "La f-string inserisce il valore nel punto esatto.", "Con le virgole di `print` ci sarebbe uno spazio di troppo prima del punto esclamativo."],
      spiega: "Il testo fisso resta uguale, la parte tra graffe cambia a ogni risposta."
    },
    {
      id: "py-stringhe-2", tipo: "codice", fase: "guidato", livello: 1, titolo: "Andata e ritorno",
      chiede: "Chiedi quanti chilometri è lunga l'andata di un viaggio (un numero intero) e stampa quanti ne farai tra andata e ritorno.",
      parte: `# 1. chiedi i chilometri
# 2. rendili un numero
# 3. stampa andata più ritorno
`,
      prove: [
        prova("Sette chilometri", `
assert numeri(out)[-1:] == [14], "Il risultato non è quello di un conto tra numeri: di che tipo è la risposta di input?"`, ["7"]),
        prova("Centoventi chilometri", `
assert numeri(out)[-1:] == [240], "Con un altro percorso il risultato non torna."`, ["120"])
      ],
      indizi: ["Prima di fare conti, chiediti di che tipo è quello che restituisce `input`.", "Se una stringa di cifre viene ripetuta o incollata, il risultato sembra un numero ma non lo è.", "Tra la risposta e il conto serve la conversione in intero. Il risultato della conversione va conservato o usato subito."],
      soluzione: `km = int(input("Chilometri di andata: "))
print(km * 2)`,
      note: ["`input` restituisce testo, `int` lo trasforma in numero.", "Senza conversione, `*` ripeterebbe le cifre invece di raddoppiare il valore."],
      spiega: "Lo stesso simbolo fa cose diverse a seconda del tipo."
    },
    {
      id: "py-stringhe-3", tipo: "codice", fase: "autonomo", livello: 2, titolo: "Il conto della pizzeria",
      chiede: "Chiedi, in quest'ordine, l'importo del conto (può avere decimali, scritti con il punto) e il numero di persone. Stampa quanto paga ciascuno.",
      parte: `# Prima il conto, poi le persone
`,
      prove: [
        prova("Un conto con i decimali", `
assert numeri(out)[-1:] == [22.75], "La quota non torna: controlla i tipi e l'ordine delle due domande."`, ["45.50", "2"]),
        prova("Un conto intero", `
assert numeri(out)[-1:] == [22.5], "Con un altro conto la quota non torna."`, ["90", "4"])
      ],
      indizi: ["Servono due domande e due conversioni, non per forza dello stesso tipo.", "Quale conversione accetta un testo con il punto?", "Converti ciascuna risposta appena la ricevi. Poi resta un solo conto."],
      soluzione: `conto = float(input("Conto: "))
persone = int(input("Persone: "))
print(conto / persone)`,
      note: ["`float` accetta sia 45.50 sia 90.", "`int` va bene per le persone, che non si dividono.", "Il risultato di `/` è un decimale."],
      spiega: "Il tipo si sceglie pensando a quali valori possono arrivare."
    },
    {
      id: "py-stringhe-4", tipo: "codice", fase: "autonomo", livello: 2, titolo: "Nome utente",
      chiede: "Chiedi prima il nome e poi il cognome. Stampa il nome utente: l'iniziale del nome seguita dal cognome, tutto minuscolo. Con Ada e Rossi diventa arossi. Chi risponde potrebbe lasciare spazi prima o dopo: ignorali.",
      parte: `# Nome e cognome, poi il nome utente
`,
      prove: [
        prova("Ada Rossi", `
assert righe(out)[-1:] == ["arossi"], "Il nome utente non coincide: controlla iniziale, minuscole e spazi."`, ["Ada", "Rossi"]),
        prova("Risposte disordinate", `
assert righe(out)[-1:] == ["lbianchi"], "Con spazi in più o lettere maiuscole il risultato non torna: a che punto elimini gli spazi?"`, ["  LEO ", " Bianchi  "])
      ],
      indizi: ["Dividi il lavoro: ripulire, prendere l'iniziale, unire, rendere minuscolo.", "Se il nome inizia con uno spazio, il primo carattere non è una lettera: l'ordine delle operazioni conta.", "Pulisci le due risposte subito e conserva il risultato. Poi ti servono un indice, una concatenazione e un metodo."],
      soluzione: `nome = input("Nome: ").strip()
cognome = input("Cognome: ").strip()
utente = nome[0] + cognome
print(utente.lower())`,
      note: ["`.strip()` agisce sulla stringa restituita da `input`, prima dell'assegnamento.", "`nome[0]` è il primo carattere, `+` lo incolla al cognome.", "`.lower()` alla fine sistema tutto in una volta."],
      spiega: "Prima si puliscono i dati, poi si usano."
    },
    {
      id: "py-stringhe-5", tipo: "codice", fase: "autonomo", livello: 3, titolo: "Codice nascosto",
      chiede: "Chiedi un codice di prenotazione di almeno quattro caratteri. Stampa quattro asterischi seguiti dagli ultimi quattro caratteri del codice. Con ROMA4821 deve comparire ****4821. La lunghezza del codice può cambiare.",
      parte: `# Mostra solo la fine del codice
`,
      prove: [
        prova("Un codice di otto caratteri", `
assert righe(out)[-1:] == ["****4821"], "Il risultato non coincide: servono quattro asterischi e la parte finale."`, ["ROMA4821"]),
        prova("Codici di altre lunghezze", `
for c in ("MI1234", "PALERMO77AB", "9876"):
    p = esegui([c])
    assert not p.err and righe(p.out)[-1:] == ["****" + c[-4:]], "Con il codice " + c + " non funziona: hai contato le posizioni dall'inizio?"`, ["ROMA4821"])
      ],
      indizi: ["Ti serve una fetta della stringa, non un solo carattere.", "Se conti dall'inizio, la posizione dipende dalla lunghezza. C'è un modo per contare dal fondo.", "Una fetta può iniziare da un indice negativo, e se ometti la fine arriva fino in fondo."],
      soluzione: `codice = input("Codice: ")
print("****" + codice[-4:])`,
      note: ["L'indice -4 indica il quartultimo carattere.", "Senza fine, la fetta arriva all'ultimo.", "In alternativa puoi calcolare l'inizio con `len(codice) - 4`."],
      spiega: "Contare dal fondo evita di dipendere dalla lunghezza."
    },
    {
      id: "py-stringhe-6", tipo: "codice", fase: "verifica", livello: 2, titolo: "Etichetta del brano",
      chiede: "Chiedi il titolo di un brano e poi la sua durata in secondi (intero). Stampa l'etichetta con il titolo in maiuscolo, senza spazi ai bordi, e la durata in minuti e secondi. Con azzurro e 205 deve comparire: AZZURRO - 3 min 25 s",
      parte: `# Titolo, durata in secondi, etichetta
`,
      prove: [
        prova("L'esempio della consegna", `
assert righe(out)[-1:] == ["AZZURRO - 3 min 25 s"], "L'etichetta non coincide: confronta carattere per carattere, spazi compresi."`, ["azzurro", "205"]),
        prova("Un altro brano", `
assert righe(out)[-1:] == ["LA CURA - 4 min 2 s"], "Con un altro brano l'etichetta non torna: controlla gli spazi ai bordi e il calcolo del tempo."`, ["  La cura ", "242"])
      ],
      indizi: ["Sono due problemi separati: sistemare il titolo e scomporre la durata.", "Per la durata ti servono parte intera e resto, come nell'argomento precedente.", "Prepara prima i tre pezzi in tre variabili, poi componi la riga con una f-string."],
      soluzione: `titolo = input("Titolo: ").strip().upper()
durata = int(input("Secondi: "))
minuti = durata // 60
secondi = durata % 60
print(f"{titolo} - {minuti} min {secondi} s")`,
      note: ["I metodi si possono mettere in fila: ognuno lavora sulla stringa restituita dal precedente.", "`//` e `%` scompongono la durata.", "La f-string unisce testo e numeri senza conversioni."],
      spiega: "Preparare i pezzi e comporre alla fine rende il programma facile da controllare."
    },
    {
      id: "py-stringhe-7", tipo: "codice", fase: "verifica", livello: 2, titolo: "Riga dello scontrino",
      chiede: "Chiedi in quest'ordine: prodotto, quantità (intero), prezzo di un pezzo (anche decimale). Stampa la riga dello scontrino. Con pane, 3 e 1.5 deve comparire: 3 x pane: 4.5 euro",
      parte: `# Prodotto, quantità, prezzo
`,
      prove: [
        prova("Tre pani", `
assert righe(out)[-1:] == ["3 x pane: 4.5 euro"], "La riga non coincide: controlla l'ordine dei pezzi, gli spazi e il conto."`, ["pane", "3", "1.5"]),
        prova("Un altro acquisto", `
assert righe(out)[-1:] == ["2 x latte: 2.5 euro"], "Con un altro prodotto la riga non torna."`, ["latte", "2", "1.25"])
      ],
      indizi: ["Tre domande, ma solo due risposte vanno convertite.", "Scegli la conversione guardando se il valore può avere il punto.", "Nella f-string puoi mettere anche un calcolo tra le graffe."],
      soluzione: `prodotto = input("Prodotto: ")
quantita = int(input("Quantità: "))
prezzo = float(input("Prezzo: "))
print(f"{quantita} x {prodotto}: {quantita * prezzo} euro")`,
      note: ["Il prodotto resta testo.", "Un intero per un decimale dà un decimale.", "Il conto è fatto dentro la f-string; una variabile `totale` andrebbe altrettanto bene."],
      spiega: "Ogni dato va portato al tipo adatto prima di usarlo."
    },
    {
      id: "py-stringhe-8", tipo: "uscita", fase: "reverse", livello: 1, titolo: "Cifre o numeri",
      chiede: "Che cosa stampa? Guarda bene dove ci sono le virgolette.",
      codice: `a = "{{A}}"
b = "{{B}}"
print(a + b)
print(int(a) + int(b))
print(a * 2)`,
      varianti: [{A: "3", B: "4"}, {A: "10", B: "5"}, {A: "7", B: "12"}],
      indizi: ["Prima di calcolare, scrivi accanto a ogni variabile il suo tipo.", "La conversione alla riga 4 vale solo lì: `a` e `b` non cambiano.", "Ricorda che cosa fanno `+` e `*` quando trovano una stringa."],
      spiega: "`a` e `b` sono stringhe. Alla riga 3 `+` le incolla. Alla riga 4 `int` crea due numeri e `+` li somma, ma le variabili restano testo. Per questo alla riga 5 `*` ripete le cifre \"{{A}}\" due volte invece di raddoppiare il numero."
    },
    {
      id: "py-stringhe-9", tipo: "uscita", fase: "reverse", livello: 2, titolo: "Il metodo che sembra ignorato",
      chiede: "Che cosa stampa? Chiediti quali righe cambiano davvero `parola`.",
      codice: `parola = "{{A}}"
parola.upper()
print(parola)
parola = parola.replace("a", "o")
print(parola)
print(len(parola))`,
      varianti: [{A: "chitarra"}, {A: "banana"}, {A: "pasta"}],
      indizi: ["Confronta la riga 2 e la riga 4: che cosa ha una che manca all'altra?", "Un metodo non modifica la stringa, ne restituisce una nuova.", "`.replace` sostituisce tutte le occorrenze, non solo la prima."],
      spiega: "La riga 2 crea una copia in maiuscolo, ma nessuno la conserva: `parola` resta \"{{A}}\". Alla riga 4 il risultato viene riassegnato, quindi il cambiamento rimane e riguarda ogni a. Sostituire una lettera con un'altra non cambia la lunghezza."
    },
    {
      id: "py-stringhe-10", tipo: "uscita", fase: "reverse", livello: 2, titolo: "Contare da zero",
      chiede: "Che cosa stampa? Numera i caratteri prima di rispondere.",
      codice: `parola = "{{A}}"
print(parola[1])
print(parola[1:4])
print(parola[-1])`,
      varianti: [{A: "padella"}, {A: "tromba"}, {A: "sentiero"}],
      indizi: ["Scrivi la parola e metti un numero sotto ogni lettera. Da quale numero si parte?", "In una fetta la posizione finale non è compresa.", "Per l'ultima stampa conta dal fondo."],
      spiega: "Le posizioni partono da 0, quindi l'indice 1 è la seconda lettera. La fetta `[1:4]` prende le posizioni 1, 2 e 3: la 4 è esclusa, perciò i caratteri sono tre. L'indice -1 è sempre l'ultimo, qualunque sia la lunghezza."
    },
    {
      id: "py-stringhe-11", tipo: "cambio", fase: "reverse", livello: 2, titolo: "Una conversione di differenza",
      chiede: "La riga 1 viene sostituita con quella indicata. Che cosa stampa il programma dopo la modifica?",
      codice: `prezzo = "{{A}}"
quanti = 3
totale = prezzo * quanti
print(f"Totale: {totale}")`,
      cambia: {riga: 1, con: `prezzo = int("{{A}}")`},
      varianti: [{A: "12"}, {A: "5"}, {A: "20"}],
      indizi: ["Che tipo ha `prezzo` prima della modifica? E dopo?", "La riga 3 è identica nelle due versioni, ma il suo effetto dipende dal tipo.", "Dopo la modifica entrambi i valori sono interi: fai il conto e riportalo nella frase stampata."],
      spiega: "Prima `prezzo` era una stringa e `*` la ripeteva tre volte, senza alcun errore. Con `int` diventa il numero {{A}} e `*` moltiplica davvero. Cambia una riga, ma l'effetto si vede in un'altra."
    },
    {
      id: "py-stringhe-12", tipo: "riga", fase: "reverse", livello: 2, titolo: "Commento o testo?",
      chiede: "Tocca la riga che contiene la terza istruzione eseguita.",
      codice: `# Preparo la scaletta
brano = " Azzurro "
# brano = "Volare"
nota = "# da ascoltare"
brano = brano.strip()

print(brano, nota)`,
      passo: 3,
      indizi: ["Elimina dal conto le righe vuote e i commenti veri.", "Un `#` è un commento solo se si trova fuori dalle virgolette.", "Decidi se la riga 4 è un'istruzione, poi conta."],
      spiega: "Le istruzioni sono alle righe 2, 4, 5 e 7. Alla riga 4 il `#` sta dentro le virgolette: è un carattere qualunque del testo, e la riga è un normale assegnamento."
    },
    {
      id: "py-stringhe-13", tipo: "errore", fase: "reverse", livello: 2, titolo: "Un numero che int rifiuta",
      chiede: "Il programma si ferma con `ValueError`. Perché?",
      codice: `testo = "3.5"
litri = int(testo)
print(litri * 2)`,
      eccezione: "ValueError",
      scelte: [
        "Il testo non rappresenta un intero, e `int` non prova ad arrotondarlo.",
        "`int` funziona soltanto con risposte che arrivano direttamente da `input`.",
        "Una stringa non può mai essere convertita in numero dopo essere stata assegnata.",
        "Il risultato di `litri * 2` sarebbe un decimale, che `print` non sa mostrare."
      ],
      giusta: 0,
      indizi: ["`ValueError` significa: il tipo va bene, ma il contenuto no.", "Guarda a quale riga si ferma: la moltiplicazione non viene nemmeno raggiunta.", "Confronta il contenuto di `testo` con quello che `int` si aspetta di leggere."],
      spiega: "`int` accetta testi come \"12\", anche con spazi ai bordi, ma non un testo con il punto. Per \"3.5\" serve `float`. Attenzione: `int(3.5)`, con un numero e non un testo, funziona e taglia i decimali."
    },
    {
      id: "py-stringhe-14", tipo: "perche", fase: "reverse", livello: 3, titolo: "Un errore visibile e uno nascosto",
      chiede: "Se rispondi 5, questo programma stampa 55 e poi si ferma con `TypeError`. Spiega perché la riga 2 non dà errore ma è sbagliata, perché la riga 3 invece si ferma, e quale dei due problemi è più pericoloso.",
      codice: `minuti = input("Minuti di corsa: ")
print(minuti * 2)
print(minuti + 1)`,
      criteri: ["`input` restituisce sempre una stringa, anche se si scrivono cifre.", "Una stringa per un intero è un'operazione valida: ripete il testo.", "Una stringa più un intero non ha significato per Python, quindi `TypeError`.", "L'errore silenzioso è più pericoloso, perché il programma prosegue con un risultato sbagliato.", "Il rimedio è convertire la risposta appena arriva."],
      modello: "`minuti` è la stringa \"5\", perché `input` restituisce sempre testo. Alla riga 2 `*` tra una stringa e un intero è permesso e ripete il testo: esce 55, che sembra un numero ma non è il doppio di 5. Alla riga 3 `+` dovrebbe unire un testo e un numero: Python non sa se incollare o sommare e si ferma. Il primo problema è più pericoloso, perché nessuno ti avvisa. Convertendo la risposta con `int` appena arriva si risolvono entrambi.",
      indizi: ["Parti dal tipo di `minuti`.", "Per ognuna delle due righe chiediti: Python sa che cosa fare con questi due tipi?", "Per l'ultima domanda, pensa a quale problema potresti non notare."],
      spiega: "Un errore che ferma il programma è scomodo, ma ti dice dove guardare."
    },
    {
      id: "py-stringhe-15", tipo: "bug", fase: "reverse", livello: 2, titolo: "Scheda con due difetti",
      chiede: "Ogni serie vale 10 ripetizioni. Con le risposte Ada (con qualche spazio intorno) e 3 dovrebbe comparire: Ada: 30 ripetizioni. Il programma ha due difetti distinti. Trovali e correggili.",
      parte: `nome = input("Nome: ")
serie = input("Serie: ")
nome.strip()
totale = serie * 10
print(f"{nome}: {totale} ripetizioni")`,
      prove: [
        prova("Il conto delle ripetizioni", `
assert numeri(out)[-1:] == [30], "Il numero di ripetizioni non è giusto: di che tipo è serie?"`, ["Ada", "3"]),
        prova("Il nome senza spazi", `
assert out.strip("\\n").startswith("Ada:"), "Intorno al nome ci sono ancora degli spazi."`, ["  Ada ", "3"]),
        prova("La riga completa con altri dati", `
assert righe(out)[-1:] == ["Leo: 50 ripetizioni"], "La riga stampata non coincide con il formato richiesto."`, [" Leo  ", "5"])
      ],
      indizi: ["Esegui il programma e guarda i due pezzi della riga: il nome e il numero. Ognuno nasconde un difetto.", "Per il nome: il metodo viene chiamato, ma dove finisce la stringa che restituisce?", "Per il numero: guarda che cosa arriva da `input` e che cosa fa `*` con quel tipo."],
      soluzione: `nome = input("Nome: ")
serie = int(input("Serie: "))
nome = nome.strip()
totale = serie * 10
print(f"{nome}: {totale} ripetizioni")`,
      note: ["La risposta sulle serie viene convertita: ora `*` moltiplica.", "Il risultato di `.strip()` viene riassegnato a `nome`; prima era creato e subito perso.", "Nessuno dei due difetti produceva un errore: si vedevano solo guardando l'uscita."],
      spiega: "I metodi restituiscono, non modificano; e `input` restituisce testo."
    },
    {
      id: "py-stringhe-16", tipo: "modifica", fase: "reverse", livello: 2, titolo: "Non solo parole di cinque lettere",
      chiede: "Il programma stampa la prima e l'ultima lettera, ma è stato scritto pensando solo a parole di cinque lettere. Modificalo perché funzioni con parole di qualunque lunghezza, e aggiungi una terza riga con il numero di lettere.",
      parte: `parola = input("Parola: ")
print(parola[0])
print(parola[4])`,
      prove: [
        prova("Una parola di cinque lettere", `
assert righe(out) == ["f", "o", "5"], "Mi aspetto tre righe: prima lettera, ultima lettera, quante lettere."`, ["forno"]),
        prova("Una parola corta", `
assert righe(out) == ["t", "è", "2"], "Con una parola corta il risultato non torna."`, ["tè"]),
        prova("Una parola lunga", `
assert righe(out) == ["f", "a", "11"], "Con una parola lunga non arrivi all'ultima lettera."`, ["fisarmonica"])
      ],
      indizi: ["Quale delle righe contiene un numero che vale solo per certe parole?", "Puoi contare dal fondo, oppure partire dalla lunghezza. Se parti dalla lunghezza, ricorda che si conta da 0.", "Per la terza riga c'è una funzione che conta i caratteri."],
      soluzione: `parola = input("Parola: ")
print(parola[0])
print(parola[-1])
print(len(parola))`,
      note: ["L'indice -1 è l'ultimo carattere per ogni lunghezza.", "Con parole più corte l'originale si fermava con `IndexError`; con parole più lunghe stampava la lettera sbagliata senza avvisare.", "`parola[len(parola) - 1]` è una alternativa corretta: il meno 1 serve perché si conta da 0."],
      spiega: "Un numero fisso nel codice nasconde spesso un'ipotesi: qui, che tutte le parole siano lunghe uguali."
    }
  ]
});

P.aggiungi({
  id: "py-condizioni", area: "python", ordine: 3,
  titolo: "Condizioni",
  sommario: "Far prendere decisioni al programma con confronti, if, elif ed else.",
  richiede: ["py-stringhe"],
  teoria: [
    {t: "p", x: "Un confronto è una domanda con due sole risposte: `True` (vero) o `False` (falso), con la maiuscola e senza virgolette. Questo tipo si chiama `bool`. I confronti sono `==` (uguale), `!=` (diverso), `<`, `>`, `<=`, `>=`."},
    {t: "codice", x: `print(7 > 3)
print(7 == 3)
print("7" == 7)
print(type(7 > 3))`, esce: `True
False
False
<class 'bool'>`},
    {t: "nota", x: "Un solo `=` assegna, due `==` confrontano. Un testo e un numero non sono mai uguali, anche se sullo schermo appaiono identici."},
    {t: "titolo", x: "Scegliere una strada"},
    {t: "p", x: "Dopo `if condizione:` il blocco rientrato di quattro spazi viene eseguito solo se la condizione è vera. `elif` aggiunge un'altra possibilità, `else` raccoglie tutto il resto. Python controlla dall'alto, entra nel primo ramo vero e salta tutti gli altri della stessa catena. Due `if` separati, invece, sono due domande indipendenti."},
    {t: "codice", x: `gradi = 12
if gradi < 5:
    print("Giacca pesante")
elif gradi < 15:
    print("Felpa")
else:
    print("Maglietta")
print("Si parte")`, esce: `Felpa
Si parte`},
    {t: "nota", x: "Il rientro non è estetica: dice a Python quali righe appartengono al blocco. Una riga che torna al margine è fuori dal blocco. Se dopo i due punti manca il rientro, il programma non parte: `IndentationError`."},
    {t: "titolo", x: "Unire e annidare"},
    {t: "p", x: "`and` è vero se sono vere entrambe le parti, `or` se ne è vera almeno una, `not` rovescia. Da ogni lato di `and` e `or` serve una condizione completa: Python non indovina la parte che lasci sottintesa. Tra loro c'è un ordine: prima `not`, poi `and`, poi `or`. Le parentesi tolgono ogni dubbio."},
    {t: "codice", x: `farina = True
uova = 1
print(farina and uova >= 3)
print(farina or uova >= 3)
print(not farina)`, esce: `False
True
False`},
    {t: "p", x: "Un `if` può stare dentro un altro: il rientro aumenta di altri quattro spazi. La domanda interna viene posta solo se quella esterna è vera. Un `else` appartiene all'`if` che ha il suo stesso rientro."}
  ],
  esempio: {
    codice: `eta = 16
tessera = True
if eta >= 18:
    print("Ingresso intero")
elif tessera:
    print("Ingresso ridotto")
else:
    print("Serve un adulto")
print("Buona visione")`,
    passi: [
      {riga: 1, x: "`eta` vale 16."},
      {riga: 2, x: "`tessera` è un valore `bool`: vero."},
      {riga: 3, x: "16 >= 18 è falso: il blocco sotto viene saltato."},
      {riga: 5, x: "Si passa all'alternativa. `tessera` è già vera o falsa, quindi basta da sola come condizione."},
      {riga: 6, x: "È il primo ramo vero: stampa Ingresso ridotto. Il resto della catena viene saltato."},
      {riga: 9, x: "Questa riga è al margine, fuori dalla catena: viene eseguita in ogni caso."}
    ]
  },
  scoperte: [
    {nome: "if", firma: "if condizione:", cosa: "Esegue il blocco rientrato solo se la condizione è vera. Si completa con elif (altrimenti, se) ed else (altrimenti).", origine: "if vuol dire se; elif è la contrazione di else if.", esempio: `if minuti > 30:
    print("Pausa")`}
  ],
  esercizi: [
    {
      id: "py-condizioni-1", tipo: "codice", fase: "guidato", livello: 1, titolo: "Lo zaino",
      chiede: "Chiedi il peso dello zaino in chili (intero). Se supera 10 stampa Pesante, altrimenti stampa Leggero. Con 10 esatti è ancora leggero.",
      parte: `# 1. chiedi il peso e convertilo
# 2. se supera il limite, un messaggio
# 3. altrimenti, l'altro
`,
      prove: [
        prova("Uno zaino oltre il limite", `
assert righe(out) == ["Pesante"], "Con 11 chili il messaggio non è quello atteso."`, ["11"]),
        prova("Il caso di confine", `
assert righe(out) == ["Leggero"], "Con 10 chili esatti il messaggio non è quello atteso: rileggi la consegna e il confronto."`, ["10"]),
        prova("Uno zaino leggero", `
assert righe(out) == ["Leggero"], "Con 3 chili il messaggio non è quello atteso."`, ["3"])
      ],
      indizi: ["La risposta di `input` va convertita prima del confronto.", "Servono due rami, e solo il primo ha bisogno di una condizione.", "Scegli il confronto che risulta falso quando i due numeri sono uguali. Ricorda i due punti e il rientro."],
      soluzione: `peso = int(input("Peso: "))
if peso > 10:
    print("Pesante")
else:
    print("Leggero")`,
      note: ["`>` è falso quando i valori sono uguali: 10 finisce nel ramo `else`.", "`else` non ha condizione: raccoglie tutto ciò che resta."],
      spiega: "Il valore di confine è il primo da controllare."
    },
    {
      id: "py-condizioni-2", tipo: "codice", fase: "guidato", livello: 1, titolo: "Squadre pari",
      chiede: "Chiedi quanti giocatori ci sono. Se si possono formare due squadre uguali stampa Si gioca, altrimenti stampa Manca qualcuno.",
      parte: `# 1. chiedi il numero di giocatori
# 2. controlla se si divide in due senza avanzi
# 3. stampa il messaggio giusto
`,
      prove: [
        prova("Dieci giocatori", `
assert righe(out) == ["Si gioca"], "Con 10 giocatori il messaggio non è quello atteso."`, ["10"]),
        prova("Sette giocatori", `
assert righe(out) == ["Manca qualcuno"], "Con 7 giocatori il messaggio non è quello atteso."`, ["7"]),
        prova("Altri numeri", `
for n in (2, 3, 21, 22):
    p = esegui([str(n)])
    atteso = "Manca qualcuno" if n % 2 else "Si gioca"
    assert not p.err and righe(p.out) == [atteso], "Con " + str(n) + " giocatori il messaggio non è quello atteso."`, ["10"])
      ],
      indizi: ["Che cosa avanza quando dividi in due un numero pari? E uno dispari?", "C'è un'operazione che dà proprio il resto di una divisione.", "Confronta quel resto con il valore che ha quando non avanza nessuno. Per confrontare servono due segni di uguale."],
      soluzione: `giocatori = int(input("Giocatori: "))
if giocatori % 2 == 0:
    print("Si gioca")
else:
    print("Manca qualcuno")`,
      note: ["`giocatori % 2` vale 0 per i pari e 1 per i dispari.", "Prima viene calcolato il resto, poi avviene il confronto."],
      spiega: "Il resto della divisione per 2 distingue i numeri pari dai dispari."
    },
    {
      id: "py-condizioni-3", tipo: "codice", fase: "autonomo", livello: 2, titolo: "Che allenamento è",
      chiede: "Chiedi quanti minuti hai corso (intero). Sotto i 20 stampa Riscaldamento. Da 20 a 44 stampa Allenamento. Da 45 in su stampa Resistenza. Deve comparire un solo messaggio.",
      parte: `# Tre fasce di durata, un solo messaggio
`,
      prove: [
        prova("Al centro delle fasce", `
for m, atteso in ((5, "Riscaldamento"), (30, "Allenamento"), (90, "Resistenza")):
    p = esegui([str(m)])
    assert not p.err and righe(p.out) == [atteso], "Con " + str(m) + " minuti il messaggio non è quello atteso, oppure ne compare più di uno."`, ["30"]),
        prova("Ai confini delle fasce", `
for m, atteso in ((19, "Riscaldamento"), (20, "Allenamento"), (44, "Allenamento"), (45, "Resistenza")):
    p = esegui([str(m)])
    assert not p.err and righe(p.out) == [atteso], "Con " + str(m) + " minuti, un valore di confine, il messaggio non è quello atteso."`, ["30"])
      ],
      indizi: ["Tre possibilità che si escludono: è una sola catena.", "Se controlli le fasce in ordine, a ogni passo sai già che quelle precedenti sono escluse.", "Parti dalla fascia più bassa: bastano due confronti, uno per ogni confine, e un ramo finale senza condizione."],
      soluzione: `minuti = int(input("Minuti: "))
if minuti < 20:
    print("Riscaldamento")
elif minuti < 45:
    print("Allenamento")
else:
    print("Resistenza")`,
      note: ["Se Python arriva all'`elif`, i minuti sono già almeno 20: non serve ripeterlo.", "`else` prende tutto da 45 in su."],
      spiega: "In una catena, l'ordine dei controlli porta con sé informazione."
    },
    {
      id: "py-condizioni-4", tipo: "codice", fase: "autonomo", livello: 2, titolo: "All'ingresso del concerto",
      chiede: "Chiedi prima l'età (intero) e poi se la persona ha il biglietto (risponde si oppure no). Entra solo chi ha almeno 18 anni e ha il biglietto: stampa Entra oppure Non entra. La risposta può arrivare con maiuscole o spazi in più, come SI o Si seguito da uno spazio.",
      parte: `# Età, poi biglietto
`,
      prove: [
        prova("Le quattro combinazioni", `
for e, b, atteso in (("18", "si", "Entra"), ("40", "no", "Non entra"), ("17", "si", "Non entra"), ("12", "no", "Non entra")):
    p = esegui([e, b])
    assert not p.err and righe(p.out) == [atteso], "Con età " + e + " e biglietto " + b + " il messaggio non è quello atteso."`, ["30", "si"]),
        prova("Risposte scritte in altro modo", `
for b in ("SI", " Si "):
    p = esegui(["25", b])
    assert not p.err and righe(p.out) == ["Entra"], "La risposta affermativa scritta con maiuscole o spazi non viene riconosciuta."`, ["30", "si"])
      ],
      indizi: ["Le condizioni da rispettare sono due, e devono valere insieme.", "Porta la risposta a una forma unica prima di confrontarla: hai già visto i metodi adatti.", "Unisci due confronti completi con l'operatore che pretende che siano veri entrambi."],
      soluzione: `eta = int(input("Età: "))
biglietto = input("Hai il biglietto? ").strip().lower()
if eta >= 18 and biglietto == "si":
    print("Entra")
else:
    print("Non entra")`,
      note: ["`.strip()` e `.lower()` riducono SI, Si e si alla stessa stringa.", "`and` richiede che entrambi i confronti siano veri.", "Due `if` annidati darebbero lo stesso risultato, ma con il messaggio negativo scritto due volte."],
      spiega: "Prima si uniforma il dato, poi si decide."
    },
    {
      id: "py-condizioni-5", tipo: "codice", fase: "autonomo", livello: 3, titolo: "Il punteggio più alto",
      chiede: "Chiedi tre punteggi interi, uno alla volta, e stampa il più alto. Deve funzionare in qualunque ordine arrivino, anche con pareggi o punteggi negativi.",
      parte: `# Tre punteggi, uno solo da stampare
`,
      prove: [
        prova("Il più alto in ogni posizione", `
for t in ((9, 4, 7), (4, 9, 7), (4, 7, 9), (7, 4, 9)):
    p = esegui([str(x) for x in t])
    assert not p.err and numeri(p.out) == [max(t)], "Con i punteggi " + str(t) + " il risultato non è quello atteso."`, ["1", "2", "3"]),
        prova("Pareggi e negativi", `
for t in ((5, 5, 2), (2, 5, 5), (5, 2, 5), (3, 3, 3), (-8, -3, -5)):
    p = esegui([str(x) for x in t])
    assert not p.err and numeri(p.out) == [max(t)], "Con i punteggi " + str(t) + " il risultato non è quello atteso."`, ["1", "2", "3"])
      ],
      indizi: ["Come faresti leggendo i punteggi uno alla volta, ricordandone solo uno?", "Usa una variabile per il migliore visto finora: può essere riassegnata.", "All'inizio il migliore è il primo. Poi ogni altro punteggio può prendere il suo posto: sono due domande indipendenti."],
      soluzione: `a = int(input("Primo: "))
b = int(input("Secondo: "))
c = int(input("Terzo: "))
migliore = a
if b > migliore:
    migliore = b
if c > migliore:
    migliore = c
print(migliore)`,
      note: ["`migliore` parte dal primo punteggio, non da 0: con i negativi 0 sarebbe sbagliato.", "I due `if` sono separati apposta: il terzo punteggio va confrontato anche se il secondo ha già preso il posto.", "Con `elif` il terzo verrebbe ignorato ogni volta che il secondo supera il primo."],
      spiega: "Tenere da parte il migliore visto finora funziona con tre valori e, più avanti, con mille."
    },
    {
      id: "py-condizioni-6", tipo: "codice", fase: "verifica", livello: 2, titolo: "Spedizione gratuita",
      chiede: "Compri una pentola online. Chiedi l'importo della spesa (può avere decimali). Se è di almeno 50 euro la spedizione è gratuita, altrimenti si aggiungono 5 euro. Stampa solo l'importo finale.",
      parte: `# Importo finale con o senza spedizione
`,
      prove: [
        prova("Sotto la soglia", `
assert numeri(out) == [25.5], "Con una spesa di 20.50 l'importo finale non è quello atteso."`, ["20.50"]),
        prova("Sulla soglia", `
assert numeri(out) == [50], "Con una spesa di 50 esatti l'importo finale non è quello atteso."`, ["50"]),
        prova("Altri importi", `
for s, atteso in (("49.5", 54.5), ("80", 80), ("0.5", 5.5)):
    p = esegui([s])
    assert not p.err and numeri(p.out) == [atteso], "Con una spesa di " + s + " l'importo finale non è quello atteso."`, ["50"])
      ],
      indizi: ["In quale dei due casi l'importo cambia davvero?", "Almeno 50 comprende il 50: controlla da che parte finisce il valore di confine.", "Puoi aggiornare la variabile dell'importo solo quando serve, e stampare una volta sola alla fine, al margine."],
      soluzione: `spesa = float(input("Spesa: "))
if spesa < 50:
    spesa = spesa + 5
print(spesa)`,
      note: ["Il contrario di almeno 50 è minore di 50: con quella condizione basta un `if` senza `else`.", "La stampa è fuori dal blocco, quindi avviene in entrambi i casi."],
      spiega: "Se in un caso non c'è niente da fare, non serve un ramo per dirlo."
    },
    {
      id: "py-condizioni-7", tipo: "codice", fase: "verifica", livello: 3, titolo: "Anno bisestile",
      chiede: "Chiedi un anno e stampa Bisestile oppure Normale. Un anno è bisestile se è divisibile per 4. Fanno eccezione gli anni divisibili per 100, che sono normali, a meno che siano divisibili anche per 400: quelli sono bisestili.",
      parte: `# Regola, eccezione, eccezione dell'eccezione
`,
      prove: [
        prova("Anni comuni", `
for a, atteso in ((2024, "Bisestile"), (2023, "Normale"), (2026, "Normale")):
    p = esegui([str(a)])
    assert not p.err and righe(p.out) == [atteso], "Con l'anno " + str(a) + " il messaggio non è quello atteso."`, ["2024"]),
        prova("Gli anni dei secoli", `
for a, atteso in ((1900, "Normale"), (2000, "Bisestile"), (2100, "Normale"), (2400, "Bisestile")):
    p = esegui([str(a)])
    assert not p.err and righe(p.out) == [atteso], "Con l'anno " + str(a) + " il messaggio non è quello atteso: rileggi le eccezioni."`, ["2024"])
      ],
      indizi: ["Divisibile vuol dire che la divisione non lascia resto.", "Scrivi su un foglio che cosa deve uscire per 2023, 2024, 1900 e 2000: sono i quattro casi diversi.", "In una catena vince il primo ramo vero: conviene controllare prima il caso più particolare e per ultimo quello generale."],
      soluzione: `anno = int(input("Anno: "))
if anno % 400 == 0:
    print("Bisestile")
elif anno % 100 == 0:
    print("Normale")
elif anno % 4 == 0:
    print("Bisestile")
else:
    print("Normale")`,
      note: ["Il caso più particolare viene prima: chi è divisibile per 400 lo è anche per 100 e per 4.", "Se il controllo su 4 fosse il primo, il 1900 risulterebbe bisestile.", "Si può scrivere anche con una sola condizione che unisce `and`, `or` e parentesi."],
      spiega: "Quando i casi si contengono l'un l'altro, si parte dal più stretto."
    },
    {
      id: "py-condizioni-8", tipo: "uscita", fase: "reverse", livello: 2, titolo: "La medaglia d'argento",
      chiede: "Che cosa stampa? Segui la catena esattamente nell'ordine in cui è scritta.",
      codice: `punti = {{A}}
if punti > 10:
    print("Bronzo")
elif punti > 50:
    print("Argento")
else:
    print("Riprova")
print("Fine")`,
      varianti: [{A: "60"}, {A: "10"}, {A: "11"}],
      indizi: ["Sostituisci il valore nella prima condizione: è vera o falsa?", "In una catena viene eseguito un solo ramo, il primo vero. Non il più adatto: il primo.", "Per i valori di confine controlla se il confronto accetta l'uguaglianza. Poi guarda il rientro dell'ultima riga."],
      spiega: "Se `punti` supera 10 vince il primo ramo e la catena finisce lì. Chi supera 50 ha già superato 10, quindi il ramo Argento è irraggiungibile: nessun valore può arrivarci. Con 10 esatti `>` è falso e si va in `else`. L'ultima riga è al margine e viene sempre eseguita."
    },
    {
      id: "py-condizioni-9", tipo: "uscita", fase: "reverse", livello: 3, titolo: "Due domande in fila",
      chiede: "Che cosa stampa? Aggiorna `energia` a ogni riga eseguita.",
      codice: `energia = {{A}}
if energia > 5:
    energia = energia - 5
if energia > 5:
    energia = energia * 2
else:
    energia = energia + 100
print(energia)`,
      varianti: [{A: "12"}, {A: "8"}, {A: "5"}],
      indizi: ["I due `if` sono separati: il secondo viene controllato in ogni caso.", "La stessa condizione può dare risposte diverse, se nel frattempo la variabile è cambiata.", "Con quale valore di `energia` arrivi alla riga 4? A quale dei due `if` appartiene l'`else`?"],
      spiega: "Si parte da {{A}}. Il primo `if` può togliere 5. Il secondo è una domanda nuova, posta sul valore aggiornato, non su quello iniziale: se è ancora maggiore di 5 raddoppia, altrimenti si aggiunge 100. L'`else` appartiene solo al secondo `if`, quindi viene eseguito sempre uno dei suoi due rami."
    },
    {
      id: "py-condizioni-10", tipo: "uscita", fase: "reverse", livello: 2, titolo: "Rientri e appartenenza",
      chiede: "Che cosa stampa? Usa il rientro per capire a quale blocco appartiene ogni riga.",
      codice: `pioggia = {{A}}
ombrello = {{B}}
if pioggia:
    if ombrello:
        print("Esco comunque")
    else:
        print("Resto a casa")
    print("Chiudo le finestre")
print("Accendo la radio")`,
      varianti: [{A: "True", B: "False"}, {A: "False", B: "True"}, {A: "True", B: "True"}],
      indizi: ["Traccia una linea verticale sotto ogni `if`: che cosa c'è dentro ciascun blocco?", "Se la condizione esterna è falsa, quella interna non viene nemmeno letta.", "La riga 8 ha lo stesso rientro dell'`if` interno: di quale blocco fa parte?"],
      spiega: "Tutto ciò che va dalla riga 4 alla 8 dipende da `pioggia`: se è falsa, `ombrello` non conta nulla. Se è vera, si esegue uno dei due rami interni e poi in ogni caso la riga 8, che sta nel blocco esterno ma non in quello interno. L'ultima riga è al margine: viene eseguita sempre."
    },
    {
      id: "py-condizioni-11", tipo: "cambio", fase: "reverse", livello: 3, titolo: "Da elif a if",
      chiede: "Alla riga 4 `elif` diventa `if`. Che cosa stampa il programma dopo la modifica?",
      codice: `punti = {{A}}
if punti > 10:
    print("Livello superato")
elif punti < 20:
    print("Una vita in regalo")
else:
    print("Nessun regalo")`,
      cambia: {riga: 4, con: "if punti < 20:"},
      varianti: [{A: "15"}, {A: "30"}, {A: "20"}],
      indizi: ["Dopo la modifica quante catene ci sono? Dove finisce la prima e dove inizia la seconda?", "Il secondo controllo ora avviene anche se il primo era vero.", "Chiediti a quale `if` appartiene adesso l'`else`."],
      spiega: "Con `elif` c'era una sola catena: {{A}} supera 10, quindi usciva solo il primo messaggio. Con `if` le domande diventano due. La prima dà ancora Livello superato; la seconda viene posta comunque e, avendo un `else`, stampa sempre uno dei suoi due messaggi."
    },
    {
      id: "py-condizioni-12", tipo: "riga", fase: "reverse", livello: 2, titolo: "Il percorso nella catena",
      chiede: "Anche controllare una condizione conta come eseguire una riga. Tocca la quinta riga eseguita.",
      codice: `ora = 15
if ora < 12:
    print("Mattina")
elif ora < 18:
    print("Pomeriggio")
elif ora < 22:
    print("Sera")
print("Buon proseguimento")`,
      passo: 5,
      indizi: ["Segui il percorso con il dito, saltando i blocchi la cui condizione è falsa.", "Un `elif` viene controllato solo se tutte le condizioni prima di lui erano false.", "Dopo aver eseguito un ramo, dove riprende il programma?"],
      spiega: "Il percorso è: riga 1, riga 2 (falsa), riga 4 (vera), riga 5, riga 8. La riga 6 non viene controllata, anche se 15 è minore di 22: la catena si è già chiusa con il primo ramo vero."
    },
    {
      id: "py-condizioni-13", tipo: "errore", fase: "reverse", livello: 2, titolo: "Un confronto impossibile",
      chiede: "Il programma si ferma con `TypeError`. Perché?",
      codice: `eta = "20"
if eta >= 18:
    print("Puoi noleggiare l'auto")
else:
    print("Troppo presto")`,
      eccezione: "TypeError",
      scelte: [
        "Perché nella condizione si doveva usare `==`: `>=` vale solo dopo un `elif`.",
        "Perché dopo l'`if` c'è un `else`, e Python non sa quale dei due rami scegliere.",
        "Perché 20 e 18 sono numeri diversi.",
        "Perché `eta` è una stringa e `>=` non sa ordinare un testo rispetto a un numero."
      ],
      giusta: 3,
      indizi: ["`TypeError` riguarda i tipi dei valori coinvolti.", "Guarda con attenzione come è scritto il valore alla riga 1.", "Chiediti che cosa vorrebbe dire maggiore tra quei due valori."],
      spiega: "Le virgolette rendono \"20\" un testo. Tra testo e numero Python non ha un ordine e si ferma. Con `==` invece non ci sarebbe errore: la risposta sarebbe semplicemente `False`, e il difetto resterebbe nascosto. È quello che succede quando dimentichi di convertire la risposta di `input`."
    },
    {
      id: "py-condizioni-14", tipo: "perche", fase: "reverse", livello: 2, titolo: "Quattro spazi che contano",
      chiede: "Spiega come fa Python a sapere quali righe dipendono dall'`if`. Poi spiega che cosa cambierebbe nell'uscita se la riga 4 perdesse il rientro, e perché un difetto del genere è difficile da notare.",
      codice: `spesa = 30
if spesa > 50:
    print("Supero il budget")
    print("Tolgo il dolce")
print("Vado alla cassa")`,
      criteri: ["Appartengono al blocco le righe rientrate subito dopo i due punti.", "Così com'è, il programma stampa solo Vado alla cassa, perché 30 > 50 è falso.", "Senza rientro la riga 4 verrebbe eseguita sempre: comparirebbe anche Tolgo il dolce.", "Non ci sarebbe alcun errore: il programma resta valido ma ha un altro significato.", "Con una spesa superiore a 50 le due versioni si comportano allo stesso modo, quindi il difetto non si vede."],
      modello: "Python guarda il rientro: le righe spostate a destra dopo i due punti formano il blocco dell'`if`, e la prima riga che torna al margine ne è fuori. Qui la condizione è falsa, quindi le righe 3 e 4 vengono saltate ed esce solo Vado alla cassa. Se la riga 4 tornasse al margine non dipenderebbe più dalla condizione: uscirebbero Tolgo il dolce e poi Vado alla cassa. Python non segnalerebbe nulla, perché il programma è scritto correttamente: è solo un programma diverso. E provandolo con una spesa di 60 le due versioni darebbero la stessa uscita.",
      indizi: ["Descrivi prima che cosa stampa il programma così com'è.", "Immagina la riga 4 al margine: da che cosa dipende adesso?", "Prova a mente le due versioni con una spesa di 60, poi con una di 30."],
      spiega: "Per provare un `if` servono almeno due casi: uno in cui la condizione è vera e uno in cui è falsa."
    },
    {
      id: "py-condizioni-15", tipo: "bug", fase: "reverse", livello: 3, titolo: "Sempre fine settimana",
      chiede: "Il programma dovrebbe stampare Riposo di sabato e di domenica, Allenamento negli altri giorni. Invece stampa Riposo sempre. Capisci perché e correggilo.",
      parte: `giorno = input("Giorno: ").lower()
if giorno == "sabato" or "domenica":
    print("Riposo")
else:
    print("Allenamento")`,
      prove: [
        prova("I giorni di riposo", `
for g in ("sabato", "domenica", "Domenica"):
    p = esegui([g])
    assert not p.err and righe(p.out) == ["Riposo"], "Con " + g + " il messaggio non è quello atteso."`, ["sabato"]),
        prova("I giorni di allenamento", `
for g in ("lunedì", "mercoledì", "venerdì"):
    p = esegui([g])
    assert not p.err and righe(p.out) == ["Allenamento"], "Con " + g + " il messaggio non è quello atteso: che cosa c'è a destra di or?"`, ["lunedì"])
      ],
      indizi: ["Letta in italiano la condizione sembra giusta. Prova a leggerla come Python: divisa in due pezzi, a sinistra e a destra di `or`.", "Il pezzo di destra, preso da solo, non è una domanda: con che cosa viene confrontato?", "Da ogni lato di `or` serve un confronto completo, che nomini anche la variabile."],
      soluzione: `giorno = input("Giorno: ").lower()
if giorno == "sabato" or giorno == "domenica":
    print("Riposo")
else:
    print("Allenamento")`,
      note: ["Nella versione originale a destra di `or` c'era solo un testo, non un confronto.", "Per Python un testo non vuoto, usato come condizione, vale come vero: quindi l'intera condizione era sempre vera.", "Ora ci sono due confronti completi, e `or` è vero se ne è vero almeno uno."],
      spiega: "In italiano la variabile può restare sottintesa, in Python no."
    },
    {
      id: "py-condizioni-16", tipo: "modifica", fase: "reverse", livello: 2, titolo: "Una medaglia sola",
      chiede: "Con 120 punti il programma stampa tre medaglie. Modificalo perché stampi soltanto la più alta che spetta al giocatore, e perché sotto i 10 punti stampi Nessuna medaglia. Le soglie non cambiano.",
      parte: `punti = int(input("Punti: "))
if punti >= 10:
    print("Bronzo")
if punti >= 50:
    print("Argento")
if punti >= 100:
    print("Oro")`,
      prove: [
        prova("Una sola medaglia, la più alta", `
for n, atteso in ((120, "Oro"), (70, "Argento"), (30, "Bronzo")):
    p = esegui([str(n)])
    assert not p.err and righe(p.out) == [atteso], "Con " + str(n) + " punti il messaggio non è quello atteso, oppure ne compare più di uno."`, ["30"]),
        prova("I valori di confine", `
for n, atteso in ((100, "Oro"), (99, "Argento"), (50, "Argento"), (49, "Bronzo"), (10, "Bronzo")):
    p = esegui([str(n)])
    assert not p.err and righe(p.out) == [atteso], "Con " + str(n) + " punti, un valore di confine, il messaggio non è quello atteso."`, ["30"]),
        prova("Sotto la prima soglia", `
for n in (9, 0):
    p = esegui([str(n)])
    assert not p.err and righe(p.out) == ["Nessuna medaglia"], "Con " + str(n) + " punti il messaggio non è quello atteso."`, ["30"])
      ],
      indizi: ["Tre `if` separati sono tre domande indipendenti: a te serve una sola scelta.", "In una catena vince il primo ramo vero. Con le soglie nell'ordine attuale, quale vincerebbe con 120 punti?", "Trasforma i controlli in una catena, metti per primo quello più difficile da superare e chiudi con un ramo che raccolga tutti gli altri casi."],
      soluzione: `punti = int(input("Punti: "))
if punti >= 100:
    print("Oro")
elif punti >= 50:
    print("Argento")
elif punti >= 10:
    print("Bronzo")
else:
    print("Nessuna medaglia")`,
      note: ["`elif` rende le alternative esclusive.", "L'ordine va dalla soglia più alta alla più bassa: con `>=` il controllo più largo deve stare in fondo.", "Cambiare solo gli `if` in `elif`, senza riordinare, darebbe Bronzo a tutti."],
      spiega: "Servono entrambe le modifiche: la catena e l'ordine."
    }
  ]
});
})();
