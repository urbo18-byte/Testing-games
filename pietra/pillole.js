'use strict';
/** La pietra ricorda: una curiosità vera all'apertura, prima di ogni capitolo e prima di ogni schermaglia.
 *  I fatti sono controllati (FONTI.md); il carattere è della pietra. "c" è il capitolo che la pagina precede. */
(function (root) {
  const P = [
    { c: 0, img: 'zama', t: 'I legionari di Scipione portavano sull\'elmo tre penne dritte, rosse o nere, alte un cubito. Polibio spiega perché: chi le mette sembra alto il doppio. Duemila anni di cimieri e di tacchi, e l\'idea era già tutta lì.' },
    { c: 1, img: 'zama', t: 'Dopo Zama Cartagine consegnò tutti gli elefanti e le navi da guerra, tranne dieci. E promise diecimila talenti d\'argento in cinquant\'anni, duecento l\'anno. È il primo mutuo di cui ho sentito parlare.' },
    { c: 2, img: 'alessandria', t: 'Cesare scrisse che gli abitanti della mia isola derubavano le navi finite fuori rotta, come pirati. È vero. Io facevo luce. A tutto il resto pensavano loro.' },
    { c: 3, img: 'diocleziano', t: 'Nel 1803 dei marinai inglesi fecero passare un aquilone sopra la Colonna di Pompeo, poi una corda, poi loro. In cima, a quasi ventisette metri, mangiarono una bistecca e brindarono al re. Le colonne hanno più pazienza di me.' },
    { c: 4, img: 'damietta', t: 'Finita la crociata, Oliviero scrisse una lettera al sultano al-Kamil per convincerlo a farsi cristiano, e un\'altra ai suoi dotti. Non risulta che li abbia convinti. Con un maestro di scuola, però, conviene non rispondere.' },
    { c: 5, img: 'mansura', t: 'I Mamelucchi arrivavano in Egitto da ragazzi, comprati al mercato. Imparavano quattro cose: il cavallo, la lancia, l\'arco e la spada. Chi le sapeva tutte era un cavaliere finito. Qualcuno diventò sultano. Il mio, Qaitbay, cominciò così.' },
    { c: 6, img: 'vienna', t: 'I lanzichenecchi giravano con calze spaiate e maniche tagliate a strisce. Le leggi sul vestire lo proibivano, ma l\'imperatore Massimiliano fece un\'eccezione per loro. Pare abbia detto che con la vita che facevano, almeno si divertissero.' },
    { c: 7, img: 'qadesh', t: 'Sul carro egizio stavano in due: uno guidava e teneva lo scudo, l\'altro tirava con l\'arco. Su quello ittita stavano in tre, con uno scudiero apposta. Più lento, più pesante, e molto meno piacevole da incontrare di fronte.' },
    { img: 'trattato', t: 'Una quindicina d\'anni dopo Qadesh, Egizi e Ittiti fecero la pace e la scrissero su tavole d\'argento. Quelle non si trovano più. Restano le copie: in geroglifico sui muri dei templi, in cuneiforme su mattonelle d\'argilla. L\'argento finisce, i muri no.' },
    { img: 'qaitbay', t: 'Sostrato di Cnido incise il suo nome sul Faro, lo coprì d\'intonaco e sopra ci scrisse quello del re. Poi aspettò. L\'intonaco cadde, il nome no. Lo racconta Luciano, che forse se l\'è inventata. Io non confermo.' },
    { img: 'cantiere', t: 'Un giorno agli operai delle tombe dei faraoni non arrivò il grano. Posarono gli attrezzi, si sedettero dietro un tempio e non si mossero. Era l\'anno 29 di Ramses III: è il primo sciopero di cui resti un verbale.' },
    { img: 'cantiere', t: 'La spada dei faraoni era curva come una falce e si chiamava khopesh. Non era nemmeno loro: veniva da oriente. Nella tomba di Tutankhamon ce n\'erano due, senza filo. Per fare bella figura bastavano.' },
    { img: 'alessandria', t: 'I Tolomei governarono l\'Egitto per quasi tre secoli senza impararne la lingua. La prima fu Cleopatra, dice Plutarco, e ne parlava altre sette. Forse esagera. Però con le pietre è sempre stata gentile.' },
    { img: 'cantiere', t: 'Quando Cesare arrivò in Egitto le piramidi avevano già duemilacinquecento anni. Per Cleopatra erano più antiche di quanto Cleopatra sia per te. Io ne ho duemilatrecento: in mezzo a loro sono una ragazzina.' },
    { img: 'vienna', t: 'Dicono che il cornetto sia nato durante un assedio di Vienna, grazie a un fornaio che sentì scavare i Turchi. È falso: a Vienna i dolci a mezzaluna li regalavano al duca già nel 1227. Le bugie lievitano meglio della verità.' },
    { img: 'mansura', t: 'Barbarossa partì per la terza crociata con un esercito enorme e nel 1190 annegò in un fiume dell\'Anatolia, prima di arrivare in Terrasanta. In queste storie l\'acqua vince quasi sempre. Io lo so: ci ho passato un secolo e mezzo.' },
  ];
  /** La pagina da mostrare: quella del capitolo, oppure una delle altre, a turno. */
  root.PIETRA_RICORDA = (c, giro) => { const L = P.filter((p) => p.c === undefined), p = c === undefined ? L[giro % L.length] : P.find((q) => q.c === c); return { ...p, tit: 'La pietra ricorda' }; };
  if (typeof module !== 'undefined') module.exports = P;
})(typeof window !== 'undefined' ? window : globalThis);
