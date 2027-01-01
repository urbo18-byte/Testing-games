'use strict';
/**
 * Suoni e musica di Pietra e polvere.
 * Registrazioni e brani vengono da 0 A.D. di Wildfire Games (CC BY-SA 3.0), accorciati.
 * Cannone, campane, corno e pochi altri sono calcolati al momento.
 * La musica e' composta oggi: di quella antica non resta quasi niente di suonabile.
 */
const SUONI = (() => {
  const K = 'pietra-suono';
  const voglia = Object.assign({ m: 0.5, e: 0.7 }, (() => { try { return JSON.parse(localStorage.getItem(K)); } catch (e) { return null; } })());
  let C = null, uM = null, uE = null, rumore = null, V = null, S = null;
  const ultimo = {};
  const caso = (a, b) => a + Math.random() * (b - a);
  const hz = (n) => 440 * 2 ** ((n - 69) / 12);

  /** Catena d'uscita. Si può dare un contesto fuori linea, per le prove. */
  function accendi(ctx) {
    if (C) return;
    const A = window.AudioContext || window.webkitAudioContext;
    if (!ctx && !A) return;
    C = ctx || new A();
    const fine = C.createDynamicsCompressor();
    fine.threshold.value = -14; fine.ratio.value = 5; fine.attack.value = 0.004; fine.release.value = 0.2;
    fine.connect(C.destination);
    uM = C.createGain(); uE = C.createGain(); uM.connect(fine); uE.connect(fine);
    rumore = C.createBuffer(1, C.sampleRate * 2, C.sampleRate);
    const r = rumore.getChannelData(0); for (let i = 0; i < r.length; i++) r[i] = Math.random() * 2 - 1;
    volumi(); prepara().catch(() => 0);
  }
  function volumi() { if (!C) return; uM.gain.value = voglia.m ** 1.6 * 0.9; uE.gain.value = voglia.e ** 1.6 * 1.1; }

  // ---------- Mattoni: un tono che scende, un soffio filtrato
  function uscita(t, v, dur, att, pan, dove) {
    const g = C.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let u = g; if (pan && C.createStereoPanner) { const p = C.createStereoPanner(); p.pan.value = pan; g.connect(p); u = p; }
    u.connect(dove || uE); return g;
  }
  function tono(t, f0, f1, dur, v, o = {}) {
    const s = C.createOscillator(); s.type = o.tipo || 'sine'; s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = uscita(t, v, dur, o.att || 0.003, o.pan, o.dove); let u = s;
    if (o.filtro) { const q = C.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = o.filtro; s.connect(q); u = q; }
    u.connect(g); s.start(t); s.stop(t + dur + 0.02);
  }
  function soffio(t, tipo, f0, f1, q, dur, v, o = {}) {
    const s = C.createBufferSource(); s.buffer = rumore; s.loop = true;
    const b = C.createBiquadFilter(); b.type = tipo; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    s.connect(b); b.connect(uscita(t, v, dur, o.att || 0.002, o.pan, o.dove)); s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.02);
  }

  // ---------- Effetti: (istante, volume, lato)
  const FX = {
    cannone(t, v, p) { soffio(t, 'lowpass', 2200, 90, 0.7, 0.95, v * 0.8, { pan: p }); tono(t, 88, 30, 0.7, v * 0.7, { pan: p }); },
    acqua(t, v, p) { soffio(t, 'bandpass', 1400, 500, 1, 0.3, v * 0.28, { att: 0.01, pan: p }); tono(t + 0.05, 420, 760, 0.07, v * 0.06, { pan: p }); },
    cura(t, v, p) { [76, 81, 88].forEach((n, i) => tono(t + i * 0.07, hz(n), hz(n), 0.5, v * 0.05, { pan: p })); },
    clic(t, v) { tono(t, 900, 620, 0.035, v * 0.10, { tipo: 'triangle' }); },
    passo(t, v) { tono(t, 190, 110, 0.07, v * 0.22, { tipo: 'triangle' }); tono(t + 0.085, 165, 95, 0.07, v * 0.2, { tipo: 'triangle' }); },
    campana(t, v, p, n = 62) { for (const [m, a, d] of [[1, 0.2, 1.8], [2.0, 0.11, 1.2], [2.4, 0.09, 0.9], [3.01, 0.05, 0.6], [4.2, 0.03, 0.3]]) tono(t, hz(n) * m, hz(n) * m, d, v * a, { pan: p }); },
    ottone(t, v, p, n = 62, d = 0.4) { const f = hz(n); for (const m of [1, 1.004]) tono(t, f * 0.985 * m, f * m, d, v * 0.10, { tipo: 'sawtooth', filtro: 1500 + 60 * (n - 60), att: 0.035, pan: p }); },
    corno(t, v, p) { FX.ottone(t, v * 1.3, p, 50, 0.9); FX.ottone(t + 0.75, v * 1.3, p, 57, 1.2); },
    tamburo(t, v, p, dove) { tono(t, 120, 52, 0.28, v * 0.5, { pan: p, dove }); soffio(t, 'lowpass', 900, 200, 0.7, 0.09, v * 0.16, { pan: p, dove }); },
  };
  /** Suona un effetto, con un minimo di distanza dal precedente uguale. */
  function suona(n, v = 1, pan = 0, pausa = 0.05, ...a) {
    if (!C || !voglia.e || C.state === 'suspended') return;
    const t = C.currentTime; if (t - (ultimo[n] ?? -9) < pausa) return; ultimo[n] = t;
    if (nastro(n, v, pan)) return; if (FX[n]) FX[n](t + 0.005, v, pan, ...a);
  }

  // ---------- Dove accade: fuori schermo quasi non si sente, sotto la nebbia niente
  function luogo(x, y) {
    if (!V || x == null) return null; if (!V.vis(x, y)) return null;
    const p = V.screen(x, y), [w, h] = V.size, dx = (p[0] - w / 2) / (w / 2), dy = (p[1] - h / 2) / (h / 2), d = Math.max(Math.abs(dx), Math.abs(dy));
    if (d > 2.2 || p[2] > 1) return null; return [d < 1 ? 1 - d * 0.35 : 0.65 * (2.2 - d) / 1.2, Math.max(-0.8, Math.min(0.8, dx * 0.7))];
  }
  let lotta = 0;
  const qui = (n, x, y, v, pausa) => { const l = luogo(x, y); if (l) suona(n, v * l[0], l[1], pausa); return l; };
  /** Un fatto della simulazione. io: il nostro lato. */
  function evento(e, io = 0) {
    if (!C) return; const k = e.k, mio = e.s === io, c = (e.kind && e.kind.n) || e.kind;
    if (k === 'hit') { const l = luogo(e.x, e.y); if (l) lotta = Math.min(1, lotta + 0.05); const r = Math.random(); qui(e.b ? 'infissa' : r < 0.45 ? 'ferro' : r < 0.75 ? 'scudo' : 'colpo', e.x, e.y, 0.5, 0.07); }
    else if (k === 'clash') qui('ferro', e.x, e.y, 0.6, 0.06); else if (k === 'carica') qui('zoccoli', e.x, e.y, 0.8, 0.5);
    else if (k === 'shot') { if (luogo(e.x, e.y)) lotta = Math.min(1, lotta + 0.03); qui(c === 'palla' ? 'cannone' : c === 'piombo' ? 'sparo' : c === 'masso' ? 'lancio' : c === 'giavellotto' ? 'giavel' : 'arco', e.x, e.y, 0.55, 0.08); }
    else if (k === 'boom') { if (e.kind === 'mina') suona('mina', 1, 0, 0.3); else qui('masso', e.x, e.y, 0.8, 0.2); }
    else if (k === 'die') { const u = e.u; qui(u.k === 'barca' ? 'affonda' : u.k === 'assedio' ? 'masso' : u.k === 'cavallo' && Math.random() < 0.6 ? 'cavallo' : 'grido', u.x, u.y, 0.6, 0.15); if (u.k === 'com' && u.s === io) suona('eroeKO', 0.7, 0, 2); }
    else if (k === 'raze') { const b = e.b; if (b.done !== false) qui('crollo', b.x + 1, b.y + 1, 0.9, 0.3); }
    else if (k === 'felled') qui('albero', e.x, e.y, 0.6, 0.5); else if (k === 'splash') qui('acqua', e.x, e.y, 0.5, 0.2);
    else if (k === 'herd') { if (e.b) qui(Math.random() < 0.6 ? 'capra' : 'bue', e.b.x, e.b.y, 0.5, 2); } else if (k === 'cura') qui('cura', e.x, e.y, 0.8, 0.6);
    else if (k === 'pazzo') suona('elefante', 1, 0, 1); else if (k === 'cambia') qui('prete', e.x, e.y, 0.7, 0.4);
    else if (k === 'campana') { if (mio && e.on) { if (S && S.age[io] < 2) suona('corno', 1.2, 0, 1); else for (let i = 0; i < 4; i++) FX.campana(C.currentTime + i * 0.42, 1, 0, 65); } else if (mio) suona('dentro', 0.5, 0, 1); }
    else if (k === 'tregua' || k === 'offerta') suona('meta', 0.6, 0, 1); else if (k === 'treFine') suona('corno', 1, 0, 1);
    else if (k === 'rito') { if (e.b) qui('campana', e.b.x, e.b.y, 0.5, 1); } else if (k === 'site') { if (e.b && e.b.s === io) suona('martello', 0.6, 0, 0.1); }
    else if (k === 'built') { if (e.b.s === io) suona('fatto', 0.6, 0, 0.4); }
    else if (k === 'train') { if (mio) suona(e.u.k === 'lav' ? 'operaio' : e.u.k === 'prete' ? 'prete' : e.u.k === 'cavallo' ? 'cavaliere' : e.u.k === 'barca' ? 'nave' : 'nuovo', 0.45, 0, 0.9); }
    else if (k === 'tech' || k === 'evo') { if (mio) suona('tecnica', 0.6, 0, 0.5); } else if (k === 'level' || k === 'back') { if (mio) suona('eroe', 0.6, 0, 0.5); }
    else if (k === 'age') { if (mio) suona('epoca', 0.8, 0, 1); else suona('corno', 0.5, 0, 2); } else if (k === 'empty') { if (mio) suona('finita', 0.5, 0, 2); }
    else if (k === 'over') { const o = e.win ?? (S && S.over && S.over.win); brano(o === io ? 'vinto' : 'perso'); }
    else if (k === 'meta') { if (e.s === 1 || e.nuovo) suona('meta', 0.6, 0, 0.6); else if (e.s === 2) suona('no', 0.8, 0, 0.6); }
    else if (k === 'dico') suona('clic', 0.9, 0, 0.1);
  }
  const SEDI = { centro: 'civ_center', casa: 'house', fattoria: 'field', recinto: 'corral', porto: 'dock', segheria: 'storehouse', cava: 'storehouse', miniera: 'storehouse', caserma: 'barracks', poligono: 'range', scuderia: 'stable', fucina: 'forge', mercato: 'market', biblio: 'library', tempio: 'temple', officina: 'forge', posta: 'stable', torre: 'tower', rocca: 'fortress', mura: 'tower', porta: 'tower' };
  /** Selezione: ogni edificio ha la sua voce, le persone un tocco leggero. */
  function scelto(a) { const q = a[0]; if (!q) return; if (SEDI[q.k]) suona('s_' + SEDI[q.k], 0.45, 0, 0.3); else if (q.k === 'cavallo' || q.k === 'com') suona('zoccoli', 0.35, 0, 0.5); else if (q.k === 'barca') suona('nave', 0.4, 0, 0.5); else suona('clic', 1.4, 0, 0.08); }

  // ---------- Registrazioni: arrivano da file .js, si decodificano al primo bisogno
  const grezzi = {}, pronti = {}, BASE = window.SUONI_BASE || 'suoni/';
  const script = (n) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = BASE + n + '.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
  const byte = (b) => Uint8Array.from(atob(b), (c) => c.charCodeAt(0)).buffer;
  const decodifica = (b) => new Promise((ok, no) => { const r = C.decodeAudioData(byte(b), ok, no); if (r && r.catch) r.catch(no); });
  const arrivo = (d) => Object.assign(grezzi, d);
  /** Porta ogni registrazione allo stesso picco: gli originali vanno da sussurri a schianti. */
  async function prepara() {
    await script('suoni');
    for (const k in grezzi) { pronti[k] = []; for (const b of grezzi[k]) try { const u = await decodifica(b), d = u.getChannelData(0); let m = 0.01; for (let i = 0; i < d.length; i += 3) m = Math.max(m, Math.abs(d[i])); pronti[k].push({ u, g: 0.7 / m }); } catch (e) { /* si tace */ } delete grezzi[k]; }
  }
  function nastro(n, v, pan, t = C.currentTime) {
    const q = pronti[n]; if (!q || !q.length) return false; const c = q[Math.random() * q.length | 0], s = C.createBufferSource(), g = C.createGain();
    s.buffer = c.u; s.playbackRate.value = /^(s_|epoca|tecnica|eroe|meta|attacco|allarme)/.test(n) ? 1 : caso(0.93, 1.07); g.gain.value = v * c.g; s.connect(g); let u = g;
    if (pan && C.createStereoPanner) { u = C.createStereoPanner(); u.pan.value = pan; g.connect(u); } u.connect(uE); s.start(t); return true;
  }

  // ---------- Musica: un brano per popolo ed epoca; quando si combatte entrano i tamburi
  let chiave = '', voce = null, silenzio = 0, guerra = 0, nG = 1;
  const pezzi = {}, nati = {};
  const brani = (k, b) => { pezzi[k] = b; };
  function spegni(v, d) { if (!v) return; v.g.gain.cancelScheduledValues(C.currentTime); v.g.gain.setTargetAtTime(0, C.currentTime, d); try { v.s.stop(C.currentTime + d * 5); } catch (e) { /* gia' fermo */ } }
  async function brano(k) {
    if (k === chiave) return; chiave = k; spegni(voce, 0.7); voce = null; silenzio = 0; await parte();
  }
  async function parte() {
    const k = chiave; if (!C || !voglia.m || !k) return; silenzio = 1e9;
    try {
      if (!nati[k]) { if (!pezzi[k]) await script('m_' + k); const b = pezzi[k]; const u = await decodifica(b); for (const q in nati) if (q !== 'lotta1' && q !== 'lotta2') delete nati[q]; nati[k] = u; }
      if (k !== chiave) return; const s = C.createBufferSource(), g = C.createGain(); s.buffer = nati[k]; g.gain.setValueAtTime(0.0001, C.currentTime); g.gain.linearRampToValueAtTime(1, C.currentTime + 1.2); s.connect(g); g.connect(uM); s.start();
      voce = { s, g, k }; const qui = voce; s.onended = () => { if (voce === qui) { voce = null; silenzio = /^(vinto|perso)$/.test(k) ? 1e9 : /^lotta/.test(k) ? 0.1 : caso(12, 28); } };
    } catch (e) { silenzio = 30; }
  }

  // ---------- Aria: uccelli dove c'è erba, vento dove c'è sabbia
  let aria = null;
  function ambiente(n) {
    if (aria && aria.n === n) return; if (aria) spegni(aria, 0.6); aria = null; if (!n || !pronti[n] || !pronti[n].length) return;
    const c = pronti[n][0], s = C.createBufferSource(), g = C.createGain(); s.buffer = c.u; s.loop = true; g.gain.setValueAtTime(0.0001, C.currentTime); g.gain.linearRampToValueAtTime(0.10 * c.g, C.currentTime + 3); s.connect(g); g.connect(uE); s.start(); aria = { n, s, g };
  }

  // ---------- I lavoratori si sentono lavorare, se li guardi
  const MEST = { segheria: 'ascia', cava: 'pietra', miniera: 'metallo', fattoria: 'campo', recinto: 'campo', porto: 'onda_' };
  let tL = 0, tA = 0;
  function lavori() {
    if (!S || !V) return; const v = S.u.filter((u) => u.k === 'lav' && (u.wk === 2 || u.wk === 1) && luogo(u.x, u.y)); if (!v.length) { tL = 0.3; return; }
    const u = v[Math.random() * v.length | 0], l = luogo(u.x, u.y), o = u.o || {}; let n = 'martello';
    if (o.k === 'w') { const b = S.b.find((q) => q.i === o.b); n = MEST[b && b.k] || (o.r === 1 ? 'ascia' : 'pietra'); }
    if (FX[n] || pronti[n]) suona(n, 0.4 * l[0], l[1], 0.1); tL = caso(0.5, 1.1) / Math.min(1.6, 0.8 + v.length * 0.1);
  }
  /** Ogni fotogramma. st: {S,V,gioca,ferma,film,fine,io} */
  function giro(dt, st) {
    S = st.S; V = st.V; if (!C || C.state === 'suspended') return; const g = st.gioca && S && !st.fine;
    lotta = Math.max(0, lotta - dt * 0.07); if (g && !st.ferma) { if (!guerra && lotta > 0.55) { guerra = 30; nG = 3 - nG; } else if (guerra && (guerra -= dt) <= 0) guerra = lotta > 0.15 ? 8 : 0; }
    if (!st.fine) brano(st.film ? 'film' : g ? guerra ? 'lotta' + nG : `${S.civ[st.io || 0]}_${S.age[st.io || 0]}` : 'menu'); if (!g) guerra = 0;
    if (!voce && (silenzio -= dt) <= 0 && voglia.m) parte();
    if (g && !st.ferma && (tL -= dt) <= 0) lavori();
    if ((tA -= dt) <= 0) { tA = 2; const c = g ? V.ground(V.size[0] / 2, V.size[1] / 2) : null; ambiente(!g || st.ferma ? '' : c && V.arid && V.arid(c[0], c[1]) ? 'vento' : 'giorno'); }
  }
  const sveglia = () => { accendi(); if (C && C.state === 'suspended') C.resume(); };
  for (const t of ['pointerdown', 'keydown', 'touchend']) addEventListener(t, sveglia, { passive: true, capture: true });
  document.addEventListener('visibilitychange', () => { if (C) document.hidden ? C.suspend() : C.resume(); });
  addEventListener('click', (e) => { if (e.target.closest && e.target.closest('button')) suona('clic', 0.9, 0, 0.03); }, true);
  // ---------- I due cursori, per menù e pausa
  const voci = () => `<div class="vol"><label>Musica <input type="range" min="0" max="1" step="0.05" value="${voglia.m}" data-vol="m"></label><label>Effetti <input type="range" min="0" max="1" step="0.05" value="${voglia.e}" data-vol="e"></label><small>Musica e suoni: <a href="http://www.wildfiregames.com/" target="_blank" rel="noopener">0 A.D., Wildfire Games</a>, accorciati, <a href="http://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a></small></div>`;
  addEventListener('input', (e) => { const k = e.target.dataset && e.target.dataset.vol; if (!k) return; voglia[k] = +e.target.value; try { localStorage.setItem(K, JSON.stringify(voglia)); } catch (x) { /* memoria chiusa */ } volumi(); if (k === 'e') suona('ferro', 1, 0, 0.1); });
  const st = document.createElement('style'); st.textContent = '.vol{display:flex;gap:8px 22px;flex-wrap:wrap;margin-top:12px}.vol label{display:flex;align-items:center;gap:8px}.vol a{color:inherit}.vol small{opacity:.85}.vol input{width:130px;height:28px;accent-color:#e0b03c;cursor:pointer}'; document.head.append(st);
  return { evento, giro, suona, scelto, voci, accendi, arrivo, brani, brano, FX, pronti, voglia, get stato() { return C ? [C.state, chiave, voce ? 'suona' : 'tace', aria ? aria.n : ''].join(' ') : 'spento'; } };
})();
