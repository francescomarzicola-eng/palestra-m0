// I 118 elementi: simbolo|nome|massa|famiglia|dove si incontra. La posizione e gli elettroni li calcola chimica.js.
// Famiglie: a alcalini, t alcalino-terrosi, d metalli di transizione, p altri metalli, s semimetalli, n non metalli, x alogeni, g gas nobili, l lantanidi, c attinidi, i ancora ignota.
window.FAMIGLIE = {a: 'Metalli alcalini', t: 'Alcalino-terrosi', d: 'Metalli di transizione', p: 'Altri metalli', s: 'Semimetalli', n: 'Non metalli', x: 'Alogeni', g: 'Gas nobili', l: 'Lantanidi', c: 'Attinidi', i: 'Proprietà ignote'};
window.ELEMENTI = `H|Idrogeno|1.008|n|È nell'acqua e in quasi tutto ciò che vive. Il Sole ne è fatto per la maggior parte.
He|Elio|4.0026|g|Fa salire i palloncini e, liquido, raffredda i magneti delle risonanze.
Li|Litio|6.94|a|Nelle batterie di telefoni e auto elettriche.
Be|Berillio|9.0122|t|Rigido e leggerissimo: gli specchi del telescopio James Webb. La polvere è tossica.
B|Boro|10.81|s|Nel vetro da forno, che non si spacca con gli sbalzi di calore.
C|Carbonio|12.011|n|Diamante, grafite della matita e base di ogni essere vivente.
N|Azoto|14.007|n|Il 78% dell'aria. Serve alle proteine e ai fertilizzanti.
O|Ossigeno|15.999|n|Il 21% dell'aria. È l'elemento più abbondante della crosta terrestre.
F|Fluoro|18.998|x|Nel dentifricio, come fluoruro. Da solo è il più reattivo di tutti.
Ne|Neon|20.180|g|Le insegne luminose rosso-arancio.
Na|Sodio|22.990|a|Metà del sale da cucina. Il metallo puro reagisce con l'acqua con violenza.
Mg|Magnesio|24.305|t|Al centro della clorofilla. Leghe leggere e fuochi bianchi.
Al|Alluminio|26.982|p|Lattine, finestre, aerei. L'ossido che lo ricopre lo protegge.
Si|Silicio|28.085|s|Sabbia, vetro e tutti i circuiti integrati.
P|Fosforo|30.974|n|Nelle ossa, nel DNA e sulla striscia dei fiammiferi.
S|Zolfo|32.06|n|Giallo e vulcanico. Rende elastica la gomma degli pneumatici.
Cl|Cloro|35.45|x|L'altra metà del sale. Disinfetta l'acqua, ma come gas è velenoso.
Ar|Argon|39.95|g|Quasi l'1% dell'aria. Protegge le saldature dall'ossigeno.
K|Potassio|39.098|a|Banane e patate. Porta i segnali nei nervi.
Ca|Calcio|40.078|t|Ossa, denti, calcare e gesso.
Sc|Scandio|44.956|d|Rende più forti le leghe di alluminio.
Ti|Titanio|47.867|d|Protesi e aerei. Il suo ossido è il bianco delle vernici.
V|Vanadio|50.942|d|Indurisce l'acciaio delle chiavi inglesi.
Cr|Cromo|51.996|d|La cromatura lucida e ciò che rende inossidabile l'acciaio.
Mn|Manganese|54.938|d|Nelle pile alcaline e in quasi ogni acciaio.
Fe|Ferro|55.845|d|Acciaio, ruggine e il rosso del sangue.
Co|Cobalto|58.933|d|Blu del vetro e delle ceramiche, batterie, vitamina B12.
Ni|Nichel|58.693|d|Monete, acciaio inossidabile e molte allergie da bigiotteria.
Cu|Rame|63.546|d|I fili elettrici e le piste dei circuiti stampati.
Zn|Zinco|65.38|d|Protegge il ferro dalla ruggine e fa da polo negativo nelle pile.
Ga|Gallio|69.723|p|Si scioglie in mano, a circa 30 gradi. Serve per i LED.
Ge|Germanio|72.630|s|Il primo transistor era di germanio.
As|Arsenico|74.922|s|Veleno famoso. In tracce, drogante per i semiconduttori.
Se|Selenio|78.971|n|In tracce è necessario al corpo. Sta nelle noci del Brasile.
Br|Bromo|79.904|x|Uno dei due soli elementi liquidi a temperatura ambiente.
Kr|Kripton|83.798|g|In alcune lampade e nei doppi vetri.
Rb|Rubidio|85.468|a|In certi orologi atomici.
Sr|Stronzio|87.62|t|Il rosso dei fuochi d'artificio.
Y|Ittrio|88.906|d|Nei LED bianchi e nei laser.
Zr|Zirconio|91.224|d|Coltelli e corone dentali in ceramica, noccioli dei reattori.
Nb|Niobio|92.906|d|I magneti superconduttori delle risonanze.
Mo|Molibdeno|95.95|d|Acciai resistenti al calore.
Tc|Tecnezio|97|d|Radioattivo. Si usa nelle scintigrafie. Il primo elemento creato dall'uomo.
Ru|Rutenio|101.07|d|Contatti elettrici duri.
Rh|Rodio|102.91|d|Nelle marmitte catalitiche. Più raro dell'oro.
Pd|Palladio|106.42|d|Marmitte catalitiche ed elettronica.
Ag|Argento|107.87|d|Il miglior conduttore di elettricità fra i metalli.
Cd|Cadmio|112.41|d|Nelle vecchie batterie ricaricabili. Tossico.
In|Indio|114.82|p|Lo strato trasparente che conduce negli schermi tattili.
Sn|Stagno|118.71|p|Nella lega per saldare i circuiti.
Sb|Antimonio|121.76|s|Rende i materiali più difficili da incendiare.
Te|Tellurio|127.60|s|In alcuni pannelli solari.
I|Iodio|126.90|x|Nel sale iodato. Serve alla tiroide.
Xe|Xeno|131.29|g|Fari, flash e motori delle sonde spaziali.
Cs|Cesio|132.91|a|Definisce il secondo: gli orologi atomici contano le sue oscillazioni.
Ba|Bario|137.33|t|Il verde dei fuochi d'artificio. Il solfato si beve per le radiografie.
La|Lantanio|138.91|l|Lenti e batterie delle auto ibride.
Ce|Cerio|140.12|l|La pietrina dell'accendino.
Pr|Praseodimio|140.91|l|Magneti forti e vetri per saldatori.
Nd|Neodimio|144.24|l|I magneti più forti in commercio: cuffie, dischi, motori.
Pm|Promezio|145|l|Radioattivo e rarissimo in natura.
Sm|Samario|150.36|l|Magneti che reggono il calore.
Eu|Europio|151.96|l|L'inchiostro degli euro che brilla sotto la luce ultravioletta.
Gd|Gadolinio|157.25|l|Il contrasto delle risonanze magnetiche.
Tb|Terbio|158.93|l|Il verde degli schermi e di alcune lampade.
Dy|Disprosio|162.50|l|Aiuta i magneti dei motori elettrici a reggere il calore.
Ho|Olmio|164.93|l|Laser medici.
Er|Erbio|167.26|l|Amplifica la luce nelle fibre ottiche di Internet.
Tm|Tulio|168.93|l|Radiografie portatili.
Yb|Itterbio|173.05|l|Laser e orologi atomici di nuova generazione.
Lu|Lutezio|174.97|l|Rivelatori delle PET.
Hf|Afnio|178.49|d|Isola i transistor nei processori moderni.
Ta|Tantalio|180.95|d|Condensatori piccoli nei telefoni.
W|Tungsteno|183.84|d|Il filo delle vecchie lampadine. Fonde a oltre 3400 gradi.
Re|Renio|186.21|d|Pale delle turbine degli aerei.
Os|Osmio|190.23|d|L'elemento più denso che si conosca.
Ir|Iridio|192.22|d|Candele d'auto. Uno strato nelle rocce racconta l'asteroide dei dinosauri.
Pt|Platino|195.08|d|Marmitte catalitiche, gioielli, farmaci contro il cancro.
Au|Oro|196.97|d|Non arrugginisce: per questo copre i contatti elettronici.
Hg|Mercurio|200.59|d|Metallo liquido, tossico. Era nei termometri.
Tl|Tallio|204.38|p|Molto tossico. Un tempo topicida.
Pb|Piombo|207.2|p|Batterie delle auto e schermi per i raggi X. Tossico.
Bi|Bismuto|208.98|p|Cristalli iridati a gradini. Quasi per niente radioattivo.
Po|Polonio|209|p|Radioattivo, scoperto da Marie e Pierre Curie.
At|Astato|210|x|Così raro che sulla Terra ce n'è meno di qualche decina di grammi.
Rn|Radon|222|g|Gas radioattivo che esce dal terreno: si misura nelle cantine.
Fr|Francio|223|a|Dura pochi minuti prima di decadere.
Ra|Radio|226|t|Un tempo faceva brillare le lancette degli orologi. Radioattivo.
Ac|Attinio|227|c|Studiato per curare i tumori.
Th|Torio|232.04|c|Possibile combustibile nucleare.
Pa|Protoattinio|231.04|c|Raro e radioattivo, senza usi comuni.
U|Uranio|238.03|c|Combustibile delle centrali nucleari.
Np|Nettunio|237|c|Il primo elemento oltre l'uranio.
Pu|Plutonio|244|c|Dà energia alle sonde lontane dal Sole.
Am|Americio|243|c|In alcuni rivelatori di fumo.
Cm|Curio|247|c|Ha viaggiato negli strumenti dei rover su Marte.
Bk|Berkelio|247|c|Prodotto a milligrammi, solo per ricerca.
Cf|Californio|251|c|Sorgente di neutroni per cercare petrolio e avviare reattori.
Es|Einsteinio|252|c|Trovato nella polvere di un'esplosione nucleare.
Fm|Fermio|257|c|Dedicato a Enrico Fermi.
Md|Mendelevio|258|c|Dedicato a Mendeleev, l'autore della tavola.
No|Nobelio|259|c|Solo pochi atomi alla volta.
Lr|Laurenzio|266|c|Solo pochi atomi alla volta.
Rf|Rutherfordio|267|d|Creato in laboratorio, dura poco.
Db|Dubnio|268|d|Dalla città russa di Dubna.
Sg|Seaborgio|269|d|Dedicato a Glenn Seaborg quando era ancora in vita.
Bh|Bohrio|270|d|Dedicato a Niels Bohr.
Hs|Hassio|269|d|Dal nome latino dell'Assia, in Germania.
Mt|Meitnerio|278|i|Dedicato a Lise Meitner, che spiegò la fissione.
Ds|Darmstadtio|281|i|Dalla città di Darmstadt.
Rg|Roentgenio|282|i|Dedicato allo scopritore dei raggi X.
Cn|Copernicio|285|i|Dedicato a Copernico.
Nh|Nihonio|286|i|Da Nihon, cioè Giappone.
Fl|Flerovio|289|i|Dal laboratorio Flerov di Dubna.
Mc|Moscovio|290|i|Dalla regione di Mosca.
Lv|Livermorio|293|i|Dal laboratorio di Livermore.
Ts|Tennesso|294|i|Dal Tennessee.
Og|Oganesson|294|i|L'ultimo della tavola: ne sono stati creati pochissimi atomi.`.split('\n').map((r, i) => { const [s, nome, m, fam, dove] = r.split('|'); return {z: i + 1, s, nome, m: Number(m), fam, dove}; });
