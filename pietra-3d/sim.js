// Pietra e polvere: regole del gioco, senza grafica. Gira anche in Node per i collaudi.
(function(root){
const M=72,RES=['Cibo','Legna','Pietra','Oro'];
const hyp=Math.hypot,min=Math.min,max=Math.max,abs=Math.abs;
const civs=[
 {n:'Romani',eras:['Repubblica romana','Impero romano','Sacro Romano Impero','Impero dei lanzichenecchi'],bonus:'Costruiscono il 25% più in fretta, fanteria con il 10% di vita in più.'},
 {n:'Egizi',eras:['Nuovo Regno','Egitto tolemaico','Sultanato mamelucco','Egitto ottomano'],bonus:'Campi più ricchi del 20%, carri da guerra già dalla prima epoca.'}];
// Linee di soldati: ogni evoluzione cambia nome, armi e aspetto. Costi [cibo, legna, pietra, oro]
const units={
 lav:{n:['Lavoratore','Lavoratore'],hp:32,atk:3,r:.5,cd:1.3,sp:1.75,cost:[50,0,0,0],t:13,at:'centro',vis:6},
 com:{n:[["Scipione l'Africano",'Traiano','Federico Barbarossa','Georg von Frundsberg'],['Ramses II','Tolomeo I','Baibars','Sinan Pascià']],d:'Il tuo comandante: esplora, guida i soldati e li fa combattere meglio.',hp:210,atk:13,r:.8,cd:1.2,sp:2.75,cost:[0,0,0,0],t:0,at:'',vis:10,cls:'cav',vs:{tiro:1.3}},
 lancia:{n:[['Triario','Ausiliario','Alabardiere','Picchiere lanzichenecco'],['Lanciere egizio','Falangita tolemaico','Lanciere mamelucco','Azap']],d:'Lancia o picca. Ferma la cavalleria.',hp:62,atk:7,r:.95,cd:1.3,sp:1.6,cost:[45,25,0,0],t:12,at:'caserma',vis:6,cls:'inf',vs:{cav:2.4,elef:1.8}},
 spada:{n:[['Astato','Legionario','Spadaccino imperiale','Doppiosoldato'],['Guerriero con khopesh','Tureoforo','Spadaccino mamelucco','Fante con kilij']],d:'Spada e scudo. Forte contro lance ed edifici.',hp:75,atk:9.5,r:.6,cd:1.2,sp:1.65,cost:[60,0,0,20],t:14,at:'caserma',vis:6,cls:'inf',vs:{lancia:1.45,bld:1.6}},
 tiro:{n:[['Velite','Arciere ausiliario','Balestriere','Archibugiere'],['Arciere egizio','Arciere cretese','Arciere mamelucco','Giannizzero']],d:'Colpisce da lontano. Debole contro la cavalleria.',hp:38,atk:6.5,r:5,cd:1.7,sp:1.7,cost:[25,45,0,0],t:13,at:'poligono',vis:7,cls:'tiro',vs:{inf:1.3,elef:2.2}},
 cavallo:{n:[['','Cavaliere ausiliario','Cavaliere del Reich','Reitro'],['Carro da guerra','Cavaliere tolemaico','Mamelucco','Sipahi']],d:'Veloce. Travolge tiratori e macchine d\'assedio.',hp:105,atk:10,r:.75,cd:1.35,sp:2.8,cost:[80,0,0,40],t:18,at:'scuderia',vis:7,cls:'cav',vs:{tiro:1.6,assedio:1.8}},
 assedio:{n:[['','Ballista','Trabucco','Cannone'],['','Catapulta tolemaica','Mangano','Cannone ottomano']],d:'Demolisce mura ed edifici da lontano.',hp:80,atk:34,r:7.5,cd:4.6,sp:.95,cost:[0,150,0,90],t:26,at:'officina',vis:8,cls:'assedio',vs:{bld:3.1},min:2,splash:1},
 prete:{n:[['Medico al seguito','Medico di legione','Cappellano','Cappellano di campo'],['Sacerdote di Sekhmet','Sacerdote di Serapide','Medico del bimaristan','Derviscio bektashi']],d:'Segue i soldati e li cura. Può convincere un nemico a passare con te. Non combatte.',hp:46,atk:0,r:5.5,cd:1,sp:1.75,cost:[60,0,0,60],t:22,at:'tempio',vis:7},
 elefante:{n:['Elefante da guerra','Elefante da guerra'],d:'Travolge chi trova davanti. Ferito, impazzisce.',hp:430,atk:26,r:.95,cd:1.7,sp:2.5,cost:[0,0,0,0],t:0,at:'',vis:7,cls:'elef',vs:{bld:1.2}},
 barca:{n:['Barca da pesca','Feluca da pesca'],n0:'Barca del Nilo',hp:60,atk:0,r:0,cd:1,sp:1.9,cost:[0,75,0,0],t:16,at:'porto',vis:6,water:1}};
const lines=['lancia','spada','tiro','cavallo','assedio'];
// Disposizioni: 0 in linea, 1 serrata, 2 aperta. I nomi cambiano con il popolo e l'epoca (fonti in FONTI.md)
const forme=[
 {n:[['Linea di manipoli','Linea di coorti','In schiera','In schiera'],['In schiera','Falange','In schiera','In schiera']],c:'In linea',d:['Fanti davanti, tiratori dietro, cavalli alle ali. Nessun vantaggio, nessun difetto.','Fianco a fianco. Nessun vantaggio, nessun difetto.']},
 {n:[['Testuggine','Testuggine','Muro di scudi','Quadrato di picche'],['Scudi accostati','Sinaspismo','Ranghi serrati','Ranghi serrati']],c:['Carica serrata','Carica serrata','Cuneo','Squadrone serrato','Carri affiancati','Cuneo','Carica serrata','Carica serrata'],d:['Metà danni da frecce e giavellotti, fortissimi davanti, lance micidiali contro i cavalli. Ma di fianco e alle spalle sono fragili, si marcia piano, le spade hanno poco spazio, e palle e massi fanno strage.','Stretti, ginocchio contro ginocchio: dopo una rincorsa il primo colpo fa molto più male.']},
 {n:[['Ordine aperto','Ordine aperto','Ordine sparso','Ordine sparso'],['Ordine aperto','Ordine aperto','Ordine sparso','Ordine sparso']],c:'Ordine aperto',d:['Danni quasi dimezzati da ballista, trabucco, cannone ed elefanti, e si cammina più svelti. In mischia va peggio, soprattutto contro i cavalli.','Danni quasi dimezzati da ballista, trabucco e cannone. In mischia va un po\' peggio.']}];
const fname=(f,s,cav)=>{const c=S.civ[s],a=S.age[s],q=forme[f];return cav?f==1?q.c[c*4+a]:q.c:q.n[c][a]};
const B={
 centro:{n:'Centro',s:4,hp:1700,cost:[0,500,300,0],t:120,age:0,pop:12,vis:9,shoot:[6.5,9],d:'Crea lavoratori e fa avanzare di epoca. Se cade, hai perso.'},
 casa:{n:'Casa',s:2,hp:320,cost:[0,45,0,0],t:14,age:0,pop:8,vis:4,d:'Alloggi per 8 persone.'},
 fattoria:{n:'Campo',s:3,hp:260,cost:[0,60,0,0],t:14,age:0,slots:4,res:0,vis:3,pass:1,d:'Cibo costante. Fino a 4 lavoratori.'},
 recinto:{n:'Allevamento',s:3,hp:260,cost:[40,70,0,0],t:16,age:0,slots:3,res:0,vis:3,pass:1,d:'Le pecore si moltiplicano: rende molto, ma pochi capi crescono piano.'},
 porto:{n:'Porto',s:2,hp:420,cost:[0,110,0,0],t:22,age:0,vis:6,shore:1,d:'Costruisce barche che pescano da sole. Va messo sulla riva.'},
 segheria:{n:'Segheria',s:2,hp:340,cost:[0,60,0,0],t:14,age:0,slots:6,res:1,node:1,vis:4,d:'I boscaioli abbattono gli alberi vicini. Fino a 6.'},
 cava:{n:'Cava',s:2,hp:340,cost:[0,70,0,0],t:14,age:0,slots:6,res:2,node:2,vis:4,d:'Pietra dalle rocce vicine. Fino a 6.'},
 miniera:{n:'Miniera d\'oro',s:2,hp:340,cost:[0,70,0,0],t:14,age:0,slots:6,res:3,node:3,vis:4,d:'Oro dai filoni vicini. Fino a 6.'},
 caserma:{n:'Caserma',s:3,hp:800,cost:[0,130,0,0],t:26,age:0,vis:6,d:'Addestra lance e spade.'},
 poligono:{n:'Campo di tiro',s:3,hp:700,cost:[0,140,0,0],t:26,age:0,vis:6,d:'Addestra i tiratori.'},
 scuderia:{n:'Scuderia',s:3,hp:750,cost:[0,160,0,0],t:28,age:1,vis:6,d:'Addestra la cavalleria.'},
 fucina:{n:'Fucina',s:2,hp:600,cost:[0,120,40,0],t:24,age:0,vis:4,d:'Migliora armi e corazze di tutti i soldati.'},
 mercato:{n:'Mercato',s:3,hp:600,cost:[0,140,0,0],t:24,age:1,vis:5,d:'Scambia risorse con oro.'},
 biblio:{n:'Biblioteca',s:3,hp:650,cost:[0,150,80,0],t:30,age:1,vis:5,d:'Carriole, malta e carte. Gli attrezzi si migliorano dove si usano: segheria, cava, miniera, campi.'},
 tempio:{n:'Tempio o chiesa',s:3,hp:800,cost:[0,120,120,0],t:30,age:1,vis:6,d:'Cura chi sta vicino, prepara i guaritori che seguono l\'esercito e tratta le tregue.'},
 officina:{n:'Officina d\'assedio',s:3,hp:750,cost:[0,200,60,0],t:32,age:1,vis:5,d:'Costruisce macchine d\'assedio.'},
 posta:{n:'Stazione di posta',s:2,hp:420,cost:[40,110,0,0],t:22,age:1,vis:10,d:'Chi passa vicino va più svelto, lavoratori compresi. Manda corrieri a vedere cosa fa il nemico.'},
 torre:{n:'Torre',s:1,hp:650,cost:[0,40,90,0],t:24,age:1,vis:9,shoot:[7,8],d:'Tira ai nemici vicini. Dentro ci stanno 5 persone. Si rinforza due volte.'},
 rocca:{n:'Rocca',s:4,hp:2600,cost:[0,200,450,0],t:80,age:2,vis:10,pop:10,shoot:[8,18],d:'Fortezza che tira lontano, costruisce macchine d\'assedio e ripara 20 persone. Serve per l\'ultima epoca.'},
 mura:{n:'Mura',s:1,hp:260,cost:[0,6,0,0],t:4,age:0,vis:2,wall:1,d:'Trascina per tracciarle. Nascono in legno, poi si potenziano.'},
 porta:{n:'Porta',s:1,hp:360,cost:[0,30,0,0],t:8,age:0,vis:3,wall:1,gate:1,d:'La attraversano solo i tuoi. Si può aprire anche in un muro già fatto: clicca sul muro.'}};
const bnames={posta:[['Stazione di posta','Mutatio','Stazione dei messi','Posta dei Tasso'],['Stazione di posta','Stazione di posta','Stazione del barid','Menzil']],centro:[['Foro','Foro imperiale','Palazzo imperiale','Residenza imperiale'],['Palazzo del faraone','Palazzo tolemaico','Cittadella','Palazzo del pascià']],tempio:[['Tempio','Tempio','Chiesa','Cattedrale'],['Tempio','Tempio','Moschea','Moschea ottomana']],rocca:[['Castrum','Castrum','Castello','Fortezza bastionata'],['Fortezza','Fortezza','Fortezza mamelucca','Fortezza ottomana']],biblio:[['Biblioteca','Biblioteca','Scriptorium','Università'],['Casa della vita','Biblioteca','Madrasa','Madrasa']]};
const ageCost=[null,[450,150,0,0],[850,0,0,350],[1200,0,300,800]],ageTime=[0,45,60,75];
const ageReq=[null,{n:'Caserma e altri 2 edifici di produzione',f:(S,s)=>has(S,s,'caserma')&&S.b.filter(b=>b.s==s&&b.done&&(B[b.k].res!=null||b.k=='porto')).length>=3},{n:'2 tra scuderia, fucina, mercato, biblioteca, tempio, officina',f:(S,s)=>['scuderia','fucina','mercato','biblio','tempio','officina'].filter(k=>has(S,s,k)).length>=2},{n:'Rocca',f:(S,s)=>has(S,s,'rocca')}];
// Potenziamenti (fucina), scoperte (biblioteca), mura (centro)
const T={
 lame1:{n:'Affilatura',at:'fucina',age:0,cost:[80,0,0,40],t:25,d:'Lance, spade e cavalli: +15% danni.'},lame2:{n:'Acciaio temprato',at:'fucina',age:1,cost:[160,0,0,120],t:35,req:'lame1',d:'Ancora +15% danni in mischia.'},lame3:{n:'Forgia ad acqua',at:'fucina',age:2,cost:[260,0,0,240],t:45,req:'lame2',d:'Ancora +20% danni in mischia.'},
 tiro1:{n:'Punte in ferro',at:'fucina',age:0,cost:[0,90,0,40],t:25,d:'Tiratori e torri: +15% danni.'},tiro2:{n:'Mira addestrata',at:'fucina',age:1,cost:[0,170,0,120],t:35,req:'tiro1',d:'Tiratori: +15% danni e +0,5 di portata.'},tiro3:{n:'Polvere granulata',at:'fucina',age:3,cost:[0,250,0,260],t:45,req:'tiro2',d:'Tiratori e assedio: +20% danni.'},
 cor1:{n:'Imbottiture',at:'fucina',age:0,cost:[110,0,0,0],t:25,d:'Soldati: +12% vita.'},cor2:{n:'Cotte di maglia',at:'fucina',age:1,cost:[180,0,0,110],t:35,req:'cor1',d:'Soldati: ancora +15% vita.'},cor3:{n:'Piastre',at:'fucina',age:2,cost:[280,0,0,240],t:45,req:'cor2',d:'Soldati: ancora +18% vita.'},
 aratro:{n:'Aratro pesante',at:'fattoria',age:1,cost:[0,140,0,60],t:30,d:'Campi: +25%.'},selez:{n:'Selezione dei capi',at:'recinto',age:1,cost:[120,60,0,0],t:30,d:'Le greggi crescono il 40% più in fretta.'},reti:{n:'Reti a strascico',at:'porto',age:1,cost:[0,120,0,40],t:30,d:'Barche: +35% pescato.'},sega:{n:'Sega a telaio',at:'segheria',age:1,cost:[100,80,0,0],t:30,d:'Boscaioli: +25%.'},cunei:{n:'Cunei e argani',at:'cava',at2:'miniera',age:1,cost:[120,80,0,0],t:30,d:'Pietra e oro: +25%.'},
 aratro2:{n:'Rotazione dei campi',at:'fattoria',age:2,cost:[0,220,0,120],t:35,req:'aratro',nu:1,d:'Campi: ancora +20%.'},sega2:{n:'Buoi da traino',at:'segheria',age:2,cost:[220,120,0,0],t:35,req:'sega',nu:1,d:'Boscaioli: ancora +20%.'},cunei2:{n:'Gru a ruota',at:'cava',at2:'miniera',age:2,cost:[200,180,0,0],t:35,req:'cunei',nu:1,d:'Pietra e oro: ancora +20%.'},
 ricambi:{n:'Cavalli di ricambio',at:'posta',age:2,cost:[160,0,0,100],t:30,nu:1,d:'Le stazioni aiutano da più lontano e fanno andare ancora più svelti. I corrieri restano a guardare più a lungo.'},
 carri:{n:'Carriole',at:'biblio',age:2,cost:[200,150,0,0],t:35,d:'I lavoratori camminano e portano il 20% in più.'},malta:{n:'Malta idraulica',at:'biblio',age:2,cost:[0,100,200,0],t:40,d:'Edifici: +30% resistenza.'},carte:{n:'Cartografia',at:'biblio',age:1,cost:[60,0,0,60],t:25,d:'Rivela tutta la mappa e aumenta la vista.'},
 torri1:{n:'Torri rinforzate',at:'torre',age:2,cost:[0,100,200,0],t:35,d:'Tutte le torri: +40% vita, +1 di portata e due colpi alla volta.'},torri2:{n:'Torri con cannone',at:'torre',age:3,cost:[0,0,300,250],t:45,req:'torri1',d:'Tutte le torri sparano palle di cannone, che colpiscono anche chi sta accanto.'},
 feritoie:{n:'Feritoie',at:'rocca',age:2,cost:[0,150,150,0],t:35,d:'Torri, centro e rocca: +1 di portata e +25% danni.'},leva:{n:'Arruolamento',at:'rocca',age:2,cost:[200,0,0,150],t:40,d:'I soldati si addestrano il 30% più in fretta.'},
 medici:{n:'Infermeria',at:'tempio',age:1,cost:[120,0,0,80],t:30,d:'Qui i feriti guariscono al doppio della velocità, e da più lontano. Anche i guaritori curano di più.'},
 mura1:{n:'Mura in pietra',at:'centro',age:1,cost:[0,0,200,0],t:30,d:'Tutte le palizzate diventano di pietra.'},mura2:{n:'Bastioni',at:'centro',age:3,cost:[0,0,350,100],t:40,req:'mura1',d:'Mura spesse che reggono i cannoni.'}};
// Chi può addestrare chi: la rocca costruisce le macchine d'assedio della sua epoca, senza passare dall'officina
const fa=(k,bk)=>units[k].at==bk||k=='assedio'&&bk=='rocca'&&S.sc==null,livA=(s,k,bk)=>bk=='rocca'?max(lvlOf(s,k),min(3,S.age[s])):lvlOf(s,k);
const at=(id,k)=>T[id].at==k||T[id].at2==k,civU=u=>u.cz??S.civ[u.s],MAXP=6;
const RIPARO={centro:25,rocca:20,torre:5},DENTRO=b=>b.g?b.g.length:0;
const evCost=[null,[120,60,0,40],[220,80,0,140],[320,0,0,280]];

// ---------- Mappa: simmetrica rispetto al centro, quindi equa
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const HOME=[[14,57],[57,14]];
// tp: '' fiume (il numero casuale segue sempre la stessa strada, così i salvataggi vecchi ritrovano la loro mappa), 'oasi', 'passo', 'istmo'
function makeMap(seed,croc,tp=''){if(croc)tp='';const r=rng(seed),t=new Uint8Array(M*M),amt=new Int16Array(M*M),id=(x,y)=>y*M+x,A=2+r()*3.5,Bq=(r()-.5)*4;
 const set=(x,y,v,a)=>{if(x<0||y<0||x>=M||y>=M)return;for(const[p,q]of[[x,y],[M-1-x,M-1-y]]){const i=id(p,q);if(t[i]>=4||croc&&hyp(p-35.5,q-35.5)<8)continue;t[i]=v;amt[i]=a}};
 // 0 erba 1 bosco 2 roccia 3 oro 4 acqua 5 guado
 if(!tp)for(let y=0;y<M;y++)for(let x=0;x<M;x++){const k=(x+y)/(2*M-2),c=(x-y)+A*Math.sin(k*2*Math.PI)+Bq*Math.sin(k*4*Math.PI),w=3.4+1.6*Math.cos(k*6*Math.PI);if(abs(c)<w)t[id(x,y)]=[.17,.5,.83].some(f=>abs(k-f)<.028)?5:4}
 // le mappe nuove riempiono metà delle caselle: l'altra metà è la stessa girata di mezzo giro
 const meta=f=>{for(let i=0;i<M*M/2;i++)f(i%M,i/M|0)},sp=(x,y,v,a=0)=>{for(const i of[id(x,y),M*M-1-id(x,y)]){t[i]=v;amt[i]=a}},GOLE=[[.5,.045],[.17,.032],[.83,.032]];
 if(tp=='oasi')meta((x,y)=>{const d=hyp(x-35.5,y-35.5),w=6.4+1.3*Math.sin(2*Math.atan2(y-35.5,x-35.5)+A);if(d<w)sp(x,y,4);else if(d<w+3.6&&d>w+.9&&r()<.4)sp(x,y,1,110)});
 if(tp=='passo')meta((x,y)=>{const k=(x+y)/(2*M-2),c=(x-y)+A*.9*Math.sin(k*2*Math.PI),w=3.2+1.2*Math.cos(k*6*Math.PI+1.2*Math.PI);if(abs(c)<w&&!GOLE.some(([f,g])=>abs(k-f)<g))sp(x,y,abs(c)<w-1.3||r()<.55?2:1,abs(c)<w-1.3?900:300)});
 if(tp=='istmo')meta((x,y)=>{const s=x+y-(M-1),d=x-y;if(abs(s)>14+13*Math.min(1,abs(d)/40)**1.4+A*.5*Math.sin(d*.21)*Math.sign(s))sp(x,y,4)});
 const[hx,hy]=HOME[0],lake=[r()<.5?[hx+15,hy+7]:[hx-6,hy-17]][0];
 if(tp!='istmo')for(let y=0;y<M;y++)for(let x=0;x<M;x++)if(hyp((x-lake[0])/1.25,y-lake[1])<3.7+Math.sin(x*1.3+y)*.4){for(const[p,q]of[[x,y],[M-1-x,M-1-y]])if(t[id(p,q)]!=5)t[id(p,q)]=4}
 // crociata: al centro un'altura asciutta con la città contesa (6 = case della città, non attraversabili)
 if(croc)for(let y=28;y<44;y++)for(let x=28;x<44;x++){const d=hyp(x-35.5,y-35.5);if(d<7.2)t[id(x,y)]=0;if(abs(x-35.5)<2&&abs(y-35.5)<2)t[id(x,y)]=6}
 const wet=(x,y,d)=>{for(let j=-d;j<=d;j++)for(let i=-d;i<=d;i++){const X=x+i,Y=y+j;if(X>=0&&Y>=0&&X<M&&Y<M&&t[id(X,Y)]>=4)return true}return false};
 const blob=(cx,cy,R,v,a,keep=6.5)=>{for(let y=-R-1|0;y<=R+1;y++)for(let x=-R-1|0;x<=R+1;x++){const X=cx+x|0,Y=cy+y|0;if(hyp(x,y)<R*(.75+r()*.45)&&X>0&&Y>0&&X<M-1&&Y<M-1&&hyp(X-hx,Y-hy)>keep&&!wet(X,Y,v==1?0:1))set(X,Y,v,a)}};
 const spot=(d,g)=>{for(let i=0;i<60;i++){const a=r()*6.28,x=hx+Math.cos(a)*d|0,y=hy+Math.sin(a)*d|0;if(x>3&&y>3&&x<M-4&&y<M-4&&!wet(x,y,2)&&!g.some(q=>hyp(q[0]-x,q[1]-y)<7)){g.push([x,y]);return[x,y]}}return[hx-8,hy-3]};
 const g=[];let p=spot(10,g);blob(...p,3.2,1,110);p=spot(11,g);blob(...p,3.1,1,110);p=spot(9.5,g);blob(...p,1.5,3,420);p=spot(10,g);blob(...p,1.5,2,420);
 for(let i=0;i<(tp=='oasi'?6:15);i++){const x=2+r()*(M-4)|0,y=2+r()*(M-4)|0;if(y-x>6&&hyp(x-hx,y-hy)>14)blob(x,y,2+r()*3,1,110,12)}
 for(let i=0;i<5;i++){const x=3+r()*(M-6)|0,y=3+r()*(M-6)|0;if(y-x>7&&hyp(x-hx,y-hy)>15)blob(x,y,1.5,i%2?2:3,480,13)}
 const fish=[],ruins=[];for(let i=0;i<900&&fish.length<(tp=='istmo'?20:12);i++){const x=1+r()*(M-2)|0,y=1+r()*(M-2)|0;if(t[id(x,y)]==4&&t[id(x+1,y)]==4&&t[id(x,y+1)]==4&&t[id(x-1,y)]==4&&!fish.some(f=>hyp(f[0]-x,f[1]-y)<4.5))fish.push([x,y],[M-1-x,M-1-y])}
 if(tp!='istmo'){let x=lake[0],y=lake[1];if(!fish.some(f=>hyp(f[0]-x,f[1]-y)<3))fish.push([x,y],[M-1-x,M-1-y])}
 if(tp=='passo')meta((x,y)=>{const k=(x+y)/(2*M-2);if(abs(x-y)<10&&t[id(x,y)]<4&&GOLE.some(([f,g])=>abs(k-f)<g))sp(x,y,0)});
 if(tp=='oasi')for(const[x,y]of[[24,38],[31,47]])blob(x,y,1.5,3,480,13);
 for(let i=0;i<900&&ruins.length<(tp=='oasi'?10:6);i++){const x=3+r()*(M-6)|0,y=3+r()*(M-6)|0;if(!t[id(x,y)]&&hyp(x-hx,y-hy)>16&&hyp(M-1-x-hx,M-1-y-hy)>16&&!ruins.some(f=>hyp(f[0]-x,f[1]-y)<9))ruins.push([x,y],[M-1-x,M-1-y])}
 return{t,amt,fish,ruins}}

// ---------- Stato
let map,bl,ids,S; // S è salvabile in JSON, il resto si ricostruisce
const has=(S,s,k)=>S.b.some(b=>b.s==s&&b.k==k&&b.done);
function link(){bl=new Int32Array(M*M);ids=new Map();for(const u of S.u)ids.set(u.i,u);for(const b of S.b){ids.set(b.i,b);stamp(b,b.i)}}
function stamp(b,v){const s=B[b.k].s;for(let y=0;y<s;y++)for(let x=0;x<s;x++)bl[(b.y+y)*M+b.x+x]=v}
function newGame(o){if(o.sc!=null)return storia(o);S={v:1,seed:o.seed,t:0,diff:o.diff??1,civ:[o.civ,o.civ2??1-o.civ],res:[[220,220,100,60],[220,220,100,60]],age:[0,0],tech:[{},{}],ev:o.civ!=null?[0,1].map(s=>{const c=s?(o.civ2??1-o.civ):o.civ;return{lancia:0,spada:0,tiro:0,cavallo:c==1?0:1,assedio:1}}):0,u:[],b:[],id:1,cut:{},price:[1,1,1],ruin:[],ai:[{},{}],over:null,com:[0,1].map(()=>({xp:0,lv:1,pt:0,val:0,cmd:0,mar:0,re:0})),st:[0,1].map(()=>({made:0,kill:0,lost:0,got:0,raz:0})),bots:o.bots||[1]};
 S_shots=[];S.mode=o.mode||'';if(o.terre&&!S.mode)S.terre=o.terre;map=makeMap(S.seed,S.mode,S.terre);link();for(let s=0;s<2;s++){const[x,y]=HOME[s];const c=place('centro',x-2,y-2,s,true);for(let i=0;i<5;i++)spawn('lav',s,x-3+i*1.3,y+3.2);spawn('com',s,x+3.4,y+2.6)}
 if(S.mode)S.hold=[0,0];S.from=S.mode?2:o.start||0;if(S.from)prepare(S.from);ev=[];return S}
// Partenza da un'epoca avanzata: stessa base, truppe e potenziamenti per tutti e due
function prepare(a){for(let s=0;s<2;s++){S.age[s]=a;S.res[s]=[0,[500,500,250,250],[700,700,400,450],[900,900,600,700]][a].slice();for(const k of[0,['lame1','tiro1'],['lame1','tiro1','cor1','mura1'],['lame1','lame2','tiro1','tiro2','cor1','cor2','mura1']][a])S.tech[s][k]=1;for(const l of lines)S.ev[s][l]=a;const[hx,hy]=HOME[s],g=s?-1:1;
  for(const[k,a,b]of[['caserma',7,-7],['poligono',-2,-9],['scuderia',8,-1],['fucina',-7,-6],['tempio',-8,2],['casa',-6,6],['casa',-3,7],['casa',0,7],['casa',3,7],['fattoria',5,4],['fattoria',9,5]]){const z=B[k].s;let ok=null;for(let q=0;q<9&&!ok;q++)for(let j=-q;j<=q&&!ok;j++)for(let i=-q;i<=q;i++){const X=Math.round(hx+g*a-z/2)+i,Y=Math.round(hy+g*b-z/2)+j;if(canPlace(k,X,Y,s)){ok=[X,Y];break}}if(ok)place(k,...ok,s,true)}
  const c=comOf(s);c.l=a;c.hp=mh(c);S.com[s].pt=a;S.com[s].lv=a+1;for(let i=0;i<7;i++)spawn('lav',s,hx-3+i,hy+g*4);['spada','spada','spada','spada','lancia','lancia','lancia','tiro','tiro','tiro','tiro','cavallo','cavallo','cavallo'].slice(0,8+a*3).forEach((k,i)=>spawn(k,s,hx+g*(3+i%5*.8),hy-g*(4+(i/5|0)*.9)));for(const b of S.b)b.hp=mh(b);for(const u of S.u)u.hp=mh(u);const f=S.b.filter(b=>b.s==s&&b.k=='fattoria');S.u.filter(u=>u.s==s&&u.k=='lav').slice(0,f.length*4).forEach((u,i)=>assign(u,f[i/4|0]))}}
function holdCity(dt){const n=[0,0];for(const u of S.u)if(units[u.k].cls&&hyp(u.x-36,u.y-36)<6.5)n[u.s]++;const o=n[0]&&!n[1]?0:n[1]&&!n[0]?1:-1;if(o>=0){S.own=o}if(S.own!=null&&!(n[0]&&n[1])&&(S.hold[S.own]+=dt)>=HOLD){S.over={win:S.own,t:S.t,city:1};emit('over',S.over)}S.cn=n}
function loadGame(o){S=o;S_shots=[];if(S.sc!=null){map=disegna(root.STORIA[S.sc]);for(const q of S.terra)applica(q)}else map=makeMap(S.seed,S.mode,S.terre);for(const i in S.cut){map.amt[i]=S.cut[i];if(S.cut[i]<=0)map.t[i]=0}link();for(const u of tutti()){u.p=null;u.px=u.x;u.py=u.y}ev=[];return S}
let ev=[];const emit=(k,o)=>ev.push({k,...o});
function lvlOf(s,k){return k=='com'||k=='prete'?S.age[s]:S.ev[s][k]??0}
const comOf=s=>S.u.find(u=>u.k=='com'&&u.s==s);const auraR=s=>5+S.com[s].cmd*.8;
const mh=e=>{const T_=S.tech[e.s];if(B[e.k]){let h=B[e.k].hp*(1+.12*S.age[e.s]);if(T_.malta)h*=1.3;if(e.k=='torre'&&T_.torri1)h*=1.4;if(B[e.k].wall)h*=T_.mura2?7:T_.mura1?3.6:1;return h}const d=units[e.k];let h=d.hp;if(e.k=='com')return h*(1+.28*S.age[e.s])*(1+.18*S.com[e.s].val);if(e.k=='prete')return h*(1+.2*e.l);if(d.cls&&e.k!='com'){h*=1+.3*max(0,e.l-(e.k=='cavallo'||e.k=='assedio'?1:0));if(e.k=='cavallo'&&e.l==0)h*=.82;h*=(T_.cor1?1.12:1)*(T_.cor2?1.15:1)*(T_.cor3?1.18:1);if(civU(e)==0&&d.cls=='inf')h*=1.1}return h};
const atkOf=e=>{const d=units[e.k],q=S.tech[e.s];let a=d.atk;if(e.k=='com')return a*(1+.28*S.age[e.s])*(1+.16*S.com[e.s].val);if(d.cls&&e.k!='com')a*=1+.27*max(0,e.l-(e.k=='cavallo'||e.k=='assedio'?1:0));if(e.k=='cavallo'&&e.l==0)a*=.85;if(d.cls=='tiro')a*=(q.tiro1?1.15:1)*(q.tiro2?1.15:1)*(q.tiro3?1.2:1);else if(d.cls=='assedio')a*=q.tiro3?1.2:1;else if(d.cls)a*=(q.lame1?1.15:1)*(q.lame2?1.15:1)*(q.lame3?1.2:1);return a};
const bow=u=>u.l==0&&!u.v&&civU(u)==1&&(u.k=='cavallo'||u.k=='com');const rangeOf=u=>bow(u)?3.8:u.k=='cavallo'&&u.l==3&&civU(u)==0?2.8:units[u.k].r+(u.k=='tiro'&&S.tech[u.s].tiro2?.5:0)+(u.k=='assedio'&&u.l==3?1:0);
const tutti=()=>S.b.some(DENTRO)?[...S.u,...S.b.flatMap(b=>b.g||[])]:S.u;
function rescale(s,f){const l=[...tutti(),...S.b].filter(e=>e.s==s).map(e=>[e,e.hp/mh(e)]);f();for(const[e,r]of l)e.hp=r*mh(e)}
function spawn(k,s,x,y){const u={i:S.id++,k,s,x,y,px:x,py:y,l:lvlOf(s,k),hp:1,f:s?2.3:-.8,cd:0,o:null};u.hp=mh(u);S.u.push(u);ids.set(u.i,u);nudge(u);S.st[s].made++;return u}
function place(k,x,y,s,done){const b={i:S.id++,k,s,x,y,hp:0,pr:done?1:0,done:!!done,q:[],cd:0};if(k=='recinto')b.h=3;b.hp=mh(b)*(done?1:.12);S.b.push(b);ids.set(b.i,b);stamp(b,b.i);return b}
const pop=s=>S.u.reduce((a,u)=>a+(u.s==s),0)+S.b.reduce((a,b)=>a+(b.s==s?DENTRO(b):0),0)+S.b.reduce((a,b)=>a+(b.s==s?b.q.filter(q=>q.k=='u'&&q.on).length:0),0);
const cap=s=>min(80,(S.tetto&&!s?S.tetto:0)+S.b.reduce((a,b)=>a+(b.s==s&&b.done?B[b.k].pop||0:0),0));
const can=(s,c)=>c.every((v,i)=>S.res[s][i]>=v);const pay=(s,c,k=1)=>c.forEach((v,i)=>S.res[s][i]-=v*k);
const bAge=(k,s)=>k=='tempio'&&S.sc==null?0:k=='scuderia'&&S.civ[s]==1?0:B[k].age;
const bCost=(k,s)=>B[k].wall&&S.tech[s].mura1?(k=='mura'?[0,0,8,0]:[0,10,30,0]):B[k].cost;

// ---------- Tregua: un dono in oro compra tre minuti di pace
const TREGUA=180,pace=()=>S.pace>S.t,armata=s=>S.u.reduce((a,u)=>a+(u.s==s&&units[u.k].cls&&u.k!='com'?1+.3*u.l:0),0);
const doni=s=>Math.round([120,180,260,360][S.age[s]]*(1+.5*(S.paceN||0))*min(2.4,max(.7,(armata(1-s)+3)/(armata(s)+3)))/10)*10;
function tregua(da,oro){S.res[da][3]-=oro;S.res[1-da][3]+=oro;S.pace=S.t+TREGUA;S.paceN=(S.paceN||0)+1;S.paceA=0;S.off=null;S_shots=[];
 for(const u of S.u){u.tg=0;u.br=0;if(u.o&&u.o.k=='t'){u.o=null;u.p=null}else if(u.o&&u.o.k=='a'&&S.bots.includes(u.s)){const b=S.b.find(b=>b.s==u.s&&b.k=='centro');u.o=b?{k:'m',x:b.x+(b.x<36?7:-3),y:b.y+(b.y<36?7:-3)}:null;u.p=null}}
 for(const a of S.ai)if(a){a.go=0;a.wait=S.pace+[60,30,15][S.diff]}emit('tregua',{da,oro})}
function passaTregua(){if(S.off&&S.t>S.off.f)S.off=null;if(!S.pace)return;if(S.pace-S.t<30&&!S.paceA){S.paceA=1;if(pace())emit('trePoco',{})}if(!pace()){S.pace=0;S.paceNo=S.t+150;emit('treFine',{})}}
// ---------- Terreno e percorsi
const inb=(x,y)=>x>=0&&y>=0&&x<M&&y<M;
// costo di passaggio: 0 bloccato
function pc(i,s,water,fight){const t=map.t[i];if(water)return t==4&&!bl[i]?1:0;if(t>=1&&t<=4||t==6)return 0;const id=bl[i];if(!id)return t==5?1.4:1;const b=ids.get(id);if(!b)return 1;const d=B[b.k];if(d.pass)return 1.15;if(b.s==s)return d.gate&&b.done?1:0;return fight&&!pace()?14:0}
const Gs=new Float32Array(M*M),Pr=new Int32Array(M*M),Mk=new Int32Array(M*M);let mk=0;const hp_=[];
function hpush(v,k){let i=hp_.length;hp_.push([k,v]);while(i){const p=i-1>>1;if(hp_[p][0]<=k)break;hp_[i]=hp_[p];i=p}hp_[i]=[k,v]}
function hpop(){const r=hp_[0],e=hp_.pop();if(hp_.length){let i=0;const n=hp_.length;for(;;){let c=i*2+1;if(c>=n)break;if(c+1<n&&hp_[c+1][0]<hp_[c][0])c++;if(hp_[c][0]>=e[0])break;hp_[i]=hp_[c];i=c}hp_[i]=e}return r[1]}
function path(u,tx,ty,rect){const w=units[u.k].water,fight=units[u.k].cls,sx=u.x|0,sy=u.y|0,st=sy*M+sx;mk++;hp_.length=0;
 const h=(x,y)=>{let dx,dy;if(rect){dx=max(rect[0]-1-x,0,x-rect[2]);dy=max(rect[1]-1-y,0,y-rect[2+1])}else{dx=abs(x-(tx|0));dy=abs(y-(ty|0))}return max(dx,dy)+.414*min(dx,dy)};
 Gs[st]=0;Pr[st]=-1;Mk[st]=mk;let best=st,bh=h(sx,sy),n=0;hpush(st,bh);const shut=new Uint8Array(M*M);
 while(hp_.length&&n<4200){const c=hpop();if(shut[c])continue;shut[c]=1;n++;const cx=c%M,cy=c/M|0,H=h(cx,cy);if(H<bh){bh=H;best=c}if(H<.01){best=c;break}
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){if(!i&&!j)continue;const x=cx+i,y=cy+j;if(!inb(x,y))continue;const q=y*M+x;if(shut[q])continue;const co=pc(q,u.s,w,fight);if(!co)continue;if(i&&j&&(!pc(cy*M+x,u.s,w,0)||!pc(y*M+cx,u.s,w,0)))continue;const g=Gs[c]+co*(i&&j?1.414:1);if(Mk[q]!=mk||g<Gs[q]){Gs[q]=g;Pr[q]=c;Mk[q]=mk;hpush(q,g+h(x,y)*1.02)}}}
 const p=[];for(let c=best;c!=-1&&c!=st;c=Pr[c])p.push([c%M+.5,(c/M|0)+.5]);p.reverse();
 // accorcia dove la linea è libera
 const o=[];let a=[u.x,u.y],k=0;while(k<p.length){let j=k;for(let n=min(p.length-1,k+7);n>k;n--)if(clear(a,p[n],u.s,w)){j=n;break}o.push(p[j]);a=p[j];k=j+1}
 if(!rect&&bh<.01&&o.length)o[o.length-1]=[tx,ty];return o}
function clear(a,b,s,w){const d=hyp(b[0]-a[0],b[1]-a[1]),n=Math.ceil(d*3);for(let i=1;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,y=a[1]+(b[1]-a[1])*i/n;for(const[p,q]of[[-.28,-.28],[.28,.28],[-.28,.28],[.28,-.28]]){const X=x+p|0,Y=y+q|0;if(!inb(X,Y)||!pc(Y*M+X,s,w,0))return false}}return true}
function nudge(u){const w=units[u.k].water;if(inb(u.x|0,u.y|0)&&pc((u.y|0)*M+(u.x|0),u.s,w,0))return;for(let r=1;r<9;r++){let b=null,bd=99;for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const X=(u.x|0)+x,Y=(u.y|0)+y;if(inb(X,Y)&&pc(Y*M+X,u.s,w,0)){const d=hyp(X+.5-u.x,Y+.5-u.y);if(d<bd){bd=d;b=[X+.5,Y+.5]}}}if(b){u.x=b[0];u.y=b[1];u.p=null;return}}}
/** Il posto in schiera è dentro un muro o nell'acqua: la casella libera più vicina non ancora presa da un compagno. */
function postoLibero(u,x,y,presi,da){const w=units[u.k].water;let b=null,bd=99;for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){const X=(x|0)+i,Y=(y|0)+j,q=Y*M+X;if(!inb(X,Y)||presi.has(q)||!pc(q,u.s,w,0))continue;const d=hyp(X+.5-x,Y+.5-y);if(d<bd&&(!da||clear(da,[X+.5,Y+.5],u.s,w))){bd=d;b=q}}if(b==null)return null;presi.add(b);return[b%M+.5,(b/M|0)+.5]}
const rectOf=b=>{const s=B[b.k].s;return[b.x,b.y,b.x+s,b.y+s]};
const reach=(u,e)=>{if(B[e.k]){const r=rectOf(e);return hyp(max(r[0]-u.x,0,u.x-r[2]),max(r[1]-u.y,0,u.y-r[3]))}return max(0,hyp(e.x-u.x,e.y-u.y)-.35)};
const mid=e=>B[e.k]?[e.x+B[e.k].s/2,e.y+B[e.k].s/2]:[e.x,e.y];

let budget=0;
function go(u,x,y,rect,dt){ // true se arrivato
 const w=units[u.k];if(!u.p||hyp(x-u.gx,y-u.gy)>1.2||u.rp<=0){if(budget<=0&&u.p==null)return false;if(budget>0){budget--;u.p=path(u,x,y,rect);u.gx=x;u.gy=y;u.rp=4+(u.i%10)*.3}}u.rp-=dt;
 if(!u.p.length)return true;
 // a un passo dal posto, ma i compagni lo occupano: dopo un po' si ferma lì invece di spingere per sempre
 if(!rect&&u.o&&!u.tg&&(u.o.k=='m'||u.o.k=='a')&&hyp(u.o.x-u.x,u.o.y-u.y)<1.35){if((u.ap=(u.ap||0)+dt)>2.5){u.ap=0;u.p=[];return true}}else u.ap=0;
 const[X,Y]=u.p[0],dx=X-u.x,dy=Y-u.y,d=hyp(dx,dy);let sp=w.sp*(u.k=='com'?1+.07*S.com[u.s].mar:u.au&&w.cls?1.08+.04*S.com[u.s].mar:1)*(u.k=='lav'&&S.tech[u.s].carri?1.2:1)*(u.lento||1)*(u.po&&!w.water?1+u.po:1)*(S.sc!=null&&u.k!='elefante'&&w.cls?.88:1);if(u.fz==1)sp*=w.cls=='inf'?.76:w.cls=='cav'?.96:.88;else if(u.fz==2)sp*=1.06;if(u.pa&&u.o&&(u.o.k=='a'||u.fz==1&&u.o.k=='m')&&!u.tg)sp=min(sp,u.pa);if(map.t[(u.y|0)*M+(u.x|0)]==5)sp*=.7;const st=min(d,sp*dt),nx=u.x+dx/(d||1)*st,ny=u.y+dy/(d||1)*st;
 const i=((Y|0)*M+(X|0)),fx=u.x+dx/(d||1)*.45,fy=u.y+dy/(d||1)*.45,j=(min(M-1,max(0,fy))|0)*M+(min(M-1,max(0,fx))|0);if(d>.05&&!pc(j,u.s,w.water,0)&&j!=((u.y|0)*M+(u.x|0))){const b=ids.get(bl[j]);if(b&&b.s!=u.s&&w.cls&&!pace()){u.br=b.i;return false}u.rp=0;if((u.stk=(u.stk||0)+1)>12){u.p=[];u.stk=0;return true}return false}
 u.stk=0;u.f=Math.atan2(dx,dy);u.x=nx;u.y=ny;u.mv=1;if(u.fz==1)u.car=min(9,(u.car||0)+st);if(d<=st+.06||d<.15){u.p.shift();if(!u.p.length)return true}return false}

// ---------- Disposizioni: effetti in battaglia
const inf_=u=>units[u.k].cls=='inf',salda=u=>u.fz==1&&u.sr&&inf_(u);
const forzaF=(u,e)=>{const c=units[u.k].cls;let a=1;if(u.fz==1&&c=='cav'&&u.car>2.6)a*=1.6;if(salda(u)&&u.k=='lancia'&&units[e.k].cls=='cav')a*=1.25;if(u.fz==2&&(c=='inf'||c=='cav'))a*=.86;if(salda(u)&&u.k=='spada')a*=.9;return a};
/** Da che parte arriva il colpo: 0 davanti, 1 sul fianco, 2 alle spalle. Macchine ed elefanti non hanno un fronte. */
const lato=(e,x,y)=>{if(B[e.k]||!units[e.k].cls||e.k=='assedio'||e.k=='elefante')return 0;const dx=x-e.x,dy=y-e.y,d=hyp(dx,dy);if(d<.05)return 0;const c=(dx*Math.sin(e.f)+dy*Math.cos(e.f))/d;return c>.35?0:c>-.5?1:2};
// Nella storia gli aggiramenti del computer pesano la metà: le battaglie sono già in salita
const paraM=(u,e,l=lato(e,u.x,u.y))=>{const m=l&&S.sc!=null&&u.s?.5:1;return salda(e)?[.72,1+.3*m,1+.65*m][l]:(1+[0,.25,.5][l]*m)*(e.fz==2&&units[u.k].cls=='cav'?1.2:1)};
/** La testuggine romana copre anche lati e testa: dalle frecce ripara tutt'intorno. Gli altri ranghi serrati solo davanti. */
const testug=e=>civU(e)==0&&S.age[e.s]<2;
const paraT=(kind,e,x,y)=>{if(B[e.k])return 1;const g=kind=='masso'||kind=='palla';if(g)return e.fz==2?.55:salda(e)?1.4:1;return salda(e)?(kind=='piombo'?1:x==null||testug(e)?.5:[.5,.75,1][lato(e,x,y)]):e.fz==2?.85:1};
/** Chi è in ordine chiuso ha bisogno di compagni accanto: da solo non è una testuggine. */
function ranghi(){const g=new Map();for(const u of S.u)if(u.fz==1&&inf_(u)){const k=(u.y|0)*M+(u.x|0);(g.get(k)||g.set(k,[]).get(k)).push(u)}
 for(const l of g.values())for(const u of l){let n=0,d=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const m=g.get(((u.y|0)+j)*M+(u.x|0)+i);if(m)for(const v of m)if(v!=u&&v.s==u.s){const x=v.x-u.x,y=v.y-u.y,q=hyp(x,y);if(q<1.35){n++;if((x*Math.sin(u.f)+y*Math.cos(u.f))>.35*q+.08)d=1}}}u.sr=n>=3?1:0;u.dt=d}}
/** Posti in schiera: fanti davanti, tiratori dietro, macchine in fondo, cavalli alle ali, comandante dietro il centro. */
function schiera(us,x,y,fr){const n=us.length,cx=us.reduce((a,u)=>a+u.x,0)/n,cy=us.reduce((a,u)=>a+u.y,0)/n,D=hyp(x-cx,y-cy);let f=Math.atan2(x-cx,y-cy);if(D<1.5)f=Math.atan2(us.reduce((a,u)=>a+Math.sin(u.f),0),us.reduce((a,u)=>a+Math.cos(u.f),0));if(fr!=null)f=fr;
 const fx=Math.sin(f),fy=Math.cos(f),rx=-fy,ry=fx,av=u=>(u.x-cx)*fx+(u.y-cy)*fy,la=u=>(u.x-cx)*rx+(u.y-cy)*ry,fz=us.filter(u=>u.fz==1).length*2>n?1:us.filter(u=>u.fz==2).length*2>n?2:0,p=[.76,.58,1.35][fz],P=new Map(),di=(...k)=>us.filter(u=>k.includes(u.k));
 let d=0,larg=0;const file=(L,w,q)=>{L.sort((a,b)=>av(b)-av(a));for(let i=0;i<L.length;i+=w){const r=L.slice(i,i+w).sort((a,b)=>la(a)-la(b));r.forEach((u,j)=>P.set(u,[(j-(r.length-1)/2)*q,d]));larg=max(larg,(r.length-1)/2*q);d+=q}};
 const I=[...di('lancia'),...di('spada')],A=di('tiro'),w=max(3,Math.ceil(Math.sqrt((I.length||A.length)*[2.3,1.3,2.6][fz])));if(fz==1&&S.civ[us[0].s]==0||!di('lancia').length||!di('spada').length)file(I,w,p);else{file(di('lancia'),w,p);file(di('spada'),w,p)}
 const c0=d;if(A.length){d+=.15;file(A,max(w,Math.ceil(Math.sqrt(A.length*2))),max(.72,p))}const E=di('elefante');if(E.length)file(E,max(2,E.length),2);const Z=di('assedio');if(Z.length){d+=.5;file(Z,max(2,Math.ceil(Z.length/2)),1.5)}
 const K=di('cavallo').sort((a,b)=>la(a)-la(b)),solo=!P.size;if(solo&&K.length)file(K,max(2,Math.ceil(Math.sqrt(K.length*1.7))),fz==2?1.7:1.05);else{const m=K.length>>1;K.forEach((u,i)=>{const sx=i<m,j=sx?m-1-i:i-m,q=fz==2?1.7:1.05;P.set(u,[(sx?-1:1)*(larg+1.25+(j>>1)*q),(j&1)*1.15])})}
 di('prete').forEach((u,i,L)=>P.set(u,[(i-(L.length-1)/2)*.95,d+.2]));for(const u of di('com'))P.set(u,[0,c0+(A.length?-.3:.4)]);const g=d/2-.3;return us.map(u=>{const[a,b]=P.get(u)||[0,0];return[x+rx*a-fx*(b-g),y+ry*a-fy*(b-g),f]})}

// ---------- Combattimento
// A Facile, nella partita libera, i colpi del computer pesano meno
const mano=s=>S.sc==null&&S.diff==0&&S.bots.length==1&&S.bots[0]==s?.72:1,rito=s=>S.rito&&S.rito[s]>S.t;
function dmgTo(u,e){const d=units[u.k],v=d.vs||{};let a=atkOf(u)*mano(u.s)*(rito(u.s)&&d.cls?1.15:1)*(S.sc!=null&&!B[e.k]?.55:1);if(B[e.k]){a*=v.bld||(d.cls=='tiro'?.22:d.cls=='cav'?.5:.7);if(B[e.k].wall&&d.cls!='assedio')a*=.55;if(S.t>1500)a*=1+(S.t-1500)/600}else a*=v[e.k]||v[units[e.k].cls]||1;if(bow(u))a*=.8;if(!B[e.k])a*=forzaF(u,e);if(u.au&&u.k!='com')a*=1.12+.05*S.com[u.s].cmd;return a}
function hurt(e,a,s,x,y){if(e.hp<=0)return;e.hp-=a;e.ht=S.t;if(!B[e.k]&&!e.tg&&!e.o&&units[e.k].cls){const f=nearest(e,7);if(f)e.tg=f.i}emit('hit',{e:e.i,s:e.s,x:mid(e)[0],y:mid(e)[1],b:!!B[e.k]});
 if(e.hp>0)return;S.st[s].kill+=B[e.k]?0:1;{const c=comOf(s);if(c&&c!=e&&hyp(c.x-x,c.y-y)<11)xp(s,B[e.k]?(B[e.k].wall?3:25):units[e.k].cls?10:4)}if(e.k=='com')S.com[e.s].re=S.t+40+8*S.com[e.s].lv;S.st[e.s].lost+=B[e.k]?0:1;ids.delete(e.i);if(B[e.k]){S.st[s].raz++;stamp(e,0);esci(e);S.b=S.b.filter(b=>b!=e);for(const q of e.q)if(q.on||q.k!='u')pay(e.s,q.c,-1);emit('raze',{b:e});if(e.k=='centro'&&!S.b.some(b=>b.s==e.s&&b.k=='centro')&&!(S.sc!=null&&e.s)){S.over={win:1-e.s,t:S.t};emit('over',S.over)}}else{S.u=S.u.filter(q=>q!=e);emit('die',{u:e,x,y,big:a>40})}}
function xp(s,a){const c=S.com[s];if(c.lv>=10)return;c.xp+=a;while(c.xp>=30+c.lv*25&&c.lv<10){c.xp-=30+c.lv*25;c.lv++;c.pt++;emit('level',{s,lv:c.lv})}}
function shot(from,x,y,z,e,a,s,kind,sp){const[tx,ty]=mid(e),d=hyp(tx-x,ty-y);S_shots.push({x,y,z,tx,ty,e:e.i,a,s,kind,t:0,T:max(.12,d/sp),spl:kind.spl||0,b:!!B[e.k]});emit('shot',{x,y,z,tx,ty,T:max(.12,d/sp),kind:kind.n,s,tz:B[e.k]?.9:.55})}
let S_shots=[];
function shotKind(u){if(u.k=='assedio')return{n:['','masso','masso','palla'][u.l]==''?'masso':(civU(u)==0&&u.l==1?'dardo':u.l==3?'palla':'masso'),spl:u.l==1&&civU(u)==0?.5:1.1};if(u.k=='tiro')return{n:civU(u)==0?['giavellotto','freccia','dardo','piombo'][u.l]:['freccia','freccia','freccia','piombo'][u.l]};return{n:u.k=='cavallo'&&u.l==3?'piombo':'freccia'}}
function nearest(u,r,noB){if(pace())return null;let b=null,bd=r;for(const e of S.u)if(e.s!=u.s){if(e.cv>S.t&&e.cvs==u.s)continue;if(units[e.k].water&&units[u.k]?.r<2)continue;if(e.k=='elefante'&&(e.paz||e.o&&e.o.k=='m')&&units[u.k]?.cls!='tiro')continue;const d=hyp(e.x-u.x,e.y-u.y)-(units[e.k].cls?0:-1.5);if(d<bd){bd=d;b=e}}if(!b&&!noB)for(const e of S.b)if(e.s!=u.s){const d=reach(u,e)+(B[e.k].wall?3:B[e.k].shoot?0:1);if(d<bd){bd=d;b=e}}return b}
function fight(u,e,dt){const d=units[u.k],r=rangeOf(u),q=reach(u,e);if(u.br){const w=ids.get(u.br);if(!w)u.br=0;else if(w!=e){if(reach(u,w)<=max(r,.8))return strike(u,w);}}
 if(q<=r&&!(d.min&&q<d.min&&!B[e.k])){u.p=null;strike(u,e)}else{const[x,y]=mid(e);if(go(u,x,y,B[e.k]?rectOf(e):null,dt)&&reach(u,e)>r+.4&&!u.br){u.tg=0;u.o=u.o&&u.o.k=='t'?null:u.o}}}
function strike(u,e){if(pace()){u.tg=0;return}const d=units[u.k],[x,y]=mid(e);u.f=Math.atan2(x-u.x,y-u.y);u.mv=0;if(u.cd>0)return;u.cd=d.cd*(u.k=='tiro'&&u.l==3?1.35:1);u.at=S.t;const a=dmgTo(u,e)*(u.k=='tiro'&&u.l==3?1.35:1);if(rangeOf(u)>2){const k=shotKind(u);shot(u,u.x,u.y,u.k=='assedio'?1:.75,e,a,u.s,k,k.n=='piombo'?40:k.n=='palla'?17:k.n=='masso'?7.5:13)}else{if(u.car>2.6&&u.fz==1&&!B[e.k])emit('carica',{x:u.x,y:u.y});emit('clash',{x:u.x,y:u.y});const l=lato(e,u.x,u.y);if(l&&e.tg&&e.tg!=u.i)emit('fianco',{x:e.x,y:e.y,l,s:u.s,c:salda(e)});hurt(e,a*(B[e.k]?1:paraM(u,e,l)),u.s,u.x,u.y)}u.car=0}

// ---------- Lavoro: vai, lavora, riporta
const perim=(b,u)=>{const r=rectOf(b);return[max(r[0]-.3,min(r[2]+.3,u.x)),max(r[1]-.3,min(r[3]+.3,u.y))]};
function node(b,u){const n=B[b.k].node,cx=b.x+1,cy=b.y+1;let o=-1,bd=99;for(let y=max(0,b.y-9);y<min(M,b.y+11);y++)for(let x=max(0,b.x-9);x<min(M,b.x+11);x++){const i=y*M+x;if(map.t[i]!=n)continue;let open=0;for(const[p,q]of[[1,0],[-1,0],[0,1],[0,-1]])if(inb(x+p,y+q)&&pc((y+q)*M+x+p,u.s,0,0))open=1;if(!open)continue;const busy=S.u.some(w=>w!=u&&w.n==i&&w.o)?(n==1?2.5:1.2):0,d=hyp(x+.5-cx,y+.5-cy)+busy;if(d<bd){bd=d;o=i}}return o}
const jobs=b=>S.u.filter(u=>u.o&&u.o.k=='w'&&u.o.b==b.i).length;
// A ogni epoca gli attrezzi migliorano da soli; il resto si compra nell'edificio dove si lavora
const RESE={segheria:['sega','sega2'],cava:['cunei','cunei2'],miniera:['cunei','cunei2'],fattoria:['aratro','aratro2']},
 resaE=s=>S.sc==null?1+.08*S.age[s]:1,resaT=(s,k)=>{const L=RESE[k],q=S.tech[s];return L?(q[L[0]]?1.25:1)*(q[L[1]]?1.2:1):1};
function work(u,dt){const b=ids.get(u.o.b);if(!b||b.s!=u.s){u.o=null;u.c=0;return}const d=B[b.k],q=S.tech[u.s];
 if(d.node){if(u.w==null)u.w=0;
  if(u.w==0){if(u.n==null||u.n<0||map.t[u.n]!=d.node){u.n=node(b,u);u.p=null;if(u.n<0){u.o=null;emit('empty',{b,s:u.s});return}}const x=u.n%M,y=u.n/M|0;if(hyp(x+.5-u.x,y+.5-u.y)<1.35||go(u,x+.5,y+.5,[x,y,x+1,y+1],dt)){if(hyp(x+.5-u.x,y+.5-u.y)>2.4){u.n=null;u.p=null;return}u.w=1;u.wt=d.res==1?6.5:7.5;u.p=null}}
  else if(u.w==1){u.f=Math.atan2(u.n%M+.5-u.x,(u.n/M|0)+.5-u.y);u.wk=1;const m=resaT(u.s,b.k);if((u.wt-=dt*m)<=0){const i=u.n;if(map.t[i]!=d.node){u.w=0;return}const g=min(10,map.amt[i]);map.amt[i]-=g;S.cut[i]=map.amt[i];u.c=g*(q.carri?1.2:1)*resaE(u.s);if(map.amt[i]<=0){map.t[i]=0;emit('felled',{i,n:d.node,x:u.x,y:u.y})}u.w=2}}
  else{const[x,y]=perim(b,u);if(reach(u,b)<.75||go(u,x,y,rectOf(b),dt)){gain(u.s,d.res,u.c);u.c=0;u.w=0;u.p=null}}}
 else{const s=d.s;if(u.n==null){u.n=1;u.wx=b.x+.45+((u.i*37)%100)/100*(s-.9);u.wy=b.y+.45+((u.i*61+((S.t/9)|0)*17)%100)/100*(s-.9);u.wt=b.k=='fattoria'?9.5:10}
  if(hyp(u.wx-u.x,u.wy-u.y)<.25||go(u,u.wx,u.wy,null,dt)){u.wk=1;if(b.k=='recinto'&&b.h<3.5&&u.wt<1)return;if((u.wt-=dt)<=0){if(b.k=='fattoria')gain(u.s,0,8*resaT(u.s,b.k)*resaE(u.s)*(S.civ[u.s]==1?1.2:1));else{b.h-=1;gain(u.s,0,27*resaE(u.s));emit('herd',{b})}u.n=null;u.p=null}}}}
function gain(s,r,a){if(S.bots.includes(s))a*=[.72,1,1.22][S.diff];S.res[s][r]+=a;S.st[s].got+=a;(S.st[s].r=S.st[s].r||[0,0,0,0])[r]+=a}
function boat(u,dt){if(u.o&&u.o.k=='m'){if(go(u,u.o.x,u.o.y,null,dt))u.o=null;return}const q=S.tech[u.s];if(u.w!=2){if(u.n==null){let o=-1,bd=99;map.fish.forEach((f,i)=>{const c=S.u.filter(w=>w!=u&&w.k=='barca'&&w.n==i).length;if(c>=3)return;const d=hyp(f[0]-u.x,f[1]-u.y)+c*4;if(d<bd){bd=d;o=i}});if(o<0)return;u.n=o;u.w=0;u.p=null}
  const f=map.fish[u.n];if(u.w==0){if(hyp(f[0]+.5-u.x,f[1]+.5-u.y)<1.2){u.w=1;u.wt=9;u.p=null}else if(go(u,f[0]+.5,f[1]+.5,null,dt)&&hyp(f[0]+.5-u.x,f[1]+.5-u.y)>2){u.bad=(u.bad||0)+1;u.n=u.bad>map.fish.length?null:(u.n+1)%map.fish.length;u.p=null}}else{u.wk=1;if((u.wt-=dt)<=0){u.c=16*(q.reti?1.35:1);u.w=2;u.p=null;emit('splash',{x:u.x,y:u.y})}}}
 else{let b=null,bd=999;for(const e of S.b)if(e.s==u.s&&e.k=='porto'&&e.done){const d=reach(u,e);if(d<bd){bd=d;b=e}}if(!b)return;const[x,y]=mid(b);if(bd<1.3||go(u,x,y,rectOf(b),dt)){if(bd<3){gain(u.s,0,u.c);u.bad=0}u.c=0;u.w=0;u.p=null}}}

// ---------- Riparo: centro, torri e rocca accolgono chi va a piedi
const puoEntrare=u=>u.k=='lav'||u.k=='prete'||['inf','tiro'].includes(units[u.k].cls),posti=b=>(RIPARO[b.k]||0)-DENTRO(b),
 verso=b=>S.u.reduce((a,u)=>a+(u.o&&u.o.k=='g'&&u.o.b==b.i),0),frecce=b=>min(8,Math.floor((b.g||[]).reduce((a,u)=>a+(u.k=='tiro'?1:.4),0)+.001));
function riparoVicino(u){let b=null,bd=1e9;for(const e of S.b)if(e.s==u.s&&e.done&&RIPARO[e.k]&&posti(e)-verso(e)>0){const d=reach(u,e);if(d<bd){bd=d;b=e}}return b}
function riprendi(u){const q=u.pre;u.pre=null;u.o=null;u.p=null;u.c=0;const b=q&&ids.get(q.b);if(!b||b.s!=u.s)return;if(q.k=='c'){if(!b.done)u.o={k:'c',b:b.i};return}
 let t=jobs(b)<B[b.k].slots?b:null;if(!t)t=S.b.filter(e=>e.s==u.s&&e.done&&B[e.k].res===B[b.k].res&&B[e.k].slots&&jobs(e)<B[e.k].slots).sort((p,q)=>reach(u,p)-reach(u,q))[0];if(t)assign(u,t)}
function rifugio(u,dt){const b=ids.get(u.o.b);if(!b||!b.done||b.s!=u.s||posti(b)<=0){const n=riparoVicino(u);if(n){u.o={k:'g',b:n.i};u.p=null}else riprendi(u);return}
 const vicino=reach(u,b)<.85;if(vicino||go(u,...mid(b),rectOf(b),dt)){if(vicino||reach(u,b)<1.8){S.u=S.u.filter(q=>q!=u);ids.delete(u.i);u.o=null;u.p=null;u.tg=0;u.br=0;u.fo=0;(b.g=b.g||[]).push(u);emit('entra',{s:b.s,b})}else if((u.gn=(u.gn||0)+1)>30){u.gn=0;riprendi(u)}else u.p=null}}
function esci(b,f){const L=(b.g||[]).filter(u=>!f||f(u));if(!L.length)return 0;b.g=b.g.filter(u=>!L.includes(u));const z=B[b.k].s,[x,y]=[b.x+z/2,b.y+z/2];L.forEach((u,i)=>{const a=.9+i*2.4,q=z/2+.6+(i/9|0)*.5;u.x=x+Math.cos(a)*q;u.y=y+Math.sin(a)*q;S.u.push(u);ids.set(u.i,u);nudge(u);u.px=u.x;u.py=u.y;u.hx=null;u.p=null;if(u.pre)riprendi(u);else if(b.r&&b.hp>0)u.o={k:'m',x:b.r[0]+Math.cos(a)*.5,y:b.r[1]+Math.sin(a)*.5}});return L.length}

function unit(u,dt){u.px=u.x;u.py=u.y;u.mv=0;u.wk=0;u.cd-=dt;const d=units[u.k];if(u.o&&u.o.k=='g'){if(!pc((u.y|0)*M+(u.x|0),u.s,0,0))nudge(u);return rifugio(u,dt)}if(!pc((u.y|0)*M+(u.x|0),u.s,d.water,0))nudge(u);if(u.k=='barca')return boat(u,dt);if(u.k=='elefante'&&elefante(u,dt))return;if(u.k=='prete')return prete(u,dt);const o=u.o;
 if(u.k=='lav'){if(!o)return;if(o.k=='m'){if(go(u,o.x,o.y,null,dt))u.o=null}else if(o.k=='w')work(u,dt);else if(o.k=='c'){const b=ids.get(o.b);if(!b||b.done&&b.hp>=mh(b)-.5){finishJob(u,b);return}if(reach(u,b)<.8||B[b.k].pass&&reach(u,b)<.1||go(u,...mid(b),rectOf(b),dt)){if(reach(u,b)>1.6){u.o=null;return}u.p=null;u.wk=2;const[x,y]=mid(b);u.f=Math.atan2(x-u.x,y-u.y);const m=(S.civ[u.s]==0?1.25:1)*dt/B[b.k].t;if(!b.done){b.pr+=m;b.hp=min(mh(b),b.hp+mh(b)*m*.9);if(b.pr>=1){b.done=true;b.pr=1;b.hp=max(b.hp,mh(b)*.97);emit('built',{b});}}else{if(S.res[u.s][1]>1){b.hp=min(mh(b),b.hp+mh(b)*m*.6);S.res[u.s][1]-=dt*.6}}}}
  else if(o.k=='t'){const e=ids.get(o.e);if(!e)u.o=null;else fight(u,e,dt)}return}
 let e=u.tg&&ids.get(u.tg);if(u.tg&&!e){u.tg=0;u.br=0;u.p=null}
 if(o&&o.k=='t'){const q=ids.get(o.e);if(q)return fight(u,q,dt);u.o=o.then||null;u.p=null;return}
 if(o&&o.k=='m'){u.tg=0;if(go(u,o.x,o.y,null,dt)){if(o.f!=null)u.f=o.f;u.ff=o.fr!=null?o.f:null;u.o=null;u.hx=u.x;u.hy=u.y}return}
 u.sc=(u.sc||0)-dt;if(u.sc<=0){u.sc=.5+(u.i%5)*.05;if(u.br&&!ids.get(u.br)){u.br=0;u.p=null}if(!e||B[e.k]){const n=nearest(u,o?max(7,d.r+1.5):max(6.5,d.r+1),!o);if(n&&(!e||!B[n.k])){if(n!=e)u.p=null;u.tg=n.i;e=n}}}
 if(u.fo&&!o){const c=comOf(u.s);if(!c)u.fo=0;else{const a=u.i*2.4,r=1.1+(u.i%9)*.28,X=c.x+Math.cos(a)*r,Y=c.y+Math.sin(a)*r,D=hyp(c.x-u.x,c.y-u.y);u.hx=u.x;u.hy=u.y;if((!e||D>9)&&D>r+1){u.tg=0;const ok=pc((Y|0)*M+(X|0),u.s,0,0);if(go(u,ok?X:c.x,ok?Y:c.y,null,dt))u.p=null;return}}}
 if(e){if(!o&&u.hx!=null&&hyp(u.x-u.hx,u.y-u.hy)>10){u.tg=0;u.o={k:'m',x:u.hx,y:u.hy,...(u.ff!=null?{f:u.ff,fr:u.ff}:{})};u.p=null;return}return fight(u,e,dt)}
 if(o&&o.k=='a'){if(u.br){const w=ids.get(u.br);if(w&&reach(u,w)<max(.8,rangeOf(u)))return strike(u,w);u.br=0;u.p=null}if(go(u,o.x,o.y,null,dt)){if(o.f!=null)u.f=o.f;u.ff=o.fr!=null?o.f:null;u.o=null;u.hx=u.x;u.hy=u.y}}else if(u.hx==null){u.hx=u.x;u.hy=u.y}
 // chi ha un fronte assegnato, finito lo scontro, torna al suo posto e guarda di nuovo da quella parte
 else if(!o&&u.ff!=null&&!(S.t-u.at<2)){if(hyp(u.x-u.hx,u.y-u.hy)>.6){u.o={k:'a',x:u.hx,y:u.hy,f:u.ff,fr:u.ff};u.p=null}else u.f=u.ff}}
// ---------- Guaritori: seguono, curano, e possono convincere un nemico a cambiare bandiera
const CONV={r:5.5,t:7,pausa:60},puoCambiare=e=>!B[e.k]&&!['com','elefante','assedio','barca'].includes(e.k),feribile=v=>v.k!='assedio'&&v.k!='barca';
function prete(u,dt){const q=S.tech[u.s];u.rc=max(0,(u.rc||0)-dt);if((u.sc=(u.sc||0)-dt)<=0){u.sc=.4+(u.i%5)*.03;let b=0,bd=10;for(const v of S.u)if(v.s==u.s&&v!=u&&feribile(v)&&v.hp<mh(v)-.5){const d=hyp(v.x-u.x,v.y-u.y)+2.5*v.hp/mh(v);if(d<bd){bd=d;b=v.i}}u.he=b}
 let o=u.o;if(o&&!['m','a','s','k'].includes(o.k))o=u.o=null;if(o&&o.k=='k')return convinci(u,dt);u.cq=0;
 let v=u.he&&ids.get(u.he);if(v&&(v.s!=u.s||v.hp>=mh(v)-.01))v=null;const D=v?hyp(v.x-u.x,v.y-u.y):99;
 if(D<3.4){v.hp=min(mh(v),v.hp+dt*(q.medici?8:5.5));if((u.cr=(u.cr||0)-dt)<=0){u.cr=.8;emit('cura',{x:v.x,y:v.y,s:u.s})}}
 const cura=()=>{u.p=null;u.wk=1;u.f=Math.atan2(v.x-u.x,v.y-u.y)};
 if(o&&o.k=='m'){if(go(u,o.x,o.y,null,dt)){u.o=null;u.hx=u.x;u.hy=u.y}return}
 if(o&&o.k=='s'){let f=ids.get(o.e);if(!f||f.s!=u.s){let b=null,bd=14;for(const w of S.u)if(w.s==u.s&&units[w.k].cls){const d=hyp(w.x-u.x,w.y-u.y);if(d<bd){bd=d;b=w}}if(!b){if(!S.b.some(b=>b.s==u.s&&(b.g||[]).some(g=>g.i==o.e))){u.o=null;u.hx=u.x;u.hy=u.y}return}o.e=b.i;f=b}
  const d=hyp(f.x-u.x,f.y-u.y);if(D<3&&d<6)return cura();if(D<7&&d<7&&hyp(v.x-f.x,v.y-f.y)<7)return void go(u,v.x,v.y,null,dt);if(d>1.6+(u.i%4)*.35)go(u,f.x,f.y,null,dt);else u.p=null;return}
 if(D<3)return cura();
 if(o&&o.k=='a'){if(D<6)return void go(u,v.x,v.y,null,dt);if(go(u,o.x,o.y,null,dt)){u.o=null;u.hx=u.x;u.hy=u.y}return}
 if(u.hx==null){u.hx=u.x;u.hy=u.y}if(v&&hyp(v.x-u.hx,v.y-u.hy)<8)go(u,v.x,v.y,null,dt);else if(hyp(u.x-u.hx,u.y-u.hy)>1.2)go(u,u.hx,u.hy,null,dt)}
function convinci(u,dt){const o=u.o,e=ids.get(o.e),fine=()=>{u.cq=0;u.o=o.poi||null;u.p=null;u.hx=u.x;u.hy=u.y};if(!e||e.s==u.s||!puoCambiare(e)||pace()||u.rc>0)return fine();
 const d=hyp(e.x-u.x,e.y-u.y);if(d>(u.cq?CONV.r+2:CONV.r)){u.cq=0;go(u,e.x,e.y,null,dt);return}u.p=null;u.wk=1;u.f=Math.atan2(e.x-u.x,e.y-u.y);if(!(e.cv>S.t&&e.cvs==u.s))for(const w of S.u)if(w.s==u.s&&w.tg==e.i){w.tg=0;w.p=null}e.cv=S.t+.6;e.cvs=u.s;u.cq=(u.cq||0)+dt/(CONV.t*(e.au?2:1));if(u.cq>=1){u.rc=CONV.pausa;cambia(e,u.s);fine()}}
/** Il soldato tiene armi, livello e aspetto del suo popolo: cambia solo chi lo comanda. */
function cambia(e,s){const q=e.hp/mh(e);if(e.cz==null)e.cz=S.civ[e.s];e.s=s;e.hp=q*mh(e);e.o=e.p=e.pre=null;e.tg=e.br=e.fo=e.fz=e.au=0;e.on=0;e.c=0;e.hx=e.x;e.hy=e.y;S.st[s].conv=(S.st[s].conv||0)+1;
 for(const u of S.u){if(u.s==s&&(u.tg==e.i||u.o&&u.o.k=='t'&&u.o.e==e.i)){u.tg=0;u.p=null;if(u.o&&u.o.k=='t')u.o=u.o.then||null}}emit('cambia',{u:e,s,x:e.x,y:e.y})}
// ---------- Stazione di posta: il corriere mostra per un po' il centro nemico, il comandante e il grosso dell'esercito
const raggioP=s=>S.tech[s].ricambi?12:9;
function occhi(s){if(!(S.cor&&S.cor[s]>S.t))return[];const L=[],F=S.u.filter(u=>u.s!=s&&units[u.k].cls);for(const b of S.b)if(b.s!=s&&b.k=='centro')L.push([...mid(b),9]);let m=null,n=0;for(const u of F){if(u.k=='com')L.push([u.x,u.y,6]);let c=0;for(const v of F)if(hyp(v.x-u.x,v.y-u.y)<6)c++;if(c>n){n=c;m=u}}if(m)L.push([m.x,m.y,7]);return L}
function finishJob(u,b){u.o=null;u.p=null;if(b&&b.s==u.s&&B[b.k].slots&&jobs(b)<B[b.k].slots){assign(u,b);return}let n=null,bd=9;for(const e of S.b)if(e.s==u.s&&!e.done){const d=reach(u,e);if(d<bd){bd=d;n=e}}if(n)u.o={k:'c',b:n.i}}
function assign(u,b){u.o={k:'w',b:b.i};u.w=0;u.n=null;u.c=0;u.p=null}

function building(b,dt){const d=B[b.k];if(!b.done)return;
 if(b.k=='recinto')b.h=min(12,b.h+dt*.03*b.h*(1-b.h/12.5)*(S.tech[b.s].selez?1.4:1));
 if(b.q.length){const q=b.q[0];if(!q.on){if(q.k!='u'||pop(b.s)<cap(b.s))q.on=1}if(q.on&&(q.t-=dt*(S.tech[b.s].leva&&q.k=='u'&&units[q.id].cls?1.43:1))<=0){b.q.shift();if(q.k=='u'){const r=b.r||[b.x+d.s/2,b.y+d.s+1.2],a=Math.atan2(r[1]-b.y-d.s/2,r[0]-b.x-d.s/2),u=spawn(q.id,b.s,b.x+d.s/2+Math.cos(a)*(d.s/2+.7),b.y+d.s/2+Math.sin(a)*(d.s/2+.7));if(b.k=='rocca'&&q.id=='assedio'){u.l=livA(b.s,'assedio','rocca');u.hp=mh(u)}if(b.r&&q.id!='barca'){const t=b.rb&&ids.get(b.rb);if(q.id=='lav'&&t&&t.s==b.s){if(!t.done)u.o={k:'c',b:t.i};else if(B[t.k].slots&&jobs(t)<B[t.k].slots)assign(u,t);else u.o={k:'m',x:b.r[0],y:b.r[1]}}else u.o={k:'m',x:b.r[0],y:b.r[1]}}emit('train',{u,s:b.s})}
   else if(q.k=='e'){rescale(b.s,()=>S.age[b.s]++);{const c=comOf(b.s);if(c){c.l=S.age[b.s];c.hp=mh(c)}for(const u of tutti())if(u.s==b.s&&u.k=='prete')u.l=S.age[b.s]}emit('age',{s:b.s,a:S.age[b.s]})}
   else if(q.k=='t'){rescale(b.s,()=>S.tech[b.s][q.id]=1);emit('tech',{s:b.s,id:q.id})}
   else{rescale(b.s,()=>{S.ev[b.s][q.id]++;for(const u of tutti())if(u.s==b.s&&u.k==q.id)u.l=max(u.k=='assedio'?u.l:0,S.ev[b.s][q.id])});emit('evo',{s:b.s,id:q.id})}}}
 if(d.shoot&&(b.cd-=dt)<=0){b.cd=.5;const c={x:b.x+d.s/2,y:b.y+d.s/2,s:b.s,k:'lav'},q=S.tech[b.s],tw=b.k=='torre',R=d.shoot[0]+d.s/2+(q.feritoie?1:0)+(tw&&q.torri1?1:0),e=nearest(c,R,true);if(e){b.cd=b.k=='rocca'?1.1:1.7;const a=d.shoot[1]*(1+.22*S.age[b.s])*(q.tiro1?1.15:1)*(q.feritoie?1.25:1)*mano(b.s),gun=S.age[b.s]==3,z=tw?2.6:3,can=tw&&q.torri2;shot(b,c.x,c.y,z,e,can?a*1.5:a,b.s,can?{n:'palla',spl:.8}:{n:gun?'piombo':'freccia'},can?17:gun?40:13);
  // chi sta dentro tira anche lui: un colpo in più per tiratore, uno ogni due o tre degli altri
  const n=frecce(b)+(tw&&q.torri1?1:0);if(n){const L=S.u.filter(u=>u.s!=b.s&&hyp(u.x-c.x,u.y-c.y)<R).sort((p,q)=>hyp(p.x-c.x,p.y-c.y)-hyp(q.x-c.x,q.y-c.y)).slice(0,6);for(let i=0;i<n;i++){const t=L[(i+1)%(L.length||1)]||e,g=i*2.4;shot(b,c.x+Math.cos(g)*d.s*.3,c.y+Math.sin(g)*d.s*.3,z,t,a*.6,b.s,{n:gun?'piombo':'freccia'},(gun?40:13)*(.85+.05*(i%5)))}}}}
 if(b.g&&b.g.length)for(const u of b.g)if(u.hp<mh(u))u.hp=min(mh(u),u.hp+dt*2)
 if(b.k=='centro'){gain(b.s,1,.15*dt);gain(b.s,0,.1*dt)}
 if(b.k=='tempio'&&((b.hl=(b.hl||0)-dt)<=0)){b.hl=1;for(const u of S.u)if(u.s==b.s&&u.hp<mh(u)&&hyp(u.x-b.x-1.5,u.y-b.y-1.5)<(S.tech[b.s].medici?12:9))u.hp=min(mh(u),u.hp+(S.tech[b.s].medici?6:3))}}

// ---------- Ordini (usati da giocatore e computer)
function near(k,x,y){const n=B[k].node;if(!n)return true;let c=0;for(let j=-3;j<B[k].s+3;j++)for(let i=-3;i<B[k].s+3;i++)if(inb(x+i,y+j)&&map.t[(y+j)*M+x+i]==n)c++;return c>=2}
const muroMio=(x,y,s)=>{const w=inb(x,y)&&ids.get(bl[y*M+x]);return w&&w.k=='mura'&&w.s==s?w:null};
function canPlace(k,x,y,s,seen){const d=B[k];if(k=='porta'&&muroMio(x,y,s))return true;let w=0;for(let j=0;j<d.s;j++)for(let i=0;i<d.s;i++){const X=x+i,Y=y+j;if(!inb(X,Y))return false;const q=Y*M+X;if(map.t[q]||bl[q]||seen&&!seen[q])return false}
 if(d.shore){for(let j=-1;j<=d.s;j++)for(let i=-1;i<=d.s;i++)if(inb(x+i,y+j)&&map.t[(y+j)*M+x+i]==4)w++;if(w<2)return false}return near(k,x,y)}
const cmd={
 build(s,k,x,y,us,seen){const c=bCost(k,s);if(S.age[s]<bAge(k,s)||!can(s,c)||!canPlace(k,x,y,s,seen))return null;pay(s,c);const mu=k=='porta'&&muroMio(x,y,s);if(mu){ids.delete(mu.i);S.b=S.b.filter(e=>e!=mu)}const b=place(k,x,y,s);if(mu&&mu.done)b.hp=max(b.hp,min(mu.hp,mh(b)*.97));for(const u of us)if(u.k=='lav')u.o={k:'c',b:b.i},u.p=null,u.c=0;for(const u of S.u)if(!pc((u.y|0)*M+(u.x|0),u.s,units[u.k].water,0))nudge(u);emit('site',{b});return b},
 uCost(s,k,bk){const l=livA(s,k,bk),base=k=='cavallo'||k=='assedio'?1:0;return units[k].cost.map(v=>Math.round(v*(1+.14*max(0,l-base))/5)*5)},
 quanti:(s,k)=>tutti().filter(u=>u.s==s&&u.k==k).length+S.b.reduce((a,b)=>a+(b.s==s?b.q.filter(q=>q.k=='u'&&q.id==k).length:0),0),
 trainOk(s,k){return !(k=='prete'&&S.sc!=null)&&!(k=='assedio'&&S.age[s]<1)&&!(k=='cavallo'&&S.age[s]<(S.civ[s]==1?0:1))},
 train(s,b,k){const c=cmd.uCost(s,k,b.k);if(!b.done||!fa(k,b.k)||b.q.length>=7||!can(s,c)||!cmd.trainOk(s,k)||k=='prete'&&cmd.quanti(s,k)>=MAXP)return false;pay(s,c);b.q.push({k:'u',id:k,t:units[k].t,T:units[k].t,c});return true},
 techWhy(s,id){const t=T[id];if(S.tech[s][id]||t.nu&&S.sc!=null)return'fatto';if(S.b.some(b=>b.s==s&&b.q.some(q=>q.id==id&&q.k=='t')))return'in corso';if(t.req&&!S.tech[s][t.req])return'Prima: '+T[t.req].n;if(S.age[s]<t.age)return'Dall\'epoca '+(t.age+1);return''},
 tech(s,b,id){const t=T[id];if(!b.done||!at(id,b.k)||cmd.techWhy(s,id)||!can(s,t.cost)||b.q.length>=7)return false;pay(s,t.cost);b.q.push({k:'t',id,t:t.t,T:t.t,c:t.cost});return true},
 evoWhy(s,k){const l=S.ev[s][k];if(S.sc!=null&&l>=S.age[s])return'fatto';if(l>=3)return'fatto';if(S.b.some(b=>b.s==s&&b.q.some(q=>q.k=='v'&&q.id==k)))return'in corso';if(S.age[s]<=l)return'Dall\'epoca '+(l+2);return''},
 evo(s,b,k){if(!b.done||units[k].at!=b.k||cmd.evoWhy(s,k)||b.q.length>=7)return false;const c=evCost[S.ev[s][k]+1];if(!can(s,c))return false;pay(s,c);const t=25+S.ev[s][k]*10;b.q.push({k:'v',id:k,t,T:t,c});return true},
 ageWhy(s){const a=S.age[s]+1;if(S.sc!=null)return'fatto';if(a>3)return'fatto';if(S.b.some(b=>b.s==s&&b.q.some(q=>q.k=='e')))return'in corso';return ageReq[a].f(S,s)?'':'Serve: '+ageReq[a].n},
 age(s,b){const a=S.age[s]+1;if(cmd.ageWhy(s)||b.k!='centro'||!can(s,ageCost[a]))return false;pay(s,ageCost[a]);b.q.push({k:'e',id:'epoca',t:ageTime[a],T:ageTime[a],c:ageCost[a]});return true},
 follow(us,s){const c=comOf(s);for(const u of us)if(u.k=='prete'&&u.s==s&&c){u.o={k:'s',e:c.i};u.p=null}else if(units[u.k].cls&&u.k!='com'&&u.s==s){u.fo=1;u.ff=null;u.o=null;u.p=null;u.tg=0}},
 skill(s,k){const c=S.com[s];if(c.pt<1||c[k]>=4)return false;c.pt--;const u=comOf(s),r=u?u.hp/mh(u):1;c[k]++;if(u)u.hp=r*mh(u);return true},
 cancel(s,b,i){const q=b.q[i];if(!q)return;pay(s,q.c,-1);b.q.splice(i,1)},
 trade(s,r,buy){const p=S.price[r];if(buy){const c=Math.round(115*p);if(S.res[s][3]<c)return false;S.res[s][3]-=c;S.res[s][r]+=100;S.price[r]=min(3,p*1.06)}else{if(S.res[s][r]<100)return false;S.res[s][r]-=100;S.res[s][3]+=Math.round(75*p);S.price[r]=max(.3,p*.94)}return true},
 /** Il guaritore pronto più vicino prova a convincere quel nemico. Torna il motivo se non si può. */
 converti(us,e){if(pace())return'C\'è una tregua: niente discorsi ai soldati altrui';if(!puoCambiare(e))return B[e.k]?'Si convincono le persone, non gli edifici':'Comandanti, elefanti, macchine e barche non cambiano bandiera';const L=us.filter(u=>u.k=='prete'&&u.s!=e.s);if(!L.length)return'Serve un guaritore';if(L.some(u=>u.o&&u.o.k=='k'&&u.o.e==e.i))return'';const P=L.filter(u=>!(u.rc>0)&&!(u.o&&u.o.k=='k')).sort((a,b)=>hyp(a.x-e.x,a.y-e.y)-hyp(b.x-e.x,b.y-e.y))[0];if(!P){const m=min(...L.map(u=>u.rc||0));return m>0?`I guaritori devono riposare ancora ${Math.ceil(m)} s`:'I guaritori stanno già parlando con qualcuno'}P.o={k:'k',e:e.i,poi:P.o&&P.o.k=='s'?P.o:null};P.p=null;P.cq=0;return''},
 accompagna(us,e){for(const u of us)if(u.k=='prete'&&u!=e){u.o={k:'s',e:e.i};u.p=null}},
 corC:[40,0,0,60],corWhy(s){const t=S.cor&&S.cor[s]||0;return t>S.t?`Il corriere è in viaggio: ancora ${Math.ceil(t-S.t)} s`:t&&t+45>S.t?`I cavalli riposano ancora ${Math.ceil(t+45-S.t)} s`:''},
 corriere(s,b){if(b.k!='posta'||!b.done||cmd.corWhy(s)||!can(s,cmd.corC))return false;pay(s,cmd.corC);S.cor=S.cor||[0,0];S.cor[s]=S.t+(S.tech[s].ricambi?40:25);emit('corriere',{s,b});return true},
 forma(us,f){for(const u of us)if(units[u.k].cls){u.fz=f;u.car=0}const L=us.filter(u=>units[u.k].cls&&!u.o&&!u.tg&&!u.fo);if(L.length>3)cmd.order(L,{k:'m',x:L.reduce((a,u)=>a+u.x,0)/L.length,y:L.reduce((a,u)=>a+u.y,0)/L.length})},
 entra(us,b){let n=posti(b)-verso(b);const L=us.filter(u=>puoEntrare(u)&&u.s==b.s).slice(0,max(0,n));for(const u of L){if(u.o&&(u.o.k=='w'||u.o.k=='c'))u.pre={...u.o};u.o={k:'g',b:b.i};u.p=null;u.tg=0;u.fo=0}return L.length},
 esci:b=>esci(b),
 /** Allarme: tutti i lavoratori corrono al riparo più vicino; il secondo ordine li rimanda a lavorare. */
 campana(s){if(cmd.suona(s)){let n=0;for(const b of S.b)if(b.s==s)n+=esci(b,u=>u.k=='lav');for(const u of S.u)if(u.s==s&&u.o&&u.o.k=='g'&&u.k=='lav'){riprendi(u);n++}S.camp=S.camp||[0,0];S.camp[s]=0;emit('campana',{s,on:0});return n}
  let n=0,fuori=0;for(const u of S.u.filter(u=>u.s==s&&u.k=='lav')){const b=riparoVicino(u);if(!b){fuori++;continue}if(u.o&&(u.o.k=='w'||u.o.k=='c'))u.pre={...u.o};else u.pre=null;u.o={k:'g',b:b.i};u.p=null;n++}S.camp=S.camp||[0,0];S.camp[s]=n?1:0;emit('campana',{s,on:1,n,fuori});return n},
 suona:s=>!!(S.camp&&S.camp[s])&&(S.b.some(b=>b.s==s&&(b.g||[]).some(u=>u.k=='lav'))||S.u.some(u=>u.s==s&&u.k=='lav'&&u.o&&u.o.k=='g')),
 ritoC:[60,0,0,60],ritoWhy(s){const t=S.rito&&S.rito[s]||0;return t>S.t?`Ancora ${Math.ceil(t-S.t)} s`:t+80>S.t&&t?`Di nuovo tra ${Math.ceil(t+80-S.t)} s`:''},
 rito(s,b){if(b.k!='tempio'||!b.done||cmd.ritoWhy(s)||!can(s,cmd.ritoC))return false;pay(s,cmd.ritoC);S.rito=S.rito||[0,0];S.rito[s]=S.t+40;emit('rito',{s,b});return true},
 dono:doni,treWhy(s){if(S.sc!=null)return'Qui la storia è già scritta.';if(S.mode)return'Per la città al centro non si tratta.';if(pace())return`Tregua ancora per ${Math.ceil(S.pace-S.t)} s`;if(S.t<(S.paceNo||0))return`L'avversario ascolta di nuovo tra ${Math.ceil(S.paceNo-S.t)} s`;if(S.ai[1-s].go&&armata(1-s)>armata(s)*2.6+6)return'Sta vincendo: adesso non vuole trattare.';return''},
 tregua(s){const o=doni(s);if(cmd.treWhy(s)||S.res[s][3]<o)return false;tregua(s,o);return true},
 rispondi(s,si){const f=S.off;if(!f||f.s==s)return false;S.off=null;if(!si||cmd.treWhy(s)||S.res[f.s][3]<f.oro)return false;tregua(f.s,f.oro);return true},
 rompi(){if(!pace())return false;S.pace=0;S.paceN++;S.paceNo=S.t+240;emit('treFine',{rotta:1});return true},
 /** Sposta un lavoratore verso una risorsa (+1) o via da lì (-1). */
 sposta(s,r,v){const L=S.u.filter(u=>u.s==s&&u.k=='lav'),ris=u=>{const b=u.o&&u.o.k=='w'&&ids.get(u.o.b);return b?B[b.k].res:-1},n=[0,0,0,0];for(const u of L)if(ris(u)>=0)n[ris(u)]++;
  const posto=(q,u)=>S.b.filter(b=>b.s==s&&b.done&&B[b.k].res===q&&jobs(b)<B[b.k].slots&&!(B[b.k].node&&node(b,u)<0)).sort((a,b)=>reach(u,a)-reach(u,b))[0];
  if(v>0){const da=[0,1,2,3].filter(q=>q!=r&&n[q]).sort((a,b)=>n[b]-n[a])[0],C=L.filter(u=>!u.o),U=C.length?C:L.filter(u=>ris(u)==da);if(!U.length)return 'nessuno';const u=U[0],b=posto(r,u);if(!b)return'posti';u.fo=0;assign(u,b);return''}
  const u=L.find(u=>ris(u)==r);if(!u)return'nessuno';for(const q of[0,1,2,3].filter(q=>q!=r).sort((a,b)=>n[a]-n[b])){const b=posto(q,u);if(b){assign(u,b);return''}}u.o=null;u.p=null;return''},
 order(us,o){if(o.k=='t'&&pace()&&ids.get(o.e)&&us[0]&&ids.get(o.e).s!=us[0].s)return;for(const u of us){u.fo=0;u.pre=null;u.ff=null}const mv=o.k=='m'||o.k=='a',mil=mv?us.filter(u=>units[u.k].cls||u.k=='prete'):[],F=mil.length>3||o.fr!=null&&mil.length?new Map(schiera(mil,o.x,o.y,o.fr).map((p,i)=>[mil[i],p])):null,presi=new Set(),/* chi finirebbe oltre un muro o un fiume resta dalla parte del clic */da=mv&&us[0]&&inb(o.x|0,o.y|0)&&pc((o.y|0)*M+(o.x|0),us[0].s,units[us[0].k].water,0)?[o.x,o.y]:null,pa=F?min(...mil.filter(u=>units[u.k].cls&&u.k!='assedio').map(u=>units[u.k].sp*(u.fz==1&&inf_(u)?.76:1)),9):0;us.forEach((u,i)=>{const r=i?.62*Math.sqrt(i):0,a=i*2.4,q=F&&F.get(u);u.pa=pa<9?pa:0;u.o=mv?{...o,x:min(M-1.2,max(1.2,q?q[0]:o.x+Math.cos(a)*r)),y:min(M-1.2,max(1.2,q?q[1]:o.y+Math.sin(a)*r))}:{...o};if(q)u.o.f=q[2];if(mv&&(!pc((u.o.y|0)*M+(u.o.x|0),u.s,units[u.k].water,0)||da&&!clear(da,[u.o.x,u.o.y],u.s,units[u.k].water))){const q=postoLibero(u,u.o.x,u.o.y,presi,da);u.o.x=q?q[0]:o.x;u.o.y=q?q[1]:o.y}u.p=null;u.tg=0;u.br=0;u.w=u.k=='barca'?0:u.w;if(o.k=='w'){const b=ids.get(o.b);jobs(b)<=B[b.k].slots?assign(u,b):u.o=null}if(u.k=='lav'&&o.k!='w')u.c=0})},
 raze(s,b){if(b.s!=s||b.k=='centro')return false;for(const q of b.q)if(q.on||q.k!='u')pay(s,q.c,-1);pay(s,bCost(b.k,s),b.done?-.25:-(1-b.pr)*.9);ids.delete(b.i);stamp(b,0);esci(b);S.b=S.b.filter(e=>e!=b);emit('raze',{b});return true},
 stop(us){for(const u of us){u.ff=null;u.o=null;u.p=null;u.tg=0;u.hx=u.x;u.hy=u.y}}};

// ---------- Avversario
function ai(s,dt){const A=S.ai[s];if((A.t=(A.t||0)-dt)>0)return;A.t=1;const D=S.diff,mine=S.b.filter(b=>b.s==s),us=S.u.filter(u=>u.s==s),lav=us.filter(u=>u.k=='lav'),arm=us.filter(u=>units[u.k].cls&&u.k!='com'),c=mine.find(b=>b.k=='centro');if(!c)return;const age=S.age[s],R=S.res[s],cnt=k=>mine.filter(b=>b.k==k).length,[cx,cy]=mid(c),foe=S.b.find(b=>b.s!=s&&b.k=='centro');
 // difesa
 const C=comOf(s);while(S.com[s].pt>0&&cmd.skill(s,['cmd','val','mar'][S.com[s].lv%3])||S.com[s].pt>0&&cmd.skill(s,'val'));
 if(C&&C.hp<mh(C)*.35&&hyp(C.x-cx,C.y-cy)>8&&(!C.o||C.o.k!='m')){C.o={k:'m',x:cx+3,y:cy+3};C.p=null}
 const inv=pace()?[]:S.u.filter(u=>u.s!=s&&units[u.k].cls&&u.k!='com'&&mine.some(b=>!B[b.k].wall&&reach(u,b)<6));
 if(inv.length){for(const u of arm)if(!u.tg&&(!u.o||u.o.k!='t'))u.o={k:'a',x:inv[0].x,y:inv[0].y},u.p=null;if(arm.length<3&&inv.length<4)for(const u of lav)if(hyp(u.x-inv[0].x,u.y-inv[0].y)<5&&(!u.o||u.o.k!='t'))u.o={k:'t',e:inv[0].i},u.p=null}
 // esplorazione
 for(const u of us)if(u.k=='com'&&!u.o&&!A.go){const r=map.ruins.map((q,i)=>[q,i]).filter(q=>!S.ruin.includes(q[1]));const q=r.length?r.sort((a,b)=>hyp(a[0][0]-u.x,a[0][1]-u.y)-hyp(b[0][0]-u.x,b[0][1]-u.y))[0][0]:[cx,cy];u.o={k:'m',x:q[0]+.5,y:q[1]+.5};if(!r.length)u.o=hyp(u.x-cx,u.y-cy)>6?u.o:null}
 // cantieri senza operai
 for(const b of mine)if(!b.done&&!lav.some(u=>u.o&&u.o.k=='c'&&u.o.b==b.i)){const u=lav.filter(u=>!u.o||u.o.k=='w').sort((p,q)=>reach(p,b)-reach(q,b))[0];if(u){u.o={k:'c',b:b.i};u.p=null;u.c=0}}
 // lavoratori: riempie il posto più indietro rispetto al piano
 const want=[[26,30,34],[9,9,9],[4,6,6],[5,9,11]].map(w=>w.length?w:0),goal=R[1]>900?[.46,.12,.16,.26]:age==0?[.47,.38,.05,.1]:age==1?[.38,.33,.1,.19]:[.36,.27,.14,.23],W=[0,0,0,0];for(const u of lav)if(u.o&&u.o.k=='w'){const b=ids.get(u.o.b);if(b)W[B[b.k].res]++}
 const seat=()=>{const o=[0,1,2,3].sort((a,b)=>(W[a]+.5)/goal[a]-(W[b]+.5)/goal[b]);for(const r of o){const b=mine.filter(b=>b.done&&B[b.k].res==r&&jobs(b)<B[b.k].slots&&!(B[b.k].node&&node(b,lav[0]||us[0])<0)).sort((a,b)=>jobs(a)-jobs(b))[0];if(b)return[b,r]}};
 for(const u of lav)if(!u.o){const q=seat();if(!q)break;assign(u,q[0]);W[q[1]]++}
 if((A.rb=(A.rb||0)-1)<0){A.rb=12;const o=[0,1,2,3].filter(r=>W[r]>2).sort((a,b)=>W[b]/goal[b]-W[a]/goal[a])[0],q=seat();if(q&&o!=null&&o!=q[1]&&W[o]/goal[o]>1.6*(W[q[1]]+1)/goal[q[1]]){const u=lav.find(u=>u.o&&u.o.k=='w'&&B[(ids.get(u.o.b)||c).k].res==o);if(u)assign(u,q[0])}}
 // edifici
 const spot=(k,x,y,r0=0)=>{const z=B[k].s;for(let r=r0;r<24;r++){const o=[];for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(max(abs(i),abs(j))==r){const X=(x|0)+i,Y=(y|0)+j;if(!canPlace(k,X,Y,s))continue;let ok=1;for(let b=-1;b<=z&&ok;b++)for(let a=-1;a<=z;a++)if(inb(X+a,Y+b)&&bl[(Y+b)*M+X+a]){ok=0;break}if(ok)o.push([X,Y])}if(o.length)return o[(S.id*7)%o.length]}return null};
 const plan=[['segheria',1],['fattoria',1],['casa',1],['recinto',1],['caserma',1],['casa',2],['miniera',1],['fattoria',2],['segheria',2],['poligono',1],['cava',1],['porto',1],['fucina',1],['segheria',3],['fattoria',3],['scuderia',1],['officina',1],['biblio',1],['recinto',2],['torre',D?2:1],['caserma',2],['fattoria',4],['rocca',1],['tempio',1],['mercato',1],['posta',1],['miniera',2],['poligono',2],['scuderia',2],['torre',D?4:2]];
 let save=null;const full=pop(s)>=cap(s)-(age?5:3)&&cap(s)<80&&!mine.some(b=>!b.done&&B[b.k].pop);const list=full?[['casa',99],...plan]:plan;const why=cmd.ageWhy(s);
 for(const b of mine)if(B[b.k].node&&b.done&&!b.dry){let n=0;for(let j=-8;j<10;j++)for(let i=-8;i<10;i++)if(inb(b.x+i,b.y+j)&&map.t[(b.y+j)*M+b.x+i]==B[b.k].node)n++;if(n<(b.k=='segheria'?7:1))b.dry=1};const alive=k=>mine.filter(b=>b.k==k&&!b.dry).length;
 for(const[k,n]of list){if(alive(k)>=n||age<bAge(k,s)||mine.filter(b=>!b.done&&!B[b.k].wall).length>(D?2:1))continue;if(k=='porto'&&A.np)continue;const co=bCost(k,s);if(!can(s,co)){save=co;break}
  let x=cx-1,y=cy-1;if(k=='torre'){x=cx+(foe?Math.sign(mid(foe)[0]-cx):1)*7;y=cy+(foe?Math.sign(mid(foe)[1]-cy):1)*7}const p=spot(k,x,y,k=='fattoria'||k=='recinto'?3:4);if(!p||hyp(p[0]-cx,p[1]-cy)>(B[k].node?30:22)){if(k=='porto')A.np=1;else if(B[k].node)A.x=1;continue}
  const u=lav.filter(u=>!u.o||u.o.k=='w').sort((a,b)=>hyp(a.x-p[0],a.y-p[1])-hyp(b.x-p[0],b.y-p[1])).slice(0,k=='rocca'?5:2);if(u.length)cmd.build(s,k,p[0],p[1],u);break}
 // epoca, lavoratori, scoperte
 const am=age<3&&ageCost[age+1];if(!why&&am){if(!cmd.age(s,c))save=am.map((v,i)=>max(v,save?save[i]:0))}
 const free=co=>co.every((v,i)=>R[i]-(i==1?70:0)-(save?save[i]:0)*(D?1:.6)>=v||!v),wl=[22,30,36][D]-(age==0?8:0);
 if(lav.length+c.q.filter(q=>q.id=='lav').length<wl&&c.q.length<2&&!(why==''&&age==0&&lav.length>17))cmd.train(s,c,'lav');
 for(const b of mine)if(b.done){if(b.k=='porto'&&b.q.length<1&&us.filter(u=>u.k=='barca').length<4&&free(units.barca.cost))cmd.train(s,b,'barca');
  if(!b.q.length&&(b.k=='fucina'||b.k=='biblio'||(D==2||has(S,s,'biblio'))&&(RESE[b.k]||b.k=='recinto'||b.k=='porto'||b.k=='tempio')||D==2&&(b.k=='torre'||b.k=='posta')))for(const id in T)if(at(id,b.k)&&id!='carte'&&free(T[id].cost)&&cmd.tech(s,b,id))break;
  if(!b.q.length)for(const l of lines)if(units[l].at==b.k&&!cmd.evoWhy(s,l)&&S.t>60&&free(evCost[S.ev[s][l]+1])&&cmd.evo(s,b,l))break}
 if(R[3]<120&&age>0&&has(S,s,'mercato')){const r=[0,1,2].find(r=>R[r]>700);if(r!=null)cmd.trade(s,r,false)}
 // esercito
 const foeArm=S.u.filter(u=>u.s!=s&&units[u.k].cls),cav=foeArm.filter(u=>units[u.k].cls=='cav').length,mix={lancia:cav>foeArm.length*.3?.4:.18,spada:.3,tiro:.28,cavallo:.18,assedio:age>0?.12:0},capA=[16,34,44][D];
 const evo=lines.find(l=>!cmd.evoWhy(s,l)&&S.ev[s][l]<age&&mine.some(b=>b.done&&b.k==units[l].at)&&(arm.some(u=>u.k==l)));if(evo&&arm.length>4&&!inv.length&&!save)save=evCost[S.ev[s][evo]+1];
 if(S.t>[150,90,60][D])for(const b of mine)if(b.done&&b.q.length<(D==2?3:2)&&arm.length<capA){const k=lines.filter(l=>units[l].at==b.k&&cmd.trainOk(s,l)&&mix[l]).sort((p,q)=>arm.filter(u=>u.k==p).length/mix[p]-arm.filter(u=>u.k==q).length/mix[q])[0];if(k&&(free(cmd.uCost(s,k))||inv.length&&can(s,cmd.uCost(s,k))))cmd.train(s,b,k)}
 // guaritori: stanno dietro al comandante o ai soldati e, da Normale in su, provano a portare via qualcuno
 if(D){for(const b of mine)if(b.k=='tempio'&&b.done&&!b.q.length&&arm.length>5&&cmd.quanti(s,'prete')<D+1&&free(cmd.uCost(s,'prete',b.k)))cmd.train(s,b,'prete');
  for(const u of us)if(u.k=='prete'){if(!u.o){const f=arm.filter(a=>a.o&&a.o.k=='a'||a.tg)[0]||C||arm[0];if(f)u.o={k:'s',e:f.i}}if(!(u.rc>0)&&!pace()&&(!u.o||u.o.k!='k')){const e=S.u.filter(e=>e.s!=s&&units[e.k].cls&&puoCambiare(e)&&hyp(e.x-u.x,e.y-u.y)<7).sort((a,b)=>(a.au||0)-(b.au||0)||hyp(a.x-u.x,a.y-u.y)-hyp(b.x-u.x,b.y-u.y))[0];if(e)cmd.converti([u],e)}}}
 // se le prende, offre lui dell'oro per una tregua
 if(!S.off&&S.sc==null&&!S.mode&&S.bots.length==1&&!pace()&&inv.length>3&&arm.length<inv.length*.6&&R[3]>=200&&S.t>(S.paceNo||0)&&S.t>(A.of||0)){A.of=S.t+360;S.off={s,oro:min(400,Math.floor(R[3]*.06)*10),f:S.t+25};emit('offerta',{oro:S.off.oro,s})}
 // ondate
 const goal2=S.mode&&S.t>[240,150,90][D]&&(S.own!==s||S.cn&&S.cn[1-s])?[36+(s?3.4:-3.4),36+(s?-3.4:3.4)]:null,at_=goal2||(foe?mid(foe):[36,36]);const t0=S.mode?[240,150,90][D]:[660,420,320][D],need=A.n||[6,8,9][D];if(foe&&S.t>t0&&!inv.length&&!pace()){const idle=arm.filter(u=>!u.o&&!u.tg);if(A.go){if(arm.length<A.n0*.3){A.go=0;A.wait=S.t+[110,75,50][D];for(const u of C?[...arm,C]:arm)u.o={k:'m',x:cx+(cx<36?5:-5),y:cy+(cy<36?5:-5)},u.p=null}else for(const u of idle){u.o={k:'a',x:at_[0],y:at_[1]};u.p=null}}
  else if(arm.length>=need&&S.t>(A.wait||0)){A.go=1;A.n0=arm.length;if(D){const q=foeArm.length||1,fr=foeArm.filter(u=>u.k=='tiro').length/q,mac=foeArm.filter(u=>u.k=='assedio').length,f=mac>2?2:fr>.34||age==3&&cav/q>.3?1:0;for(const u of arm)u.fz=inf_(u)?f:u.k=='cavallo'?(D==2?1:0):0}A.n=min([14,28,36][D],need+[2,4,5][D]);cmd.order(C&&C.hp>mh(C)*.6?[...arm,C]:arm,{k:'a',x:at_[0],y:at_[1]})}}}

const LIMIT=1800,HOLD=480;
function score(s){let p=S.age[s]*400+Object.keys(S.tech[s]).length*60+S.st[s].kill*8+S.st[s].raz*40+S.com[s].lv*50;for(const l of lines)p+=S.ev[s][l]*60;for(const u of S.u)if(u.s==s)p+=u.k=='lav'?8:18+6*u.l;for(const b of S.b)if(b.s==s&&b.done)p+=B[b.k].wall?1:40;return Math.round(p+S.res[s].reduce((a,v)=>a+v,0)/40)}
// ---------- Passo
function step(dt){if(S.over)return;S.t+=dt;passaTregua();budget=14;S.tk=(S.tk||0)+1;
 if(S.tk%5==0)ranghi();if(S.tk%4==0){const PO=S.b.filter(b=>b.k=='posta'&&b.done);for(let s=0;s<2;s++){const c=comOf(s),R=auraR(s);for(const u of S.u)if(u.s==s){u.au=c&&hyp(c.x-u.x,c.y-u.y)<R?1:0;u.po=PO.some(b=>b.s==s&&hyp(b.x+1-u.x,b.y+1-u.y)<raggioP(s))?(S.tech[s].ricambi?.35:.25):0}if(c&&S.t-(c.ht||0)>8&&c.hp<mh(c))c.hp=min(mh(c),c.hp+dt*4*1.6);const q=S.com[s];if(!c&&!(S.sc!=null&&(s||S.solo))&&q.re&&S.t>q.re){const b=S.b.find(b=>b.s==s&&b.k=='centro');if(b){q.re=0;const u=spawn('com',s,b.x+2,b.y+4.8);emit('back',{s,u})}}}}
 for(const u of S.u)unit(u,dt);if(S.mode)holdCity(dt);if(S.over)return;for(const b of S.b)building(b,dt);
 const g=new Map();for(const u of S.u){const k=(u.y|0)*M+(u.x|0);(g.get(k)||g.set(k,[]).get(k)).push(u)}
 for(const u of S.u)for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const l=g.get(((u.y|0)+j)*M+(u.x|0)+i);if(l)for(const v of l)if(v.i>u.i&&!(u.wk&&v.wk)){const big=k=>k=='cavallo'||k=='assedio'||k=='barca'?.42:.27,dx=v.x-u.x,dy=v.y-u.y,r=big(u.k)+big(v.k),d=hyp(dx,dy)||.01;if(d<r&&!units[u.k].water==!units[v.k].water){const p=(r-d)*.28;shove(u,-dx/d*p,-dy/d*p);shove(v,dx/d*p,dy/d*p)}}}
 S_shots=S_shots.filter(q=>{q.t+=dt;if(q.t<q.T)return true;const e=ids.get(q.e);if(q.spl){emit('boom',{x:q.tx,y:q.ty,kind:q.kind.n});for(const v of[...S.u])if(v.s!=q.s&&hyp(v.x-q.tx,v.y-q.ty)<q.spl)hurt(v,(q.b?q.a*.25:q.a)*paraT(q.kind.n,v),q.s,q.tx,q.ty);if(e&&B[e.k])hurt(e,q.a,q.s,q.tx,q.ty)}else if(e&&(B[e.k]||hyp(e.x-q.tx,e.y-q.ty)<1.4))hurt(e,q.a*paraT(q.kind.n,e,q.x,q.y),q.s,q.tx,q.ty);return false});
 for(let i=0;i<map.ruins.length;i++)if(!S.ruin.includes(i)){const r=map.ruins[i],u=S.u.find(u=>hyp(u.x-r[0]-.5,u.y-r[1]-.5)<1.5);if(u){S.ruin.push(i);const k=(S.seed+i*7)%4,a=[150,150,120,120][k];S.res[u.s][k]+=a;if(u.k=='com')xp(u.s,30);emit('ruin',{i,s:u.s,r:k,a,x:r[0]+.5,y:r[1]+.5})}}
 if(S.sc!=null)regia(dt);else if(S.t>=LIMIT&&!S.over){const a=score(0),b=score(1);S.over={win:a>=b?0:1,t:S.t,pts:1};emit('over',S.over);return}
 for(let i=0;i<3;i++)S.price[i]+=(1-S.price[i])*dt*.004;for(const s of S.bots)if(!S.over)ai(s,dt)}
function shove(u,x,y){const X=u.x+x,Y=u.y+y;if(inb(X|0,Y|0)&&pc((Y|0)*M+(X|0),u.s,units[u.k].water,0)){u.x=X;u.y=Y}}
// ---------- Storia: mappe disegnate, comparse, obiettivi. I capitoli sono in storia.js
function disegna(C){const t=new Uint8Array(M*M),amt=new Int16Array(M*M),fish=[],ruins=[],r=rng(C.seme||7),A=[0,110,480,420,0,0,0];
 const H={M,t,r,set(x,y,v,a){x|=0;y|=0;if(x<0||y<0||x>=M||y>=M)return;t[y*M+x]=v;amt[y*M+x]=a||A[v]},get:(x,y)=>inb(x|0,y|0)?t[(y|0)*M+(x|0)]:-1,
  dove(f,v,a){for(let y=0;y<M;y++)for(let x=0;x<M;x++)if(f(x+.5,y+.5,t[y*M+x]))H.set(x,y,v,a)},
  disco(cx,cy,R,v,ruv=.3,a){for(let y=cy-R-1|0;y<=cy+R+1;y++)for(let x=cx-R-1|0;x<=cx+R+1;x++)if(hyp(x+.5-cx,y+.5-cy)<R*(1-ruv/2+r()*ruv))H.set(x,y,v,a)},
  rett(x0,y0,x1,y1,v,a){for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)H.set(x,y,v,a)},
  linea(P,w,v,ruv=0){for(let i=0;i<P.length-1;i++){const[a,b]=P[i],[c,d]=P[i+1],n=Math.ceil(hyp(c-a,d-b)*2);for(let k=0;k<=n;k++)H.disco(a+(c-a)*k/n,b+(d-b)*k/n,w,v,ruv)}},
  bosco(cx,cy,R,den=.8){for(let y=cy-R|0;y<=cy+R;y++)for(let x=cx-R|0;x<=cx+R;x++)if(hyp(x+.5-cx,y+.5-cy)<R*(.8+r()*.4)&&r()<den&&!H.get(x,y))H.set(x,y,1)},
  sparsi(n,v,ok){for(let i=0;i<n*9&&n>0;i++){const x=r()*M|0,y=r()*M|0;if(!H.get(x,y)&&ok(x,y)){H.set(x,y,v);n--}}},pesce(x,y){fish.push([x,y])},rovina(x,y){ruins.push([x,y])}};
 C.mappa(H);return{t,amt,fish,ruins}}
const applica=([x0,y0,x1,y1,v])=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(inb(x,y)){map.t[y*M+x]=v;map.amt[y*M+x]=v==1?110:v==2||v==3?450:0}};
function storia(o){const C=root.STORIA[o.sc],e=C.eta,ev0=(a,c)=>({lancia:a,spada:a,tiro:a,cavallo:c==1?a:max(1,a),assedio:max(1,a)});S_shots=[];
 S={v:1,sc:o.sc,seed:C.seme||7,t:0,diff:o.diff??1,civ:C.civ.slice(),res:[(C.res||[0,0,0,0]).slice(),[0,0,0,0]],age:e.slice(),tech:[{},{}],ev:[ev0(e[0],C.civ[0]),ev0(e[1],C.civ[1])],u:[],b:[],id:1,cut:{},price:[1,1,1],ruin:[],ai:[{},{}],over:null,com:[0,1].map(s=>({xp:0,lv:1+e[s],pt:s?0:e[0],val:0,cmd:0,mar:0,re:0})),st:[0,1].map(()=>({made:0,kill:0,lost:0,got:0,raz:0})),bots:[],mode:'',
  bioma:C.bioma,fissa:true,tetto:C.tetto||0,solo:!C.base,terra:[],va:{},ob:[],scena:[],mete:[],luci:[],fuochi:[],strisce:[],conto:null,passo:-1,tp:0};
 for(const s of[0,1])for(const k of(C.tec||[[],[]])[s])S.tech[s][k]=1;map=disegna(C);link();ev=[];C.inizio(Q);prossimo();S.st=[0,1].map(()=>({made:0,kill:0,lost:0,got:0,raz:0}));return S}
function prossimo(){const C=root.STORIA[S.sc];S.passo++;S.tp=0;const p=C.passi[S.passo];if(p&&p.fa)p.fa(Q,S.va)}
function regia(dt){S.tp+=dt;for(const q of S.scena)if(q.tx!=null){const dx=q.tx-q.x,dy=q.ty-q.y,d=hyp(dx,dy),st=(q.v||1.4)*dt;if(d<=st){q.x=q.tx;q.y=q.ty;q.tx=null}else{q.x+=dx/d*st;q.y+=dy/d*st;if(q.gira)q.f=((Math.round(Math.atan2(dx,dy)/(Math.PI/4))%8)+8)%8}}
 if((S.tk%3)||S.over)return;const C=root.STORIA[S.sc],p=C.passi[S.passo+1];
 for(const u of S.u)if(u.s&&u.on&&!u.o&&!u.tg){const b=nearest(u,99,!!(S.tk%2)&&S.u.some(e=>!e.s));if(b){const[x,y]=mid(b);u.o={k:'a',x,y};u.p=null}}
 if(C.sempre)C.sempre(Q,S.va);if(S.over)return;if(p&&(!p.se||p.se(Q,S.va)))prossimo();
 if(!S.over&&!S.u.some(u=>!u.s&&units[u.k].cls)&&(S.solo||!S.b.some(b=>!b.s&&b.k=='centro')))Q.perdi('Non è rimasto nessuno in piedi.')}
// Gli strumenti di chi scrive i capitoli
/** Quanti nemici in più a Difficile: ogni capitolo ha il suo valore, misurato con un giocatore attento. */
const forza=()=>S.diff==2?(+(typeof process!='undefined'&&process.env.DURO)||STORIA[S.sc].duro||1.15):[.7,1][S.diff];
const Q={get S(){return S},get t(){return S.t},get tp(){return S.tp},hyp,n:v=>max(1,Math.round(v*forza())),
 dico(chi,testo){emit('dico',{chi,testo})},guarda(x,y){emit('guarda',{x,y})},scuoti(v){emit('scuoti',{v})},avviso(t,c){emit('avviso',{t,c})},
 meta(id,t,s=0){let o=S.ob.find(o=>o.id==id);if(!o){o={id,t,s};S.ob.push(o);emit('meta',{id,t,s,nuovo:1})}else{if(t)o.t=t;if(o.s!=s){o.s=s;emit('meta',{id,t:o.t,s})}}},fatta(id){const o=S.ob.find(o=>o.id==id);if(o&&!o.s)Q.meta(id,'',1)},persa(id){const o=S.ob.find(o=>o.id==id);if(o&&!o.s)Q.meta(id,'',2)},
 truppe(s,k,n,x,y,o={}){const a=[],w=o.riga||Math.ceil(Math.sqrt(n)),q=o.passo||(k=='elefante'?1.9:k=='cavallo'||k=='assedio'?1.05:.72),f=o.f??(s?.8:-2.36),c=Math.cos(f),z=Math.sin(f);for(let i=0;i<n;i++){const A=(i%w-(min(w,n)-1)/2)*q,D=(i/w|0)*q,u=spawn(k,s,x+A*c-D*z,y-A*z-D*c);if(o.l!=null)u.l=o.l;if(o.v)u.v=o.v;if(o.nome)u.nome=o.nome;if(o.g)u.g=o.g;if(o.on)u.on=1;u.f=f;u.hp=mh(u)*(o.vita||1);u.hx=u.x;u.hy=u.y;a.push(u)}return a},
 ondata(L,da,a,o={}){const T=[];L.forEach(([k,n],i)=>{const m=max(1,Math.round(n*forza()));T.push(...Q.truppe(1,k,m,da[0]+(i%2?1.6:-1.6)*(i>1?2:1)*.8,da[1]-(i%2?1.6:-1.6)*.8,{on:1,...o}))});cmd.order(T,{k:'a',x:a[0],y:a[1]});return T},
 gr:g=>S.u.filter(u=>u.g==g),mil:s=>S.u.filter(u=>u.s==s&&units[u.k].cls),conta:(s,x,y,r,f)=>S.u.filter(u=>u.s==s&&(f?f(u):units[u.k].cls)&&hyp(u.x-x,u.y-y)<r).length,ordina(us,k,x,y){if(us.length)cmd.order(us,{k,x,y})},com:s=>comOf(s),togli(us){for(const u of us){ids.delete(u.i)}S.u=S.u.filter(u=>!us.includes(u))},dai(us){for(const u of us){u.s=0;u.on=0;u.o=null;u.tg=0;u.p=null}},
 casa(k,s,x,y,o={}){for(let j=0;j<B[k].s;j++)for(let i=0;i<B[k].s;i++){const q=(y+j)*M+x+i;map.t[q]=0}const b=place(k,x,y,s,true);for(const q of['a','c','lv','g','nome','v'])if(o[q]!=null)b[q]=o[q];if(o.vita)b.hp=mh(b)*o.vita;return b},
 muro(s,P,o={}){for(let i=0;i<P.length-1;i++){let[x,y]=P[i];const[X,Y]=P[i+1];for(;;){if(!bl[y*M+x]&&!(o.buchi||[]).some(q=>q[0]==x&&q[1]==y)&&(map.t[y*M+x]!=4))Q.casa((o.porte||[]).some(q=>q[0]==x&&q[1]==y)?'porta':'mura',s,x,y,o);if(x==X&&y==Y)break;x+=Math.sign(X-x);if(x==X||P[i][0]==X)y+=Math.sign(Y-y)}}},
 edi:(s,k)=>S.b.filter(b=>b.s==s&&(!k||b.k==k)),danno(e,a){hurt(e,a,1-e.s,...mid(e))},boato(x,y,r,a){emit('boom',{x,y,kind:'mina'});for(const u of[...S.u])if(hyp(u.x-x,u.y-y)<r)hurt(u,a*.3,1-u.s,x,y);for(const b of[...S.b])if(hyp(mid(b)[0]-x,mid(b)[1]-y)<r)hurt(b,a,1-b.s,x,y)},
 scena(o){S.scena.push(o);return o},sc:id=>S.scena.find(q=>q.id==id),via(id){S.scena=S.scena.filter(q=>q.id!=id)},sposta(id,x,y,v){for(const q of S.scena)if(q.id==id){q.tx=x;q.ty=y;if(v)q.v=v}},mete(l){S.mete=l},luce(x,y,r){S.luci.push([x,y,r])},buio(){S.luci=[]},fuoco(x,y,z=0){S.fuochi.push([x,y,z])},spegni(){S.fuochi=[]},
 conto(t,sec){S.conto=t?{t,f:S.t+sec}:null},scaduto:()=>S.conto&&S.t>=S.conto.f,resta:()=>S.conto?S.conto.f-S.t:0,terra(x0,y0,x1,y1,v){const q=[x0,y0,x1,y1,v];S.terra.push(q);applica(q);emit('terra',{q});for(const u of S.u)if(!pc((u.y|0)*M+(u.x|0),u.s,units[u.k].water,0))nudge(u)},
 tiro(x,y,z,e,a,s,n='freccia'){shot(0,x,y,z,e,a,s,{n,spl:0},n=='masso'?7:n=='piombo'?40:13)},vicini:(s,x,y,r,f)=>S.u.filter(u=>u.s==s&&(!f||f(u))&&hyp(u.x-x,u.y-y)<r),
 dona(r){r.forEach((v,i)=>S.res[0][i]+=v)},ruba(r){r.forEach((v,i)=>S.res[0][i]=max(0,S.res[0][i]-v))},prossimo,vinci(){if(S.over)return;S.over={win:0,t:S.t,sc:1};emit('over',S.over)},perdi(t){if(S.over)return;S.over={win:1,t:S.t,sc:1,testo:t};emit('over',S.over)}};
// Elefanti: caricano in linea retta e calpestano; feriti gravemente impazziscono e travolgono anche i loro
function elefante(u,dt){if(!u.paz&&u.hp<mh(u)*.45){u.paz=1;u.o=null;u.p=null;emit('pazzo',{x:u.x,y:u.y})}
 if(u.mv0&&(u.cal=(u.cal||0)-dt)<=0){u.cal=.42;for(const e of[...S.u])if(e!=u&&e.k!='elefante'&&(u.paz||e.s!=u.s)&&hyp(e.x-u.x,e.y-u.y)<1.05){const d=hyp(e.x-u.x,e.y-u.y)||.1;hurt(e,(u.paz?15:44)*(e.fz==2?.55:1),u.paz?1-e.s:u.s,e.x,e.y);shove(e,(e.x-u.x)/d*.35,(e.y-u.y)/d*.35)}}
 if(u.paz){u.hp-=dt*7;if(u.hp<=0){hurt(u,1,1-u.s,u.x,u.y);return true}if(!u.o){const a=Math.random()*6.28;u.o={k:'m',x:min(M-2,max(2,u.x+Math.cos(a)*9)),y:min(M-2,max(2,u.y+Math.sin(a)*9))};u.p=null}if(go(u,u.o.x,u.o.y,null,dt))u.o=null;u.mv0=u.mv;return true}
 if(u.o&&u.o.k=='m'){if(go(u,u.o.x,u.o.y,null,dt))u.o=null;u.mv0=u.mv;return true}u.mv0=0;return false}
const nomi=(s,k)=>{const C=S.sc!=null&&root.STORIA[S.sc];return C&&C.nomi&&C.nomi[s]&&C.nomi[s][k]};
root.SIM={at,civU,MAXP,CONV,puoCambiare,occhi,raggioP,resaE,resaT,cambia,M,RES,HOME,civs,units,lines,B,T,bnames,ageCost,ageTime,ageReq,evCost,cmd,newGame,loadGame,step,canPlace,pc,near,mh,atkOf,rangeOf,reach,mid,rectOf,pop,cap,can,bAge,bCost,jobs,node,assign,lvlOf,comOf,auraR,score,LIMIT,HOLD,fa,livA,RIPARO,DENTRO,frecce,posti,puoEntrare,pace,forme,fname,schiera,hurt,spawn,place,rng,path,
 epoca:s=>nomi(s,'epoca')||civs[S.civ[s]].eras[S.age[s]],popolo:s=>nomi(s,'popolo')||civs[S.civ[s]].n,storia,regia:Q,
 bname:(k,s)=>nomi(s,k)?nomi(s,k):bnames[k]?bnames[k][S.civ[s]][S.age[s]]:k=='mura'?(S.tech[s].mura2?'Bastioni':S.tech[s].mura1?'Mura in pietra':'Palizzata'):B[k].n,uname:u=>{if(u.nome)return u.nome;const m=nomi(u.s,u.k);if(m)return m;if(u.k=='com'&&u.l==2&&S.mode&&S.civ[u.s]==1)return'Saladino';if(u.k=='barca'&&S.civ[u.s]==1&&S.age[u.s]<2)return units.barca.n0;const n=units[u.k].n[civU(u)];return Array.isArray(n)?n[u.l]:n},lname:(k,s,l)=>nomi(s,k)&&l==S.age[s]?nomi(s,k):units[k].n[S.civ[s]][l],
 save:()=>JSON.stringify({...S,u:S.u.map(({p,px,py,...u})=>u),b:S.b.map(b=>b.g?{...b,g:b.g.map(({p,px,py,...u})=>u)}:b)}),get S(){return S},get map(){return map},get bl(){return bl},get:i=>ids.get(i),events(){const e=ev;ev=[];return e}};
if(typeof module!='undefined')module.exports=root.SIM;
})(typeof window!='undefined'?window:globalThis);
