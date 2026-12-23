// Le lezioni. Domande a scelta: [id, testo, [giusta, sbagliate...], aiuto, perché]. Con un numero: [id, testo, numero, aiuto, perché, unità, tolleranza].
// Gli id non vanno cambiati: ci sono attaccati i progressi.
window.LEZIONI = [
{id: 'materia', nome: 'Di che cosa è fatto tutto', prova: 'molecole', molecola: 0, testo: [
  'Tutto quello che tocchi è fatto di atomi. Ne esistono 118 tipi, gli elementi, e in natura se ne incontrano poco più di novanta.',
  'Quando gli atomi si legano formano una molecola. Se gli atomi sono diversi è un composto, come l\'acqua. Se due sostanze stanno insieme senza legarsi è un miscuglio, come l\'aria o l\'acqua salata.',
  'La differenza conta: un miscuglio lo separi filtrando o facendo evaporare, un composto solo con una reazione chimica.'], domande: [
  ['m1', 'Quale di questi è un composto?', ['Acqua', 'Aria', 'Acqua salata', 'Oro'], 'Cerca quello fatto di elementi diversi legati fra loro.', 'Nell\'acqua idrogeno e ossigeno sono legati. Aria e acqua salata sono miscugli, l\'oro è un elemento.'],
  ['m2', 'Fai bollire l\'acqua. Che cosa c\'è nelle bolle?', ['Vapore acqueo', 'Idrogeno e ossigeno', 'Aria', 'Niente'], 'Bollire rompe le molecole, o le allontana soltanto?', 'Le molecole restano H₂O e si allontanano. È una trasformazione fisica: raffreddando torna acqua.'],
  ['m3', 'Quale di queste è una reazione chimica?', ['Un chiodo che arrugginisce', 'Il ghiaccio che si scioglie', 'Il sale che si scioglie in acqua', 'Un bicchiere che si rompe'], 'Alla fine c\'è una sostanza che prima non c\'era?', 'La ruggine è una sostanza nuova. Negli altri casi le sostanze sono le stesse di prima.'],
  ['m4', 'Quanti atomi ci sono in una molecola di acqua, H₂O?', 3, 'Il 2 piccolo vale per la lettera che lo precede. Dove non c\'è numero vale 1.', 'Due di idrogeno e uno di ossigeno.', 'atomi'],
  ['m5', 'Come recuperi il sale dall\'acqua salata?', ['Facendo evaporare l\'acqua', 'Con un filtro da caffè', 'Con una calamita', 'Non si può'], 'Il sale sciolto è fatto di pezzi piccolissimi.', 'È un miscuglio: l\'acqua se ne va e il sale resta. Il filtro non basta, perché gli ioni passano.']]},
{id: 'atomo', nome: 'Dentro l\'atomo', prova: 'atomo', testo: [
  'Al centro c\'è il nucleo, con i protoni, positivi, e i neutroni, senza carica. Intorno ci sono gli elettroni, negativi e quasi duemila volte più leggeri.',
  'Il numero di protoni decide l\'elemento. Sei protoni sono sempre carbonio, sette sempre azoto.',
  'Se cambi i neutroni ottieni un isotopo: stesso elemento, massa diversa, a volte radioattivo. Se cambi gli elettroni ottieni uno ione: stesso elemento, ma carico.'], domande: [
  ['a1', 'Che cosa decide quale elemento è un atomo?', ['I protoni', 'I neutroni', 'Gli elettroni', 'La massa'], 'Nel banco qui sopra aggiungi un pezzo alla volta e guarda quando cambia il nome.', 'Il numero di protoni è il numero atomico: è la carta d\'identità dell\'elemento.'],
  ['a2', 'Un atomo ha 11 protoni e 10 elettroni. Che carica ha?', ['+1', '-1', '0', '+21'], 'Conta quanti positivi restano senza un negativo.', 'Undici positivi meno dieci negativi: +1. È lo ione sodio, Na⁺, quello del sale.'],
  ['a3', 'Il carbonio-14 ha 6 protoni. Quanti neutroni ha?', 8, 'Il 14 è la somma di protoni e neutroni.', '14 - 6 = 8. Il carbonio comune ne ha 6 e si chiama carbonio-12.', 'neutroni'],
  ['a4', 'Carbonio-12 e carbonio-14 sono', ['Isotopi', 'Ioni', 'Molecole', 'Elementi diversi'], 'Hanno gli stessi protoni?', 'Stessi protoni, neutroni diversi: isotopi. Il 14 è radioattivo e serve a datare i reperti.'],
  ['a5', 'Dove sta quasi tutta la massa di un atomo?', ['Nel nucleo', 'Negli elettroni', 'È distribuita ovunque', 'Nei legami'], 'Confronta il peso di un protone e di un elettrone.', 'Oltre il 99,9% sta nel nucleo, che è circa centomila volte più piccolo dell\'atomo.'],
  ['a6', 'Il cloro diventa Cl⁻. Che cosa è successo?', ['Ha preso un elettrone', 'Ha perso un elettrone', 'Ha perso un protone', 'Ha preso un protone'], 'Il meno indica un negativo in più.', 'Un elettrone in più rispetto ai protoni dà carica -1. I protoni nelle reazioni chimiche non si muovono mai.']]},
{id: 'tavola', nome: 'Leggere la tavola', prova: 'tavola', testo: [
  'La tavola mette gli elementi in ordine di protoni e va a capo quando le proprietà si ripetono.',
  'Le colonne sono i gruppi: chi sta nella stessa colonna si comporta in modo simile, perché ha gli stessi elettroni esterni. Le righe sono i periodi: dicono quanti gusci di elettroni ha l\'atomo.',
  'A sinistra e al centro ci sono i metalli, che cedono elettroni volentieri. In alto a destra i non metalli, che li prendono. L\'ultima colonna, i gas nobili, non vuole quasi niente da nessuno.'], domande: [
  ['t1', 'Che cosa hanno in comune gli elementi di una colonna?', ['Gli elettroni esterni', 'La massa', 'Il colore', 'Il numero di gusci'], 'Pensa a che cosa entra in contatto quando due atomi si incontrano.', 'Gli elettroni esterni fanno la chimica: stesso numero, comportamento simile.'],
  ['t2', 'Il sodio reagisce con forza con l\'acqua. Quale altro elemento lo farà di sicuro?', ['Potassio', 'Neon', 'Ferro', 'Zolfo'], 'Cerca il sodio nella tavola e guarda sotto.', 'Il potassio sta nella stessa colonna, più in basso, e reagisce ancora di più.'],
  ['t3', 'Perché l\'elio va bene per i palloncini e l\'idrogeno no?', ['L\'elio non brucia', 'L\'elio è più leggero', 'L\'idrogeno è troppo pesante', 'L\'elio costa meno'], 'Guarda in quale colonna sta l\'elio.', 'È un gas nobile e non reagisce. L\'idrogeno è più leggero ma brucia: è successo al dirigibile Hindenburg.'],
  ['t4', 'Quanti protoni ha il rame?', 29, 'Nella tavola è il numero in alto nella casella.', 'Il numero atomico del rame è 29.', 'protoni'],
  ['t5', 'Il silicio è un semimetallo. Perché conta per l\'elettronica?', ['Conduce solo in certe condizioni', 'Conduce meglio del rame', 'Non conduce mai', 'È magnetico'], 'Un interruttore deve poter essere aperto o chiuso.', 'Si può decidere quando farlo condurre: è un semiconduttore, e da lì nasce il transistor.']]},
{id: 'elettroni', nome: 'Gusci e regola dell\'otto', prova: 'atomo', testo: [
  'Gli elettroni stanno a livelli di energia, i gusci. Nel primo ce ne stanno 2, nel secondo 8. Gli orbitini disegnati qui sono uno schema: in realtà l\'elettrone è una nuvola di probabilità.',
  'Quasi tutta la chimica si spiega con una voglia: avere il guscio esterno pieno come un gas nobile, di solito con 8 elettroni.',
  'Chi ne ha uno o due li cede. Chi ne ha sei o sette ne prende. Chi sta nel mezzo li condivide.'], domande: [
  ['e1', 'L\'ossigeno ha 8 elettroni. Quanti ne ha nel guscio esterno?', 6, 'Togli i 2 che riempiono il primo guscio.', '8 - 2 = 6. Gliene mancano 2 per arrivare a 8: per questo si lega a due idrogeni.', 'elettroni'],
  ['e2', 'Il sodio ha gusci 2, 8, 1. Che cosa gli conviene fare?', ['Cedere 1 elettrone', 'Prendere 7 elettroni', 'Cedere 8 elettroni', 'Niente'], 'Qual è la strada più corta per avere un guscio esterno pieno?', 'Se ne cede uno, resta il guscio da 8. Diventa Na⁺.'],
  ['e3', 'Perché il neon non forma composti?', ['Ha il guscio esterno pieno', 'È troppo raro', 'È troppo leggero', 'Non ha elettroni'], 'I suoi gusci sono 2, 8.', 'Non ha niente da guadagnare: è già a posto.'],
  ['e4', 'Quanti legami forma di solito il carbonio, con gusci 2, 4?', 4, 'Quanti elettroni gli mancano per arrivare a 8?', 'Gliene mancano 4 e li condivide. Per questo fa catene e anelli, e la vita si regge su di lui.', 'legami'],
  ['e5', 'Quale coppia ha lo stesso numero di elettroni esterni?', ['Litio e sodio', 'Litio e neon', 'Ossigeno e azoto', 'Carbonio e ossigeno'], 'Guarda le colonne.', 'Stanno entrambi nel primo gruppo, con un elettrone esterno.']]},
{id: 'legami', nome: 'Come si legano', prova: 'molecole', molecola: 12, testo: [
  'Legame ionico: un atomo cede elettroni, l\'altro li prende, e i due ioni si attirano. Succede fra metalli e non metalli, come nel sale.',
  'Legame covalente: due atomi si dividono una o più coppie di elettroni. Succede fra non metalli, come nell\'acqua. Se uno dei due tira di più, il legame è polare.',
  'Legame metallico: tutti mettono gli elettroni esterni in comune, liberi di muoversi. Ecco perché i metalli conducono la corrente e si piegano senza rompersi.'], domande: [
  ['l1', 'Che legame c\'è nel cloruro di potassio, KCl?', ['Ionico', 'Covalente', 'Metallico', 'Nessuno'], 'Uno è un metallo, l\'altro no?', 'Il potassio cede un elettrone, il cloro lo prende.'],
  ['l2', 'Perché il rame conduce la corrente?', ['Ha elettroni liberi di muoversi', 'Ha i protoni liberi', 'Contiene acqua', 'È lucido'], 'La corrente è carica che si sposta.', 'Gli elettroni esterni non appartengono a un atomo solo: basta una spinta e scorrono.'],
  ['l3', 'La molecola di CO₂ ha legami polari ma nel complesso non è polare. Perché?', ['È dritta e le due parti si annullano', 'Il carbonio non ha elettroni', 'È un gas', 'Ha due elementi'], 'Guardala nel banco: come sono messi i due ossigeni?', 'Tirano uguale in direzioni opposte. L\'acqua è piegata e non si annulla.'],
  ['l4', 'Il sale sciolto in acqua conduce, quello asciutto no. Che cosa cambia?', ['Gli ioni possono muoversi', 'Nascono elettroni', 'L\'acqua diventa un metallo', 'Il sale si scalda'], 'Nel cristallo gli ioni sono incastrati.', 'L\'acqua li separa e li lascia liberi: portano loro la carica. Per questo le mani bagnate sono pericolose con la corrente.'],
  ['l5', 'Diamante e grafite sono tutti e due carbonio. Perché sono così diversi?', ['Per come sono legati gli atomi', 'Per il numero di protoni', 'Uno è un miscuglio', 'Per il peso degli atomi'], 'Aprili tutti e due nel banco.', 'Rete in ogni direzione contro fogli che scivolano. La struttura conta quanto gli ingredienti.']]},
{id: 'formule', nome: 'Leggere una formula', prova: 'mole', testo: [
  'Il numero piccolo dice quanti atomi ci sono: H₂O ha due idrogeni e un ossigeno. Se segue una parentesi, moltiplica tutto quello che c\'è dentro.',
  'Nei composti ionici le cariche devono annullarsi. Il calcio è Ca²⁺ e il cloro Cl⁻: ci vogliono due cloro, e viene CaCl₂.',
  'Le maiuscole contano. Co è cobalto, CO è monossido di carbonio.'], domande: [
  ['f1', 'Quanti atomi di ossigeno ci sono in Ca(OH)₂?', 2, 'Il 2 è fuori dalla parentesi.', 'Moltiplica sia O sia H: due e due.', 'atomi'],
  ['f2', 'Alluminio Al³⁺ e ossigeno O²⁻. Qual è la formula?', ['Al₂O₃', 'AlO', 'Al₃O₂', 'AlO₂'], 'Trova quanti ne servono perché + e - siano pari.', 'Due Al³⁺ fanno +6, tre O²⁻ fanno -6.'],
  ['f3', 'Che cos\'è CO?', ['Monossido di carbonio', 'Cobalto', 'Anidride carbonica', 'Cloruro di ossigeno'], 'Due maiuscole, due elementi.', 'Un carbonio e un ossigeno. Si forma quando brucia male ed è letale: non ha odore.'],
  ['f4', 'Quanti atomi in tutto ha il glucosio, C₆H₁₂O₆?', 24, 'Somma i tre numeri.', '6 + 12 + 6 = 24.', 'atomi'],
  ['f5', 'Magnesio Mg²⁺ e cloro Cl⁻. Qual è la formula?', ['MgCl₂', 'MgCl', 'Mg₂Cl', 'Mg₂Cl₂'], 'Quanti -1 servono per annullare +2?', 'Due cloro per ogni magnesio.']]},
{id: 'reazioni', nome: 'Bilanciare le reazioni', prova: 'bilancia', testo: [
  'In una reazione gli atomi non si creano e non spariscono: cambiano compagnia. Quindi a sinistra e a destra devono essere gli stessi.',
  'Per pareggiare cambi solo i numeri davanti alle formule. I numeri piccoli no: H₂O₂ non è "più acqua", è acqua ossigenata.',
  'Un metodo che funziona: parti dall\'elemento che compare una volta per lato, lascia idrogeno e ossigeno per ultimi, e alla fine riconta tutto.'], domande: [
  ['r1', 'N₂ + 3 H₂ → ? NH₃. Che numero ci va?', 2, 'Quanti azoti ci sono a sinistra?', 'Due azoti a sinistra, quindi due NH₃. E gli idrogeni tornano: 6 e 6.', ''],
  ['r2', 'Perché non puoi cambiare H₂O in H₂O₂ per pareggiare?', ['Diventa un\'altra sostanza', 'È vietato scrivere due 2', 'Pesa troppo', 'Si può, è uguale'], 'I numeri piccoli dicono com\'è fatta la molecola.', 'I numeri davanti dicono quante molecole, quelli piccoli quale molecola.'],
  ['r3', 'Bruci un foglio e la cenere pesa meno. Dov\'è finita la massa?', ['In gas, soprattutto CO₂ e vapore', 'È diventata energia', 'È sparita', 'Nel fuoco'], 'Se bruciassi il foglio in un barattolo chiuso, il peso cambierebbe?', 'In un barattolo chiuso il peso resta uguale. Lo dimostrò Lavoisier.'],
  ['r4', 'CH₄ + ? O₂ → CO₂ + 2 H₂O. Che numero ci va?', 2, 'Conta gli ossigeni a destra, poi dividi per due.', 'A destra ci sono 2 + 2 = 4 ossigeni, cioè due O₂.', ''],
  ['r5', 'Aceto e bicarbonato fanno schiuma. Che gas è?', ['Anidride carbonica', 'Ossigeno', 'Idrogeno', 'Vapore'], 'Guarda la reazione nel banco.', 'È CO₂: spegne una fiamma, perché le toglie l\'ossigeno.']]},
{id: 'mole', nome: 'La mole: contare pesando', prova: 'mole', testo: [
  'Gli atomi sono troppi per contarli, quindi si pesano. Una mole è un pacco da 602.214.076.000.000.000.000.000 pezzi, come la dozzina è un pacco da dodici.',
  'Il trucco: una mole di una sostanza pesa in grammi quanto la massa della sua formula. Acqua: 1 + 1 + 16 = 18, quindi una mole pesa circa 18 grammi. Un sorso.',
  'I conti sono due. Moli = grammi diviso massa molare. Grammi = moli per massa molare.'], domande: [
  ['n1', 'Quanto pesa una mole di CO₂? C = 12, O = 16.', 44, 'Ci sono due ossigeni.', '12 + 16 + 16 = 44.', 'grammi', .1],
  ['n2', 'Quante moli ci sono in 36 grammi di acqua (18 g/mol)?', 2, 'Quante volte il 18 sta nel 36?', '36 / 18 = 2 moli.', 'moli', .01],
  ['n3', 'Pesa di più una mole di piombo o una mole di elio?', ['Piombo', 'Elio', 'Uguale', 'Dipende dalla temperatura'], 'Stesso numero di atomi, ma quanto pesa ciascuno?', 'Gli atomi sono lo stesso numero, ma uno di piombo pesa circa cinquanta volte uno di elio.'],
  ['n4', '2 H₂ + O₂ → 2 H₂O. Con 4 moli di H₂, quante moli di O₂ servono?', 2, 'I numeri davanti sono anche proporzioni fra moli.', 'Ogni 2 di idrogeno serve 1 di ossigeno: con 4 ne servono 2.', 'moli', .01],
  ['n5', 'Quanti grammi sono 0,5 moli di NaCl (58,4 g/mol)?', 29.2, 'Moltiplica.', '0,5 × 58,4 = 29,2.', 'grammi', .15]]},
{id: 'gas', nome: 'Gas, calore e pressione', prova: 'gas', testo: [
  'La temperatura misura quanto si muovono le particelle. Nel solido vibrano sul posto, nel liquido scivolano, nel gas volano libere.',
  'La pressione è l\'insieme dei colpi sulle pareti. Più caldo, colpi più forti. Meno spazio, colpi più frequenti.',
  'Tutto in una formula: P × V = n × R × T. La temperatura va in kelvin, cioè gradi centigradi più 273.'], domande: [
  ['g1', 'Dimezzi il volume di un gas senza scaldarlo. La pressione', ['Raddoppia', 'Si dimezza', 'Resta uguale', 'Va a zero'], 'Provalo nel banco: stessa temperatura, metà spazio.', 'P × V resta costante: metà volume, doppia pressione.'],
  ['g2', 'Quanti kelvin sono 27 gradi centigradi?', 300, 'Aggiungi 273.', '27 + 273 = 300.', 'K', .5],
  ['g3', 'Perché una bomboletta spray non va messa vicino al fuoco?', ['La pressione sale e può scoppiare', 'Il gas pesa di più', 'Il metallo diventa gas', 'Non è vero'], 'Il volume non può cambiare. Che cosa può cambiare?', 'A volume fisso la pressione cresce con la temperatura.'],
  ['g4', 'Perché in montagna l\'acqua bolle prima dei 100 gradi?', ['C\'è meno pressione dell\'aria', 'L\'acqua è diversa', 'Fa più freddo', 'C\'è più ossigeno'], 'Per bollire, le bolle devono spingere via l\'aria sopra.', 'Con meno aria che preme, le bolle si formano prima. In pentola a pressione è il contrario.'],
  ['g5', 'Un gas passa da 200 a 400 kelvin a volume fisso. La pressione diventa', ['Il doppio', 'La metà', 'Quattro volte', 'Uguale'], 'P e T vanno insieme, se la T è in kelvin.', 'Raddoppia la T, raddoppia la P. Con i gradi centigradi il conto non tornerebbe.']]},
{id: 'soluzioni', nome: 'Soluzioni e concentrazione', prova: 'mole', testo: [
  'In una soluzione il soluto, per esempio il sale, si divide fra le molecole del solvente, per esempio l\'acqua.',
  'Vale la regola "il simile scioglie il simile". L\'acqua è polare e scioglie sale e zucchero, l\'olio no. Il sapone ha una testa polare e una coda grassa: tiene insieme i due.',
  'La concentrazione si misura in moli per litro: moli di soluto diviso litri di soluzione. Diluire aggiunge acqua e lascia uguali le moli.'], domande: [
  ['s1', 'Sciogli 1 mole di zucchero e arrivi a 2 litri. Qual è la concentrazione?', .5, 'Moli diviso litri.', '1 / 2 = 0,5 moli per litro.', 'mol/L', .01],
  ['s2', 'Perché olio e acqua si separano?', ['L\'acqua è polare, l\'olio no', 'L\'olio è più caldo', 'L\'acqua è acida', 'Hanno colori diversi'], 'Pensa a chi si attira con chi.', 'Le molecole d\'acqua preferiscono stare fra loro. L\'olio resta fuori e galleggia perché è meno denso.'],
  ['s3', 'Hai 1 litro a 2 mol/L e aggiungi acqua fino a 4 litri. Quanto diventa?', .5, 'Le moli non cambiano: quante erano?', '2 moli in 4 litri fanno 0,5 mol/L.', 'mol/L', .01],
  ['s4', 'Perché si butta il sale sulle strade ghiacciate?', ['Abbassa la temperatura a cui l\'acqua gela', 'Scalda la strada', 'Asciuga l\'acqua', 'Rende ruvido l\'asfalto e basta'], 'Gli ioni si mettono in mezzo alle molecole.', 'Gli ioni disturbano la formazione del ghiaccio, che così si forma solo a temperature più basse.'],
  ['s5', 'Come fa il sapone a togliere il grasso?', ['Una parte si lega al grasso, l\'altra all\'acqua', 'Brucia il grasso', 'Lo trasforma in sale', 'Lo congela'], 'È una molecola con due estremità diverse.', 'Le code entrano nel grasso, le teste guardano l\'acqua: la goccia si stacca e va via.']]},
{id: 'acidi', nome: 'Acidi, basi e pH', prova: 'ph', testo: [
  'Un acido cede ioni H⁺ all\'acqua, una base li toglie. Il pH conta quanti ce ne sono: sotto 7 è acido, 7 è neutro, sopra 7 è basico.',
  'La scala va per potenze di dieci. Un pH 3 ha dieci volte gli H⁺ di un pH 4 e cento volte quelli di un pH 5.',
  'Acido e base insieme danno acqua e un sale: si neutralizzano, scaldando. Un indicatore cambia colore col pH. Quello del cavolo rosso si fa anche in cucina: foglie in acqua calda.'], domande: [
  ['p1', 'Quante volte gli H⁺ di un pH 5 ci sono in un pH 3?', 100, 'Ogni passo vale dieci, e si moltiplica.', 'Due passi: 10 × 10 = 100.', 'volte'],
  ['p2', 'Quale di questi è basico?', ['Sapone', 'Aceto', 'Succo di limone', 'Vino'], 'Le basi al tatto sono scivolose.', 'Il sapone sta intorno a pH 9 o 10. Gli altri sono acidi.'],
  ['p3', 'Il succo di cavolo rosso diventa verde. Il liquido è', ['Basico', 'Acido', 'Neutro', 'Non si può dire'], 'Provalo nel banco.', 'Rosso con gli acidi, viola a pH 7, blu e verde con le basi, giallo con quelle forti.'],
  ['p4', 'Aceto e acido cloridrico alla stessa concentrazione: perché l\'aceto è meno acido?', ['Solo poche molecole cedono H⁺', 'Contiene più acqua', 'È naturale', 'Ha un odore diverso'], 'Uno è debole, l\'altro forte. Che cosa vuol dire?', 'L\'acido forte cede tutti gli H⁺, quello debole circa uno su cento.'],
  ['p5', 'Versi soda in un acido e a un certo punto il pH fa un salto. Che cosa è successo?', ['L\'acido è finito', 'La soda è scaduta', 'Si è formato un gas', 'L\'acqua è evaporata'], 'Guarda la curva nel banco: dove si impenna?', 'È il punto di equivalenza: base pari all\'acido. Con questo salto si misura quanto acido c\'era.']]},
{id: 'pile', nome: 'Elettroni in viaggio: la pila', prova: 'pila', testo: [
  'Quando un atomo perde elettroni si ossida, quando li prende si riduce. Le due cose vanno sempre insieme: qualcuno cede, qualcuno riceve.',
  'Se metti due metalli diversi in una soluzione e li colleghi con un filo, gli elettroni passano dal più generoso all\'altro attraverso il filo. Quello è una pila.',
  'La tensione dipende da quanto sono distanti i due metalli in questa classifica. È il ponte fra la chimica e l\'elettronica.'], domande: [
  ['i1', 'Il ferro arrugginisce. Il ferro', ['Si ossida', 'Si riduce', 'Resta uguale', 'Fonde'], 'Il ferro cede o prende elettroni?', 'Cede elettroni all\'ossigeno.'],
  ['i2', 'Pila con zinco (-0,76 V) e rame (+0,34 V). Quanti volt in teoria?', 1.1, 'Fai la differenza: più alto meno più basso.', '0,34 - (-0,76) = 1,10 volt.', 'V', .02],
  ['i3', 'In quella pila, quale metallo si consuma?', ['Zinco', 'Rame', 'Tutti e due', 'Nessuno'], 'Chi cede elettroni diventa ione e passa nel liquido.', 'Lo zinco si scioglie poco a poco. Quando finisce, la pila è scarica.'],
  ['i4', 'Perché si ricopre il ferro di zinco?', ['Lo zinco si ossida al posto suo', 'Lo zinco è più bello', 'Il ferro diventa zinco', 'Per farlo pesare di più'], 'Chi dei due cede elettroni più volentieri?', 'Anche se lo strato si graffia, è lo zinco a consumarsi. Si chiama zincatura.'],
  ['i5', 'Che cosa fa una batteria ricaricabile quando la carichi?', ['La reazione va al contrario', 'Si riempie di elettroni nuovi', 'Si scalda e basta', 'Cambia metallo'], 'L\'energia della presa a che cosa serve?', 'La corrente spinge gli elettroni all\'indietro e rimette i materiali com\'erano. Gli elettroni non si accumulano: girano.']]},
{id: 'casa', nome: 'Che cosa non mescolare', prova: null, testo: [
  'La candeggina è ipoclorito di sodio. Con un acido, come anticalcare, aceto o acido muriatico, libera cloro: un gas che brucia i polmoni.',
  'Candeggina e ammoniaca danno le clorammine, anche queste tossiche. Candeggina e alcol danno cloroformio e altri composti dannosi.',
  'La regola è una sola: un prodotto alla volta, e risciacquo in mezzo. Se senti un odore pungente esci, apri dall\'esterno se puoi, e non tornare a pulire. In Italia il numero di emergenza è il 112.'], domande: [
  ['c1', 'Candeggina e anticalcare insieme sprigionano', ['Cloro', 'Ossigeno', 'Vapore', 'Niente'], 'L\'anticalcare è un acido.', 'L\'acido trasforma l\'ipoclorito in cloro gassoso.'],
  ['c2', 'Devi diluire un acido concentrato. Che cosa versi in che cosa?', ['L\'acido nell\'acqua, piano', 'L\'acqua nell\'acido', 'È uguale', 'Tutto insieme'], 'Si scalda molto: conviene avere tanta acqua o poca?', 'Con tanta acqua sotto, il calore si distribuisce. Al contrario può bollire e schizzare.'],
  ['c3', 'Il monossido di carbonio in casa si riconosce', ['Solo con un rilevatore', 'Dall\'odore', 'Dal colore', 'Dal rumore'], 'È un gas senza odore e senza colore.', 'Mal di testa e nausea a più persone in casa sono un segnale: si esce subito e si chiama il 112.'],
  ['c4', 'Prende fuoco l\'olio in padella. Che cosa fai?', ['Spengo il gas e copro col coperchio', 'Butto acqua', 'Soffio', 'La porto fuori'], 'L\'acqua va a fondo nell\'olio e lì bolle di colpo.', 'Il coperchio toglie l\'ossigeno. L\'acqua diventerebbe vapore in un istante e spargerebbe olio in fiamme.'],
  ['c5', 'Hai usato la candeggina e vuoi passare l\'aceto. Prima', ['Risciacqui bene con acqua', 'Aspetti un minuto', 'Aggiungi sapone', 'Niente, si può'], 'I due non devono incontrarsi.', 'Senza residui di candeggina non c\'è niente che possa liberare cloro.']]}
];
