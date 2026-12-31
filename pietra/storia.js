'use strict';
/**
 * I capitoli della storia. Ogni capitolo ha una mappa disegnata, una situazione iniziale e una serie di passi:
 * quando la condizione "se" è vera si passa al successivo, che comincia con "fa".
 * I fatti sono stati ricontrollati sulle fonti (elenco in FONTI.md). Le battute sono inventate; quando il gioco semplifica o cambia qualcosa,
 * lo dice la pagina finale del capitolo.
 */
(function (root) {
  const hyp = Math.hypot, S2 = Math.SQRT1_2, inf = (u) => ['spada', 'lancia', 'tiro'].includes(u.k);
  /** Punto spostato di "a" di lato e "b" in avanti (verso il basso dello schermo) rispetto a (x,y). */
  const P = (x, y, a, b = 0) => [x + (a + b) * S2, y + (b - a) * S2];

  const NOMI = { pietra: 'La pietra', scipione: 'Scipione', massinissa: 'Massinissa', marinaio: 'Un marinaio', cesare: 'Cesare', ganimede: 'Ganimede', centurione: 'Il centurione', diocleziano: 'Diocleziano', oliviero: 'Oliviero di Paderborn', crociato: 'Un sergente frisone', baibars: 'Baibars', selim: 'Selim I', tumanbay: 'Tuman Bay', salm: 'Niklas von Salm', lanzo: 'Un lanzichenecco', qaitbay: 'Qaitbay' };

  const PROLOGO = [
    { img: 'cantiere', t: 'Sono una pietra. Peso quanto tre uomini e non ho mai avuto fretta.' },
    { img: 'cantiere', t: 'Mi tagliarono intorno al 280 avanti Cristo e mi misero in cima al mondo: il Faro di Alessandria: più di cento metri, dicono. Da lassù si vede tutto. E soprattutto si sente tutto, perché gli uomini parlano, davanti a una pietra.' },
    { img: 'cantiere', t: 'In milleottocento anni ho visto passare i Romani e gli Egizi, che poi hanno cambiato nome, lingua, dio e armi, e hanno continuato a litigare. Ho cominciato con le lance. Ho finito con la polvere.' },
    { img: 'cantiere', t: 'Siediti pure. Non sei il primo.' },
  ];
  const EPILOGO = [
    { img: 'qaitbay', t: 'Solimano tornò a casa, sotto la pioggia. I lanzichenecchi chiesero la paga. Io restai dov\'ero.' },
    { img: 'qaitbay', t: 'Ho visto elefanti, navi in fiamme, un cavallo diventare una statua e un re pesare più della sua barca. E ogni volta qualcuno, appoggiato a me, giurava che da quel giorno sarebbe cambiato tutto.' },
    { img: 'qaitbay', t: 'Il forte di Qaitbay è ancora lì, sulla punta del porto di Alessandria. Se ci vai, tocca il muro. Magari sono io.' },
  ];

  const CAP = [];
  // ==================================================================== 1. ZAMA
  CAP.push({
    id: 'zama', duro: 1.08, titolo: 'Gli elefanti', anno: '202 a.C.', luogo: 'Zama, Africa', img: 'zama', civ: [0, 1], eta: [0, 1], bioma: 'africa', seme: 11,
    nomi: [{ epoca: 'Repubblica romana', spada: 'Astato', com: 'Publio Cornelio Scipione', cavallo: 'Cavaliere italico' }, { epoca: 'Cartagine', popolo: 'Cartaginesi', spada: 'Mercenario ligure', lancia: 'Fante cartaginese', tiro: 'Arciere mauro', cavallo: 'Cavaliere cartaginese', com: 'Annibale' }],
    prima: [
      { img: 'zama', t: 'Questa non l\'ho vista. Me l\'ha raccontata un marinaio, seduto su di me con i piedi a mollo.' },
      { img: 'zama', t: 'Annibale aveva passato quindici anni in Italia senza perdere una grande battaglia. Allora un romano di trent\'anni, Scipione, ebbe un\'idea scortese: andare a fare la guerra a casa sua.' },
      { img: 'zama', t: 'Si trovarono in Africa, vicino a Zama. Annibale mise davanti a tutti ottanta elefanti. Scipione guardò gli elefanti, poi i suoi uomini, e invece di stringere le file le aprì.' },
    ],
    dopo: ['Scipione schierò i manipoli uno dietro l\'altro, lasciando corridoi vuoti: molti elefanti li infilarono e passarono oltre, altri, spaventati dalle trombe e feriti dai giavellotti, si rivoltarono contro i loro.', 'La cavalleria di Massinissa, re dei Numidi, e quella di Lelio inseguirono i cavalieri cartaginesi lontano dal campo. Tornarono quando la fanteria era ferma, spalla contro spalla, e presero i veterani di Annibale alle spalle.', 'Cartagine perse la guerra, la flotta e il diritto di farne altre senza il permesso di Roma. Scipione ebbe il soprannome di Africano.', 'Nel gioco i numeri sono ridotti e l\'ultima linea parte dopo un tempo fisso: Polibio racconta che Annibale la tenne ferma, in riserva.'],
    mappa(H) { H.sparsi(260, 1, (x, y) => Math.abs(x - y) > 34 || x + y < 26 || x + y > 118); H.sparsi(46, 2, (x, y) => Math.abs(x - y) > 36 || x + y < 22); },
    inizio(Q) {
      const C = [42, 42];
      for (const a of [-7.5, 0, 7.5]) Q.truppe(0, 'spada', 6, ...P(...C, a), { riga: 3 });
      Q.truppe(0, 'lancia', 8, 46, 46, { riga: 8, passo: 1.1 }); Q.truppe(0, 'tiro', 9, 39.4, 39.4, { riga: 9, passo: 1.5 }); Q.truppe(0, 'com', 1, 44.2, 44.2);
      Q.truppe(0, 'cavallo', 5, ...P(...C, 15), { v: 'u_numida_0_0', nome: 'Cavaliere numida', g: 'cavd', riga: 5 }); Q.truppe(0, 'cavallo', 4, ...P(...C, -15), { l: 1, g: 'cavs', riga: 4 });
      const n = Q.n(6), E = [26.5, 26.5]; for (let i = 0; i < n; i++) { const c = (i % 3 - 1) * 7.5; Q.truppe(1, 'elefante', 1, ...P(...E, c, -(i / 3 | 0) * 2.6), { g: 'ele' })[0].cor = c; }
      Q.truppe(1, 'spada', Q.n(9), 23, 23, { riga: 9, passo: 1.1, g: 'l1' }); Q.truppe(1, 'tiro', Q.n(6), 21.8, 21.8, { riga: 6, passo: 1.4, g: 'l1' });
      Q.truppe(1, 'lancia', Q.n(10), 18, 18, { riga: 10, passo: 0.9, g: 'l2' });
      Q.truppe(1, 'lancia', Q.n(6), 13, 13, { riga: 6, g: 'l3', nome: 'Veterano d\'Italia' }); Q.truppe(1, 'spada', Q.n(6), 12, 12, { riga: 6, g: 'l3', nome: 'Veterano d\'Italia' }); Q.truppe(1, 'com', 1, 10.6, 10.6, { g: 'l3' });
      Q.truppe(1, 'cavallo', 5, ...P(...E, 15), { g: 'ccd', riga: 5 }); Q.truppe(1, 'cavallo', 5, ...P(...E, -15), { g: 'ccs', riga: 5 });
      Q.S.strisce = [-7.5, 0, 7.5].map((c) => [...P(29, 29, c), ...P(50, 50, c)]); Q.luce(26, 26, 12); Q.guarda(38, 38);
    },
    sempre(Q, v) {
      const S = Q.S; if (!v.via && Q.t > 7) { v.via = 1; Q.ordina(Q.gr('ccd'), 'm', 64, 4); Q.ordina(Q.gr('ccs'), 'm', 4, 64); Q.ordina(Q.gr('cavd'), 'm', 66, 6); Q.ordina(Q.gr('cavs'), 'm', 6, 66); }
      if (v.via === 1) { Q.togli([...Q.gr('ccd'), ...Q.gr('cavd')].filter((u) => u.x > 58 && u.y < 14)); Q.togli([...Q.gr('ccs'), ...Q.gr('cavs')].filter((u) => u.y > 58 && u.x < 14)); if (Q.t > 50) { Q.togli([...Q.gr('ccd'), ...Q.gr('cavd'), ...Q.gr('ccs'), ...Q.gr('cavs')]); v.via = 2; } }
      const f = Q.gr('ele').filter((u) => u.x + u.y > 121 && !u.paz); if (f.length) { v.passati = (v.passati || 0) + f.length; Q.togli(f); }
      if (S.passo > 1) for (const u of Q.gr('ele')) if (!u.paz) u.hp = Math.min(u.hp, 60);
    },
    passi: [
      { fa(Q) { Q.dico('scipione', 'Ottanta bestie, dicono. Un elefante lanciato di corsa non sa girare.'); Q.dico('scipione', 'Le frecce rosse segnano dove passeranno. Lasciate vuote quelle strade: spostate i manipoli di lato.'); Q.dico('massinissa', 'Ai loro cavalli pensiamo noi. Tu cerca di essere ancora vivo quando torniamo.'); Q.meta('corsie', 'Libera le tre corsie: trascina per selezionare i soldati, tasto destro per spostarli'); Q.conto('Gli elefanti caricano', 38); }, },
      { se: (Q) => Q.scaduto(), fa(Q) { Q.conto(); Q.scuoti(5); for (const u of Q.gr('ele')) Q.ordina([u], 'm', ...P(63, 63, u.cor)); Q.dico('scipione', 'Arrivano! Lasciateli passare, e i veliti tirino ai fianchi!'); Q.meta('elefanti', 'Sopravvivi alla carica degli elefanti'); } },
      { se: (Q) => !Q.gr('ele').length || Q.tp > 34, fa(Q, v) { Q.S.strisce = []; Q.fatta('corsie'); Q.fatta('elefanti'); Q.dico('scipione', v.passati ? 'Passati. Ci hanno solo spettinati. Adesso gli uomini.' : 'Impazziti! Travolgono i loro stessi compagni. Adesso gli uomini.'); const g = Q.gr('l1'); for (const u of g) u.on = 1; Q.ordina(g, 'a', 42, 42); Q.meta('l1', 'Respingi la prima linea: i mercenari'); } },
      { se: (Q) => Q.gr('l1').length <= 2, fa(Q) { Q.fatta('l1'); const g = Q.gr('l2'); for (const u of g) u.on = 1; Q.ordina(g, 'a', 42, 42); Q.dico('scipione', 'La seconda linea. Questi sono cittadini di Cartagine: combattono per le loro case.'); Q.meta('l2', 'Respingi la seconda linea: i Cartaginesi'); } },
      { se: (Q) => Q.gr('l2').length <= 2, fa(Q) { Q.fatta('l2'); Q.dico('scipione', 'Restano i vecchi. Quindici anni di Italia sulle spalle, e Annibale in mezzo a loro.'); Q.dico('scipione', 'Raccogliete i feriti, serrate le file. Dobbiamo solo tenerli occupati finché tornano i cavalieri.'); for (const u of Q.mil(0)) u.hp = Math.min(SIM_(Q).mh(u), u.hp + SIM_(Q).mh(u) * 0.3); Q.meta('tieni', 'Resisti ai veterani di Annibale finché torna la cavalleria'); Q.conto('Massinissa e Lelio tornano', 60); } },
      { se: (Q) => Q.tp > 14, fa(Q) { const g = Q.gr('l3'); for (const u of g) u.on = 1; Q.ordina(g, 'a', 42, 42); } },
      { se: (Q) => Q.scaduto() || Q.gr('l3').length <= 3, fa(Q) { Q.conto(); Q.fatta('tieni'); Q.dico('massinissa', 'Scusa il ritardo! I loro cavalli correvano forte.'); const a = Q.truppe(0, 'cavallo', 6, 14, 26, { v: 'u_numida_0_0', nome: 'Cavaliere numida', riga: 6, f: 0.8 }), b = Q.truppe(0, 'cavallo', 5, 26, 14, { l: 1, riga: 5, f: 0.8 }); Q.luce(20, 20, 9); const h = Q.gr('l3')[0]; Q.ordina([...a, ...b], 'a', h ? h.x : 38, h ? h.y : 38); Q.guarda(24, 24); Q.meta('annibale', 'Sconfiggi la guardia di Annibale'); } },
      { se: (Q) => Q.gr('l3').length <= 2, fa(Q) { Q.fatta('annibale'); Q.vinci(); } },
    ],
  });

  // ==================================================================== 2. ALESSANDRIA
  const POZZI = [[45.5, 35.5], [35.5, 31.5]];
  CAP.push({
    id: 'alessandria', titolo: 'Il porto in fiamme', anno: '48 a.C.', luogo: 'Alessandria', img: 'alessandria', civ: [0, 1], eta: [1, 1], base: 1, tetto: 16, res: [350, 350, 150, 120], bioma: 'nilo', seme: 23, tec: [['lame1', 'tiro1'], ['tiro1']], extra: [['z_galea', 'z_pozzo', 'z_tenda_r'], []],
    nomi: [{ epoca: 'Repubblica romana', com: 'Gaio Giulio Cesare', centro: 'Palazzo reale' }, { epoca: 'Egitto tolemaico', popolo: 'Alessandrini', centro: 'Campo di Tolomeo XIII' }],
    prima: [
      { img: 'alessandria', t: 'Questa invece l\'ho vista benissimo. Era proprio sotto di me.' },
      { img: 'alessandria', t: 'Cesare sbarcò con tremiladuecento legionari e ottocento cavalieri, convinto che bastasse il suo nome. Si sistemò nel palazzo, si mise in mezzo a una lite tra fratello e sorella, Tolomeo e Cleopatra, e scelse la sorella.' },
      { img: 'alessandria', t: 'Il fratello aveva ventimila uomini. La mattina dopo Cesare era il conquistatore del mondo, chiuso in tre isolati.' },
    ],
    dopo: ['Cesare fece bruciare la flotta nel porto per non farsi tagliare fuori dal mare. Il fuoco raggiunse alcuni magazzini, e forse migliaia di libri: quanto della Biblioteca sia andato perso allora si discute ancora.', 'Ganimede, comandante degli Alessandrini, fece pompare acqua di mare nei canali del quartiere romano. Cesare fece scavare tutta la notte, e i soldati trovarono acqua dolce. La XXXVII legione arrivò via mare un paio di giorni dopo.', 'Durante uno scontro sul molo la nave di Cesare si rovesciò sotto il peso dei soldati in fuga. Si salvò a nuoto: aveva cinquantadue anni.', 'Mitridate di Pergamo arrivò via terra dalla Siria. Tolomeo XIII, sconfitto sul Nilo, annegò mentre fuggiva su una barca troppo carica.'],
    mappa(H) {
      H.dove((x, y) => x + y < 45 + 2 * Math.sin((x - y) * 0.23) + 1.2 * Math.sin((x - y) * 0.71), 4); H.disco(15, 17, 5.6, 0, 0.12); H.linea([[24.5, 25.5], [17, 19]], 1.1, 0);
      H.dove((x, y) => Math.abs(x - 64 - 3 * Math.sin(y / 7)) < 2.6 && y > 30, 4); H.dove((x, y) => y > 46 && y < 50 && x > 58 && x < 71, 5);
      H.bosco(56, 22, 3.6, 0.9); H.bosco(52, 14, 3, 0.9); H.bosco(36, 42, 2.4, 0.7); H.disco(49, 21, 1.5, 2, 0.4); H.disco(38, 38, 1.4, 3, 0.4); H.disco(47, 42, 1.4, 2, 0.4); H.bosco(12, 66, 5, 0.6); H.bosco(66, 8, 4, 0.7);
      H.sparsi(40, 1, (x, y) => x + y > 62 && hyp(x - 42, y - 29) > 13 && hyp(x - 54, y - 60) > 9); for (const f of [[37, 5], [41, 2], [32, 8], [22, 10], [8, 24], [5, 31]]) H.pesce(...f); H.rovina(66, 60); H.rovina(8, 56);
    },
    inizio(Q) {
      Q.casa('centro', 0, 40, 27, { c: 1, a: 1 }); Q.casa('casa', 0, 46, 26, { c: 1, a: 1 }); Q.casa('casa', 0, 46, 30, { c: 1, a: 1 }); Q.casa('caserma', 0, 40, 22, { a: 1 }); Q.casa('fattoria', 0, 50, 31); Q.casa('segheria', 0, 52, 20); Q.casa('tempio', 1, 24, 38, { a: 1 });
      Q.muro(0, [[34, 36], [44, 36]], { lv: 0, buchi: [[38, 36], [39, 36], [40, 36]] });
      Q.truppe(0, 'lav', 7, 45, 34); Q.truppe(0, 'com', 1, 38.5, 32); Q.truppe(0, 'spada', 8, 36, 29, { riga: 4 }); Q.truppe(0, 'lancia', 4, 38, 34); Q.truppe(0, 'tiro', 4, 40, 33); Q.truppe(0, 'cavallo', 3, 43.5, 33);
      [[25, 17, 1], [28, 14, 2], [22, 20.5, 0], [31, 10.5, 3], [26, 13, 1]].forEach(([x, y, f], i) => Q.scena({ id: 'flotta', n: 'z_galea_e', s: 1, x, y, f, nave: 1, sempre: 1 })); Q.scena({ n: 'z_faro', x: 12.8, y: 14.8, sempre: 1 });
      Q.truppe(1, 'spada', Q.n(5), 30, 20, { g: 'molo' }); Q.truppe(1, 'tiro', Q.n(4), 28.5, 21, { g: 'molo' }); Q.truppe(1, 'lancia', Q.n(6), 18, 20, { g: 'faro' }); Q.truppe(1, 'tiro', Q.n(6), 15, 17.5, { g: 'faro' }); Q.truppe(1, 'spada', Q.n(3), 14, 19, { g: 'faro' });
      Q.casa('centro', 1, 52, 58, { a: 1 }); Q.casa('caserma', 1, 48, 62, { a: 1 }); Q.casa('torre', 1, 50, 56, { a: 1 }); Q.casa('caserma', 1, 14, 50, { a: 1, nome: 'x' }); Q.casa('poligono', 1, 19, 56, { a: 1 });
      for (const [x, y] of [[57, 55], [58, 58], [49, 66], [53, 66]]) Q.scena({ n: 'z_tenda_e', s: 1, x, y });
      Q.luce(24, 18, 8); Q.luce(14, 16, 4); Q.guarda(38, 30);
    },
    sempre(Q, v) {
      const da = [[20, 47], [28, 56], [46, 55]]; v.on = v.on ?? 95; if (Q.S.passo < 7 && Q.t > v.on) { const n = v.n = (v.n || 0) + 1, L = [[['spada', 3], ['tiro', 2]], [['lancia', 4], ['tiro', 3]], [['cavallo', 3], ['spada', 4]], [['spada', 5], ['tiro', 4], ['assedio', 1]], [['lancia', 6], ['cavallo', 4]], [['spada', 7], ['tiro', 5], ['assedio', 1]]][Math.min(5, n - 1)]; Q.ondata(L, da[n % 3], [40, 33]); v.on = Q.t + [95, 78, 64][Q.S.diff]; }
      if (v.sale) { for (const u of Q.S.u) if (!u.s && u.hp > SIM_(Q).mh(u) * 0.45) u.hp -= 0.16; POZZI.forEach(([x, y], i) => { const k = 'p' + i; if ((v[k] || 0) < 10 && Q.vicini(0, x, y, 2.2, (u) => u.k === 'lav').length >= 2) { v[k] = (v[k] || 0) + 0.3; if (v[k] >= 10) { Q.scena({ n: 'z_pozzo', x, y }); Q.S.mete = Q.S.mete.filter((m) => m.x !== x); Q.avviso('Acqua dolce!', 'good'); } } }); Q.meta('pozzi', `Porta 2 lavoratori su ogni punto segnato e lasciali scavare (${Math.min(100, Math.round(((v.p0 || 0) + (v.p1 || 0)) * 5))}%)`); }
      if (Q.S.passo >= 2 && !v.arso) { v.arso = 1; }
    },
    passi: [
      { fa(Q) { Q.dico('cesare', 'Settantadue navi, tutte loro. Se tengono il porto, da Roma non ci arriva neanche una lettera.'); Q.dico('centurione', 'Potremmo prenderle, Cesare.'); Q.dico('cesare', 'Con quali marinai? No. Portatemi delle torce.'); Q.meta('flotta', 'Porta almeno 4 soldati sul molo e brucia la flotta'); Q.mete([{ x: 29.5, y: 19, r: 1.6 }]); } },
      { se: (Q) => Q.conta(0, 29.5, 19, 2.9) >= 4 && !Q.vicini(1, 29.5, 19, 4).length, fa(Q) { Q.fatta('flotta'); Q.mete([]); Q.guarda(26, 17); Q.scuoti(2); for (const q of Q.S.scena) if (q.id === 'flotta') { Q.fuoco(q.x, q.y, 0.5); Q.fuoco(q.x + 0.5, q.y - 0.5, 0.8); } Q.dico('cesare', 'Bruciano bene. Forse un po\' troppo bene: che cosa c\'è in quei magazzini?'); Q.dico('centurione', 'Libri, Cesare.'); Q.dico('cesare', '...Prendete l\'isola del Faro, adesso.'); Q.meta('faro', 'Attraversa la diga e prendi l\'isola del Faro'); Q.mete([{ x: 15, y: 18, r: 1.8 }]); Q.luce(15, 17, 5); } },
      { se: (Q) => !Q.gr('faro').length && Q.conta(0, 15, 18, 4) >= 3, fa(Q, v) { Q.fatta('faro'); Q.mete([]); Q.luce(15, 17, 14); Q.S.fuochi = []; Q.via('flotta'); v.sale = 1; Q.dico('pietra', '(Quel giorno mi salirono addosso in quaranta. Nessuno si pulì i sandali.)'); Q.dico('ganimede', 'Ho girato le ruote e le macchine del canale. Nei pozzi romani adesso arriva il mare. Salute!'); Q.dico('cesare', 'Ogni spiaggia ha una vena d\'acqua dolce sotto. Scavate, anche tutta la notte.'); Q.meta('pozzi', 'Porta 2 lavoratori su ogni punto segnato e lasciali scavare'); Q.mete(POZZI.map(([x, y]) => ({ x, y, r: 1.3 }))); Q.guarda(40, 33); } },
      { se: (Q, v) => v.p0 >= 10 && v.p1 >= 10, fa(Q, v) { v.sale = 0; Q.fatta('pozzi'); Q.mete([]); Q.scena({ id: 'xxxvii', n: 'z_galea', s: 0, x: 34, y: 3, f: 0, nave: 1, gira: 1, sempre: 1 }); Q.scena({ id: 'xxxvii', n: 'z_galea', s: 0, x: 38, y: 1, f: 0, nave: 1, gira: 1, sempre: 1 }); Q.sposta('xxxvii', 27.5, 16, 2.2); Q.dico('centurione', 'Acqua dolce! E ci sono vele a nord: è la Trentasettesima legione!'); Q.meta('sbarco', 'Attendi lo sbarco della XXXVII legione'); } },
      { se: (Q) => Q.tp > 15, fa(Q) { Q.fatta('sbarco'); const a = Q.truppe(0, 'spada', 8, 30.5, 19, { riga: 4, nome: 'Legionario della XXXVII' }), b = Q.truppe(0, 'assedio', 1, 32, 21); Q.ordina([...a, ...b], 'm', 37, 31); Q.guarda(31, 20); Q.dico('centurione', 'Portano grano e macchine. E una notizia: Mitridate di Pergamo è in marcia dalla Siria.'); Q.dico('cesare', 'Allora dobbiamo solo restare vivi. Di solito mi riesce.'); Q.meta('resisti', 'Difendi il palazzo fino all\'arrivo di Mitridate'); Q.conto('Mitridate arriva', 255); } },
      { se: (Q) => Q.scaduto(), fa(Q) { Q.conto(); Q.fatta('resisti'); const a = [...Q.truppe(0, 'cavallo', 1, 58, 30, { nome: 'Mitridate di Pergamo' }), ...Q.truppe(0, 'cavallo', 5, 59, 28, { nome: 'Cavaliere di Mitridate' }), ...Q.truppe(0, 'lancia', 6, 57, 26, { nome: 'Fante di Mitridate' }), ...Q.truppe(0, 'tiro', 5, 60, 25, { nome: 'Arciere di Mitridate' }), ...Q.truppe(0, 'assedio', 1, 58, 23)]; Q.ordina(a, 'm', 50, 36); Q.guarda(56, 30); Q.truppe(1, 'com', 1, 54, 63.5, { nome: 'Tolomeo XIII', g: 'tol' }); Q.truppe(1, 'lancia', Q.n(8), 53, 55, { riga: 8 }); Q.truppe(1, 'tiro', Q.n(8), 56, 57); Q.truppe(1, 'cavallo', Q.n(5), 50, 60); Q.truppe(1, 'spada', Q.n(7), 57, 61); Q.luce(54, 60, 8); Q.dico('cesare', 'Mitridate! Ti offrirei da bere, ma fino a ieri era salata.'); Q.dico('cesare', 'Il ragazzo si è accampato sul Nilo. Chiudiamo questa storia.'); Q.meta('nilo', 'Attacca il campo di Tolomeo XIII sul Nilo'); Q.mete([{ x: 54, y: 60, r: 2.4 }]); } },
      { se: (Q) => !Q.edi(1, 'centro').length || !Q.gr('tol').length, fa(Q) { Q.mete([]); Q.fatta('nilo'); Q.dico('centurione', 'Il re è salito su una barca con tutta la corte. Troppa corte, Cesare. È andata a fondo.'); } },
      { se: (Q) => Q.tp > 5, fa(Q) { Q.vinci(); } },
    ],
  });

  // ==================================================================== 3. DIOCLEZIANO
  const PRESE = [[57, 16], [60, 44], [24, 55]];
  CAP.push({
    id: 'diocleziano', titolo: 'Il cavallo dell\'imperatore', anno: '297 d.C.', luogo: 'Alessandria', img: 'diocleziano', civ: [0, 1], eta: [1, 1], base: 1, tetto: 20, res: [500, 650, 300, 260], bioma: 'nilo', seme: 31, tec: [['lame1', 'tiro1', 'cor1'], ['tiro1', 'mura1']], extra: [['z_colonna'], []],
    nomi: [{ epoca: 'Impero romano', com: 'Diocleziano', centro: 'Principia' }, { epoca: 'L\'usurpatore', popolo: 'Alessandrini', centro: 'Palazzo di Achilleo', com: 'Aurelio Achilleo', spada: 'Miliziano', lancia: 'Lanciere della città', tiro: 'Arciere della città', cavallo: 'Cavaliere della città' }],
    prima: [
      { img: 'diocleziano', t: 'Tre secoli dopo, Alessandria si scelse un imperatore per conto suo. A Roma ne avevano già quattro.' },
      { img: 'diocleziano', t: 'Diocleziano arrivò di persona, tagliò gli acquedotti che portavano l\'acqua del Nilo e si sedette davanti alle mura. Ci restò otto mesi.' },
      { img: 'diocleziano', t: 'Poi fece un giuramento: la punizione sarebbe finita solo quando il sangue avesse bagnato le ginocchia del suo cavallo. I miei muratori smisero di cantare.' },
    ],
    dopo: ['L\'assedio durò circa otto mesi, tra il 297 e il 298. L\'usurpatore Domizio Domiziano era già morto e la città era in mano ad Aurelio Achilleo.', 'Secondo il cronista Giovanni Malala, entrando in città il cavallo inciampò in un cadavere e si sporcò le ginocchia: il giuramento era compiuto e il massacro finì. Gli Alessandrini, grati, fecero una statua al cavallo. Malala è l\'unico a raccontarla: per Orosio la città fu saccheggiata e basta.', 'La grande colonna che ancora oggi si chiama "di Pompeo" fu alzata in quegli anni in onore di Diocleziano. Pompeo non c\'entra niente.', 'Nel gioco le prese d\'acqua sono tre e basta spezzare il centro della città; il vero assedio fu soprattutto attesa.'],
    mappa(H) {
      H.dove((x, y) => x + y < 36 + 2 * Math.sin((x - y) * 0.21), 4); H.dove((x, y) => Math.abs(y - 66 - 2 * Math.sin(x / 6)) < 2, 4);
      H.bosco(66, 55, 4, 0.9); H.bosco(52, 62, 3, 0.8); H.bosco(48, 48, 3, 0.8); H.disco(68, 64, 1.6, 2, 0.4); H.disco(54, 54, 1.4, 3, 0.4); H.bosco(66, 30, 4, 0.8); H.bosco(12, 56, 4, 0.8); H.disco(66, 38, 1.5, 3, 0.4); H.disco(36, 60, 1.5, 2, 0.4);
      H.sparsi(60, 1, (x, y) => (x > 48 || y > 41) && hyp(x - 61, y - 58) > 9 && PRESE.every(([a, b]) => hyp(x - a, y - b) > 7)); H.rovina(68, 20); H.rovina(8, 62); H.rovina(44, 66);
    },
    inizio(Q) {
      Q.muro(1, [[0, 38], [45, 38], [45, 0]], { lv: 1, porte: [[30, 38], [31, 38], [45, 24], [45, 25]] }); for (const [x, y] of [[28, 36], [33, 36], [43, 22], [43, 27], [43, 36], [16, 36], [43, 12]]) Q.casa('torre', 1, x, y, { a: 1 });
      Q.casa('centro', 1, 27, 22, { a: 1 }); Q.casa('tempio', 1, 18, 28, { a: 1 }); Q.casa('biblio', 1, 36, 12, { a: 1 }); Q.casa('mercato', 1, 34, 28, { a: 1 }); Q.casa('caserma', 1, 22, 32, { a: 1 }); for (const [x, y] of [[24, 18], [32, 18], [36, 20], [38, 24], [38, 32], [14, 32], [28, 30], [40, 16], [20, 24]]) Q.casa('casa', 1, x, y, { a: 1 }); Q.scena({ n: 'z_faro', x: 9, y: 24, sempre: 1 });
      Q.casa('centro', 0, 59, 56, { a: 1 }); Q.casa('casa', 0, 64, 52); Q.casa('casa', 0, 56, 62); Q.casa('caserma', 0, 54, 57); Q.casa('segheria', 0, 63, 59); Q.casa('fattoria', 0, 58, 50); Q.casa('fattoria', 0, 65, 47); for (const [x, y, f] of [[55, 51, 0], [53, 53.5, 0], [64, 63, 1], [61, 63, 1]]) Q.scena({ n: 'z_tenda_r', x, y, f });
      const L = Q.truppe(0, 'lav', 10, 60, 62); Q.truppe(0, 'com', 1, 57, 54); Q.truppe(0, 'spada', 8, 54.5, 54.5, { riga: 4 }); Q.truppe(0, 'tiro', 4, 57, 53); Q.truppe(0, 'cavallo', 3, 60, 53); L.slice(0, 4).forEach((u) => SIM_(Q).assign(u, Q.edi(0, 'fattoria')[0])); L.slice(4, 7).forEach((u) => SIM_(Q).assign(u, Q.edi(0, 'segheria')[0]));
      PRESE.forEach(([x, y], i) => { const g = 'a' + i, dx = i === 2 ? 0 : -1, dy = i === 2 ? -1 : 0; for (let k = -1; k < 5; k++) Q.scena({ id: g, n: 'z_acquedotto', x: x + dx * k * 1.02, y: y + dy * k * 1.02, f: i === 2 ? 1 : 0 }); Q.truppe(1, 'lancia', Q.n(3), x, y + (i === 2 ? 1 : 2), { g }); Q.truppe(1, 'tiro', Q.n(3), x - 1, y + (i === 2 ? -1 : -2), { g }); });
      Q.truppe(1, 'spada', Q.n(6), 30, 33, { riga: 6 }); Q.truppe(1, 'tiro', Q.n(6), 40, 26, { riga: 3 }); Q.truppe(1, 'lancia', Q.n(6), 30, 28, { riga: 6 }); Q.truppe(1, 'com', 1, 31, 27.5);
    },
    sempre(Q, v) {
      PRESE.forEach(([x, y], i) => { const k = 't' + i; if (v[k] === 1) return; if (!Q.vicini(1, x, y, 5).length && Q.conta(0, x, y, 3) >= 4) { v[k + 'p'] = (v[k + 'p'] || 0) + 0.3; if (v[k + 'p'] > 6) { v[k] = 1; v.tagli = (v.tagli || 0) + 1; for (const q of Q.S.scena) if (q.id === 'a' + i) { q.n = 'n_cantiere1'; q.f = 1; } Q.scuoti(3); Q.S.mete = Q.S.mete.filter((m) => m.x !== x); for (const u of Q.S.u) if (u.s) u.hp *= 0.86; for (const b of Q.S.b) if (b.s) b.hp *= 0.92; Q.dona([60, 60, 80, 0]); Q.dico('centurione', ['Il primo condotto è a secco.', 'Il secondo è andato. In città fanno la fila ai pozzi.', 'Tagliato anche l\'ultimo. Adesso hanno sete davvero.'][v.tagli - 1]); } } });
      Q.meta('acqua', `Taglia i tre acquedotti: porta 4 soldati su ogni presa (${v.tagli || 0} di 3)`); if (v.tagli === 3) Q.fatta('acqua');
      v.on = v.on ?? [170, 130, 105][Q.S.diff]; if (Q.t > v.on && Q.S.passo < 2) { const n = v.n = (v.n || 0) + 1; Q.ondata([['spada', 2 + Math.min(7, n)], ['tiro', 1 + Math.min(5, n * 0.7)], ...(n % 3 === 0 ? [['cavallo', 3]] : [])], n % 2 ? [48, 26] : [32, 41], [59, 56]); v.on = Q.t + [115, 92, 76][Q.S.diff]; }
    },
    passi: [
      { fa(Q, v) { Q.dico('diocleziano', 'Hanno coniato monete con la faccia di un altro. Sulla mia moneta.'); Q.dico('centurione', 'Le mura sono alte. Ma l\'acqua, quella, arriva da fuori.'); Q.meta('acqua', 'Taglia i tre acquedotti: porta 4 soldati su ogni presa (0 di 3)'); Q.mete(PRESE.map(([x, y]) => ({ x, y, r: 1.8 }))); for (const p of PRESE) Q.luce(...p, 3); } },
      { se: (Q, v) => (v.tagli || 0) >= 2, fa(Q) { Q.dico('diocleziano', 'Ora le mura. Un\'officina e qualche ballista: le pietre lanciano altre pietre.'); Q.dico('pietra', '(Grazie, eh.)'); Q.meta('mura', 'Costruisci un\'officina, apri una breccia ed entra in città con 6 soldati'); Q.S.mete = [...Q.S.mete, { x: 47.6, y: 25, r: 1.8 }]; } },
      { se: (Q) => Q.S.u.filter((u) => !u.s && SIM_(Q).units[u.k].cls && u.x < 43.5 && u.y < 36.5).length >= 6, fa(Q) { Q.fatta('mura'); Q.dico('diocleziano', 'Dentro! E ricordate il giuramento: fino alle ginocchia del cavallo.'); Q.meta('palazzo', 'Abbatti il palazzo di Achilleo'); Q.truppe(1, 'spada', Q.n(6), 30, 29, { riga: 6 }); Q.truppe(1, 'cavallo', Q.n(4), 24, 28); Q.mete([{ x: 29, y: 24, r: 2.4 }]); Q.luce(29, 24, 6); } },
      { se: (Q) => !Q.edi(1, 'centro').length, fa(Q) { Q.fatta('palazzo'); Q.mete([]); Q.dico('centurione', 'Cesare Augusto... il cavallo. È inciampato. Ha le ginocchia rosse.'); Q.dico('diocleziano', '...'); Q.dico('diocleziano', 'Un giuramento è un giuramento. Rinfoderate le spade.'); } },
      { se: (Q) => Q.tp > 9, fa(Q) { Q.vinci(); } },
    ],
  });
  root.STORIA = CAP; root.STORIA_NOMI = NOMI; root.STORIA_PROLOGO = PROLOGO; root.STORIA_EPILOGO = EPILOGO; root.STORIA_AIUTI = { P, hyp, inf };
  const SIM_ = root.SIM_ = () => root.SIM;
})(typeof window !== 'undefined' ? window : globalThis);
