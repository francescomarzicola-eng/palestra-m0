// Le sfide: testo, circuito di partenza, aiuti in ordine, e la prova che controlla il risultato guardando i pezzi, non il codice.
// Le soluzioni non ci sono da nessuna parte: la prova accetta qualunque programma che si comporti nel modo giusto.
{
const led = (id, S, col = '#ff4b3e') => ({id, tipo: 'led', col, res: '220', piedi: S == null ? {} : {S}}), puls = (id, S, verso = 'gnd') => ({id, tipo: 'pulsante', verso, piedi: S == null ? {} : {S}}), vuoto = 'void setup() {\n  \n}\n\nvoid loop() {\n  \n}\n';
// ---------- Il banco di prova: tempo accelerato, dita e sensori finti ----------
class No extends Error {}
A.No = No;
const no = t => { throw new No(t); };
A.Prova = class {
  constructor(prog, pezzi) { this.pz = structuredClone(pezzi).map(p => ({...p, premuto: 0})); this.m = new A.Scheda(prog, this.pz); this.passi = 0; }
  p(id) { return this.pz.find(z => z.id === id) || no('Nel circuito manca un pezzo della sfida: premi Rimetti il circuito.'); }
  collegato(...ids) { for (const id of ids) { const z = this.p(id); for (const k of A.TERMINALI[z.tipo]) if (z.piedi[k] == null) no(`${A.NOMI[z.tipo]}: ${A.TERMINALI[z.tipo].length > 1 ? `il filo ${k} non è collegato` : 'non è collegato a nessun piedino'}.`); } }
  vai(ms) { this.m.vai(this.m.t + ms * 1000); }
  luce(id, k = 'S') { return this.m.livello(this.p(id).piedi[k]); }
  acceso(id) { return this.luce(id) > .5; }
  premi(id) { this.m.premi(this.p(id), 1); } lascia(id) { this.m.premi(this.p(id), 0); }
  tocca(id, ms = 120) { this.premi(id); this.vai(ms); this.lascia(id); this.vai(120); }
  metti(id, v) { this.p(id).val = v; } scrivi(t) { this.m.seriale.arrivo += t; } get testo() { return this.m.seriale.testo; }
  // Guarda per un po' e segna i cambi: [istante in ms, acceso?]
  cambi(id, ms, passo = 5) { const l = []; let v = null; for (let t = 0; t <= ms; t += passo) { const x = this.acceso(id); if (x !== v) { l.push([t, x]); v = x; } this.vai(passo); } return l; }
}
A.NOMI = {led: 'LED', rgb: 'LED a colori', pulsante: 'Pulsante', pot: 'Manopola', luce: 'Sensore di luce', temp: 'Termometro', cicalino: 'Cicalino', servo: 'Servo', distanza: 'Distanza', lcd: 'Display'};
A.TERMINALI = {led: ['S'], rgb: ['R', 'G', 'B'], pulsante: ['S'], pot: ['S'], luce: ['S'], temp: ['S'], cicalino: ['S'], servo: ['S'], distanza: ['T', 'E'], lcd: ['SDA', 'SCL']};
const circa = (a, b, q = .15) => Math.abs(a - b) <= Math.max(12, b * q);
// durate dei tratti accesi e spenti completi
const tratti = l => l.slice(1, -1).map(([t, v], i) => [v, l[i + 2][0] - t]);

window.SFIDE = [
{id: 'luce', nome: 'Luce fissa', testo: 'Collega il LED al piedino 9 e tienilo acceso. Il filo lo tiri con il dito, dal LED al foro.', pezzi: [led('a')], codice: vuoto,
  aiuti: ['Prima il circuito: trascina il pallino del LED fino al foro 9.', 'La scheda deve sapere che il 9 è un\'uscita: si dice in setup.', 'Servono due istruzioni: pinMode con OUTPUT, digitalWrite con HIGH.'],
  prova: t => { t.collegato('a'); if (t.p('a').piedi.S !== 9) no('Il LED non è sul piedino 9.'); t.vai(300); for (let i = 0; i < 20; i++) { t.vai(77); if (!t.acceso('a')) no(t.luce('a') > 0 ? 'Il LED fa appena un filo di luce: manca pinMode.' : 'Il LED è spento, o non resta sempre acceso.'); } }},
{id: 'lampeggio', nome: 'Un secondo sì, uno no', testo: 'Il LED deve stare acceso un secondo e spento un secondo, per sempre.', pezzi: [led('a', 9)], codice: vuoto,
  aiuti: ['Quello che si ripete sta in loop.', 'delay conta in millesimi di secondo.', 'Le attese sono due: una dopo aver acceso, una dopo aver spento.'],
  prova: t => { t.collegato('a'); const l = t.cambi('a', 9000), r = tratti(l); if (l.length < 2) no(l[0][1] ? 'Il LED sembra sempre acceso: quanto resta spento?' : 'Il LED non si accende.'); if (r.length < 5) no('In nove secondi lampeggia troppo poco.'); for (const [v, d] of r) if (!circa(d, 1000, .05)) no(`Resta ${v ? 'acceso' : 'spento'} circa ${Math.round(d)} millesimi, non 1000.`); }},
{id: 'cuore', nome: 'Battito', testo: 'Imita un cuore: due lampi da 100 millesimi separati da 100 millesimi di buio, poi 700 millesimi di pausa. Poi da capo.', pezzi: [led('a', 9)], codice: vuoto,
  aiuti: ['Scrivi su un foglio la fila: acceso, spento, acceso, spento, con i tempi.', 'Sono quattro attese: tre corte e una lunga.', 'Se scrivi due volte le stesse righe, una funzione tua chiamata lampo() le accorcia.'],
  prova: t => { t.collegato('a'); const r = tratti(t.cambi('a', 5000)); if (r.length < 8) no('Non vedo abbastanza lampi.'); const i = r.findIndex(([v, d]) => !v && d > 400); if (i < 0) no('Non trovo la pausa lunga.'); const s = r.slice(i, i + 4).map(x => Math.round(x[1])), a = [700, 100, 100, 100]; if (s.length < 4 || !a.every((x, k) => circa(s[k], x))) no(`Dopo la pausa vorrei 100, 100, 100 e prima 700. Misuro: pausa ${s[0]}, poi ${s.slice(1).join(', ')}.`); }},
{id: 'semaforo', nome: 'Semaforo', testo: 'Verde 3 secondi, giallo 1, rosso 3, e di nuovo verde. Sempre uno solo acceso.', pezzi: [led('r', 11, '#ff4b3e'), led('g', 10, '#ffc629'), led('v', 9, '#37e07b')], codice: vuoto,
  aiuti: ['Scrivi i tre stati uno sotto l\'altro.', 'A ogni passaggio ricordati di spegnere quello di prima.', 'Dai un nome ai piedini con const int: sbagliare diventa più difficile.'],
  prova: t => { t.collegato('r', 'g', 'v'); t.vai(20); const l = []; let p = ''; for (let i = 0; i < 1500; i++) { const s = ['v', 'g', 'r'].filter(x => t.acceso(x)).join(''); if (s !== p) { l.push([s, i * 10]); p = s; } t.vai(10); } if (l.some(x => x[0].length > 1)) no('A un certo punto ci sono due luci accese insieme.'); if (l.some(x => !x[0])) no('A un certo punto sono tutte spente.'); if (l.length < 4) no('Le luci non cambiano come dovrebbero.'); for (let i = 1; i < l.length - 1; i++) { const [c, q] = l[i], d = l[i + 1][1] - q, dopo = {v: 'g', g: 'r', r: 'v'}[c]; if (l[i + 1][0] !== dopo) no('L\'ordine giusto è verde, giallo, rosso.'); if (!circa(d, c === 'g' ? 1000 : 3000, .05)) no(`${{v: 'Il verde', g: 'Il giallo', r: 'Il rosso'}[c]} dura ${Math.round(d)} millesimi.`); } }},
{id: 'premi', nome: 'Finché premi', testo: 'Il LED è acceso solo mentre tieni premuto il pulsante. Il pulsante va fra il piedino e la massa.', pezzi: [led('a', 9), puls('p', 2)], codice: vuoto,
  aiuti: ['Il pulsante libero lascia il piedino scollegato: chi lo tiene fermo?', 'INPUT_PULLUP lo tiene alto. Premuto, quindi, che cosa si legge?', 'Una domanda in loop: se leggo LOW accendo, altrimenti spengo.'],
  prova: t => { t.collegato('a', 'p'); t.vai(100); for (let i = 0; i < 15; i++) { t.vai(23); if (t.acceso('a')) no('Il LED è acceso, o tremola, anche senza premere.'); } for (let k = 0; k < 3; k++) { t.premi('p'); t.vai(60); for (let i = 0; i < 8; i++) { t.vai(31); if (!t.acceso('a')) no('Premo, ma il LED non resta acceso.'); } t.lascia('p'); t.vai(60); if (t.acceso('a')) no('Lascio il pulsante e il LED resta acceso.'); } }},
{id: 'interruttore', nome: 'Un tocco accende, uno spegne', testo: 'Ogni pressione cambia lo stato del LED. Tenere premuto a lungo vale una pressione sola. Il pulsante rimbalza, come quelli veri.', pezzi: [led('a', 9), puls('p', 2)], codice: vuoto,
  aiuti: ['Ti servono due ricordi: com\'era il pulsante al giro prima, e se il LED è acceso.', 'Agisci solo quando passa da libero a premuto.', 'Dopo un cambio il contatto rimbalza per un paio di millesimi: aspettane una ventina prima di rileggere.'],
  prova: t => { t.collegato('a', 'p'); t.vai(200); let s = t.acceso('a'); for (let k = 1; k <= 12; k++) { if (k % 3) t.tocca('p', 90 + k * 7); else { t.premi('p'); t.vai(100); for (let i = 0; i < 25; i++) { t.vai(43); if (t.acceso('a') === s) no('Tengo premuto a lungo e il LED cambia più volte.'); } t.lascia('p'); t.vai(120); } t.vai(k * 9); if (t.acceso('a') === s) no(k === 1 ? 'Premo una volta e il LED non cambia.' : `Alla pressione numero ${k} il LED non è cambiato: forse ha contato i rimbalzi.`); s = !s; } }},
{id: 'dimmer', nome: 'Manopola della luce', testo: 'Girando la manopola la luce sale da zero al massimo, senza salti. La manopola è su A0.', pezzi: [{...led('a', 9), col: '#ffe9a8'}, {id: 'm', tipo: 'pot', val: .3, piedi: {S: 14}}], codice: vuoto,
  aiuti: ['Si legge con analogRead, si scrive con analogWrite.', 'Quanto arriva a dare la lettura, e quanto accetta la scrittura?', 'Da 0-1023 a 0-255: si può dividere, o usare map.'],
  prova: t => { t.collegato('a', 'm'); if (!A.PWM.includes(t.p('a').piedi.S)) no('Il LED sta su un piedino che non sa sfumare: serve la tilde.'); for (const v of [0, .2, .4, .6, .8, .999, .5]) { t.metti('m', v); t.vai(400); const l = t.luce('a'); if (Math.abs(l - v) > .08) no(`Con la manopola al ${Math.round(v * 100)}% la luce è al ${Math.round(l * 100)}%.`); } }},
{id: 'respiro', nome: 'Respiro', testo: 'La luce sale piano fino al massimo e scende piano fino a zero, di continuo. Un respiro completo dura fra 2 e 8 secondi.', pezzi: [{...led('a', 9), col: '#58c8ff'}], codice: vuoto,
  aiuti: ['La luminosità è un numero che cambia a piccoli passi: con che cosa lo fai salire?', 'Un ciclo per salire e uno per scendere, con una piccola attesa dentro.', '256 gradini per circa 10 millesimi fanno due secondi e mezzo.'],
  prova: t => { t.collegato('a'); if (!A.PWM.includes(t.p('a').piedi.S)) no('Il LED sta su un piedino che non sa sfumare: serve la tilde.'); const v = []; for (let i = 0; i < 1000; i++) { v.push(t.luce('a')); t.vai(20); } if (Math.max(...v) < .95) no('Non arriva al massimo.'); if (Math.min(...v.slice(50)) > .05) no('Non arriva a spegnersi.'); for (let i = 1; i < v.length; i++) if (Math.abs(v[i] - v[i - 1]) > .2) no('C\'è un salto: la luce deve cambiare piano sia salendo che scendendo.'); const cime = []; let su = false; v.forEach((x, i) => { if (x > .9 && !su) { cime.push(i); su = true; } if (x < .1) su = false; }); if (cime.length < 2) no('Non vedo più di un respiro in venti secondi.'); const d = (cime.at(-1) - cime[0]) / (cime.length - 1) * 20; if (d < 1900 || d > 8200) no(`Un respiro dura ${(d / 1000).toFixed(1).replace('.', ',')} secondi.`); }},
{id: 'notte', nome: 'Luce notturna', testo: 'Quando fa buio il LED si accende da solo, quando c\'è luce si spegne. Il sensore è su A0: più luce, numero più alto.', pezzi: [{...led('a', 9), col: '#ffe9a8'}, {id: 'l', tipo: 'luce', val: .7, piedi: {S: 14}}], codice: vuoto,
  aiuti: ['Prima guarda i numeri: stampa la lettura sulla seriale e muovi la luce.', 'Scegli una soglia più o meno a metà.', 'Se la lettura è sotto la soglia accendi, altrimenti spegni.'],
  prova: t => { t.collegato('a', 'l'); for (const [v, x] of [[.9, 0], [.1, 1], [.85, 0], [.05, 1], [.95, 0]]) { t.metti('l', v); t.vai(1200); if (t.acceso('a') !== Boolean(x)) no(x ? 'È buio e il LED è spento.' : 'C\'è luce e il LED è acceso.'); } }},
{id: 'insieme', nome: 'Due cose insieme', testo: 'Il LED blu lampeggia ogni mezzo secondo. Intanto il rosso si accende subito quando premi, senza disturbare l\'altro.', pezzi: [led('b', 10, '#58a6ff'), led('r', 9), puls('p', 2)], codice: vuoto,
  aiuti: ['Con delay la scheda non guarda il pulsante. Che cosa si usa al suo posto?', 'millis() e una variabile unsigned long che ricorda l\'ultimo cambio.', 'In loop due domande separate: è passato mezzo secondo? il pulsante è premuto?'],
  prova: t => { t.collegato('b', 'r', 'p'); t.vai(700); for (const q of [130, 410, 90, 280]) { t.vai(q); t.premi('p'); t.vai(25); if (!t.acceso('r')) no('Premo e il rosso non si accende subito.'); t.vai(80); t.lascia('p'); t.vai(25); if (t.acceso('r')) no('Lascio e il rosso resta acceso.'); } t.premi('p'); const r = tratti(t.cambi('b', 5000)); if (r.length < 7 || !r.every(x => circa(x[1], 500, .08))) no('Mentre tengo premuto il blu non lampeggia a mezzo secondo.'); }},
{id: 'gradi', nome: 'Termometro', testo: 'Ogni secondo scrivi sulla seriale la temperatura in gradi, un numero per riga. Il TMP36 è su A0: 0,5 volt a zero gradi e 0,01 volt per grado.', pezzi: [{id: 't', tipo: 'temp', val: 21, piedi: {S: 14}}], codice: vuoto,
  aiuti: ['Prima trasforma la lettura in volt: 1023 sono 5 volt.', 'Poi togli 0,5 e dividi per 0,01.', 'Attenzione alle divisioni fra interi: serve float, e 5.0 con il punto.'],
  prova: t => { t.collegato('t'); for (const g of [21, 4, 35, -10]) { t.metti('t', g); t.vai(2100); const prima = t.testo.length; t.vai(3000); const r = t.testo.slice(prima).split('\n').slice(0, -1).filter(x => x.trim()), n = r.map(x => (x.match(/-?\d+(\.\d+)?/) || [])[0]).map(Number); if (!r.length) no(t.m.seriale.aperta ? 'Non arriva niente sulla seriale.' : 'La seriale non è aperta: manca Serial.begin.'); if (n.some(Number.isNaN)) no(`Su una riga non trovo un numero: "${r[0].slice(0, 30)}".`); if (r.length < 2 || r.length > 4) no(`In tre secondi arrivano ${r.length} righe.`); if (Math.abs(n.at(-1) - g) > 1.2) no(`Ci sono ${g} gradi e scrivi ${n.at(-1)}.`); } }},
{id: 'comandi', nome: 'Ordini dal computer', testo: 'Se dalla seriale arriva a, il LED si accende. Se arriva s, si spegne. Tutto il resto non cambia niente.', pezzi: [led('l', 9)], codice: vuoto,
  aiuti: ['Prima di leggere controlla se è arrivato qualcosa.', 'Serial.read() dà un carattere: salvalo in un char.', 'I caratteri si confrontano con gli apici: \'a\'. Arriva anche l\'a capo: va ignorato.'],
  prova: t => { t.collegato('l'); t.vai(100); if (t.acceso('l')) no('Il LED parte acceso.'); for (const [c, x] of [['a\n', 1], ['a\n', 1], ['s\n', 0], ['x\n', 0], ['a', 1], ['q\n', 1], ['s', 0]]) { t.scrivi(c); t.vai(1500); if (!t.m.seriale.aperta) no('La seriale non è aperta: manca Serial.begin.'); if (t.acceso('l') !== Boolean(x)) no(`Ho mandato ${c.trim()} e il LED è ${x ? 'spento' : 'acceso'}.`); } }},
{id: 'lancetta', nome: 'Lancetta', testo: 'Il servo segue la manopola: tutta a sinistra 0 gradi, tutta a destra 180. Collega tu il filo del servo.', pezzi: [{id: 's', tipo: 'servo', piedi: {}}, {id: 'm', tipo: 'pot', val: .5, piedi: {S: 14}}], codice: '#include <Servo.h>\n\n' + vuoto,
  aiuti: ['Servono un oggetto Servo creato in cima e attach in setup.', 'La lettura va da 0 a 1023, l\'angolo da 0 a 180.', 'map(valore, 0, 1023, 0, 180), poi write.'],
  prova: t => { t.collegato('s', 'm'); for (const v of [0, .25, .5, .75, .999]) { t.metti('m', v); t.vai(500); const a = t.m.servi[t.p('s').piedi.S]; if (a == null) no('Il servo non è comandato: attach usa lo stesso piedino del filo?'); if (Math.abs(a - v * 180) > 5) no(`Con la manopola al ${Math.round(v * 100)}% il servo va a ${a} gradi.`); } }},
{id: 'parcheggio', nome: 'Sensore di parcheggio', testo: 'Il cicalino suona quando un ostacolo è a meno di 20 centimetri e tace quando è più lontano. TRIG è sul 7, ECHO sull\'8.', pezzi: [{id: 'd', tipo: 'distanza', val: 60, piedi: {T: 7, E: 8}}, {id: 'c', tipo: 'cicalino', piedi: {S: 5}}], codice: vuoto,
  aiuti: ['Su TRIG va un impulso di 10 microsecondi: delayMicroseconds.', 'pulseIn(ECHO, HIGH) dice quanto dura l\'eco. Diviso 58 fa i centimetri.', 'Sotto i 20 usa tone, altrimenti noTone.'],
  prova: t => { t.collegato('d', 'c'); const suona = () => { const p = t.p('c').piedi.S; return t.m.tono(p) > 0 || t.luce('c') > .5; }; for (const v of [80, 10, 30, 17, 23, 5, 150]) { t.metti('d', v); t.vai(800); let n = 0; for (let i = 0; i < 40; i++) { t.vai(25); if (suona()) n++; } if (v < 20 && !n) no(`Ostacolo a ${v} centimetri e nessun suono.`); if (v > 20 && n) no(`Ostacolo a ${v} centimetri e suona lo stesso.`); } }},
{id: 'contatore', nome: 'Conta sul display', testo: 'Il display mostra quante volte hai premuto, partendo da 0. Collega SDA ad A4 e SCL ad A5. Indirizzo 0x27.', pezzi: [{id: 'l', tipo: 'lcd', piedi: {}}, puls('p', 2)], codice: '#include <LiquidCrystal_I2C.h>\n\nLiquidCrystal_I2C lcd(0x27, 16, 2);\n\n' + vuoto,
  aiuti: ['In setup il display va acceso: init e backlight. Poi scrivi lo 0.', 'Conta solo quando il pulsante passa da libero a premuto, e aspetta che smetta di rimbalzare.', 'Prima di riscrivere il numero rimetti il cursore al punto giusto con setCursor.'],
  prova: t => { t.collegato('l', 'p'); t.vai(1500); const leggi = () => { const s = t.m.schermi.get(t.p('l')); if (!s) no('Il display è spento: manca init, o i fili non sono su A4 e A5.'); if (!s.luce) no('Il display è al buio: accendi la luce con backlight.'); return (s.r.join(' ').match(/\d+/g) || []).map(Number); }; if (!leggi().includes(0)) no('All\'inizio il display non mostra 0.'); for (let k = 1; k <= 11; k++) { t.tocca('p', k % 4 ? 110 : 700); t.vai(250); if (!leggi().includes(k)) no(`Dopo ${k} ${k === 1 ? 'pressione' : 'pressioni'} il display non mostra ${k}.`); } }}
];

// ---------- Programmi di esempio: girano così come sono e servono da base ----------
window.ESEMPI = {
lampeggio: {nome: 'Lampeggio', invito: 'Fallo partire, poi cambia i numeri dentro delay.', pezzi: [led('a', 13)], codice: `void setup() {
  pinMode(13, OUTPUT);      // il 13 è un'uscita
}

void loop() {
  digitalWrite(13, HIGH);   // 5 volt: acceso
  delay(1000);
  digitalWrite(13, LOW);    // 0 volt: spento
  delay(300);
}
`},
conta: {nome: 'Contare in memoria', invito: 'Prima di farlo partire: che cosa scriverà dopo 32767?', pezzi: [], codice: `int numero = 32764;

void setup() {
  Serial.begin(9600);
}

void loop() {
  Serial.println(numero);
  numero = numero + 1;
  delay(700);
}
`},
pulsante: {nome: 'Pulsante', invito: 'Tieni premuto il pulsante. Poi togli _PULLUP e guarda che cosa succede.', pezzi: [led('a', 9), puls('p', 2)], codice: `const int LUCE = 9;
const int TASTO = 2;

void setup() {
  pinMode(LUCE, OUTPUT);
  pinMode(TASTO, INPUT_PULLUP);
}

void loop() {
  if (digitalRead(TASTO) == LOW) {   // premuto = massa
    digitalWrite(LUCE, HIGH);
  } else {
    digitalWrite(LUCE, LOW);
  }
}
`},
dimmer: {nome: 'Leggere una manopola', invito: 'Gira la manopola con il dito e guarda i numeri. Il LED cambia ritmo.', pezzi: [led('a', 9), {id: 'm', tipo: 'pot', val: .3, piedi: {S: 14}}], codice: `void setup() {
  pinMode(9, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int valore = analogRead(A0);   // da 0 a 1023
  Serial.println(valore);

  digitalWrite(9, HIGH);
  delay(valore);
  digitalWrite(9, LOW);
  delay(valore + 20);
}
`},
rincorsa: {nome: 'Rincorsa', invito: 'Un array, un for, quattro LED. Prova a farla tornare indietro.', pezzi: [led('a', 3), led('b', 5, '#ffc629'), led('c', 6, '#37e07b'), led('d', 9, '#58a6ff')], codice: `int luci[] = {3, 5, 6, 9};
const int QUANTE = 4;

void setup() {
  for (int i = 0; i < QUANTE; i++) {
    pinMode(luci[i], OUTPUT);
  }
}

void loop() {
  for (int i = 0; i < QUANTE; i++) {
    digitalWrite(luci[i], HIGH);
    delay(150);
    digitalWrite(luci[i], LOW);
  }
}
`},
millis: {nome: 'Due ritmi', invito: 'Due LED con due orologi. Cambia un intervallo solo.', pezzi: [led('a', 9), led('b', 10, '#58a6ff')], codice: `unsigned long ultimaRossa = 0;
unsigned long ultimaBlu = 0;
bool rossa = false;
bool blu = false;

void setup() {
  pinMode(9, OUTPUT);
  pinMode(10, OUTPUT);
}

void loop() {
  unsigned long adesso = millis();

  if (adesso - ultimaRossa >= 700) {
    ultimaRossa = adesso;
    rossa = !rossa;
    digitalWrite(9, rossa);
  }

  if (adesso - ultimaBlu >= 250) {
    ultimaBlu = adesso;
    blu = !blu;
    digitalWrite(10, blu);
  }
}
`},
seriale: {nome: 'Eco', invito: 'Fallo partire e scrivile qualcosa qui sotto: ti risponde carattere per carattere.', pezzi: [], codice: `void setup() {
  Serial.begin(9600);
  Serial.println("Scrivimi.");
}

void loop() {
  if (Serial.available() > 0) {
    char c = Serial.read();
    Serial.print(c);
    Serial.print(" ha codice ");
    Serial.println((int) c);
  }
}
`},
servo: {nome: 'Servo e suono', invito: 'Il braccio va avanti e indietro. Accendi l\'audio e cambia la nota.', pezzi: [{id: 's', tipo: 'servo', piedi: {S: 9}}, {id: 'c', tipo: 'cicalino', piedi: {S: 5}}], codice: `#include <Servo.h>

Servo braccio;

void setup() {
  braccio.attach(9);
}

void loop() {
  braccio.write(20);
  tone(5, 440, 100);    // piedino, hertz, durata
  delay(800);
  braccio.write(160);
  tone(5, 660, 100);
  delay(800);
}
`},
display: {nome: 'Display', invito: 'Cambia il testo. La prima riga ha 16 posti: che cosa succede se ne scrivi di più?', pezzi: [{id: 'l', tipo: 'lcd', piedi: {SDA: 18, SCL: 19}}], codice: `#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  lcd.init();
  lcd.backlight();
  lcd.print("Acceso da");
}

void loop() {
  lcd.setCursor(0, 1);         // colonna 0, seconda riga
  lcd.print(millis() / 1000);
  lcd.print(" secondi");
  delay(200);
}
`}
};
A.controlla = (sfida, codice, pezzi) => { const t = new A.Prova(A.compila(codice), pezzi); sfida.prova(t); return t; };
}
