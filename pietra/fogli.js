'use strict';
/**
 * Fogli di sprite: caricamento a gruppi e tinta di squadra.
 * I colori di squadra nei PNG sono grigi-magenta (L,0,L): qui diventano blu, rossi o altro.
 */
const Fogli = (() => {
  const grezzi = {}, pronti = {}, gruppi = {}, TINTE = [
    ['#0b1230', '#16265c', '#22408c', '#345fb6', '#5b8ada', '#a4c4f4'],
    ['#2a080a', '#58110f', '#8b1d18', '#b93428', '#da5f42', '#f4ab88'],
    ['#241a05', '#54400c', '#8a6a14', '#bd9524', '#dfbe4c', '#f8e8a0'],
  ].map((t) => t.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))));
  const LIV = [34, 68, 104, 142, 182, 226];
  window.FOGLI = (g, d) => { Object.assign(grezzi, d); gruppi[g].arrivato(); };

  function carica(g) {
    if (gruppi[g]) return gruppi[g].p;
    const o = gruppi[g] = {}; o.p = new Promise((ok, no) => {
      o.arrivato = () => ok(); const s = document.createElement('script'); s.src = 'dati/' + g + '.js'; s.onerror = () => { delete gruppi[g]; no(new Error('manca ' + g)); }; document.head.append(s);
    }); return o.p;
  }
  /** Decodifica un foglio nei colori della squadra. */
  function prepara(nome, lato) {
    const k = nome + '#' + lato; if (pronti[k]) return pronti[k].p || Promise.resolve();
    const d = grezzi[nome]; if (!d) return Promise.resolve();
    const o = pronti[k] = {}; o.p = new Promise((ok) => {
      const im = new Image(); im.onload = () => {
        const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
        const q = g.getImageData(0, 0, c.width, c.height), D = q.data, T = TINTE[lato];
        for (let i = 0; i < D.length; i += 4) if (D[i + 1] === 0 && D[i] && D[i] === D[i + 2] && D[i + 3] === 255) { let n = 0; while (n < 5 && Math.abs(LIV[n + 1] - D[i]) < Math.abs(LIV[n] - D[i])) n++; const t = T[n]; D[i] = t[0]; D[i + 1] = t[1]; D[i + 2] = t[2]; }
        g.putImageData(q, 0, 0); Object.assign(o, { c, f: d.f, flag: d.flag || [], fumo: d.fumo || 0, p: 0 }); ok();
      }; im.onerror = () => ok(); im.src = 'data:image/png;base64,' + d.i;
    }); return o.p;
  }
  /** Il foglio pronto da disegnare, oppure null (e intanto parte il caricamento). */
  function prendi(nome, lato = 0) { const o = pronti[nome + '#' + lato]; if (o && o.c) return o; if (!o) { const g = gruppo(nome); if (grezzi[nome]) prepara(nome, lato); else carica(g).catch(() => 0); } return null; }
  function gruppo(n) { if (/^(u_prete|b_posta|b_tempio_\d_0)/.test(n)) return 'novita'; if (/^u_testug/.test(n)) return 'forme'; if (/^(u_(ittit|sherden)|z_(rocca_i|tenda_[fn]|scudi))/.test(n)) return 'qadesh'; if (n[0] === 'z' || /^u_(elefante|numida)/.test(n)) return 'scene'; const m = /^([ub])_(\w+?)_(\d)_(\d)$/.exec(n); if (!m || m[2] === 'mura' || m[2] === 'porta' || m[2] === 'lav' || m[2] === 'barca') return 'comuni'; if (m[4] === '9') return 'crociata'; return (m[1] === 'b' ? 'e' : 't') + m[3] + m[4]; }
  async function tutto(nomi, lato) { await Promise.all([...new Set(nomi.map(gruppo))].map(carica)); await Promise.all(nomi.map((n) => prepara(n, lato))); }
  return { carica, prepara, prendi, tutto, TINTE, elenco: () => Object.keys(grezzi), grezzi };
})();
