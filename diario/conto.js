// Legge un pasto scritto a parole e ne ricava alimenti, grammi, kcal e proteine. Tutto sul dispositivo: niente rete.
// Valori medi per 100 g, porzioni medie: è una stima, e chi usa l'app può correggerla.
window.Conto = {};
{
// Piatti che nella tabella degli ingredienti non ci sono: [nome, kcal/100 g, proteine/100 g, porzione g]
Conto.PIATTI = [
  ['Lasagne al forno', 165, 8, 300], ['Parmigiana di melanzane', 150, 6, 250], ['Risotto (cotto)', 150, 3.5, 300], ['Insalata di riso', 150, 5, 250], ['Tortellini / ravioli', 280, 11, 125], ['Polpette al sugo', 180, 13, 150], ['Cotoletta impanata', 270, 18, 150], ['Coscia di pollo', 190, 20, 150], ['Pollo arrosto', 210, 25, 180], ['Wurstel', 270, 13, 100], ['Bastoncini di pesce', 210, 12, 125], ['Calamari fritti', 230, 14, 150], ['Kebab (panino)', 215, 11, 350], ['Hamburger da fast food (panino)', 250, 13, 220], ['Panino / rosetta', 270, 8.5, 80], ['Focaccia', 300, 7, 100], ['Toast prosciutto e formaggio', 270, 14, 130], ['Tramezzino', 260, 9, 120], ['Arancino / supplì', 230, 7, 150], ['Sushi misto (1 pezzo = 30 g)', 150, 6, 240], ['Poke con riso', 140, 8, 400], ['Frittata', 170, 11, 150], ['Purè di patate', 105, 2.5, 200], ['Zuppa di legumi', 80, 5, 300], ['Polenta (cotta)', 70, 1.7, 250], ['Hummus', 240, 8, 40], ['Formaggio stagionato', 380, 26, 40], ['Gorgonzola', 330, 19, 40], ['Burrata / stracciatella', 260, 13, 100], ['Feta', 265, 15, 60], ['Speck', 300, 28, 50], ['Pancetta / guanciale', 480, 14, 40], ['Seitan', 140, 25, 120],
  ['Sugo di pomodoro', 60, 1.5, 120], ['Ragù di carne', 150, 9, 120], ['Condimento carbonara', 330, 15, 100], ['Condimento amatriciana', 220, 8, 110], ['Panna da cucina', 200, 2.5, 60], ['Pecorino', 390, 26, 35],
  ['Gelato (1 pallina = 50 g)', 210, 3.5, 100], ['Tiramisù', 300, 5, 120], ['Cioccolato al latte', 540, 7, 25], ['Brioche / cornetto farcito', 420, 7, 75], ['Pancake', 230, 6.5, 120], ['Merendina', 420, 6, 40], ['Panettone / pandoro', 390, 7, 100], ['Caramelle', 370, 0, 20], ['Budino', 120, 3.5, 125], ['Popcorn', 450, 10, 40], ['Taralli', 460, 9, 40], ['Datteri', 280, 2, 30], ['Uvetta', 300, 3, 20], ['Pistacchi', 600, 20, 30], ['Anguria / melone', 32, 0.7, 250], ['Pesca / albicocche', 42, 0.9, 180], ['Mandarini (1 = 80 g)', 50, 0.8, 160], ['Cavolfiore / cavolo', 27, 2, 200], ['Asparagi', 24, 2.5, 150], ['Mais in scatola', 85, 3, 80], ['Cipolla', 38, 1.2, 60], ['Olive', 150, 1, 30],
  ['Caffè amaro', 2, 0.1, 30], ['Tè / tisana senza zucchero', 1, 0, 250], ['Acqua', 0, 0, 200], ['Spritz / cocktail', 90, 0, 200], ['Amaro / superalcolico', 230, 0, 40], ['Bibita zero', 0, 0, 330], ['Energy drink', 45, 0, 250], ['Bevanda di mandorla o avena', 35, 0.7, 250], ['Aceto', 20, 0, 10]];

// [parole, alimento, grammi di un pezzo, grammi di una fetta]. L'ordine conta: prima le espressioni più precise.
const V = [
  ['burro d[i\' ]+ ?arachidi', 'Burro di arachidi'], ['patat[ae] dolc[ei]|batat[ae]', 'Patate dolci', 200], ['pur[eè]\\w*', 'Purè di patate'], ['gnocchi', 'Gnocchi di patate'],
  ['patat(?:e|ine) fritt[ea]|patatine|chips', 'Patatine fritte (fast food)'], ['patat[ae]', 'Patate', 150],
  ['latte (?:di )?soia', 'Bevanda di soia'], ['latte (?:di |d\')?(?:mandorla|avena|cocco|riso)|bevanda vegetale', 'Bevanda di mandorla o avena'], ['fiocchi di latte', 'Fiocchi di latte'], ['cioccolat\\w* al latte', 'Cioccolato al latte', null, 5],
  ['latte scremato', 'Latte scremato'], ['latte intero', 'Latte intero'], ['caffe ?latte|caffelatte|latte macchiato', 'Latte parzialmente scremato'], ['latte', 'Latte parzialmente scremato'], ['cappuccin[oi]', 'Cappuccino (tazza)', 150],
  ['(?:caffe|espresso) (?:zuccherato|con zucchero)', 'Caffè zuccherato', 30], ['caffe|espresso', 'Caffè amaro', 30], ['the|te verde|te|tisana|camomilla', 'Tè / tisana senza zucchero', 250],
  ['yogurt greco 0 ?%?|yogurt greco magro|yogurt greco|greco 0', 'Yogurt greco 0%', 170], ['yogurt greco 2 ?%?', 'Yogurt greco 2%', 170], ['skyr', 'Skyr', 150], ['yogurt|yoghurt|jogurt', 'Yogurt bianco intero', 125],
  ['ricotta light', 'Ricotta light'], ['ricotta', 'Ricotta vaccina'], ['mozzarella light', 'Mozzarella light', 125], ['mozzarelline|mozzarell[ae]', 'Mozzarella', 125], ['burrat[ae]|stracciatella', 'Burrata / stracciatella', 125], ['gorgonzola', 'Gorgonzola'], ['feta', 'Feta'], ['pecorino', 'Pecorino'], ['parmigian[ao] di melanzane|melanzane alla parmigiana', 'Parmigiana di melanzane'], ['parmigiano|grana|parmiggiano', 'Parmigiano / Grana', 20], ['scamorza|provola|provolone', 'Scamorza', null, 25], ['philadelphia|stracchino|crescenza|formaggio spalmabile|spalmabile', 'Formaggio spalmabile light'], ['sottilett[ae]', 'Formaggio stagionato', 25, 25], ['formaggi[oe]?|asiago|fontina|emmental\\w*|edamer|caciotta', 'Formaggio stagionato', null, 25],
  ['parmigiana', 'Parmigiana di melanzane'], ['lasagn[ae]', 'Lasagne al forno'], ['risott[oi]', 'Risotto (cotto)'], ['insalata di riso', 'Insalata di riso'], ['tortellin[io]|raviol[io]|agnolotti|cappelletti', 'Tortellini / ravioli'], ['gallett[ae](?: di (?:riso|mais))?', 'Gallette di riso', 8],
  ['couscous|cous cous|cuscus', 'Cous cous (crudo)'], ['farro|orzo', 'Farro (crudo)'], ['quinoa', 'Cous cous (crudo)'], ['poke|pokè', 'Poke con riso', 400], ['sushi|sashimi|nigiri|uramaki|hosomaki|roll', 'Sushi misto', 30],
  ['pasta integrale', 'Pasta integrale (cruda)'], ['(?:pasta|riso) cott[ao]', 'Riso / pasta cotti'], ['riso basmati|basmati', 'Riso basmati (crudo)'], ['riso', 'Riso (crudo)'], ['pasta|spaghett\\w*|penne|fusilli|rigatoni|maccheroni|farfalle|linguine|tagliatelle|bucatini|orecchiette|paccheri|trofie|mezze maniche|pastina|noodles|ramen', 'Pasta secca (cruda)'],
  ['kebab|kebap', 'Kebab (panino)', 350], ['bastoncini(?: di pesce)?', 'Bastoncini di pesce', 25], ['(?:cotolett[ae]|cordon ?bleu|nuggets?|milanese|impanat[ao])(?: (?:di|alla) (?:pollo|tacchino|maiale|manzo|vitello|milanese))?', 'Cotoletta impanata', 130], ['polpett[ae]', 'Polpette al sugo', 35], ['calamari|totani|frittura(?: di pesce| mista)?', 'Calamari fritti'],
  ['big ?mac|mcdonald\\w*|cheeseburger|burger king|panino (?:con |da |al )?hamburger|hamburger (?:con|nel) (?:il )?pan\\w*', 'Hamburger da fast food (panino)', 220], ['hamburger|burger|svizzer[ae]', 'Hamburger di manzo', 100],
  ['cosc[ei]a?(?: di pollo)?|sovracoscia|ali(?:tte)? di pollo', 'Coscia di pollo', 120], ['pollo (?:arrosto|allo spiedo)', 'Pollo arrosto'], ['pett[oi] di pollo (?:cott[oi])|pollo cotto', 'Petto di pollo cotto/piastra', 150], ['(?:pett[oi] di |fettin[ae] di |straccetti di )?pollo', 'Petto di pollo crudo', 150, 100],
  ['tacchino affettato|affettato di tacchino', 'Fesa di tacchino affettata', null, 15], ['(?:fesa di |petto di |fettin[ae] di )?tacchino', 'Fesa di tacchino cruda', 150, 100], ['macinato|carne macinata|carne trita|tartare', 'Macinato di manzo magro 5%'], ['lonza|maiale|braciol[ae]|arista|costin[ae]', 'Lonza di maiale', 120], ['salsicc[ei]a?|salsicce', 'Salsiccia di maiale', 100], ['wurstel|wuerstel|hot ?dog', 'Wurstel', 50], ['bistecc[ae]|tagliata|filetto di manzo|manzo|vitello|scaloppin[ae]|fettin[ae]|carne|roast ?beef', 'Bistecca di manzo', 200, 120],
  ['album[ei]', 'Albume', 33], ['frittat[ae]|omelette', 'Frittata'], ['uov[ao](?: sod[eo]| strapazzat[eo])?', 'Uovo intero', 60],
  ['tonno sott ?olio|tonno all ?olio', 'Tonno sott\'olio sgocciolato', 80], ['tonno(?: al naturale)?', 'Tonno al naturale sgocciolato', 80], ['salmone affumicato', 'Salmone affumicato', null, 20], ['salmone', 'Salmone fresco', 150], ['gamber\\w+|mazzancolle|scampi', 'Gamberi', 15], ['sgombro|sardin[ae]|alici|acciughe', 'Sgombro al naturale', 100], ['merluzzo|nasello|platessa|orata|branzino|spigola|sogliola|pesce spada|pesce|polpo|cozze|vongole', 'Merluzzo / nasello', 200],
  ['prosciutto crudo|crudo', 'Prosciutto crudo', null, 15], ['prosciutto(?: cotto)?|cotto', 'Prosciutto cotto', null, 20], ['bresaola', 'Bresaola', null, 10], ['speck', 'Speck', null, 12], ['mortadella', 'Mortadella', null, 20], ['salam[ei]|salamino|ventricina', 'Salame', null, 8], ['pancetta|guanciale|bacon|lardo', 'Pancetta / guanciale', null, 12], ['affettat[oi]|salumi', 'Prosciutto crudo', null, 15],
  ['(?:proteine|whey|proteina|shake proteico|frullato proteico)(?: in polvere| whey)?', 'Proteine whey', 30], ['barrett[ae](?: proteic[ah]e?)?', 'Barretta proteica', 60],
  ['toast', 'Toast prosciutto e formaggio', 130], ['tramezzin[oi]', 'Tramezzino', 120], ['panin[oi]|rosett[ae]|piadina farcita|baguette|sandwich', 'Panino / rosetta', 80], ['piadin[ae]', 'Piadina', 80], ['focacci[ae]', 'Focaccia', 100], ['arancin[oiae]+|suppl[iì]', 'Arancino / supplì', 150], ['pizz[ae](?: margherit[ae])?|margherit[ae]', 'Pizza margherita (intera)', 330, 110],
  ['pan ?bauletto(?: ai semi)?|bauletto', 'Pan bauletto ai semi', 25, 25], ['pane integrale', 'Pane integrale', 60, 30], ['pane in cassetta|pancarr[eè]|pan carr[eè]', 'Pane in cassetta', 25, 25], ['pane|bruschett[ae]|crostin[io]', 'Pane comune', 60, 30], ['fett[ae] biscottat[ae]', 'Fette biscottate', 10], ['cracker\\w*', 'Cracker', 7], ['grissin[io]|taralli?|tarallini', 'Taralli', 8],
  ['fiocchi d ?avena|avena|porridge', 'Fiocchi d\'avena'], ['corn ?flakes|cereali', 'Corn flakes'], ['muesli|granola', 'Muesli'], ['pancakes?', 'Pancake', 60], ['biscott[oi]', 'Biscotti secchi', 8], ['cornett[oi] (?:alla |al |con )?(?:crema|cioccolat[oa]|nutella|pistacchio|marmellata|farcito)', 'Brioche / cornetto farcito', 75], ['cornett[oi]|croissant|brioche', 'Cornetto semplice', 50], ['merendin[ae]|kinder\\w*', 'Merendina', 40],
  ['panettone|pandoro|colomba', 'Panettone / pandoro', null, 100], ['tiramisu', 'Tiramisù', 120], ['gelat[oi]', 'Gelato', 100], ['budin[oi]|panna cotta', 'Budino', 125], ['caramell[ae]', 'Caramelle', 5], ['pop ?corn', 'Popcorn'], ['(?:tort[ae]|pastiera|strudel|bigne|crostat[ae]|ciambellon[ei]|cheesecake|plumcake|dolc[ei]|pasticcin[oi]|cannol[oi])(?: (?:di|alle|ai|al|alla) \\w+)?', 'Fette di torta / dolce', 80, 80],
  ['cioccolat\\w+(?: fondente)?|fondente|quadratin[oi]', 'Cioccolato fondente 70%', 10], ['nutella|crema spalmabile|crema di nocciole', 'Nutella / crema spalmabile'], ['miele', 'Miele'], ['marmellata|confettura', 'Marmellata'], ['zucchero', 'Zucchero', 5],
  ['zuppa(?: di \\w+)?|vellutata', 'Zuppa di legumi'], ['minestron[ei]|minestra|passato di verdure', 'Minestrone surgelato'], ['polenta', 'Polenta (cotta)'], ['hummus', 'Hummus'], ['ceci', 'Ceci in scatola sgocciolati'], ['fagiolini', 'Fagiolini'], ['fagioli', 'Fagioli in scatola sgocciolati'], ['lenticchie', 'Lenticchie in scatola sgocciolate'], ['piselli', 'Piselli surgelati'], ['edamame', 'Edamame'], ['tofu|tempeh', 'Tofu'], ['seitan', 'Seitan'], ['legumi', 'Fagioli in scatola sgocciolati'], ['mais', 'Mais in scatola'], ['olive', 'Olive', 4],
  ['mandorle', 'Mandorle', 1.2], ['pistacchi', 'Pistacchi', 0.7], ['noci|nocciole|anacardi', 'Noci', 5], ['frutta secca', 'Mandorle'], ['arachidi|noccioline', 'Arachidi tostate'], ['datter[oi]', 'Datteri', 10], ['uvetta|uva passa', 'Uvetta'],
  ['avocado', 'Avocado', 150], ['banan[ae]', 'Banana', 120], ['mel[ae]', 'Mela', 180], ['aranc[ei]a?|spremuta', 'Arancia', 180], ['mandarin[oi]|clementin[ae]', 'Mandarini', 80], ['kiwi', 'Kiwi', 80], ['fragole', 'Fragole'], ['mirtilli|lamponi|more|frutti di bosco', 'Frutti di bosco'], ['per[ae]', 'Pera', 180], ['uva', 'Uva'], ['ananas', 'Ananas', null, 80], ['anguria|melone', 'Anguria / melone', null, 250], ['pesc[ah]e?|albicocc[ah]e?|prugn[ae]|susin[ae]', 'Pesca / albicocche', 120], ['frutta|frutto', 'Mela', 180],
  ['insalata|lattuga|rucola|valeriana|misticanza', 'Insalata / lattuga'], ['pomodor(?:i|o|ini)', 'Pomodori', 120], ['zucchin[ae]|zucca', 'Zucchine', 200], ['broccol[io]', 'Broccoli'], ['spinaci|bieta|bietole|cicoria', 'Spinaci'], ['carot[ae]', 'Carote', 80], ['peperon[ei]', 'Peperoni', 150], ['melanzan[ae]', 'Melanzane', 250], ['funghi', 'Funghi'], ['asparagi', 'Asparagi', 20], ['cavolfior[ei]|cavol[oi]|verza|finocchi[o]?|sedano|cetriol[oi]|carciof[oi]', 'Cavolfiore / cavolo', 150], ['cipoll[ae]', 'Cipolla', 80], ['verdur[ae](?: \\w+ate)?|contorno|ortaggi', 'Verdure grigliate surgelate'],
  ['ragu|bolognese', 'Ragù di carne'], ['sugo|passata|salsa di pomodoro', 'Sugo di pomodoro'], ['pesto', 'Pesto alla genovese'], ['panna', 'Panna da cucina'], ['maionese|mayo', 'Maionese'], ['ketchup|senape|salsa barbecue', 'Ketchup'], ['olio(?: extravergine| evo)?', 'Olio extravergine'], ['burro', 'Burro'], ['aceto', 'Aceto'],
  ['birr[ae]', 'Birra', 330], ['vino|prosecco|spumante', 'Vino', 150], ['spritz|cocktail|gin tonic|negroni|mojito', 'Spritz / cocktail', 200], ['amar[oi]|whisky|vodka|rum|grappa|limoncello|shot', 'Amaro / superalcolico', 40], ['(?:coca|coca ?cola|pepsi|sprite|fanta|bibita) ?(?:zero|light)', 'Bibita zero', 330], ['coca(?: ?cola)?|pepsi|fanta|sprite|aranciata|gassosa|bibit[ae]|te freddo|estathe|chinotto', 'Coca-Cola', 330], ['red ?bull|monster|energy drink', 'Energy drink', 250], ['succ[oh]i?(?: di \\w+| d ?\\w+)?', 'Succo di frutta', 200], ['acqua', 'Acqua', 200]
].map(([r, nome, pz, fe]) => ({r: new RegExp(`(?<![a-z])(?:${r.replace(/[èé]/g, 'e').replace(/ì/g, 'i')})(?![a-z])`), nome, pz, fe}));

const AMIDO = '(?<![a-z])(pasta(?: integrale)?|spaghett\\w*|penne|fusilli|rigatoni|maccheroni|farfalle|linguine|tagliatelle|bucatini|orecchiette|paccheri|trofie|mezze maniche|gnocchi|riso|pizz[ae]|tortellini|ravioli)', AMIDI = new RegExp(`${AMIDO} (?:con (?:il |la |i |le |lo |l )?|al |allo |alla |all |ai |agli |alle )`);
// I sughi che non sono un ingrediente solo: [parole, [alimento, grammi]...]. Il formaggio si conta solo se lo scrivi.
const SUGHI = [['pomodoro(?: e basilico)?|sugo|pomodorini|arrabbiata|norma', ['Sugo di pomodoro', 120]], ['ragu|bolognese', ['Ragù di carne', 120]], ['carbonara', ['Condimento carbonara', 100]], ['amatriciana|matriciana|gricia', ['Condimento amatriciana', 110]], ['pesto', ['Pesto alla genovese', 30]], ['cacio e pepe|cacio pepe', ['Pecorino', 40]], ['aglio e? ?olio(?: e peperoncino)?', ['Olio extravergine', 20]], ['bianco|olio', ['Olio extravergine', 10]], ['burro', ['Burro', 12]], ['quattro formaggi|4 formaggi', ['Gorgonzola', 30], ['Panna da cucina', 40]], ['tonno', ['Tonno al naturale sgocciolato', 80], ['Sugo di pomodoro', 80]], ['vongole|cozze|scoglio|frutti di mare', ['Gamberi', 100], ['Olio extravergine', 10]], ['forno', ['Ragù di carne', 100], ['Mozzarella', 40]], ['salsiccia', ['Salsiccia di maiale', 60]]].map(([r, ...x]) => [new RegExp(`^(?:${r})(?![a-z])`), x]);
const NUMERI = {un: 1, uno: 1, una: 1, due: 2, tre: 3, quattro: 4, cinque: 5, sei: 6, sette: 7, otto: 8, nove: 9, dieci: 10, mezzo: .5, mezza: .5, doppio: 2, doppia: 2, paio: 2};
const MISURE = [['cucchiain[oi]', 5], ['cucchiai[oa]?|cucchiaiat[ae]', 10], ['manciat[ae]|pugn[oi]', 30], ['misurin[oi]|scoop', 30], ['scatolett[ae]', 80], ['bicchier[ei]', 200], ['tazz[ae]|ciotol[ae]', 250], ['tazzin[ae]', 30], ['pallin[ae]', 50], ['lattin[ae]', 330], ['bottigli[ae]', 500], ['quadrat(?:ini|ino|i|o)', 5], ['fil[oi]', 5], ['spolverat[ae]', 5]].map(([r, g]) => [new RegExp(`(?<![a-z])(?:${r})(?![a-z])`), g]);
const NIENTE = /^(?:(?:di|del|della|dello|dei|degli|delle|con|e|o|ed|un|una|uno|po|poco|poca|piccol[oaie]|grand[ei]|abbondant[ei]|normal[ei]|piu|circa|a|al|alla|allo|all|ai|agli|alle|il|la|i|le|lo|l|in|per|da|d|piastra|padella|forno|vapore|griglia|bollit[oaie]|less[oaie]|crud[oaie]|cott[oaie]|cruda|fresc[oaie]|grigliat[oaie]|arrosto|condit[oaie]|scondit[oaie]|mist[oaie]|verde|semplice|naturale|senza|zucchero|sale|limone|spezie|integral[ei]|bianc[oaie]|ross[oaie]|magr[oaie]|light|porzion[ei]|piatt[oi]|fett[ae]|pezz[oi]|vasett[oi]|confezion[ei]|bustin[ae]|busta|scatola|bio|stamattina|oggi|dopo|prima|poi|anche|mangiato|bevuto|ho|preso|solo|cena|pranzo|colazione|spuntino|niente|nulla|fuori|casa|intero|intera|pepe|basilico|origano|aglio|prezzemolo|rosmarino|semi|macchiato|lungo|ginseng|decaffeinato|pz|kcal|g)(?![a-z])\s*)+$/;
const liscio = t => t.toLowerCase().replace(/[’`]/g, "'").normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/'/g, ' ').replace(/ {2,}/g, ' ');
const sicuro = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Quantità in un pezzo di frase: {g} se ci sono i grammi, altrimenti {n} pezzi e {m} grammi della misura.
function quanto(s) {
  let g = null, n = null, m = null, fette = false, forza = 1;
  s = s.replace(/(\d+(?:[.,]\d+)?)\s*(kg|chil[oi]|hg|ett[oi]|grammi|gramm[oi]|gr|g|ml|cl|dl|litr[oi]|l)(?![a-z])\.?/, (_, x, u) => { x = Number(x.replace(',', '.')); g = x * (/^(kg|chil|l)/.test(u) ? 1000 : /^(hg|ett|dl)/.test(u) ? 100 : u === 'cl' ? 10 : 1); return ' '; });
  if (g == null) s = s.replace(/(?<![a-z])(un|mezzo|due|tre) (ett[oi]|chil[oi]|litr[oi])(?![a-z])/, (_, x, u) => { g = NUMERI[x] * (/^ett/.test(u) ? 100 : 1000); return ' '; });
  if (g == null) s = s.replace(/(?<![a-z\d])(\d+)\s*\/\s*(\d+)(?![\d])/, (_, a, b) => { n = b > 0 ? a / b : null; return ' '; });
  if (g == null && n == null) s = s.replace(/(?<![a-z\d])x?\s?(\d+(?:[.,]\d+)?)(?!\s*%|[a-z\d])/, (_, x) => { x = Number(x.replace(',', '.')); if (x >= 20) g = x; else n = x; return ' '; });
  if (g == null && n == null) s = s.replace(/(?<![a-z])(un|uno|una|due|tre|quattro|cinque|sei|sette|otto|nove|dieci|mezzo|mezza|doppi[oa])(?![a-z])/, x => { n = NUMERI[x]; return ' '; });
  if (g == null) for (const [r, x] of MISURE) if (r.test(s)) { s = s.replace(r, ' '); m = x; break; }
  if (/(?<![a-z])fett[ae](?! biscott)(?![a-z])/.test(s)) { fette = true; s = s.replace(/(?<![a-z])fett[ae](?! biscott)(?![a-z])/, ' '); }
  if (/(?<![a-z])(piccol[oaie]|poc[oa]|un po)(?![a-z])/.test(s)) forza = .7; else if (/(?<![a-z])(grand[ei]|abbondant[ei]|tant[oaie])(?![a-z])/.test(s)) forza = 1.5;
  return {g, n, m, fette, forza, s: s.replace(/\s+/g, ' ').trim()};
}
const arrotonda = g => g < 20 ? Math.round(g) : Math.round(g / 5) * 5;

// testo: quello che ha scritto. cibi: tabella completa. suoi: gli alimenti che ha aggiunto lui, provati per primi.
Conto.leggi = (testo, cibi, suoi = []) => {
  const trova = n => cibi.find(f => f[0] === n) || cibi.find(f => f[0].startsWith(n)), items = [], no = [];
  const metti = (f, g, stima) => { g = Math.max(1, g); items.push({n: f[0].replace(/ \((?:cruda?|intera|1 .*?)\)$/, '') + (stima ? ' (stima)' : ''), g, k: Math.round(f[1] * g / 100), p: Math.round(f[2] * g / 10) / 10, c: 1}); };
  const miei = suoi.map(f => ({r: new RegExp(`(?<![a-z])${sicuro(liscio(f[0]))}(?![a-z])`), f})).sort((a, b) => b.f[0].length - a.f[0].length);
  let t = liscio(testo).replace(/cacio e pepe/g, 'cacio pepe').replace(/aglio,? (?:e )?olio(?:,? e peperoncino)?/g, 'aglio olio').replace(/pomodoro e basilico/g, 'pomodoro').replace(/prosciutto e formaggio/g, 'prosciutto, formaggio').replace(/(?<![a-z])(?:un|1) po di /g, 'poco ').replace(/(\d)\s?%/g, '$1%')
    .replace(new RegExp(`${AMIDO} (?=(?:pomodoro|sugo|carbonara|amatriciana|cacio pepe|aglio olio|ragu|pesto|bolognese|tonno|panna)(?![a-z]))`, 'g'), '$1 al ').replace(/(^|[,;\n+] ?)(\d+ ?g (?:di )?)?(?=(?:carbonara|amatriciana|cacio pepe|aglio olio)(?![a-z]))/g, '$1$2pasta al ');
  const pezzi = [];
  for (const riga of t.split(/[;\n+]|,(?!\d)|\.(?!\d)|(?<=\D),/)) {
    if (!riga?.trim()) continue;
    const a = !miei.some(x => x.r.test(riga)) && riga.match(AMIDI);
    if (a) { // "pasta al tonno 100 g": i grammi sono della pasta, il condimento va a porzione
      const q = quanto(riga.slice(a.index + a[0].length)), testa = riga.slice(0, a.index) + a[1], resto = q.s, h = quanto(testa), quantita = h.g != null || h.n != null || h.m != null ? '' : q.g != null ? ` ${q.g} g` : '';
      pezzi.push([testa + quantita]);
      const [primo, ...altri] = resto.split(/ (?:e|con|piu) /), su = SUGHI.find(([r]) => r.test(primo.trim()));
      if (/^pizz/.test(a[1]) && su && /pomodoro|bianco|forno/.test(primo)) {} else if (su) { su[1].forEach(([n, g]) => pezzi.push([n, g])); const coda = primo.trim().replace(su[0], '').trim(); if (coda) altri.unshift(coda); } else pezzi.push([primo, null, /^pizz/.test(a[1]) ? .5 : 1]);
      altri.forEach(x => pezzi.push([x])); continue;
    }
    riga.split(/ (?:e|ed|con|piu) (?:il |la |i |le |lo |l |un po di )?/).forEach(x => pezzi.push([x]));
  }
  for (const [grezzo, fisso, parte = 1] of pezzi) {
    if (fisso) { metti(trova(grezzo), fisso, true); continue; }
    const q = quanto(` ${grezzo} `.replace(/\s+/g, ' ')); let s = q.s, primo = true; if (!s || NIENTE.test(s)) continue;
    const originale = grezzo.trim();
    for (let giro = 0; giro < 6; giro++) {
      let f = null, v = null, r = null;
      const m = miei.find(x => x.r.test(s)); if (m) { f = m.f; r = m.r; }
      else { let dove = 1e9; for (const x of V) { const y = s.match(x.r); if (y && (y.index < dove)) { const altra = trova(x.nome); if (altra) { v = x; f = altra; r = x.r; dove = y.index; } } } }
      if (!f) break;
      s = s.replace(r, ' ').replace(/\s+/g, ' ').trim();
      let g, stima = true;
      if (primo && q.g != null) { g = q.g; stima = false; }
      else if (primo && q.m) { const tazza = q.m >= 200 && /Fiocchi|Corn|Muesli/.test(f[0]) ? 40 : q.m === 200 && f[0] === 'Vino' ? 150 : q.m === 80 && !/Tonno|Sgombro/.test(f[0]) ? 120 : q.m; g = (q.n ?? 1) * tazza * q.forza; }
      else if (primo && q.fette) g = (q.n ?? 2) * (v?.fe || (v?.pz && v.pz < 60 ? v.pz : 30));
      else if (primo && q.n != null) { g = q.n * (v?.pz || f[3]) * q.forza; stima = !(v && v.pz && v.pz < 90 && Number.isInteger(q.n)); }
      else g = f[3] * parte * (primo ? q.forza : 1);
      metti(f, arrotonda(g), stima); primo = false;
      if (/(?<![a-z])(fritt[oaie]|impanat[oaie])(?![a-z])/.test(s) && f[1] < 200) { metti(trova('Olio extravergine'), 10, true); s = s.replace(/fritt\w+|impanat\w+/, ''); }
      if (/(?<![a-z])condit[oaie](?![a-z])/.test(s)) { metti(trova('Olio extravergine'), 10, true); s = s.replace(/condit\w/, ''); }
      if (!s || NIENTE.test(s)) break;
    }
    if (primo) no.push(originale.replace(/^(?:di|del|della|un|una|uno) /, '').slice(0, 40));
  }
  return {items, no: [...new Set(no)]};
};

// ---------- Il giudizio sulla giornata ----------
// Parole mie, tono duro. Chi ha mangiato poco viene mandato a mangiare, mai lodato.
const SGARRI = /patatine|torta|dolce|cornetto|brioche|merendin|biscott|nutella|crema spalm|cioccolato al latte|gelato|tiramis|panettone|pandoro|caramell|budino|birra|vino|spritz|cocktail|amaro|superalc|coca|energy|succo|zucchero|kebab|fast food|arancin|suppl|cotoletta|calamari fritti|wurstel|salame|mortadella|salsiccia|maionese|focaccia|taralli|popcorn|pizza/i;
const VERDURE = /insalata \/|lattuga|pomodor|zucchin|broccol|spinac|carot|peperon|melanzan|funghi|fagiolin|verdur|minestron|asparag|cavol|zuppa/i;
Conto.sgarro = n => SGARRI.test(n); Conto.verdura = n => VERDURE.test(n);
const FRASI = {
  vuoto: ['Diario vuoto. O non hai mangiato, o ti vergogni di scriverlo. Scrivi.', 'Zero righe. La memoria mente sempre a tuo favore. Scrivi quello che hai mangiato.', 'Quello che non scrivi ti frega lo stesso. Apri il pasto e scrivi.'],
  troppissimo: ['Non avevi fame. Avevi voglia di scappare da qualcosa, e l\'hai fatto con la forchetta.', 'Ti sei seduto a tavola e hai perso il comando. Riprenditelo adesso.', 'Questa non è fame, è resa. Rialzati: il prossimo pasto lo comandi tu.'],
  troppo: ['Hai sentito che eri pieno e hai continuato. Quella è la parte debole che decide per te.', 'Il limite lo sapevi. L\'hai guardato e l\'hai scavalcato.', 'Nessuno ti ha imboccato. Quelle kcal le hai scelte tu, una per una.'],
  poco: ['Saltare i pasti non ti rende duro. Ti rende vuoto. Un motore senza benzina non vince niente.', 'Digiunare per sbaglio non è disciplina, è disorganizzazione. Siediti e mangia.', 'Vuoi essere una macchina e non ci metti il carburante. Mangia: è un ordine.'],
  male: ['Le kcal tornano, il cibo no. Hai messo spazzatura in un corpo a cui chiedi di essere forte.', 'Te la sei raccontata bene: "ci sta". Non ci sta. Il prossimo pasto è cibo vero.', 'Hai premiato la pigrizia con lo zucchero. Il premio è quello che diventi, non quello che mastichi.'],
  proteine: ['Ti spacchi in allenamento e poi non dai al corpo di che ripararsi. Lavoro buttato.', 'Muscoli senza proteine: un cantiere senza mattoni. Rimedia.', 'Hai riempito la pancia, non i muscoli. Non è la stessa cosa.'],
  verdura: ['Neanche una verdura. Hai cinque anni? Mettila nel piatto.', 'Zero verdure. Il minimo sindacale, e l\'hai saltato.'],
  bene: ['Kcal giuste, proteine giuste. Bravo un cavolo: è il minimo. Rifallo domani.', 'Hai fatto quello che dovevi. Non è una festa, è lo standard.', 'Giornata pulita. Adesso falla diventare noiosa a forza di ripeterla.'],
  corso: ['Finora in riga. La giornata si perde la sera, davanti alla dispensa. Occhi aperti.', 'Sei dove devi essere. Non rilassarti: è lì che crolli di solito.', 'Per ora tieni. Chiudi bene, non a metà.']};
// g: {k, p, items, T, prot, ora, finita (giorno passato o cena segnata), seme, pasti}
Conto.giudica = g => {
  const f = n => Math.round(n).toLocaleString('it-IT', {useGrouping: 'always'}), di = q => FRASI[q][g.seme % FRASI[q].length], fine = g.finita || g.ora >= 22;
  const sg = g.items.filter(x => Conto.sgarro(x.n) && x.k >= 40), kS = sg.reduce((a, x) => a + x.k, 0), nomi = [...new Set(sg.sort((a, b) => b.k - a.k).map(x => x.n.replace(' (stima)', '').split(/ [(/]/)[0].toLowerCase()))].slice(0, 3);
  const r = (tipo, titolo, frase, fatti) => ({tipo, titolo, frase, fatti}), attese = g.T * (g.ora < 11 ? 0 : g.ora < 15 ? .12 : g.ora < 20 ? .38 : .5);
  const male = kS >= 350 && kS >= g.k * .2, detto = male ? ` ${f(kS)} kcal vengono da: ${nomi.join(', ')}.` : '';
  if (!g.k) return g.pasti ? r('vuoto', 'Hai scritto, ma non ci sono le kcal.', 'Apri il pasto e tocca Calcola: senza numeri è solo un racconto.', '') : g.finita || g.ora >= 11 ? r('vuoto', 'Niente di segnato.', di('vuoto'), '') : r('corso', 'Si parte da zero.', 'Colazione con le proteine, poi il resto. Non quello che capita: quello che hai deciso.', '');
  if (g.k > g.T * 1.25) return r('troppo', 'Hai mangiato troppo.', di('troppissimo'), `${f(g.k - g.T)} kcal sopra il tuo obiettivo.${detto} Si torna al piano, niente digiuni per punirti.`);
  if (g.k > g.T * 1.1) return r('troppo', 'Hai mangiato troppo.', di('troppo'), `${f(g.k - g.T)} kcal sopra il tuo obiettivo.${detto}`);
  if (fine && g.k < g.T * .75) return r('poco', 'Hai mangiato troppo poco.', di('poco'), `${f(g.T - g.k)} kcal sotto il tuo obiettivo.${g.finita && !g.oggi ? '' : ' Aggiungi qualcosa prima di dormire.'}${detto}`);
  if (!fine && g.k < attese) return r('poco', 'Sei troppo indietro.', di('poco'), `A quest'ora sei a ${f(g.k)} kcal su ${f(g.T)}.${detto}`);
  if (male) return r('male', 'Hai mangiato male.', di('male'), detto.trim());
  if (fine && g.p < g.prot * .8) return r('male', 'Proteine troppo basse.', di('proteine'), `${f(g.p)} g su ${f(g.prot)}.`);
  if (fine && !g.items.some(x => Conto.verdura(x.n))) return r('male', 'E la verdura?', di('verdura'), '');
  return fine ? r('bene', 'Giornata in riga.', di('bene'), '') : r('corso', 'Finora ci sei.', di('corso'), '');
};
}
