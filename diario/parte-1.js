{
const MEALS=[['colazione','Colazione'],['pranzo','Pranzo'],['spuntini','Spuntini'],['cena','Cena']];
const SUPS=[['creatina','Creatina'],['multi','Multivitaminico'],['omega3','Omega 3'],['magnesio','Magnesio']];
const MEAS=[];
const SHOTS=[['fronte','Fronte'],['retro','Retro'],['sx','Lato sinistro'],['dx','Lato destro']];
const SHOWN=SHOTS.concat([['lato','Lato']]);
const FIG_F='<circle cx="30" cy="12" r="7"/><path d="M22 22h16l8 4 4 30-4 1-5-24v30l3 50h-8l-2-40-2 40h-8l3-50V33l-5 24-4-1 4-30z"/>';
const FIG_S='<circle cx="30" cy="12" r="7"/><path d="M23 11l-3 3 3 1"/><path d="M26 21h8l3 12-1 22 1 4-1 4 1 47h-7l-1-46h-1l-1 46h-6l2-48-2-20 1-11z"/><path d="M30 26l-2 26 3 6"/>';
const fig=k=>`<svg viewBox="0 0 60 120" class="sil" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 2" stroke-linejoin="round">${k==='sx'||k==='dx'?`<g ${k==='dx'?'transform="matrix(-1 0 0 1 60 0)"':''}>${FIG_S}</g>`:FIG_F}${k==='retro'?'<path d="M30 24v32"/>':''}</svg>`;
const Q=[
'Le tue scuse sono più grasse di te. Buttale.',
'Ieri hai detto "da domani". Oggi è domani. Muoviti.',
'Nessuno ti deve niente. Nemmeno il tuo corpo. Guadagnatelo.',
'Sei stanco? Benvenuto. Adesso lavora.',
'Il dolore passa. Il rimpianto di aver mollato no.',
'Ti lamenti come uno che non ha mai sofferto davvero. Dimostra il contrario.',
'Il cucchiaio di burro d\'arachidi "piccolo" è una bugia. Smettila di mentirti.',
'Fai pena quando molli. Fai paura quando insisti. Scegli.',
'Chi porterà le navi? Tu. Oggi, ancora.',
'La tua mente molla al 40%. Il resto è tutto lì, da prendere.',
'Nessuno viene a salvarti. Apri l\'app, scrivi cosa hai mangiato, punto.',
'Hai detto che volevi cambiare. Le parole non bruciano grasso.',
'Il divano è un traditore. Il piatto pesato è un alleato.',
'Non ti devi sentire motivato. Devi solo farlo.',
'Il grasso non se ne va con le scuse. Se ne va con i giorni fatti bene.',
'Oggi sei più forte di ieri solo se oggi non ti racconti storie.',
'Disciplina è fare la cosa giusta quando nessuno ti guarda. Nemmeno tu.',
'La fame ti parla. Tu non devi rispondere.',
'Spunta la creatina. Spunta l\'omega 3. Spunta la giornata.',
'Sei forte? Bene. Ora dimostra di essere anche costante.',
'Il comfort ti ha messo addosso quei chili. Il disagio te li toglie.',
'Ogni pasto scritto è un mattone. Ogni pasto saltato nel diario è una crepa.',
'Non contare i giorni che mancano. Fai contare il giorno che hai.',
'Nessuno si ricorda chi ha mollato. Non diventare nessuno.',
'Hai già fatto cose difficili. Questa è solo un\'altra.',
'Il corpo segue. È la testa che devi trascinare.',
'Domani non esiste. Esiste questo pasto.',
'Guardati allo specchio e non mentire. Poi vai a lavorare.',
'Le scuse sono gratis. Il fisico che vuoi no.',
'Un giorno storto non rovina niente. Due di fila sono una scelta.',
'Callosa la mente come le mani alla sbarra.',
'Il tuo peggior nemico oggi ha la tua faccia. Battilo.',
'Pesa, scrivi, mangia, allenati. Ripeti finché diventi un altro.',
'Non sei stanco. Sei viziato. Rimettiti in riga.',
'Fai la cosa noiosa. Ogni giorno. È lì che si vince.',
'Nessuna ricompensa stasera. La ricompensa è tra tre mesi allo specchio.',
'Hai fame di risultati o solo di pizza?',
'Quando vuoi mollare, sei appena all\'inizio.'];
const FOODS=[
['Petto di pollo crudo',110,23,150],['Petto di pollo cotto/piastra',165,31,120],['Fesa di tacchino cruda',107,24,150],['Macinato di manzo magro 5%',137,21,150],['Macinato di manzo 15%',215,19,150],['Bistecca di manzo',150,21,200],['Lonza di maiale',157,21,150],['Hamburger di manzo',230,18,100],['Salsiccia di maiale',300,15,100],['Uovo intero (1 = 60 g)',143,12.5,60],['Albume',48,11,100],['Tonno al naturale sgocciolato',103,24,80],['Tonno sott\'olio sgocciolato',190,25,80],['Salmone fresco',185,20,150],['Salmone affumicato',160,23,50],['Merluzzo / nasello',72,17,200],['Gamberi',85,18,150],['Sgombro al naturale',130,22,100],['Prosciutto crudo',230,27,50],['Prosciutto cotto',135,20,50],['Bresaola',150,33,50],['Fesa di tacchino affettata',100,20,50],['Mortadella',290,15,40],['Salame',390,25,30],
['Yogurt greco 0%',57,10,170],['Yogurt greco 2%',73,9.5,170],['Yogurt bianco intero',66,3.8,125],['Skyr',62,11,150],['Latte parzialmente scremato',46,3.3,250],['Latte intero',64,3.3,250],['Latte scremato',35,3.4,250],['Bevanda di soia',40,3.3,250],['Fiocchi di latte',98,12,200],['Ricotta vaccina',146,9,100],['Ricotta light',100,11,100],['Mozzarella',250,19,125],['Mozzarella light',165,20,125],['Parmigiano / Grana',390,33,20],['Formaggio spalmabile light',130,9,30],['Scamorza',330,25,50],['Proteine whey (1 misurino 30 g)',380,78,30],
['Pasta secca (cruda)',355,12,80],['Pasta integrale (cruda)',345,13,80],['Riso (crudo)',355,7,80],['Riso basmati (crudo)',350,8,80],['Riso / pasta cotti',130,4,200],['Pane comune',270,8.5,60],['Pane integrale',245,9,60],['Pane in cassetta',275,8,50],['Fette biscottate (1 = 10 g)',400,11,30],['Gallette di riso (1 = 8 g)',380,8,16],['Pan bauletto ai semi (1 fetta = 25 g)',290,10,50],['Piadina',300,8,80],['Fiocchi d\'avena',370,13,50],['Corn flakes',375,7,40],['Muesli',370,10,50],['Biscotti secchi',440,7,30],['Cracker',430,10,30],['Patate',80,2,200],['Patate dolci',86,1.6,200],['Gnocchi di patate',180,4,200],['Cous cous (crudo)',360,12,70],['Farro (crudo)',335,15,70],['Pizza margherita (intera)',250,10,330],['Cornetto semplice',410,7,50],['Fette di torta / dolce',380,5,80],
['Ceci in scatola sgocciolati',120,7,120],['Fagioli in scatola sgocciolati',100,7,120],['Lenticchie in scatola sgocciolate',95,7,120],['Lenticchie secche (crude)',320,23,70],['Piselli surgelati',70,5.5,150],['Edamame',120,11,100],['Tofu',125,13,100],['Legumi misti secchi',330,22,70],
['Olio extravergine (1 cucchiaio = 10 g)',900,0,10],['Burro',750,0.8,10],['Burro di arachidi',600,25,20],['Mandorle',600,22,30],['Noci',690,15,30],['Arachidi tostate',600,26,30],['Cioccolato fondente 70%',570,8,20],['Nutella / crema spalmabile',540,6,20],['Miele',305,0.4,15],['Marmellata',250,0.5,20],['Zucchero',390,0,5],['Avocado',190,2,100],
['Banana',90,1.2,120],['Mela',52,0.3,180],['Arancia',45,0.9,180],['Kiwi',60,1.1,80],['Fragole',32,0.7,150],['Frutti di bosco',45,1,100],['Pera',55,0.4,180],['Uva',70,0.6,150],['Ananas',50,0.5,150],
['Insalata / lattuga',16,1.4,80],['Pomodori',18,1,150],['Zucchine',17,1.3,200],['Broccoli',34,3,200],['Spinaci',23,3,200],['Carote',35,1,100],['Peperoni',26,1,150],['Melanzane',20,1,200],['Funghi',22,3,150],['Fagiolini',25,2,150],['Verdure grigliate surgelate',40,1.5,200],['Minestrone surgelato',45,2.2,300],['Passata di pomodoro',30,1.3,100],
['Pesto alla genovese',500,5,30],['Maionese',700,1,15],['Ketchup',110,1.5,15],['Barretta proteica',360,33,60],['Patatine fritte (busta)',540,6,30],['Patatine fritte (fast food)',310,3.5,120],['Birra',43,0.4,330],['Vino',80,0,150],['Coca-Cola',42,0,330],['Succo di frutta',50,0.3,200],['Cappuccino (tazza)',45,2.5,150],['Caffè zuccherato',80,0,5]];
const DEF={h:170,age:30,goal:70,kcal:2000,kon:2300,prot:120,days:[1,3,5],wg:10};
const WD=['Dom','Lun','Mar','Mer','Gio','Ven','Sab'];
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ds=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pd=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const today=()=>ds(new Date());
const num=v=>{if(v==null||v==='')return null;const n=parseFloat(String(v).replace(',','.'));return isFinite(n)?n:null};
const fmt=(n,d=0)=>n==null?'–':n.toLocaleString('it-IT',{maximumFractionDigits:d,minimumFractionDigits:d});
const img=id=>Foto(id);

let db=null,col=null,assets=null,docs={},cur=today(),dirty={},chains={},timers={},editChk=null;

/* stato salvataggio */
let stT;function status(t,keep){const s=$('st');s.textContent=t;s.classList.add('on');clearTimeout(stT);if(!keep)stT=setTimeout(()=>s.classList.remove('on'),1500)}
function warn(t){const m=$('msg');m.textContent=t;m.style.display=t?'block':'none'}

const prof=()=>Object.assign({},DEF,docs.profile||{});
/* Ponte con Sbarra. Legge le serie segnate e non riscrive i giorni del diario.
   Una seduta conta da metà serie in su. La mattina di handstand e corda non alza le kcal: la sera e le gambe sì. */
function allena(id){const D=window.D;if(!D||!window.B)return[];return B.schede(D,id).map(s=>{const sed=B.seduta(D,id,s),a=B.avanti(sed,s);
  return{s,n:a.n,tot:a.tot,ok:a.n>0&&a.n*2>=a.tot,matt:s.momento==='Mattina',gambe:s.posa==='gambe'||/gambe/i.test(s.nome),corda:sed.fatti.Corda?.serie.find(v=>v!=null)||null}})}
const mattino=id=>allena(id).find(q=>q.matt),sere=id=>allena(id).filter(q=>!q.matt);
const inizioS=()=>window.D&&window.B&&B.primo(D)||today();
const allenato=id=>allena(id).some(q=>q.ok&&(!q.matt||q.gambe));
/* il giorno come lo vede chi legge: diario più serie di Sbarra. sb = seduta del mattino iniziata */
function eff(id){const x=docs[dayId(id)],A=allena(id);if(!A.some(q=>q.n))return x;const m=A.find(q=>q.matt&&q.n),y=Object.assign({meals:{}},x);
  if(m){y.sb=m;if(m.ok)y.am=m.gambe?'A':'B';else if(!amOk(y.am))y.am=null}
  const cr=A.find(q=>q.corda);if(cr&&y.cr==null){y.cr=cr.corda;y.crS=true}return y}
const quante=q=>q.n+' serie su '+q.tot;
const amTxt=(x,id)=>x.sb?x.sb.s.nome+' · '+quante(x.sb):(x.am==='T'?'Trasferta':'Fatto '+(x.am===true?'':x.am))+((x.amc||[]).length?' · '+x.amc.length+' su '+amList(x.am,id).length+' esercizi':'');
function apriSbarra(sid,id){flushSaves();for(const m of document.querySelectorAll('.mod.on'))m.classList.remove('on');if(retDay){retDay=null;cur=retCur}location.hash='#allenamento';setTimeout(()=>window.Sbarra&&Sbarra.apri(sid,id),60)}
const isTr=d=>{const x=docs[dayId(d)];return allenato(d)||!!(x&&x.tr===true)};
const curW=()=>{const ws=weights();return ws.length?ws[ws.length-1][1]:70};
const runK=x=>x&&x.rk?Math.round(x.rk*curW()):0;
const target=d=>{const p=prof();return(isTr(d)?p.kon:p.kcal)+Math.round(runK(docs[dayId(d)])/2)};
const dayId=d=>'d-'+d;
function day(d){const id=dayId(d);if(!docs[id])docs[id]={date:d,meals:{},sup:{},w:null};const x=docs[id];x.meals=x.meals||{};x.sup=x.sup||{};return x}

document.addEventListener('touchstart',()=>{},{passive:true});document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;b.classList.remove('flash');void b.offsetWidth;b.classList.add('flash');setTimeout(()=>b.classList.remove('flash'),400)},true);
const jumps=d=>d.crj!=null?d.crj:d.cr?Math.round(d.cr*110):0;const walk=d=>Math.max(0,(d.st||0)-jumps(d));
const vers={},runs={};
function flushSaves(){for(const id in runs){clearTimeout(timers[id]);runs[id]()}}
addEventListener('pagehide',flushSaves);document.addEventListener('visibilitychange',()=>{if(document.hidden)flushSaves()});
function save(id){
  if(!col){warn('Non riesco a salvare: la memoria del dispositivo non risponde.');return}
  dirty[id]=true;clearTimeout(timers[id]);const v=vers[id]=(vers[id]||0)+1;
  const run=()=>{timers[id]=null;delete runs[id];
    const body=JSON.parse(JSON.stringify(docs[id]));status('Salvataggio…',true);
    chains[id]=(chains[id]||Promise.resolve()).then(()=>col.doc(id).set(body)).then(()=>{status('Salvato');if(vers[id]===v&&!timers[id])dirty[id]=false},e=>{status('Errore');warn(e&&e.code==='quota_exceeded'?'Spazio pieno: elimina qualche vecchio check.':'Non salvato, riprova tra poco.')});
  };runs[id]=run;timers[id]=setTimeout(run,500);
}
function del(id){delete docs[id];if(col)col.doc(id).delete().catch(()=>warn('Eliminazione non riuscita.'))}

async function shrink(file,max=1400){
  let src=null;try{src=await createImageBitmap(file)}catch(e){}
  if(!src)src=await new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=URL.createObjectURL(file)});
  const w=src.width,h=src.height,s=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');
  c.width=Math.round(w*s);c.height=Math.round(h*s);c.getContext('2d').drawImage(src,0,0,c.width,c.height);
  return new Promise(r=>c.toBlob(r,'image/jpeg',.82));
}
async function upload(file){
  if(!assets){warn('La memoria per le foto non risponde: chiudi e riapri.');return null}
  status('Carico la foto…',true);
  try{const b=await shrink(file);const a=await assets.upload(b);fileById[a.id]=b;status('Foto salvata');return a.id}
  catch(e){status('Errore');warn('Foto non caricata: '+(e&&e.message||'riprova'));return null}
}

/* ---------- OGGI ---------- */
$('meals').innerHTML=MEALS.map(([k,n])=>`<article class="meal" data-m="${k}">
<h3>${n}<span class="mt"></span></h3>
<div class="blk"><div class="lbl">Rimetti un pasto</div><div class="vel"></div></div>
<div class="blk dpb"><div class="lbl">Dal piano di oggi</div><div class="dpl"></div></div>
<div class="blk"><div class="lbl">Foto del piatto</div><div class="strip"></div></div>
<div class="blk"><div class="lbl">Cosa hai mangiato</div><textarea data-f="t" rows="2" placeholder="es. pasta al tonno 100 g, insalata, mela"></textarea>
<p class="pre" aria-live="polite"></p><button type="button" class="ai">Calcola kcal</button><div class="aimsg" role="status"></div></div>
<div class="blk"><div class="lbl">Alimenti</div><ul class="items"></ul>
<div class="add"><input class="q" placeholder="Cerca: pollo, riso, yogurt…" enterkeyhint="search" autocomplete="off"><div class="res"></div>
<div class="pick" hidden><b></b><div class="prow"><input class="g" inputmode="decimal" aria-label="Grammi"><span>g</span><button type="button" class="pri ok">Aggiungi</button><button type="button" class="no" aria-label="Annulla">×</button></div></div></div></div>
<div class="blk"><div class="lbl">Preferiti</div><div class="row2"><button type="button" class="fv sec">Usa un preferito</button><button type="button" class="fs sec">Salva questo pasto</button></div><div class="favs" hidden></div></div></article>`).join('');
$('sups').innerHTML=`<button class="sup" id="supall" aria-pressed="false" style="width:100%"><span class="ck">✓</span><span><b style="display:block">Presi tutti</b><small class="note" style="margin:0">Creatina, multivitaminico, omega 3, magnesio</small></span></button>`;

for(const el of document.querySelectorAll('#meals .meal')){
  const m=el.dataset.m;
  for(const f of el.querySelectorAll('[data-f]'))f.addEventListener('input',()=>{const d=day(cur);const o=d.meals[m]=Object.assign({},d.meals[m]);o.t=f.value;save(dayId(cur));anteprima(el)});
  const q=el.querySelector('.q'),res=el.querySelector('.res'),pick=el.querySelector('.pick'),g=el.querySelector('.g');let sel=null;
  const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  q.addEventListener('input',()=>{const w=norm(q.value).split(/\s+/).filter(Boolean);if(!w.length){res.innerHTML='';return}
    const ALL=allFoods();const hit=ALL.map((f,i)=>[f,i]).filter(([f])=>w.every(x=>norm(f[0]).includes(x))).slice(0,6);
    res.innerHTML=hit.length?hit.map(([f,i])=>`<button type="button" data-i="${i}">${esc(f[0])} <small>${f[1]} kcal · ${f[2]} g prot /100 g</small></button>`).join(''):'<p class="aimsg">Non c\'è. Scrivilo sopra, premi Calcola e ti chiedo le kcal.</p>'});
  res.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sel=allFoods()[+b.dataset.i];res.innerHTML='';q.value='';pick.hidden=false;pick.querySelector('b').textContent=sel[0];g.value=sel[3];g.focus();g.select()});
  const addSel=()=>{const gr=num(g.value);if(!sel||!gr)return;addItems(m,[{n:sel[0],g:gr,k:Math.round(sel[1]*gr/100),p:Math.round(sel[2]*gr/10)/10}]);pick.hidden=true;sel=null};
  pick.querySelector('.ok').addEventListener('click',addSel);g.addEventListener('keydown',e=>{if(e.key==='Enter')addSel()});
  pick.querySelector('.no').addEventListener('click',()=>{pick.hidden=true;sel=null});
  el.querySelector('.items').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=day(cur);const o=d.meals[m]=Object.assign({},d.meals[m]);o.items=(o.items||[]).filter((_,i)=>i!==+b.dataset.i);save(dayId(cur));renderDay()});
  el.querySelector('.ai').addEventListener('click',()=>estimate(m,el));
  const fb=el.querySelector('.favs');
  el.querySelector('.fv').addEventListener('click',()=>{fb.hidden=!fb.hidden;renderFavs(fb)});
  el.querySelector('.fs').addEventListener('click',e=>{const o=(docs[dayId(cur)]||{meals:{}}).meals[m]||{};if(!(o.items&&o.items.length)){el.querySelector('.aimsg').textContent='Prima aggiungi gli alimenti, poi salvalo come preferito.';return}
    const its=o.items.map(i=>({n:i.n.replace(' (stima)',''),g:i.g,k:i.k,p:i.p}));const name=((o.t||'').trim().split('\n')[0]||its.map(i=>i.n).slice(0,2).join(' + ')).slice(0,40);
    const f=Object.assign({list:[]},docs.favs);f.list=f.list.filter(x=>x.n!==name).concat([{n:name,items:its}]).slice(-40);docs.favs=f;save('favs');el.querySelector('.aimsg').textContent='Salvato nei preferiti: '+name;renderFavs(fb)});
  fb.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const list=(docs.favs||{}).list||[];const i=+b.dataset.i;
    if(b.classList.contains('fx')){if(b.dataset.sure){const f=Object.assign({},docs.favs);f.list=list.filter((_,j)=>j!==i);docs.favs=f;save('favs');renderFavs(fb)}else{b.dataset.sure=1;b.textContent='Elimina?'}return}
    const f=list[i];if(f){addItems(m,f.items.map(x=>Object.assign({},x)));fb.hidden=true}});
  const strip=el.querySelector('.strip');
  strip.addEventListener('change',async e=>{if(e.target.type!=='file')return;const files=[...e.target.files];e.target.value='';const d0=cur;
    for(const f of files){const id=await upload(f);if(!id)continue;const d=day(d0);const o=d.meals[m]=Object.assign({},d.meals[m]);o.imgs=pics(o).concat(id);delete o.img;save(dayId(d0));if(d0===cur)renderDay()}});
  strip.addEventListener('click',e=>{const x=e.target.closest('.x');if(x){e.preventDefault();e.stopPropagation();const d=day(cur);const o=d.meals[m]=Object.assign({},d.meals[m]);o.imgs=pics(o).filter((_,i)=>i!==+x.dataset.i);delete o.img;save(dayId(cur));renderDay();return}
    const im=e.target.closest('img');if(im){e.preventDefault();openV(im.src)}});
}
$('supall').addEventListener('click',()=>{const d=day(cur),on=!SUPS.every(([k])=>(d.sup||{})[k]);d.sup=Object.fromEntries(SUPS.map(([k])=>[k,on]));save(dayId(cur));renderDay()});
for(const id of['rk','rm','st','cr','hg','crj'])$('f-'+id).addEventListener('input',e=>{const d=day(cur);d[id]=num(e.target.value);save(dayId(cur));moveInfo();renderMove()});
function moveInfo(){const d=eff(cur)||{},rk=runK(d);
  $('rinfo').textContent=rk?`≈ ${fmt(rk)} kcal bruciate · +${fmt(Math.round(rk/2))} kcal aggiunte all'obiettivo (solo metà, le stime esagerano)`+(d.rm&&d.rk?` · passo ${Math.floor(d.rm/d.rk)}:${pad(Math.round(d.rm/d.rk%1*60))} min/km`:''):'Hai corso? Scrivi km e minuti: metà delle kcal va nel tuo obiettivo.';
  const crs=['La corda al posto della corsa è roba da falliti. Hai avuto paura del freddo, del buio e di stare da solo con la tua testa.','Corda in casa, al calduccio. Il freddo fuori non ti ha fatto niente: sei tu che hai paura di lui.','Saltelli in salotto perché fuori è buio. I falliti fanno così. Domani esci e corri.',"La corda è la corsa dei codardi. Fuori c'era la strada, tu hai scelto il tappeto."];
  $('crinfo').hidden=!!d.crS||!(d.cr||d.crj);if(d.cr)$('crinfo').textContent=crs[pd(cur).getDate()%crs.length];
  const st=walk(d),jp=jumps(d);$('stbar').style.width=Math.min(100,st/10000*100)+'%';
  $('stinfo').textContent=d.st?`Camminati ${fmt(st)} di 10.000`+(jp?` · totale band ${fmt(d.st)}, meno ${fmt(jp)} salti di corda${d.crj==null?' (stima: scrivi i salti nella Corda)':''}`:'')+(st<8000?' · Sotto gli 8.000: muoviti.':''):'Scrivi il totale della band: i salti della corda li tolgo io.';
  const tr=isTr(cur);$('calinfo').hidden=!tr;$('calinfo').textContent='Calisthenics oggi: circa 400-600 kcal tra mattina e sera, già comprese nelle '+fmt(prof().kon)+' kcal. Non sommarle.';
  totals()}
$('hate').addEventListener('input',e=>{const d=day(cur);d.hate=e.target.value;save(dayId(cur));hateInfo();renderMove()});
function hateInfo(){const v=((docs[dayId(cur)]||{}).hate||'').trim();$('hatei').textContent=v?'Segnato. Domani rifallo.':'Vuoto = giorno perso. Non conta nella serie.';$('hatei').style.color=v?'var(--ok)':'var(--acc)'}
let t40=null;$('b40').onclick=()=>{let end=Date.now()+15*60e3;$('m40').classList.add('on');$('m40t').textContent='Sei al 40%. Il resto è nella testa.';clearInterval(t40);
  const tick=()=>{const l=Math.max(0,end-Date.now());$('m40c').textContent=Math.floor(l/60000)+':'+pad(Math.floor(l/1000)%60);if(!l){clearInterval(t40);$('m40t').textContent='15 minuti. Hai resistito.';$('m40s').textContent='Se hai ancora fame davvero, mangia dal piano: proteine e verdura. Non dalla dispensa.'}};
  $('m40s').textContent="Bevi un bicchiere d'acqua. Aspetta 15 minuti. Il cervello ti sta mentendo per farti ingrassare.";tick();t40=setInterval(tick,1000)};
$('m40x').onclick=()=>{$('m40').classList.remove('on');clearInterval(t40)};
const mirD=()=>Object.assign({v:['','',''],o:['','','']},docs.mirror||{});
function renderMir(){const m=mirD();for(const i of document.querySelectorAll('[data-mv]'))if(document.activeElement!==i)i.value=m.v[+i.dataset.mv]||'';for(const i of document.querySelectorAll('[data-mo]'))if(document.activeElement!==i)i.value=m.o[+i.dataset.mo]||''}
document.querySelector('.mir').addEventListener('input',e=>{const i=e.target;const m=mirD();m.v=m.v.slice();m.o=m.o.slice();if(i.dataset.mv)m.v[+i.dataset.mv]=i.value;if(i.dataset.mo)m.o[+i.dataset.mo]=i.value;docs.mirror=m;save('mirror');$('mirs').textContent='Salvato ✓'});
function showMirror(){const m=mirD(),v=m.v.filter(x=>x.trim()),o=m.o.filter(x=>x.trim());if(!v.length&&!o.length)return nextPop();
  $('mirl').innerHTML=(v.length?'<b>Le tue verità scomode</b>'+v.map(x=>`<div>${esc(x)}</div>`).join(''):'')+(o.length?'<b>Quello che hai detto di volere</b>'+o.map(x=>`<div>${esc(x)}</div>`).join(''):'');$('mir').classList.add('on')}
$('mirx').onclick=()=>{$('mir').classList.remove('on');nextPop()};
$('wday').addEventListener('input',e=>{const d=day(cur);d.w=num(e.target.value);save(dayId(cur));renderMove()});
$('wok').onclick=()=>{const d=day(cur);d.w=num($('wday').value);save(dayId(cur));$('wday').blur();renderMove();status(d.w!=null?'Peso segnato':'Scrivi il peso')};
$('wday').addEventListener('keydown',e=>{if(e.key==='Enter')$('wok').click()});
$('tron').onclick=()=>{const d=day(cur);d.tr=true;save(dayId(cur));renderDay()};
$('troff').onclick=()=>{if(allenato(cur)){status('Hai le serie segnate: conta come allenamento');return}const d=day(cur);d.tr=false;save(dayId(cur));renderDay()};
$('prev').onclick=()=>{const d=pd(cur);d.setDate(d.getDate()-1);cur=ds(d);renderDay(true)};
$('next').onclick=()=>{const d=pd(cur);d.setDate(d.getDate()+1);cur=ds(d);renderDay(true)};

const fileById={};
const pics=o=>o.imgs?o.imgs.slice():o.img?[o.img]:[];
const mt=o=>{let k=0,p=0;if(o.items&&o.items.length){for(const i of o.items){k+=i.k||0;p+=i.p||0}}else{k=o.k||0;p=o.p||0}return[k,p]};
function allFoods(){return(((docs.foods||{}).list)||[]).concat(FOODS,Conto.PIATTI)}
function renderFavs(fb){if(fb.hidden)return;const list=(docs.favs||{}).list||[];fb.innerHTML=list.length?list.map((f,i)=>{const k=f.items.reduce((a,x)=>a+(x.k||0),0);return`<button type="button" data-i="${i}">${esc(f.n)} <small class="note">${esc(fmt(k))} kcal</small></button><button type="button" class="fx" data-i="${i}" aria-label="Elimina preferito">×</button>`}).join(''):'<p class="note">Nessun preferito. Componi un pasto e premi "Salva come preferito".</p>'}
function learn(arr){const f=Object.assign({list:[]},docs.foods);const have=new Set(allFoods().map(x=>x[0].toLowerCase()));let add=0;
  for(const x of arr){const n=x.n.replace(' (stima)','').trim();if(!x.g||x.g<5||have.has(n.toLowerCase()))continue;f.list=[[n,Math.round(x.k/x.g*100),Math.round(x.p/x.g*1000)/10,Math.round(x.g)]].concat(f.list);have.add(n.toLowerCase());add++}
  if(add){f.list=f.list.slice(0,400);docs.foods=f;save('foods')}}
function addItems(m,arr,date=cur){const d=day(date);const o=d.meals[m]=Object.assign({},d.meals[m]);o.items=(o.items||[]).concat(arr);delete o.k;delete o.p;save(dayId(date));renderDay()}
const conta=t=>Conto.leggi(t,allFoods(),(docs.foods||{}).list||[]);
function anteprima(el){const t=el.querySelector('[data-f=t]').value,x=el.querySelector('.pre');if(!t.trim()){x.textContent='';return}
  const r=conta(t),[k,p]=sum(r.items);x.textContent=[r.items.length&&'Circa '+fmt(k)+' kcal e '+fmt(p)+' g di proteine',r.no.length&&'non conosco: '+r.no.join(', ')].filter(Boolean).join(' · ')}
// Le voci ricavate dal testo portano c:1. Ricalcolando si sostituiscono, quelle aggiunte a mano restano.
function calcola(m,o){const r=conta(o.t||'');if(r.items.length||(o.items||[]).some(x=>x.c)){o.items=(o.items||[]).filter(x=>!x.c).concat(r.items);delete o.k;delete o.p;o.tc=o.t}return r}
function estimate(m,el){
  const d=day(cur),o=d.meals[m]=Object.assign({},d.meals[m]),msg=el.querySelector('.aimsg');
  if(!(o.t||'').trim()){msg.textContent=pics(o).length?'Dalla foto non so ricavarlo: scrivi sopra cosa c\'era nel piatto, anche a spanne.':'Scrivi cosa hai mangiato, poi premi Calcola.';return}
  const r=calcola(m,o);save(dayId(cur));renderDay();
  msg.innerHTML=(r.items.length?'<p>'+(r.items.some(x=>x.n.endsWith('(stima)'))?'Dove dice "stima" ho messo una porzione media: scrivi i grammi e ricalcola. ':'')+'L\'olio lo conto solo se lo scrivi.</p>':'')+
    r.no.map(n=>`<form class="ign" data-n="${esc(n)}"><b>${esc(n)}: quante kcal ha?</b><div class="ignr"><label>Grammi<input name="g" inputmode="decimal" value="100"></label><label>Kcal per 100 g<input name="k" inputmode="decimal"></label><label>Prot. per 100 g<input name="p" inputmode="decimal"></label></div><button class="sec">Aggiungi e ricordalo</button></form>`).join('')}
document.addEventListener('submit',e=>{const f=e.target.closest('.ign');if(!f)return;e.preventDefault();const g=num(f.elements.g.value),k=num(f.elements.k.value),p=num(f.elements.p.value)||0,n=f.dataset.n[0].toUpperCase()+f.dataset.n.slice(1);
  if(!g||k==null||k<0||k>900||p>100){status('Servono grammi e kcal per 100 g');return}
  const x=Object.assign({list:[]},docs.foods);x.list=[[n,Math.round(k),p,Math.round(g)]].concat(x.list.filter(q=>q[0]!==n)).slice(0,400);docs.foods=x;save('foods');addItems(openM,[{n,g,k:Math.round(k*g/100),p:Math.round(p*g/10)/10,c:1}]);const el=f.closest('.meal');f.remove();anteprima(el);status('Aggiunto: la prossima volta lo riconosco')});
// Chi scrive e chiude senza premere Calcola trova comunque le kcal.
function daSolo(){if(!openM)return;const o=(docs[dayId(cur)]||{meals:{}}).meals[openM];if(!o||!(o.t||'').trim())return;if(o.tc===o.t||(o.items?!o.items.some(x=>x.c):o.k!=null))return;const d=day(cur),n=d.meals[openM]=Object.assign({},o);if(calcola(openM,n).items.length)save(dayId(cur));else d.meals[openM]=o}
const mealDone=o=>!!(o&&(mt(o)[0]||(o.t||'').trim()||pics(o).length));
let openM=null;
function renderTiles(){const d=docs[dayId(cur)]||{meals:{}},h=new Date().getHours(),isT=cur===today();const due={colazione:10,pranzo:15,spuntini:19,cena:22};
  $('tiles').innerHTML=MEALS.map(([m,n])=>{const o=(d.meals||{})[m]||{},ok=mealDone(o),[k,p]=mt(o),late=!ok&&m!=='spuntini'&&(cur<today()||(isT&&h>=due[m]));
    return`<button type="button" class="tile ${ok?'done':late?'miss':''}" data-m="${m}"><span class="pl">${ok?'✓':'+'}</span><b>${n}</b><small>${ok?(k?esc(fmt(k))+' kcal · '+esc(fmt(p))+' g P':'segnato'):late?'Non segnato. Muoviti.':m==='spuntini'?'Facoltativo':'Da fare'}</small></button>`}).join('')}
/* Pasti veloci: rimette un pasto gia segnato in un altro giorno. Le foto non si copiano. */
const firma=a=>a.map(x=>x.n.replace(' (stima)','').toLowerCase()).sort().join('|');
function recenti(m,id){const R=[],vis=new Set(),gg=Object.keys(docs).filter(k=>k.startsWith('d-')&&k<dayId(id)).sort().reverse(),altro={pranzo:'cena',cena:'pranzo'}[m];
  for(const sl of altro?[m,altro]:[m])for(const k of gg){const its=((docs[k].meals||{})[sl]||{}).items;if(!its||!its.length)continue;const f=firma(its);if(vis.has(f))continue;vis.add(f);R.push({m:sl,id:k.slice(2),its});if(R.length>=4)return R}
  return R}
const nomeG=(id,rif)=>{const n=Math.round((pd(rif)-pd(id))/864e5),d=pd(id);return n===1?(rif===today()?'ieri':'il giorno prima'):n<7?d.toLocaleDateString('it-IT',{weekday:'long'}):'il '+d.toLocaleDateString('it-IT',{day:'numeric',month:'short'})};
const ultimo=(m,id)=>recenti(m,id).find(r=>r.m===m&&(pd(id)-pd(r.id))/864e5<15);
let anT=null;function annullabile(t,f){const b=$('an');$('ant').textContent=t;b.classList.add('on');clearTimeout(anT);const via=()=>b.classList.remove('on');anT=setTimeout(via,7000);$('anb').onclick=()=>{via();f()}}
function rimetti(m,its,id){const nome=MEALS.find(x=>x[0]===m)[1],prima=JSON.stringify((day(id).meals||{})[m]??null),copia=its.map(x=>Object.assign({},x));addItems(m,copia,id);
  annullabile('Segnato: '+nome.toLowerCase()+', '+fmt(sum(copia)[0])+' kcal',()=>{const d=day(id),v=JSON.parse(prima);if(v)d.meals[m]=v;else delete d.meals[m];save(dayId(id));renderDay();if(openM)renderVel(openM)})}
let velC=[];function renderVel(m){const el=document.querySelector(`#meals .meal[data-m="${m}"] .vel`);velC=[];const R=recenti(m,cur),vis=new Set(R.map(r=>firma(r.its)));
  const v=(t,its)=>{velC.push(its);const[k,p]=sum(its);return`<button type="button" class="dpo vlo" data-v="${velC.length-1}"><span><b>${esc(t)}</b><small class="vli">${esc(its.map(x=>x.n.replace(' (stima)','').split(' (')[0]).join(', '))}</small><small class="dpk">${fmt(k)} kcal · ${fmt(p)} g P</small></span><span class="dpa">+</span></button>`};
  const F=((docs.favs||{}).list||[]).slice().reverse().filter(f=>f.items&&f.items.length&&!vis.has(firma(f.items))).slice(0,3);
  el.innerHTML=R.map(r=>v((r.m===m?'Come ':MEALS.find(x=>x[0]===r.m)[1]+' di ')+nomeG(r.id,cur).replace(/^il giorno prima$/,r.m===m?'il giorno prima':'un giorno prima'),r.its)).join('')+F.map(f=>v(f.n,f.items)).join('');el.closest('.blk').hidden=!velC.length}
document.addEventListener('click',e=>{const b=e.target.closest('.vlo');if(b&&openM)rimetti(openM,velC[+b.dataset.v],cur)});
function openMeal(m){openM=m;{const el=document.querySelector(`#meals .meal[data-m="${m}"]`);el.querySelector('.aimsg').textContent='';const o=(docs[dayId(cur)]||{meals:{}}).meals[m]||{};o.t&&o.t!==o.tc?anteprima(el):el.querySelector('.pre').textContent=''}$('mmt').textContent=MEALS.find(x=>x[0]===m)[1];for(const el of document.querySelectorAll('#meals .meal'))el.hidden=el.dataset.m!==m;
  renderDP(m);renderVel(m);const i=MEALS.findIndex(x=>x[0]===m);$('mmn').textContent=i<MEALS.length-1?MEALS[i+1][1]+' →':'Chiudi';$('mm').classList.add('on')}
let dpCache=[];
function renderDP(m){const el=document.querySelector(`#meals .meal[data-m="${m}"]`),box=el.querySelector('.dpl');let ms;try{ms=planMeals(pd(cur).getDay(),isTr(cur)).filter(x=>x[0]===m)}catch(e){ms=[]}
  dpCache=[];const h=ms.map(([,title,note,its])=>{if(!its)return`<p class="note">${esc(note)}</p>`;const opts=Array.isArray(its[0])?its:[its];
    return opts.map((o,oi)=>{dpCache.push(o);const[k,p]=sum(o);return`<button type="button" class="dpo" data-i="${dpCache.length-1}"><span><b>${esc(title)} ${oi+1}</b><small>${esc(o.map(x=>x.n.split(' (')[0]+' '+fmt(x.g)+' g').join(', '))}</small><small class="dpk">${fmt(k)} kcal · ${fmt(p)} g P</small></span><span class="dpa">+</span></button>`}).join('')}).join('');
  box.innerHTML=h||'<p class="note">Niente dal piano per questo pasto.</p>';el.querySelector('.dpb').hidden=!h}
document.addEventListener('click',e=>{const b=e.target.closest('.dpo');if(!b||!openM||b.classList.contains('vlo'))return;addItems(openM,dpCache[+b.dataset.i].map(x=>Object.assign({},x)),cur);status('Aggiunto. Ora mangialo, non guardarlo.')});
const MSK={hate:'La cosa scomoda',run:'Corsa',rope:'Corda',step:'Passi'};
function openSheet(k){$('mst').textContent=MSK[k];for(const el of document.querySelectorAll('#msb [data-k]'))el.hidden=el.dataset.k!==k;$('ms').classList.add('on')}
for(const id of['th','trun','tcr','tstep'])$(id).addEventListener('click',e=>openSheet(e.currentTarget.dataset.k));
$('msx').onclick=$('msok').onclick=()=>{flushSaves();$('ms').classList.remove('on');renderDay();afterEdit()};
const amOk=a=>a===true||a==='A'||a==='B'||a==='T';
const AMN={A:'Allenamento A · gambe',B:'Allenamento B · corda e stretching',T:'Trasferta · senza sbarra né pesi'};
function amList(k,date){const thu=pd(date).getDay()===4,P=['Polsi',"5'"],H=['Handstand','5 cadute volute, petto al muro 3 × 30-45 s, 8-10 stacchi liberi'];
  if(k==='A')return thu?[P,H,['Squat con manubrio al petto','4 × 8-12'],['Affondi indietro','3 × 8-10 per gamba'],['Stacco rumeno a una gamba','3 × 8-10 per gamba'],['Polpacci','3 × 12-15'],['Corda',"5-10'"],['Ponte 100','a metà carico']]
    :[P,H,['Squat bulgaro','4 × 6-10 per gamba'],['Stacco rumeno','3 × 8-10'],['Polpacci','4 × 10-15'],['Corda',"5-10'"],['Ponte 100','a metà carico']];
  if(k==='B')return[P,H,['Corda',"15-20'"],['Ponte 100','carico pieno'],['Stretching flessori e quadricipiti','affondo 2 × 45 s, quadricipite al muro 60 s per lato'],['Stretching schiena','rullo 1-2\', in ginocchio 2 × 30 s, rotazioni 8 per lato'],['Stretching gambe','gambe tese, unite e divaricate 2 × 45 s'],['Spalle e polsi','2 × 30-45 s']];
  return[P,['Handstand al muro','petto al muro 3 × 30-45 s, oppure pike hold'],['Squat bulgaro su una sedia','4 × 10-15 per gamba'],['Stacco rumeno a una gamba, senza peso','3 × 12 per gamba, lento'],['Ponte glutei a una gamba','3 × 15 per gamba'],['Pike push-up','3 × 8-12'],['Corda o corsa sul posto',"10'"],['Stretching',"10'"]]}
let amK=null;
function openAM(k){$('ds').classList.remove('on');amK=k;const d=day(cur);if(d.am!==k){d.am=k;d.amc=[];save(dayId(cur))}renderAMSheet();openSheet('am');$('mst').textContent=AMN[k];renderMove()}
function renderAMSheet(){const d=docs[dayId(cur)]||{},L=amList(amK,cur),c=d.amc||[];
  $('amsub').textContent='Spunta quello che hai fatto davvero.'+(amK==='T'?' Niente sbarra, parallele o pesi: solo corpo libero, una sedia e un muro.':'');
  $('amcl').innerHTML=L.map(([n,x],i)=>`<label class="${c.includes(n)?'on':''}"><input type="checkbox" data-n="${esc(n)}" ${c.includes(n)?'checked':''}><span>${esc(n)}<small>${esc(x)}</small></span></label>`).join('');
  if(document.activeElement!==$('amnote'))$('amnote').value=d.amnote||''}
$('amcl').addEventListener('change',e=>{const n=e.target.dataset.n;if(!n)return;const d=day(cur),c=new Set(d.amc||[]);e.target.checked?c.add(n):c.delete(n);d.amc=[...c];save(dayId(cur));renderAMSheet();renderMove()});
$('amnote').addEventListener('input',e=>{const d=day(cur);d.amnote=e.target.value;save(dayId(cur))});
$('amclr').onclick=()=>{const d=day(cur);d.am=null;d.amc=[];save(dayId(cur));$('ms').classList.remove('on');renderDay()};
$('hgok').onclick=()=>{$('f-hg').blur();const d=docs[dayId(cur)]||{};status(d.hg?'Appeso segnato':'Scrivi i secondi')};
$('hgx').onchange=e=>{const d=day(cur);d.hgx=e.target.checked;save(dayId(cur));renderMove()};
const setAM=(v,date=cur)=>{const d=day(date);d.am=d.am===v?null:v;save(dayId(date));renderMove()};
$('amA').onclick=()=>openAM('A');$('amB').onclick=()=>openAM('B');$('amT').onclick=()=>openAM('T');$('amn').onclick=()=>setAM(false);
$('mvn').onclick=()=>{const d=day(cur);d.mvx=!d.mvx;save(dayId(cur));renderMove()};
function renderAM(){const wd=pd(cur).getDay(),we=wd===0||wd===6;$('amsec').hidden=we;if(we)return;const d=eff(cur)||{},am=d.am,late=cur<today()||(cur===today()&&new Date().getHours()>=12);
  $('amA').setAttribute('aria-pressed',am==='A'||am===true);$('amB').setAttribute('aria-pressed',am==='B');$('amT').setAttribute('aria-pressed',am==='T');$('amn').setAttribute('aria-pressed',am===false);$('amt').classList.toggle('done',amOk(am));
  const mp=mattino(cur),mano=['A','B',true].includes((docs[dayId(cur)]||{}).am);$('amS').hidden=!mp;if(mp){$('amS').textContent=(mp.n?'Riprendi: ':'Apri: ')+mp.s.nome;$('amS').onclick=()=>apriSbarra(mp.s.id,cur)}$('amA').hidden=$('amB').hidden=!!mp&&!mano;
  $('amv').textContent=amOk(am)||d.sb?amTxt(d,cur):am===false?'Saltato. Hai scelto il cuscino, culo molle. Domani alle 7 niente trattative.':late?'Sono le 12 e non ti sei ancora allenato. Culo molle. Handstand e gambe, adesso.':'Cosa hai fatto stamattina? Scegli.';
  $('amv').style.color=amOk(am)||d.sb?'':(am===false||late)?'var(--acc)':''}
function renderMove(){renderAM();const d=eff(cur)||{},h=(d.hate||'').trim(),rk=runK(d),st=walk(d);
  $('th').classList.toggle('done',!!h);$('th').querySelector('.pl').textContent=h?'✓':'+';$('thv').textContent=h?h.slice(0,60):'Vuoto = giorno perso.';
  $('trun').classList.toggle('done',!!d.rk);$('trun').querySelector('.pl').textContent=d.rk?'✓':'+';$('trv').textContent=d.rk?fmt(d.rk,1)+' km · '+fmt(rk)+' kcal':'Niente corsa';$('trb').style.width=Math.min(100,(d.rk||0)/5*100)+'%';
  $('tstep').classList.toggle('done',st>=8000);$('tstep').querySelector('.pl').textContent=st>=8000?'✓':'+';$('tsv').innerHTML=d.st?(jumps(d)?`Camminati ${esc(fmt(st))}<br>Totale ${esc(fmt(d.st))}`:esc(fmt(st))+' / 10.000'):'Da scrivere';$('tsb').style.width=Math.min(100,st/100)+'%';
  $('tcr').classList.toggle('done',!!d.cr);$('tcr').querySelector('.pl').textContent=d.cr?'✓':'+';$('tcv').textContent=d.cr||d.crj?(d.cr?fmt(d.cr)+' min':'')+(d.crj?(d.cr?' · ':'')+fmt(d.crj)+' salti':''):'Niente corda';$('tcv').style.color=d.cr&&!d.rk?'var(--acc)':'';$('tcb').style.width=Math.min(100,(d.cr||0)/20*100)+'%';
  {const hg=d.hg||0,pv=docs[dayId(ds(new Date(pd(cur).getTime()-864e5)))]||{};$('hgt').classList.toggle('done',!!hg);$('hgx').checked=!!d.hgx;$('hgok').classList.toggle('on',!!hg);$('hgok').textContent=hg?'✓':'Ok';
  $('hgv').textContent=d.hgx?(hg?fmt(hg)+' s di presa con lo zaino (o bottiglie piene), al posto della sbarra.':'Trasferta: zaino carico in mano, 3 × 45-60 s. O trova un parco con una sbarra.'):hg?fmt(hg)+' s'+(pv.hg?(hg>pv.hg?' · ieri '+fmt(pv.hg)+' s. Meglio.':' · ieri '+fmt(pv.hg)+' s. Non stai migliorando.'):''):'Tutti i giorni. Tendini forti, presa forte. Scrivi i secondi totali.';
  $('hgv').style.color=hg&&pv.hg&&hg<=pv.hg&&!d.hgx?'var(--acc)':''}
  $('mvn').setAttribute('aria-pressed',!!d.mvx);$('mvv').hidden=!d.mvx;$('mvv').textContent='Saltato. Né un passo, né un salto, né un metro di corsa. Hai deciso tu di restare fermo come un sacco.';
  $('wok').classList.toggle('on',d.w!=null);$('wok').textContent=d.w!=null?'✓':'Ok';
  $('supall').querySelector('b').textContent=SUPS.every(([k])=>(d.sup||{})[k])?'Presi tutti ✓':'Ok, presi tutti';if(typeof renderRows==='function'&&$('rows'))renderRows()}
const jarD=()=>((docs.jar||{}).list||[]);
function renderJar(){const h=jarD().map((x,i)=>`<div><span>${esc(x.t)}<br><small>${esc(pd(x.d).toLocaleDateString('it-IT',{day:'numeric',month:'short',year:'numeric'}))}</small></span><button type="button" data-i="${i}" aria-label="Togli">×</button></div>`).reverse().join('')||'<p class="note">Vuoto. Vai a conquistarti qualcosa da metterci.</p>';$('jarl').innerHTML=h;$('jarl2').innerHTML=h.replace(/<button[^>]*>×<\/button>/g,'')}
$('jaradd').onclick=()=>{const t=$('jarin').value.trim();if(!t)return;docs.jar={list:jarD().concat([{d:today(),t:t.slice(0,140)}])};save('jar');$('jarin').value='';renderJar()};
$('jarin').addEventListener('keydown',e=>{if(e.key==='Enter')$('jaradd').onclick()});
$('jarl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(!b.dataset.sure){b.dataset.sure=1;b.textContent='?';return}docs.jar={list:jarD().filter((_,i)=>i!==+b.dataset.i)};save('jar');renderJar()});
$('m40j').onclick=()=>{renderJar();$('jarm').classList.add('on')};
$('jarx').onclick=$('jarok').onclick=()=>$('jarm').classList.remove('on');
let lockY=0;const lockObs=new MutationObserver(()=>{const any=!!document.querySelector('.mod.on')||$('viewer').style.display==='grid';const b=document.body;
  if(any&&!b.classList.contains('lock')){lockY=scrollY;b.style.top=-lockY+'px';b.classList.add('lock')}else if(!any&&b.classList.contains('lock')){b.classList.remove('lock');b.style.top='';scrollTo(0,lockY)}});
for(const m of document.querySelectorAll('.mod,#viewer'))lockObs.observe(m,{attributes:true,attributeFilter:['class','style']});
$('qph').addEventListener('click',()=>{$('qclose').onclick();location.hash='#progressi';setTimeout(()=>openForm(null),50)});
$('tiles').addEventListener('click',e=>{const b=e.target.closest('.tile');if(b)openMeal(b.dataset.m)});
$('mmx').onclick=()=>{daSolo();flushSaves();$('mm').classList.remove('on');openM=null;renderDay();afterEdit()};
$('mmok').onclick=()=>{daSolo();const done=mealDone((day(cur).meals||{})[openM]);$('mmx').onclick();status(done?'Pasto segnato':'Vuoto: non hai segnato niente')};
$('mmn').onclick=()=>{daSolo();const i=MEALS.findIndex(x=>x[0]===openM);if(i<MEALS.length-1)openMeal(MEALS[i+1][0]);else $('mmx').onclick();renderDay()};
function setv(el,v,force){if(force||document.activeElement!==el)el.value=v==null?'':String(v).replace('.',el.inputMode==='decimal'?',':'.')}
function totals(){
  const d=docs[dayId(cur)]||{meals:{}},p=prof();let k=0,pr=0;
  for(const[m]of MEALS){const[a,b]=mt((d.meals||{})[m]||{});k+=a;pr+=b}
  pr=Math.round(pr);$('kc').textContent=fmt(k);const T=target(cur);$('kct').textContent='/ '+fmt(T)+' kcal';
  $('kbar').style.width=Math.min(100,k/T*100)+'%';
  const left=T-k;$('kleft').textContent=left>=0?'Ne restano '+fmt(left):'Sopra di '+fmt(-left);
  $('pt').textContent='Proteine '+fmt(pr)+' / '+fmt(p.prot)+' g';$('pbar').style.width=Math.min(100,pr/p.prot*100)+'%';
  renderCoach();
}
function streak(){let n=0;const d=pd(today());const ok=x=>x&&['colazione','pranzo','cena'].every(m=>{const o=(x.meals||{})[m]||{};return o.k||o.t||o.img||(o.imgs&&o.imgs.length)||(o.items&&o.items.length)})&&(x.hate||'').trim();if(!ok(docs[dayId(ds(d))]))d.setDate(d.getDate()-1);while(ok(docs[dayId(ds(d))])){n++;d.setDate(d.getDate()-1)}return n}
const TIPS=['Pesa la pasta e il riso da crudi. A occhio sbagli sempre per eccesso.','Prepara il pollo per due giorni insieme: domani non avrai scuse.','Bevi un bicchiere d\'acqua prima di ogni pasto. Mangi meno senza accorgertene.','Metti il telefono in un\'altra stanza la sera. Dormi di più, hai meno fame domani.','Fai la spesa a stomaco pieno e con la lista. Quello che non compri non lo mangi.','Proteine a colazione: 30 g ti tengono sazio fino a pranzo.','Verdura prima di tutto il resto nel piatto: riempie e costa poche kcal.','Pesati sempre alla stessa ora, dopo il bagno, a digiuno. Guarda la media, non il giorno.','Lascia le scarpe da corsa vicino alla porta. Una scusa in meno.','Se hai fame alle 22 lavati i denti. Fine della discussione.','Olio con il cucchiaio, mai a filo. Un giro di troppo sono 100 kcal.','Cammina 10 minuti dopo pranzo. Passi gratis e digestione migliore.','Dormi almeno 7 ore. Con poco sonno la fame raddoppia e la forza cala.','Tieni pronta una scatoletta di tonno e una mela: lo spuntino di emergenza.','Mastica lento: il senso di sazietà arriva dopo 20 minuti.','Un giorno storto non rovina niente. Due di fila diventano un\'abitudine.','Prepara la colazione la sera prima. Al mattino zero decisioni.','Allenati prima di guardare il telefono. Le notifiche possono aspettare.','Il weekend non è una pausa dalla dieta. Sono due giorni su sette.','Scrivi il pasto subito dopo averlo mangiato. Dopo te lo dimentichi.','Alcol: 7 kcal al grammo e zero proteine. Se bevi, scrivilo.','Le salse contano. Maionese e ketchup non sono "niente".','Handstand: meglio 5 minuti tutti i giorni che 30 una volta a settimana.','Gambe: scendi piano, 3 secondi in discesa. Senza fretta brucia di più.','Riscalda polsi e spalle ogni volta. Un infortunio ti ferma per mesi.','Creatina tutti i giorni, anche a riposo. Funziona solo se costante.','Fame nervosa? Esci a camminare 15 minuti e poi decidi.','Frutta intera, mai succhi. Il succo è zucchero senza sazietà.','Se mangi fuori scegli carne o pesce alla griglia e verdura. Il resto è un regalo al ristorante.','Ogni settimana guarda il resoconto in Progressi. I numeri non mentono.'];
function renderQuote(){const t=pd(cur),doy=Math.floor((t-new Date(t.getFullYear(),0,1))/864e5);$('qtxt').textContent=Q[doy%Q.length];$('qtip').textContent=TIPS[(doy*7)%TIPS.length];$('qday').textContent='Ordine del giorno · '+t.toLocaleDateString('it-IT',{day:'numeric',month:'long'});const n=streak();$('streak').textContent=n?n+(n===1?' giorno':' giorni')+' di fila senza scuse. Spezzala e ricominci da zero.':'Zero giorni di fila. Zero. Oggi colazione, pranzo e cena nel diario o sei solo chiacchiere.'}
function openDS(p,t){$('dst').textContent=t;for(const el of document.querySelectorAll('#dsb [data-p]'))el.hidden=el.dataset.p!==p;$('ds').classList.add('on')}
$('rlopen').onclick=()=>$('rlm').classList.add('on');$('rlx').onclick=$('rlok').onclick=()=>$('rlm').classList.remove('on');$('rlplan').onclick=()=>{$('rlm').classList.remove('on');location.hash='#piano'};
$('dsx').onclick=$('dsok').onclick=()=>{flushSaves();$('ds').classList.remove('on');renderDay();afterEdit()};
function renderRows(){const d=eff(cur)||{meals:{}},wd=pd(cur).getDay(),wk=wd>=1&&wd<=5,t=today(),isT=cur===t,past=cur<t,h=new Date().getHours(),R=[];
  const row=(k,st,title,sub)=>R.push(`<button type="button" class="rw ${st}" data-r="${k}"><i>${st==='ok'?'✓':st==='miss'?'!':''}</i><span><b>${esc(title)}</b><small>${esc(sub)}</small></span><em>›</em></button>`);
  const hd=x=>R.push(`<div class="rh">${x}</div>`);
  hd('Allenamento');
  if(wk){const am=d.am,mp=mattino(cur);row('am',amOk(am)?'ok':d.sb?'':(am===false||past||(isT&&h>=12))?'miss':'','Mattino',amOk(am)||d.sb?amTxt(d,cur):am===false?'Saltato. Culo molle.':(past||(isT&&h>=12))?'Niente. Rammollito.':mp?mp.s.nome:'A, B o trasferta')}
  for(const q of sere(cur)){if(past&&!q.n&&cur<inizioS())continue;const pk=prof(),su=pk.kon-pk.kcal;row('sb:'+q.s.id,q.ok?'ok':past?'miss':'','Sera: '+q.s.nome,q.n?quante(q)+(q.ok?'':'. Finiscila.'):past?'Saltato. Lo sa anche il resto dell\'app.':isTr(cur)?'Da fare':'Quando la segni, +'+fmt(su)+' kcal')}
  row('hg',d.hg?'ok':past?'miss':'','Appeso alla sbarra',d.hg?fmt(d.hg)+' s'+(d.hgx?' · zaino':''):'Secondi di oggi');
  const mv=[];if(d.rk)mv.push(fmt(d.rk,1)+' km');if(d.cr)mv.push(fmt(d.cr)+' min corda');if(d.st)mv.push(fmt(walk(d))+' passi');
  row('mv',(d.rk||d.cr||d.crj||walk(d)>=8000)?'ok':(d.mvx||past)?'miss':'','Movimento',mv.length?mv.join(' · '):d.mvx?'Saltato':'Corsa, corda, passi');
  const hs=(d.hate||'').trim();row('hate',hs?'ok':past?'miss':'','Cosa scomoda',hs||'Cosa hai fatto che non volevi fare?');
  hd('Cibo');const due={colazione:10,pranzo:15,spuntini:19,cena:22};
  for(const[m,n]of MEALS){const o=(d.meals||{})[m]||{},ok=mealDone(o),[k,p]=mt(o),late=!ok&&m!=='spuntini'&&(past||(isT&&h>=due[m]));row('m:'+m,ok?'ok':late?'miss':'',n,ok?(k?fmt(k)+' kcal · '+fmt(p)+' g P':'Segnato'):m==='spuntini'?'Facoltativo':late?'Non segnato':'Da fare');const u=!ok&&ultimo(m,cur);if(u)R.push(`<div class="rwq">${R.pop()}<button type="button" class="qk" data-q="${m}" aria-label="${n} come ${esc(nomeG(u.id,cur))}, ${fmt(sum(u.its)[0])} kcal"><b>Come ${esc(nomeG(u.id,cur))}</b><small>${fmt(sum(u.its)[0])} kcal</small></button></div>`)}
  const sp=SUPS.every(([k])=>(d.sup||{})[k]);row('sup',sp?'ok':past?'miss':'','Integratori',sp?'Presi tutti':'Tocca quando li hai presi');
  row('w',d.w!=null?'ok':past?'miss':'','Peso',d.w!=null?fmt(d.w,1)+' kg':'A digiuno, al mattino');
  $('rows').innerHTML=R.join('')}
$('rows').addEventListener('click',e=>{const q=e.target.closest('.qk');if(q){const u=ultimo(q.dataset.q,cur);if(u)rimetti(q.dataset.q,u.its,cur);return}const b=e.target.closest('.rw');if(b)openRow(b.dataset.r)});
function openRow(r){
  if(r.startsWith('m:'))return openMeal(r.slice(2));
  if(r.startsWith('sb:'))return apriSbarra(r.slice(3),cur);
  if(r==='sup')return $('supall').click();
  if(r==='hate')return openSheet('hate');
  if(r==='mv'){openSheet('run');for(const el of document.querySelectorAll('#msb [data-k]'))el.hidden=!['run','rope','step','mvx'].includes(el.dataset.k);$('mst').textContent='Movimento';return}
  openDS(r,{am:'Allenamento del mattino',hg:'Appeso alla sbarra',w:'Peso'}[r])}
let retDay=null,retCur=null;
function afterEdit(){if(!retDay)return;const id=retDay;retDay=null;cur=retCur;renderDay(true);if(!$('v-progressi').hidden)renderCal();dayReport(id)}
function editPast(id,r){flushSaves();$('drm').classList.remove('on');retDay=id;retCur=cur;cur=id;renderDay(true);
  if(r==='sup'){const d=day(id),on=!SUPS.every(([k])=>(d.sup||{})[k]);d.sup=Object.fromEntries(SUPS.map(([k])=>[k,on]));save(dayId(id));return afterEdit()}
  openRow(r)}
function renderDay(force){
  renderQuote();
  const t=today(),y=pd(t);y.setDate(y.getDate()-1);
  const wd=pd(cur).toLocaleDateString('it-IT',{weekday:'long'});$('dtitle').textContent=wd[0].toUpperCase()+wd.slice(1);
  $('dsub').textContent=pd(cur).toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'})+(cur===t?' · oggi':cur===ds(y)?' · ieri':'');
  $('next').disabled=cur>=t;$('next').style.opacity=cur>=t?.3:1;
  const d=docs[dayId(cur)]||{meals:{},sup:{}};
  for(const el of document.querySelectorAll('#meals .meal')){
    const o=(d.meals||{})[el.dataset.m]||{};
    for(const f of el.querySelectorAll('[data-f]'))setv(f,o[f.dataset.f],force);
    const[mk,mp]=mt(o);el.querySelector('.mt').textContent=mk?fmt(mk)+' kcal · '+fmt(mp)+' g P':'';
    el.querySelector('.items').innerHTML=(o.items||[]).map((x,i)=>`<li><span>${esc(x.n)}<small>${esc(fmt(x.g))} g · ${esc(fmt(x.k))} kcal · ${esc(fmt(x.p,1))} g proteine</small></span><button type="button" data-i="${i}" aria-label="Togli">×</button></li>`).join('');
    const ps=pics(o),key=ps.join(',');const st=el.querySelector('.strip');
    if(st.dataset.k!==key||!st.innerHTML){st.dataset.k=key;st.innerHTML=ps.map((id,i)=>`<div class="ph"><img src="${img(id)}" alt="Foto ${i+1}"><button type="button" class="x" data-i="${i}" aria-label="Togli foto">×</button></div>`).join('')+`<label class="ph"><input type="file" accept="image/*" multiple hidden><span>+ Foto${ps.length?'':'<br>piatto'}</span></label>`}
  }
  $('supall').setAttribute('aria-pressed',SUPS.every(([k])=>(d.sup||{})[k]));

  setv($('hate'),d.hate,force);hateInfo();
  renderTiles();renderMove();setv($('wday'),d.w,force);for(const id of['rk','rm','st','cr','hg','crj'])setv($('f-'+id),d[id],force);moveInfo();
  const tr=isTr(cur);$('tron').setAttribute('aria-pressed',tr);$('troff').setAttribute('aria-pressed',!tr);
  renderRows();
}

/* ---------- PROGRESSI ---------- */
$('cmeas').innerHTML=MEAS.map(([k,n])=>`<label>${n}<input data-k="${k}" inputmode="decimal"></label>`).join('');
$('cpics').innerHTML=SHOTS.map(([k,n])=>`<label class="ph" data-s="${k}"><input type="file" accept="image/*" hidden><span class="pplus">+</span><span class="pl">${n}</span><img alt="" hidden></label>`).join('');
let draftPics={};
function openForm(id){
  editChk=id;const c=id?docs[id]:{date:today(),w:null,m:{},pics:{}};
  $('cdate').value=c.date;$('cw').value=c.w==null?(docs[dayId(today())]||{}).w??'':c.w;
  for(const i of document.querySelectorAll('#cmeas input'))i.value=(c.m||{})[i.dataset.k]??'';
  draftPics=Object.assign({},c.pics);showPics();$('chkf').hidden=false;$('chkf').scrollIntoView({behavior:'smooth',block:'start'});
}
function showPics(){for(const l of document.querySelectorAll('#cpics .ph')){const id=draftPics[l.dataset.s],im=l.querySelector('img');l.classList.toggle('has',!!id);if(id){im.src=img(id);im.hidden=false}else{im.hidden=true;im.removeAttribute('src')}}}
for(const l of document.querySelectorAll('#cpics .ph'))l.querySelector('input').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const id=await upload(f);if(id){draftPics[l.dataset.s]=id;showPics()}});
$('newchk').onclick=()=>openForm(null);
$('cancel').onclick=()=>{$('chkf').hidden=true;editChk=null};
$('chkf').addEventListener('submit',e=>{
  e.preventDefault();const date=$('cdate').value||today();const m={};
  for(const i of document.querySelectorAll('#cmeas input')){const v=num(i.value);if(v!=null)m[i.dataset.k]=v}
  const id='c-'+date;if(editChk&&editChk!==id)del(editChk);
  docs[id]={date,w:num($('cw').value),m,pics:draftPics};save(id);
  $('chkf').hidden=true;editChk=null;renderProg();
});

function avg7(ws){return ws.map(([d],i)=>{const t=pd(d).getTime();const win=ws.filter(([e],j)=>j<=i&&t-pd(e).getTime()<7*864e5);return[d,win.reduce((a,x)=>a+x[1],0)/win.length]})}
function weights(){const map={};for(const[id,d]of Object.entries(docs)){if(d&&d.w!=null&&(id.startsWith('d-')||id.startsWith('c-')))map[d.date]=d.w}return Object.entries(map).sort((a,b)=>a[0]<b[0]?-1:1)}
const checks=()=>Object.entries(docs).filter(([id])=>id.startsWith('c-')).map(([id,d])=>Object.assign({id},d)).sort((a,b)=>a.date<b.date?1:-1);

let wkOff=0;
const monday=d=>{const x=pd(d);x.setDate(x.getDate()-((x.getDay()+6)%7));return x};
function weekStats(m0){const p=prof(),rows=[];let K=0,P=0,n=0,ok=0,alF=0,alT=0,meals3=0,sup=0,wa=0,ws=[],stp=0,sn=0,km=0;
  for(let i=0;i<7;i++){const d=new Date(m0);d.setDate(d.getDate()+i);const id=ds(d),x=docs[dayId(id)]||{meals:{}};let k=0,pr=0;for(const[m]of MEALS){const[a,b]=mt((x.meals||{})[m]||{});k+=a;pr+=b}
    if(id<=today()&&id>=inizioS())for(const q of allena(id)){if(id===today()&&!q.n)continue;alT++;if(q.ok||(q.matt&&amOk((eff(id)||{}).am)))alF++}
    const T=target(id),logged=k>0;if(logged){K+=k;P+=pr;n++;if(k<=T+100&&pr>=p.prot*0.9)ok++}
    if(['colazione','pranzo','cena'].every(m=>{const o=(x.meals||{})[m]||{};return mt(o)[0]||(o.t||'').trim()||pics(o).length}))meals3++;
    sup+=SUPS.filter(([s])=>(x.sup||{})[s]).length;wa+=x.wa||0;if(x.st){stp+=walk(x);sn++}km+=x.rk||0;if(x.w!=null)ws.push(x.w);rows.push({id,d,k,pr,T,logged,fut:id>today()})}
  return{rows,n,K,P,ok,alF,alT,meals3,sup,wa,st:sn?stp/sn:null,km,w:ws.length?ws.reduce((a,b)=>a+b,0)/ws.length:null}}
function renderWeek(){
  const m0=monday(today());m0.setDate(m0.getDate()+7*wkOff);const prev=new Date(m0);prev.setDate(prev.getDate()-7);const end=new Date(m0);end.setDate(end.getDate()+6);
  const W=weekStats(m0),Pv=weekStats(prev),p=prof(),f=x=>x.toLocaleDateString('it-IT',{day:'numeric',month:'short'});
  $('wkt').textContent=(wkOff===0?'Questa settimana':wkOff===-1?'Settimana scorsa':'Settimana')+' · '+f(m0)+'–'+f(end);$('wkn').disabled=wkOff>=0;$('wkn').style.opacity=wkOff>=0?.3:1;
  const dw=W.w!=null&&Pv.w!=null?W.w-Pv.w:null,past=W.rows.filter(r=>!r.fut).length;
  let v;if(!W.n)v='Settimana vuota. Ti sei nascosto. Niente dati, niente risultati, niente rispetto.';
  else if(W.ok>=Math.max(1,past-1)&&(dw==null||dw<=0))v='Settimana fatta. Non montarti la testa: una settimana non è niente. Rifallo.';
  else if(dw!=null&&dw>0.2)v='Il peso medio sale. Ti sei raccontato storie e il corpo non ci è cascato.';
  else if(W.n<past)v='Giorni saltati nel diario. Quello che non scrivi lo mangi lo stesso, codardo.';
  else v='Mediocre. Né disastro né guerriero. La prossima settimana niente mezze misure.';
  $('wkv').textContent=v;
  const st=[[W.n?fmt(W.K/W.n):'–','Media kcal (giorni segnati: '+W.n+')'],[W.n?fmt(W.P/W.n)+' g':'–','Media proteine (obiettivo '+fmt(p.prot)+')'],[W.ok+' / '+past,'Giorni in obiettivo kcal e proteine'],
    [dw==null?'–':(dw>0?'+':'')+fmt(dw,1)+' kg','Peso medio rispetto alla settimana prima',dw!=null&&dw>0?'acc':''],[W.meals3+' / '+past,'Giorni con colazione, pranzo e cena segnati'],[W.st!=null?fmt(Math.round(W.st/100)*100):'–','Media passi al giorno',W.st!=null&&W.st<8000?'acc':''],[W.km?fmt(W.km,1)+' km':'–','Corsa nella settimana'],[past?Math.round(W.sup/(past*4)*100)+'%':'–','Integratori presi'],[W.alT?W.alF+' / '+W.alT:'–','Allenamenti fatti',W.alT&&W.alF<W.alT?'acc':'']];
  confronto();
  $('wks').innerHTML=st.map(([a,b,c])=>`<div class="stat"><b class="${c||''}">${esc(a)}</b><span>${esc(b)}</span></div>`).join('');
  const mx=Math.max(...W.rows.map(r=>Math.max(r.k,r.T)))*1.05;
  $('wkd').innerHTML=W.rows.map(r=>`<div class="wd"><span>${WD[r.d.getDay()]}</span><div class="tr"><i class="${r.k>r.T+100?'over':''}" style="width:${r.k/mx*100}%"></i><b style="position:absolute;top:0;bottom:0;left:${r.T/mx*100}%;width:2px;background:var(--ink);opacity:.5"></b></div><span>${r.fut?'':r.logged?esc(fmt(r.k))+' / '+esc(fmt(r.T)):'non segnato'}</span></div>`).join('')+'<p class="note">La riga verticale è il tuo obiettivo del giorno. Rosso: sopra di oltre 100 kcal.</p>';
}
/* ultime 4 settimane: quanta scheda fai nei giorni con le proteine a posto e negli altri */
function confronto(){const si=[],no=[],p=prof(),t=pd(today()),el=$('wkc');for(let i=0;i<28;i++){const d=new Date(t);d.setDate(d.getDate()-i);const id=ds(d);if(id<inizioS())break;const A=allena(id);if(!A.length||(!i&&!A.some(q=>q.n)))continue;
    let pr=0,k=0;for(const[m]of MEALS){const[a,b]=mt(((docs[dayId(id)]||{}).meals||{})[m]||{});k+=a;pr+=b}if(!k)continue;const q=A.reduce((a,z)=>a+z.n,0)/A.reduce((a,z)=>a+z.tot,0);(pr>=p.prot*.9?si:no).push(q)}
  const md=a=>Math.round(a.reduce((x,y)=>x+y,0)/a.length*100)+'%',g=a=>a.length+(a.length===1?' giorno':' giorni');
  el.innerHTML=si.length>=2&&no.length>=2?`Con le proteine a posto fai il <b>${md(si)}</b> della scheda, negli altri giorni il <b>${md(no)}</b>. <span class="note">${g(si)} contro ${no.length}, ultime 4 settimane. È un confronto, non una prova.</span>`:'<span class="note">Qui confronto quanta scheda fai nei giorni con abbastanza proteine e negli altri. Servono almeno 2 giorni per parte con pasti e serie segnati.</span>'}
function dayStat(id){const x=eff(id);if(id>today())return'';const ml=x&&x.meals||{},wd=pd(id).getDay(),wk=wd>=1&&wd<=5;
  const any=x&&(MEALS.some(([m])=>mealDone(ml[m]))||Object.values(x.sup||{}).some(Boolean)||x.w!=null||(x.hate||'').trim()||x.am!=null||x.sb||x.st||x.rk||x.cr||x.mvx);
  if(!any)return id<today()&&id>=calFirst()?'r':'';
  const all=['colazione','pranzo','cena'].every(m=>mealDone(ml[m]))&&SUPS.every(([k])=>(x.sup||{})[k])&&x.w!=null&&(x.hate||'').trim()&&(!wk||amOk(x.am))&&(id<inizioS()||sere(id).every(q=>q.ok))&&(x.st||x.rk||x.cr);
  return all?'g':'y'}
/* colore dell'allenamento: verde tutto, giallo a metà, rosso saltato, niente se era riposo */
function trStat(id){if(id<inizioS()||id>today())return'';const A=allena(id);if(!A.length)return'';const x=eff(id)||{},ok=A.map(q=>q.ok||(q.matt&&amOk(x.am)));
  return ok.every(Boolean)?'g':ok.some(Boolean)||A.some(q=>q.n)?'y':id===today()?'':'r'}
function calFirst(){let f=null;for(const k in docs)if(k.startsWith('d-')&&(f==null||k<f))f=k;return f?f.slice(2):today()}
let clOff=0;
function renderCal(){const t=pd(today()),m0=new Date(t.getFullYear(),t.getMonth()+clOff,1),n=new Date(m0.getFullYear(),m0.getMonth()+1,0).getDate(),lead=(m0.getDay()+6)%7;
  $('clt').textContent=m0.toLocaleDateString('it-IT',{month:'long',year:'numeric'}).replace(/^./,c=>c.toUpperCase());$('cln').disabled=clOff>=0;$('cln').style.opacity=clOff>=0?.3:1;
  let h=['Lun','Mar','Mer','Gio','Ven','Sab','Dom'].map(x=>`<span>${x}</span>`).join('')+'<span></span>'.repeat(lead);
  for(let i=1;i<=n;i++){const id=ds(new Date(m0.getFullYear(),m0.getMonth(),i)),c=dayStat(id);h+=`<button type="button" data-d="${id}" class="${id===today()?'td':''}"${id>today()?' disabled style="opacity:.35"':''}>${i}<span><i class="${c}"></i>${trStat(id)?`<u class="${trStat(id)}"></u>`:""}</span></button>`}
  $('cal').innerHTML=h}
let drId=null,drTxt='';
function dayReport(id){drId=id;const x=eff(id)||{meals:{}},ml=x.meals||{},wd=pd(id).getDay(),wk=wd>=1&&wd<=5,L=[],T0=[];
  const RK={'Allenamento del mattino':'am','Appeso alla sbarra':'hg','Cosa scomoda':'hate','Movimento':'mv','Integratori':'sup','Peso':'w'};for(const[m,n]of MEALS)RK[n]='m:'+m;
  const add=(ok,t,sub)=>(T0.push((ok===true?'✓ ':ok==null?'– ':'✗ ')+t+(sub?': '+sub:'')),L.push(`<li class="${ok===true?'ok':ok==null?'na':''}${RK[t]?' ed':''}"${RK[t]?` data-r="${RK[t]}"`:''}><i>${ok===true?'✓':ok==null?'–':'✗'}</i><span>${esc(t)}${sub?`<small>${esc(sub)}</small>`:''}</span>${RK[t]?`<em>${ok===true?'Modifica':'Aggiungi'}</em>`:''}</li>`));
  add(null,isTr(id)?'Giorno di allenamento':'Giorno di riposo');
  if(wk)add(amOk(x.am),'Allenamento del mattino',x.sb||(x.am==='A'||x.am==='B'||x.am==='T')?amTxt(x,id)+(x.amnote?' · '+x.amnote:''):x.am===true?'Fatto':x.am===false?'Saltato':'Non segnato');
  for(const q of sere(id)){if(!q.n&&id<inizioS())continue;RK['Sera: '+q.s.nome]='sb:'+q.s.id;add(q.ok,'Sera: '+q.s.nome,q.n?quante(q):'Niente')}
  add(!!x.hg,'Appeso alla sbarra',x.hg?fmt(x.hg)+' s'+(x.hgx?' (zaino, trasferta)':''):'Niente');
  const h=(x.hate||'').trim();add(!!h,'Cosa scomoda',h||'Vuoto. Giorno perso.');
  const mv=[];if(x.rk)mv.push(fmt(x.rk,1)+' km di corsa');if(x.cr)mv.push(fmt(x.cr)+' min di corda');if(x.st)mv.push(fmt(walk(x))+' passi camminati'+(jumps(x)?' (totale '+fmt(x.st)+')':''));if(x.crj)mv.push(fmt(x.crj)+' salti');
  add(mv.length?(x.rk||x.cr||x.crj||walk(x)>=8000?true:false):false,'Movimento',mv.length?mv.join(' · '):x.mvx?'Saltato':'Niente segnato');
  let K=0,P=0;for(const[m,n]of MEALS){const o=ml[m]||{},[k,pp]=mt(o);K+=k;P+=pp;const dn=mealDone(o);add(dn?true:m==='spuntini'?null:false,n,dn?(k?fmt(k)+' kcal · '+fmt(pp)+' g proteine':'Segnato senza kcal'):m==='spuntini'?'Facoltativo':'Non segnato')}
  const T=target(id),pr=prof().prot;add(K>0?K<=T+100:false,'Kcal: '+fmt(K)+' su '+fmt(T),K>T+100?'Sopra di '+fmt(K-T):K?'Nel limite':'Niente segnato');
  add(K>0?P>=pr*0.9:false,'Proteine: '+fmt(P)+' g su '+fmt(pr));
  const sp=SUPS.filter(([k])=>(x.sup||{})[k]).length;add(sp===SUPS.length,'Integratori',sp===SUPS.length?'Presi tutti':sp?sp+' su 4':'Non presi');
  add(x.w!=null,'Peso',x.w!=null?fmt(x.w,1)+' kg':'Non segnato');
  if(wd===1){const c=docs['c-'+id];add(!!(c&&c.pics&&Object.keys(c.pics).length),'Foto del lunedì')}
  const st=dayStat(id);
  $('drt').textContent=pd(id).toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'}).replace(/^./,c=>c.toUpperCase());
  $('drv').textContent=st==='g'?'Tutto fatto. Non è un premio, è il minimo.':st==='y'?'A metà. A metà non esiste: o lo fai o no.':id===today()?'Oggi non è ancora finito. Muoviti.':'Niente. Un giorno buttato.';
  {const g=giudizio(id);if(K>0)$('drv').textContent+=' '+[g.titolo,g.frase,g.fatti].filter(Boolean).join(' ')}
  $('drl').innerHTML=L.join('');$('drn').value=x.dnote||'';drTxt=$('drt').textContent+'\n'+$('drv').textContent+'\n\n'+T0.join('\n');$('drm').classList.add('on')}
$('drl').addEventListener('click',e=>{const li=e.target.closest('li[data-r]');if(li&&drId)editPast(drId,li.dataset.r)});
$('drn').addEventListener('input',e=>{if(!drId)return;const d=day(drId);d.dnote=e.target.value;save(dayId(drId))});
$('drcp').onclick=async()=>{const t=drTxt+(($('drn').value||'').trim()?'\n\nNote: '+$('drn').value.trim():'');try{await navigator.clipboard.writeText(t);status('Copiato: incollalo dove vuoi')}catch(e){status('Copia non riuscita')}};
$('drx').onclick=$('drok').onclick=()=>{flushSaves();$('drm').classList.remove('on');if(!$('v-progressi').hidden)renderCal()};
$('endday').onclick=()=>{flushSaves();dayReport(cur)};
$('cal').addEventListener('click',e=>{const b=e.target.closest('button[data-d]');if(!b||b.disabled)return;dayReport(b.dataset.d)});
$('clp').onclick=()=>{clOff--;renderCal()};$('cln').onclick=()=>{if(clOff<0){clOff++;renderCal()}};
$('wkp').onclick=()=>{wkOff--;renderWeek()};$('wkn').onclick=()=>{if(wkOff<0){wkOff++;renderWeek()}};
function renderProg(){
  renderWeek();renderCal();
  const p=prof(),ws=weights(),last=ws.length?ws[ws.length-1][1]:null,first=ws.length?ws[0][1]:null;
  const bmi=last&&p.h?last/((p.h/100)**2):null;
  let k7=0,p7=0,n7=0,s7=0;const t=pd(today());
  for(let i=0;i<7;i++){const d=new Date(t);d.setDate(d.getDate()-i);const x=docs[dayId(ds(d))];if(!x)continue;let k=0,pr=0;for(const[m]of MEALS){const[a,b]=mt((x.meals||{})[m]||{});k+=a;pr+=b}if(k){k7+=k;p7+=pr;n7++}s7+=Object.values(x.sup||{}).filter(Boolean).length}
  const st=[
    [ws.length?fmt(avg7(ws).slice(-1)[0][1],1)+' kg':'–','Media peso 7 giorni (quella che conta)',''],
    [fmt(last,1)+' kg','Ultima pesata',''],
    [first!=null&&last!=null?(last-first>0?'+':'')+fmt(last-first,1)+' kg':'–','Dall\'inizio',last!=null&&first!=null&&last<=first?'':'acc'],
    [last!=null?fmt(Math.max(0,last-p.goal),1)+' kg':'–','All\'obiettivo di '+fmt(p.goal,0)+' kg',''],
    [n7?fmt(k7/n7):'–','Media kcal, ultimi 7 giorni',n7&&k7/n7>p.kon*1.05?'acc':''],
    [n7?fmt(p7/n7)+' g':'–','Media proteine, 7 giorni','']];
  $('pstats').innerHTML=st.map(([v,l,c])=>`<div class="stat"><b class="${c}">${esc(v)}</b><span>${esc(l)}</span></div>`).join('');
  drawChart();
  const cs=checks();
  const withF=cs.filter(c=>c.pics&&c.pics.fronte);
  if(withF.length>=2){const a=withF[withF.length-1],b=withF[0];$('cmpsec').hidden=false;$('cmp').innerHTML=[[a,'Prima'],[b,'Ora']].map(([c,l])=>`<figure><img src="${img(c.pics.fronte)}" alt="${l}"><figcaption>${l} · ${esc(pd(c.date).toLocaleDateString('it-IT'))}${c.w!=null?' · '+esc(fmt(c.w,1))+' kg':''}</figcaption></figure>`).join('')}else $('cmpsec').hidden=true;
  $('chks').innerHTML=cs.length?cs.map((c,i)=>{const prev=cs[i+1];
    const ms=MEAS.filter(([k])=>(c.m||{})[k]!=null).map(([k,n])=>{const v=c.m[k],pv=prev&&prev.m?prev.m[k]:null,dlt=pv!=null?v-pv:null;return`<div><em>${n}</em>${esc(fmt(v,1))} cm ${dlt?`<span class="${dlt<0?'dn':'up'}">${dlt>0?'+':''}${esc(fmt(dlt,1))}</span>`:''}</div>`}).join('');
    const ph=SHOWN.filter(([k])=>c.pics&&c.pics[k]).map(([k,n])=>`<img src="${img(c.pics[k])}" alt="${n}">`).join('');
    return`<div class="chk" data-id="${esc(c.id)}"><div class="row"><h3 class="sp">${esc(pd(c.date).toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'}))}</h3><b>${c.w!=null?esc(fmt(c.w,1))+' kg':''}</b></div>${ms?`<div class="mtab">${ms}</div>`:''}${ph?`<div class="thumbs">${ph}</div>`:''}<div class="row" style="margin-top:8px"><button data-a="edit">Modifica</button><span class="sp"></span><button data-a="del">Elimina</button></div></div>`}).join(''):'<p class="note">Nessuna foto ancora. Ogni lunedì: peso e 4 foto.</p>';
}
$('chks').addEventListener('click',e=>{
  const im=e.target.closest('img');if(im){openV(im.src);return}
  const b=e.target.closest('button');if(!b)return;const id=b.closest('.chk').dataset.id;
  if(b.dataset.a==='edit')openForm(id);
  else if(b.dataset.a==='del'){if(b.dataset.sure){del(id);renderProg()}else{b.dataset.sure=1;b.textContent='Conferma elimina';b.style.background='var(--acc)';b.style.color='#fff'}}
});
function drawChart(){
  const svg=$('wchart'),W=svg.clientWidth||320,H=200,ws=weights(),p=prof();
  if(ws.length<2){svg.innerHTML=`<text x="${W/2}" y="${H/2}" text-anchor="middle" fill="currentColor" opacity=".6" font-size="14">Il grafico appare dopo 2 pesate</text>`;return}
  const t0=pd(ws[0][0]).getTime(),t1=pd(ws[ws.length-1][0]).getTime()||t0+1;
  const vals=ws.map(w=>w[1]).concat(p.goal);let lo=Math.floor(Math.min(...vals)-1),hi=Math.ceil(Math.max(...vals)+1);
  const L=36,R=12,T=12,B=26,x=t=>L+(W-L-R)*((t-t0)/((t1-t0)||1)),y=v=>T+(H-T-B)*(1-(v-lo)/(hi-lo));
  let g='';const step=Math.max(1,Math.round((hi-lo)/4));
  for(let v=lo;v<=hi;v+=step)g+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="currentColor" opacity=".12"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end" font-size="11" fill="currentColor" opacity=".6">${v}</text>`;
  g+=`<line x1="${L}" x2="${W-R}" y1="${y(p.goal)}" y2="${y(p.goal)}" stroke="#3fae5a" stroke-dasharray="4 4"/><text x="${W-R}" y="${y(p.goal)-5}" text-anchor="end" font-size="11" fill="#3fae5a">obiettivo</text>`;
  const pts=ws.map(([d,v])=>[x(pd(d).getTime()),y(v)]);
  if(pts.length<=60)g+=pts.map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="2.5" fill="currentColor" opacity=".45"/>`).join('');
  const av=avg7(ws).map(([d,v])=>[x(pd(d).getTime()),y(v)]);
  g+=`<polyline points="${av.map(q=>q.join(',')).join(' ')}" fill="none" stroke="#d7261e" stroke-width="3" stroke-linejoin="round"/><text x="${L+4}" y="${T+10}" font-size="11" fill="#d7261e">media 7 giorni</text><text x="${L+90}" y="${T+10}" font-size="11" fill="currentColor" opacity=".6">· pesate</text>`;
  const lab=d=>pd(d).toLocaleDateString('it-IT',{day:'numeric',month:'short'});
  g+=`<text x="${L}" y="${H-6}" font-size="11" fill="currentColor" opacity=".6">${esc(lab(ws[0][0]))}</text><text x="${W-R}" y="${H-6}" text-anchor="end" font-size="11" fill="currentColor" opacity=".6">${esc(lab(ws[ws.length-1][0]))}</text>`;
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=g;
}
const chartRO=new ResizeObserver(()=>{if(!$('v-progressi').hidden)drawChart()});chartRO.observe($('wchart'));

/* ---------- PROFILO ---------- */
let pdays=null;
function renderProf(){renderMir();renderJar();
  const p=prof();if(!pdays||!document.activeElement||!document.activeElement.closest('#pf'))pdays=p.days.slice();setv($('ph'),p.h);setv($('pa'),p.age);setv($('pg'),p.goal);setv($('pk'),p.kcal);setv($('pko'),p.kon);setv($('pp'),p.prot);

  const w=weights().slice(-1)[0]?.[1]??78,bmr=Math.round(10*w+6.25*p.h-5*p.age+5),tdee=Math.round(bmr*1.55);
  if($('calc'))$('calc').textContent=`Con ${fmt(w,1)} kg e ${fmt(p.h)} cm il metabolismo a riposo è circa ${fmt(bmr)} kcal. Con 3-4 allenamenti a corpo libero a settimana consumi circa ${fmt(tdee)} kcal al giorno. Per dimagrire senza perdere forza conviene stare circa 500 kcal sotto, quindi intorno a ${fmt(Math.round((tdee-500)/50)*50)} kcal in media: un po' meno nei giorni di riposo e un po' di più in quelli di allenamento, con proteine alte: circa 2 g per kg, quindi ${fmt(Math.round(w*2/10)*10)} g. Se il peso non scende per 2-3 settimane, togli altre 150 kcal.`;
}
$('pf').addEventListener('submit',e=>{e.preventDefault();docs.profile={h:num($('ph').value)??DEF.h,age:num($('pa').value)??DEF.age,goal:num($('pg').value)??DEF.goal,kcal:num($('pk').value)??DEF.kcal,kon:num($('pko').value)??DEF.kon,prot:num($('pp').value)??DEF.prot};save('profile');renderProf();totals()});

let downloads=null;
const backup=()=>JSON.stringify({app:'diario',creato:new Date().toISOString(),dati:docs,allenamento:window.D?['scheda','ciclo','seduta'].flatMap(t=>D.tutte(t)):[]},null,1);
$('bk').onclick=async()=>{if(!downloads){$('bkm').textContent='Download non disponibile qui: usa Copia dati e incollalo in Note.';return}try{await downloads.save({filename:'diario-backup-'+today()+'.json',data:await Locale.copia()});$('bkm').textContent='Backup salvato.'}catch(e){$('bkm').textContent='Backup non salvato.'}};
$('bkc').onclick=async()=>{try{await navigator.clipboard.writeText(backup());$('bkm').textContent='Dati copiati: incollali in una nota o in una mail a te stesso.'}catch(e){$('bkm').textContent='Copia non riuscita.'}};
const WM=['Bevi. Adesso. Non dopo, non "tra un attimo".','Disidratato sei più debole alla sbarra. Bevi, pappamolla.','Quella che chiami fame è sete. Bicchiere d\'acqua e zitto.','Mezzo litro. Se non riesci a bere un bicchiere d\'acqua, come pensi di fare la planche?'];
let ydDone=false;
const popQ=[];const nextPop=()=>{const f=popQ.shift();if(f)f()};let popDay=null;
function startPops(){const t=today();if(popDay===t)return;popDay=t;ydDone=false;let first=true;const key='diario-apertura-'+t;
  try{first=!localStorage.getItem(key);localStorage.setItem(key,'1')}catch(e){}
  popQ.length=0;if(first)popQ.push(()=>{renderQuote();checkYesterday();$('qm').classList.add('on')});popQ.push(trainPop);if(first&&pd(t).getDay()===1)popQ.push(showMirror);if(first)popQ.push(water);nextPop()}
function checkYesterday(){$('qy').hidden=true;{const c=docs['c-'+today()];$('qmon').hidden=!(pd(today()).getDay()===1&&!(c&&c.pics&&Object.keys(c.pics).length))}const y=pd(today());y.setDate(y.getDate()-1);const yid=ds(y),key='diario-ieri-'+today();
  const x=eff(yid);if(!Object.keys(docs).some(k=>k.startsWith('d-')&&k<dayId(yid))&&!x)return;
  const miss=[],xx=x||{meals:{},sup:{}};
  for(const[m,n]of MEALS.filter(q=>q[0]!=='spuntini'))if(!mealDone((xx.meals||{})[m]))miss.push(n+': non segnato. Pensi che le kcal non scritte non contino? Contano tutte.');
  const sp=SUPS.filter(([k])=>!(xx.sup||{})[k]).map(q=>q[1]);if(sp.length)miss.push('Integratori non presi. Un tasto solo, e non l\'hai premuto.');
  if(xx.mvx&&!xx.st&&!xx.rk&&!xx.cr)miss.push('Movimento: saltato. L\'hai scritto tu. Il divano ti ha battuto senza neanche provarci.');
  else if(!xx.st&&!xx.rk&&!xx.cr)miss.push('Né passi né corsa. Sei rimasto fermo o non hai avuto voglia di scriverlo. Tutte e due sono scuse.');
  else if(xx.st&&walk(xx)<8000&&!xx.rk&&!xx.cr&&!xx.crj)miss.push('Solo '+fmt(walk(xx))+' passi camminati'+(jumps(xx)?' (i salti della corda non contano come passi)':'')+'. Una giornata da divano.');
  if(y.getDay()>=1&&y.getDay()<=5&&!amOk(xx.am))miss.push(xx.am===false?'Allenamento del mattino saltato. L\'hai scritto tu: hai scelto di restare un culo molle.':'Allenamento del mattino: niente. Handstand e gambe, e non li hai fatti. Rammollito.');
  if(yid>=inizioS())for(const q of sere(yid))if(!q.ok)miss.push(q.n?q.s.nome+': '+quante(q)+' e poi hai mollato.':q.s.nome+' saltata, quindi kcal da riposo. La sbarra era lì.');
  if(!xx.hg)miss.push('Appeso alla sbarra: zero secondi. I tendini non si rinforzano guardando la sbarra.');
  if(!(xx.hate||'').trim())miss.push('Nessuna cosa scomoda fatta. Giorno perso. Hai vissuto comodo e lo sai.');
  if(y.getDay()===1){const c=docs['c-'+yid];if(!(c&&c.pics&&Object.keys(c.pics).length))miss.push('Foto del lunedì saltate. Hai paura di guardarti? Fallo oggi, stesse 4 pose.')}
  const[k]=MEALS.reduce((a,[m])=>{const r=mt((xx.meals||{})[m]||{});return[a[0]+r[0]]},[0]);if(k){const g=giudizio(yid);if(g.tipo!=='bene')miss.push([g.titolo,g.frase,g.fatti].filter(Boolean).join(' '))}
  $('qyt').textContent=miss.length?'Ieri hai mollato. Ecco dove:':'Ieri hai fatto tutto. Non aspettarti applausi: oggi si ricomincia da zero.';
  $('qyl').innerHTML=miss.map(t=>`<li>${esc(t)}</li>`).join('');$('qyl').hidden=!miss.length;$('qy').hidden=false}
$('ydc').onclick=()=>{$('yd').classList.remove('on');nextPop()};
const TM=['Ti stai già raccontando che oggi no. Lo vedo. Alzati.','Stai decidendo di non farlo. Un altro giorno da rammollito, scelto da te.','Il letto è caldo e tu sei debole. Handstand e gambe. Adesso.','Nessuno verrà a tirarti su. O ti alzi tu o resti quello che sei.','Ogni mattina che salti è un voto per il te stesso che odi. Vota bene.','Le scuse le hai già pronte, vero? Mettile giù e vai ad allenarti.'];
const needTrain=()=>{const t=today(),w=pd(t).getDay(),x=eff(t)||{};return w>=1&&w<=5&&new Date().getHours()<12&&!amOk(x.am)&&x.am!==false&&!x.sb&&$('v-allenamento').hidden};
const trainPop=()=>{if(!needTrain())return nextPop();$('tmt').textContent=TM[Math.floor(Math.random()*TM.length)];$('tm').classList.add('on')};
$('tmA').onclick=()=>{$('tm').classList.remove('on');popQ.length=0;const m=mattino(today());m?apriSbarra(m.s.id,today()):location.hash='#allenamento'};
$('tmx').onclick=()=>{$('tm').classList.remove('on');nextPop()};
let hidAt=0;const water=()=>{$('wmt').textContent=WM[Math.floor(Math.random()*WM.length)];$('wm').classList.add('on')};
$('wmc').onclick=()=>{$('wm').classList.remove('on');nextPop()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)hidAt=Date.now();else if(popDay&&popDay!==today()){if(!$('v-oggi').hidden){cur=today();renderDay(true)}startPops()}else if(hidAt&&Date.now()-hidAt>60e3&&!document.querySelector('.mod.on')&&!$('qm').classList.contains('on'))trainPop()});
$('qopen').onclick=()=>{checkYesterday();$('qm').classList.add('on');$('qclose').focus()};
$('qclose').onclick=()=>{$('qm').classList.remove('on');nextPop()};
$('qm').addEventListener('click',e=>{if(e.target.id==='qm')$('qclose').onclick()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('qm').classList.contains('on'))$('qclose').onclick()});
/* ---------- PIANO ---------- */
const NM={'Petto di pollo crudo':'Petto di pollo alla piastra (peso da crudo)','Fesa di tacchino cruda':'Fesa di tacchino alla piastra (peso da crudo)','Pasta secca':'Pasta (peso da crudo)','Riso':'Riso (peso da crudo)','Salmone fresco':'Salmone al forno o in padella (peso da crudo)','Merluzzo / nasello':'Merluzzo al forno (peso da crudo)','Patate':'Patate al forno o lesse (peso da crudo)','Uovo intero':'Uova (1 = 60 g)','Albume':'Albume (anche in brick)','Tonno al naturale sgocciolato':'Tonno al naturale (2 scatolette)','Ceci in scatola sgocciolati':'Ceci in scatola sgocciolati','Pan bauletto ai semi':'Pan bauletto ai semi (1 fetta = 25 g)','Verdure grigliate surgelate':'Verdure grigliate','Zucchine':'Zucchine o altra verdura cotta','Olio extravergine':'Olio extravergine'};
const it=(q,g)=>{const f=FOODS.find(x=>x[0].startsWith(q));const b=f[0].replace(/ \(.*\)$/,'');return{n:NM[b]||b,g,k:Math.round(f[1]*g/100),p:Math.round(f[2]*g/10)/10}};
const CARB=tr=>tr?120:90;
const P=(q,g)=>q==='uova'?[it('Uovo intero',120),it('Albume',150)]:q==='bresaola'?[it('Bresaola',100),it('Uovo intero',60)]:q==='bresric'?[it('Bresaola',100),it('Ricotta vaccina',100)]:[it(q,g)];
const POLLO='Petto di pollo crudo',TACC='Fesa di tacchino cruda',SALM='Salmone fresco',MERL='Merluzzo',TONNO='Tonno al naturale',
PL={1:[[POLLO,150],[TACC,150],[SALM,150],['uova']],2:[[TONNO,160],[POLLO,150],['uova'],['bresric']],3:[[TACC,150],[SALM,150],['bresaola'],[MERL,250]],4:[[POLLO,150],[TONNO,160],[MERL,250],[SALM,150]],5:[['legumi'],[POLLO,150],[SALM,150],['uova']],6:[['sab'],[POLLO,150],['libero'],['libero']],0:[[POLLO,150],[TACC,150],['bresric'],[SALM,150]]};
function planMeals(w,tr){const[l1,l2,c1,c2]=PL[w],out=[],fr=it('Pera',180),veg=[it('Zucchine',200),it('Olio extra',10)];
  const top=tr?it('Burro di arachidi',10):it('Miele',10);
  out.push(['colazione','Colazione',tr?'Allenamento: burro d\'arachidi, un cucchiaino raso':'Riposo: miele',[[it('Yogurt greco 0%',250),it('Banana',120),it('Fiocchi d\'avena',40),top],[it('Uovo intero',180),it('Pan bauletto',25),it('Mela',180),tr?it('Burro di arachidi',10):it('Miele',10)]]]);
  const lunch=l=>l[0]==='legumi'?[it('Ceci in scatola',250),it('Pasta secca',tr?90:60)].concat(veg,[fr]):l[0]==='sab'?[it('Uovo intero',180),it('Pan bauletto',tr?75:50),it('Insalata',100),it('Pomodori',150),it('Olio extra',10),it('Mela',180)]:null;
  const pr1=lunch(l1)||P(...l1).concat([it(w%2?'Riso (crudo)':'Pasta secca',CARB(tr))],veg,[fr]);
  const pr2=P(...l2).concat([it('Patate',tr?400:300),it('Insalata',100),it('Pomodori',150),it('Olio extra',10),it('Mela',180)]);
  out.push(['pranzo','Pranzo',tr?'Più carboidrati perché ti alleni':'',[pr1,pr2]]);
  out.push(['spuntini','Spuntino pomeriggio','A scelta',[[it('Yogurt greco 0%',170),it('Mandorle',20)],[it('Bresaola',60),it('Mela',180)]]]);
  if(tr)out.push(['spuntini','Pre-workout','60-90 minuti prima, scegline uno',[[it('Yogurt greco 0%',170),it('Banana',120),it('Miele',5)],[it('Pan bauletto',50),it('Bresaola',50),it('Mela',180)],[it('Gallette di riso',24),it('Miele',10),it('Banana',120)]]]);
  const ce=c=>c[0]==='libero'?null:P(...c).concat(c[0]==='bresric'?[it('Pan bauletto',50),it('Insalata',100),it('Olio extra',10)]:[it('Patate',250),it('Insalata',100),it('Olio extra',10)]);
  const ce2=c=>c[0]==='libero'?null:P(...c).concat([it('Pan bauletto',50),it('Verdure grigliate',200),it('Olio extra',10)]);
  const C1=ce(c1);out.push(['cena','Cena',C1?'':'Pasto libero: goditelo, senza esagerare. Segnalo comunque.',C1?[C1,ce2(c2)]:null]);return out}
let plDay=null;
const sum=a=>a.reduce((x,i)=>[x[0]+i.k,x[1]+i.p],[0,0]);
const itemsHtml=a=>`<ul class="items">${a.map(x=>`<li><span>${esc(x.n)}<small>${esc(fmt(x.g))} g · ${esc(fmt(x.k))} kcal · ${esc(fmt(x.p,1))} g P</small></span></li>`).join('')}</ul>`;
let plCache=[];
/* ---------- CONSIGLIO: giudizio sulla giornata e cosa mangiare adesso ---------- */
function giudizio(id){const x=docs[dayId(id)]||{},ml=x.meals||{},t=today();let k=0,p=0,n=0;const items=[];for(const[m]of MEALS){const o=ml[m]||{},[a,b]=mt(o);k+=a;p+=b;if(mealDone(o))n++;items.push(...(o.items||[]))}
  return Conto.giudica({k,p,items,pasti:n,T:target(id),prot:prof().prot,ora:new Date().getHours(),oggi:id===t,finita:id<t||mealDone(ml.cena),seme:pd(id).getDate()+(k?Math.round(k/400):0)})}
const CARBO=/^(Pasta|Riso|Patate|Pan bauletto|Fiocchi d|Gallette|Banana)/,passo=n=>/^Pan bau/.test(n)?25:/^Uova|^Uovo/.test(n)?60:/^Gall/.test(n)?8:10;
const adatta=(x,f)=>{const s=passo(x.n),g=Math.max(s,Math.round(x.g*f/s)*s);return{n:x.n,g,k:Math.round(x.k*g/x.g),p:Math.round(x.p*g/x.g*10)/10}};
const MAGRI=()=>[[it('Skyr',150),it('Mela',180)],[it('Tonno al naturale',80),it('Pan bauletto',25),it('Pomodori',150)],[it('Fiocchi di latte',200),it('Pomodori',150)],[it('Albume',150),it('Pan bauletto',25)],[it('Bresaola',60),it('Mela',180)],[it('Yogurt greco 0%',250),it('Frutti di bosco',100)]];
// Divide quello che resta fra i pasti ancora da fare, poi prende i piatti del piano e adatta le quantità.
function consiglia(){const t=today();if(cur!==t)return null;const ml=(docs[dayId(t)]||{}).meals||{},h=new Date().getHours(),p=prof(),T=target(t);let k=0,pr=0;const oggi=[];for(const[m]of MEALS){const[a,b]=mt(ml[m]||{});k+=a;pr+=b;oggi.push(...((ml[m]||{}).items||[]).map(x=>x.n))}
  const resta=T-k,manca=p.prot-pr,ho=m=>mealDone(ml[m]),peso={colazione:.22,pranzo:.35,spuntini:.13,cena:.3},fino={colazione:11,pranzo:16,spuntini:19,cena:25};
  const aperti=MEALS.map(q=>q[0]).filter(m=>!ho(m)&&h<fino[m]&&(m!=='spuntini'||resta>250)),m=aperti[0]||'spuntini',w=aperti.reduce((a,x)=>a+peso[x],0),q=aperti.length?peso[m]/w:1;
  if(!aperti.length&&(resta<0||resta<150&&manca<15))return{fine:resta<-T*.1?'Per oggi basta così. Acqua, e domani si riparte dal piano.':'Per oggi sei a posto. Acqua, e stop.'};
  const pasto=m!=='spuntini',kk=Math.round(Math.min(pasto?950:450,Math.max(pasto?350:150,resta*q))),pp=Math.max(0,Math.round(Math.min(60,manca*q)));
  let L=pasto?[]:MAGRI();for(let w=0;w<7;w++)for(const[s,ti,,its]of planMeals(w,isTr(t)))if(s===m&&its&&ti!=='Pre-workout')L.push(...(Array.isArray(its[0])?its:[its]));
  const vis=new Set();L=L.filter(o=>{const f=firma(o);return!vis.has(f)&&vis.add(f)}).map(o=>{const c=o.filter(x=>CARBO.test(x.n)),kc=sum(c)[0],[tot,pt]=sum(o),fp=pasto&&pp>pt?Math.min(1.35,pp/pt):1;let y=o.map((x,i)=>i===0&&pasto&&!CARBO.test(x.n)&&fp>1.08?adatta(x,fp):x);const d=kk-sum(y)[0]+sum(y.filter(x=>CARBO.test(x.n)))[0],f=kc?Math.min(1.6,Math.max(.3,d/kc)):1;
    y=y.map(x=>CARBO.test(x.n)?adatta(x,f):x);const[a,b]=sum(y);return{o:y,k:a,p:b,v:Math.abs(a-kk)/kk*1.5+Math.max(0,pp-b)/Math.max(20,pp)+(oggi.includes(y[0].n)?.5:0)}}).sort((a,b)=>a.v-b.v);
  // tre idee alla volta, ognuna con un secondo diverso
  const R=[],gia={};for(const x of L)(gia[x.o[0].n]??=[]).push(x);while(R.length<L.length)for(const g of Object.values(gia))if(g.length)R.push(g.shift());
  return{m,kk,pp,L:R,resta,manca}}
let idee=0,consC=[];
function renderCoach(){const g=giudizio(cur),c=consiglia(),box=$('coach');consC=[];
  let h=`<div class="giud ${g.tipo}"><b>${esc(g.titolo)}</b><p>${esc(g.frase)}</p>${g.fatti?`<p class="note">${esc(g.fatti)}</p>`:''}</div>`;
  if(c&&c.fine)h+=`<div class="adesso"><h2>Adesso niente</h2><p class="note">${c.fine}</p></div>`;
  else if(c){const n=c.L.length;const tre=[0,1,2].map(i=>c.L[(idee*3+i)%n]).filter((x,i,a)=>a.indexOf(x)===i),nome=MEALS.find(x=>x[0]===c.m)[1].replace('Spuntini','Spuntino');consC=tre.map(x=>[c.m,x.o]);
    h+=`<div class="adesso"><h2>Cosa mangi adesso</h2><p class="note">${c.resta<=0?`${nome}, poca roba: le kcal di oggi sono finite, ma il pasto non si salta.`:`${nome}: circa ${fmt(Math.round(c.kk/10)*10)} kcal${c.pp>4?` e ${fmt(c.pp)} g di proteine`:''}.`}</p>`+tre.map((x,i)=>{const[a,...r]=x.o;return`<button type="button" class="dpo cns" data-i="${i}"><span><b>${esc(a.n.split(' (')[0])} ${fmt(a.g)} g</b><small>${esc(r.map(y=>y.n.split(' (')[0].split(' o altra')[0]+' '+fmt(y.g)+' g').join(', '))}</small><small class="dpk">${fmt(x.k)} kcal · ${fmt(x.p)} g di proteine</small></span><span class="dpa">+</span></button>`}).join('')+(n>3?'<button type="button" id="altre" class="sec">Altre idee</button>':'')+'</div>'}
  box.innerHTML=h}
$('coach').addEventListener('click',e=>{if(e.target.closest('#altre')){idee++;renderCoach();return}const b=e.target.closest('.cns');if(b){const[m,o]=consC[+b.dataset.i];idee=0;rimetti(m,o,cur)}});
function renderPlan(){
  const t=today(),tw=pd(t).getDay();plDay=tw;const tr=plDay===tw?isTr(t):[1,2,4,5].includes(plDay);
  $('pldays').innerHTML=[1,2,3,4,5,6,0].map(i=>`<button type="button" data-d="${i}" aria-pressed="${i===plDay}">${WD[i]}${i===tw?' ·':''}</button>`).join('');
  $('plmode').textContent=(plDay===tw?'Oggi, ':WD[plDay]+', ')+(tr?'giorno di allenamento':'giorno di riposo')+(plDay===tw?' (lo cambi con il tasto in home).':'. "Aggiungi a oggi" mette il pasto nel diario di oggi.');
  const ms=planMeals(plDay,tr);plCache=[];let tk=0,tp=0;
  $('plan').innerHTML=ms.map(([m,title,note,its],mi)=>{
    if(!its)return`<article class="meal pm"><h3>${title}</h3><p class="note">${esc(note)}</p></article>`;
    const opts=Array.isArray(its[0])?its:[its];
    if(title!=='Pre-workout'){const[a,b]=sum(opts[0]);tk+=a;tp+=b}
    return`<article class="meal pm"><h3>${title}<span class="mt"></span></h3>${note?`<p class="note" style="margin:2px 0 0">${esc(note)}</p>`:''}`+opts.map((o,oi)=>{plCache.push([m,o]);const[k,p]=sum(o);return`${opts.length>1?`<p style="margin:10px 0 0;font-weight:600">Opzione ${oi+1}</p>`:''}${itemsHtml(o)}<div class="row" style="margin-top:6px"><span class="sp note">${fmt(k)} kcal · ${fmt(p)} g proteine</span><button type="button" class="pri" data-c="${plCache.length-1}">Aggiungi a oggi</button></div>`}).join('')+`</article>`}).join('')
    +`<p class="note">Totale giornata (senza pre-workout): circa ${fmt(Math.round(tk/10)*10)} kcal e ${fmt(tp)} g di proteine.</p>`;
}
$('pldays').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;plDay=+b.dataset.d;renderPlan()});
$('plan').addEventListener('click',e=>{const b=e.target.closest('button[data-c]');if(!b)return;const[m,o]=plCache[+b.dataset.c];addItems(m,o.map(x=>Object.assign({},x)),today());b.textContent='Aggiunto ✓';b.disabled=true;status('Aggiunto al diario di oggi')});
/* ---------- viewer e tab ---------- */
function openV(src){const v=$('viewer');v.querySelector('img').src=src;v.style.display='grid'}
$('vclose').onclick=()=>{$('viewer').style.display='none'};
$('viewer').addEventListener('click',e=>{if(e.target.id==='viewer')$('viewer').style.display='none'});
function route(){
  const t=['oggi','allenamento','piano','progressi','profilo'].includes(location.hash.slice(1))?location.hash.slice(1):'oggi';
  for(const v of['oggi','allenamento','piano','progressi','profilo'])$('v-'+v).hidden=v!==t;
  for(const a of document.querySelectorAll('nav.tabs a'))a.toggleAttribute('aria-current',a.dataset.t===t),a.dataset.t===t&&a.setAttribute('aria-current','page');
  if(t==='allenamento'&&window.Sbarra)Sbarra.mostra();else document.querySelector('nav.tabs').hidden=false;if(t==='piano')renderPlan();if(t==='progressi')renderProg();if(t==='profilo')renderProf();if(t==='oggi'){cur=cur>today()?today():cur;renderDay()}
  scrollTo(0,0);
}
addEventListener('hashchange',route);
const elenco=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a.at(-1);
window.Ponte={
  altrove:(g,s)=>s.momento==='Mattina'&&amOk((docs[dayId(g)]||{}).am),
  cibo(g){const p=prof(),t=today(),h=new Date().getHours(),due={colazione:10,pranzo:15,cena:22},giorno=id=>{const x=docs[dayId(id)]||{};let k=0,pr=0;for(const[m]of MEALS){const[a,b]=mt((x.meals||{})[m]||{});k+=a;pr+=b}return{k,pr:Math.round(pr),no:MEALS.filter(([m])=>m!=='spuntini'&&!mealDone((x.meals||{})[m])&&(id<t||h>=due[m])).map(q=>q[1])}};
    const o=giorno(g),T=target(g),resto=p.prot-o.pr,av=[];let poco='';
    const titolo=o.no.length?(o.no.length===3?'Non hai segnato niente da mangiare.':elenco(o.no)+(o.no.length>1?' non segnati.':o.no[0]==='Pranzo'?' non segnato.':' non segnata.')):resto>p.prot*.1?(g===t?'Ti mancano ':'Mancavano ')+fmt(resto)+' g di proteine.':'Proteine a posto.';
    if(g===t){const s=sere(t).some(q=>!q.ok);if(s&&h>=15&&!o.no.length&&o.k<T*.45)av.push(poco='Hai mangiato poco. Mangia qualcosa prima, e stasera tecnica pulita: niente record.');
      const y=pd(t);y.setDate(y.getDate()-1);const yid=ds(y),i=giorno(yid);if(Object.keys(docs).some(k=>k.startsWith('d-')&&k<=dayId(yid))){if(i.no.length===3)av.push('Ieri il diario del cibo è vuoto. Se non lo scrivi, non sai con cosa ti stai allenando.');else if(!i.no.length&&i.pr<p.prot*.8)av.push('Ieri '+fmt(i.pr)+' g di proteine su '+fmt(p.prot)+'. Il muscolo non si fa con le intenzioni.')}}
    return{titolo,conto:fmt(o.k)+' kcal su '+fmt(T)+', '+fmt(o.pr)+' g di proteine su '+fmt(p.prot),avvisi:av.slice(0,1),poco}},
  apriCibo(g){cur=g;location.hash='#oggi'},
  sessione(si){document.querySelector('nav.tabs').hidden=si&&!$('v-allenamento').hidden},
  cambiato(){if(!$('v-oggi').hidden)renderDay();if(!$('v-progressi').hidden&&$('chkf').hidden)renderProg()}
};
let shownDay=today(),awayAt=0;
function dayCheck(){const t=today(),away=awayAt&&Date.now()-awayAt>15*60e3;awayAt=0;
  if(t!==shownDay||(away&&cur!==t)){shownDay=t;cur=t;if(!$('v-oggi').hidden)renderDay(true);else if(!$('v-progressi').hidden)renderProg();if(popDay&&popDay!==t)startPops()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)awayAt=Date.now();else dayCheck()});
addEventListener('pageshow',dayCheck);addEventListener('focus',dayCheck);setInterval(()=>{if(!document.hidden&&!(document.activeElement&&document.activeElement.matches('input,textarea')))dayCheck()},30e3);
route();

/* ---------- dati ---------- */
const lt=setTimeout(()=>status('Dati non ancora raggiunti…',true),10000);
(async()=>{
  db=await claude.use('db');
  if(!db){clearTimeout(lt);warn('La memoria del dispositivo non risponde: chiudi e riapri.');return}
  col=db.collection('diario');
  col.onSnapshot(s=>{
    if(!s.metadata.fromCache){clearTimeout(lt);$('st').classList.remove('on');setTimeout(()=>Promise.race([window.D&&D.pronto,new Promise(r=>setTimeout(r,3000))]).then(startPops),0)}
    for(const d of s.docs){if(!dirty[d.id])docs[d.id]=JSON.parse(JSON.stringify(d.data()))}
    for(const c of s.docChanges())if(c.type==='removed'&&!dirty[c.doc.id])delete docs[c.doc.id];
    if(!$('v-oggi').hidden)renderDay();
    if(!$('v-progressi').hidden&&$('chkf').hidden)renderProg();
    if(!$('v-profilo').hidden&&!document.activeElement.closest('#pf'))renderProf();
  },e=>{clearTimeout(lt);warn('Collegamento ai dati perso: ricarica la pagina.')});
  assets=await claude.use('assets');
})();
(async()=>{downloads=await claude.use('downloads')})();
}
