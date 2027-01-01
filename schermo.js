/**
 * Sul telefono il gioco occupa esattamente la parte di pagina che si vede.
 * Dopo una rotazione, o aprendo già in orizzontale, Safari può lasciare la pagina spostata o
 * ingrandita, e non sempre avvisa: perciò, oltre agli eventi, si ricontrolla due volte al secondo.
 */
(() => {
  if (!matchMedia('(pointer:coarse)').matches || !window.visualViewport) return;
  const v = visualViewport;
  const misure = () => ({ x: v.offsetLeft, y: v.offsetTop, w: v.width, h: v.height });
  let ora = misure();
  let firma = '';
  // I giochi leggono queste due misure: devono dire la stessa cosa del riquadro.
  for (const [nome, k] of [['innerWidth', 'w'], ['innerHeight', 'h']]) {
    Object.defineProperty(window, nome, { configurable: true, get: () => Math.round(ora[k]) });
  }
  const allinea = () => {
    const b = document.body;
    if (!b) return;
    if (scrollX || scrollY) scrollTo(0, 0);
    const n = misure();
    if (!n.w || !n.h) return;
    const f = [n.x, n.y, n.w, n.h].map((c) => c.toFixed(1)).join();
    if (f === firma) return;
    firma = f;
    ora = n;
    b.style.cssText += `;position:fixed;right:auto;bottom:auto;margin:0;left:${n.x}px;top:${n.y}px;`
      + `width:${n.w}px;height:${n.h}px;transform:translateZ(0)`;
    dispatchEvent(new Event('resize'));
  };
  addEventListener('DOMContentLoaded', allinea);
  for (const e of ['resize', 'scroll']) v.addEventListener(e, allinea);
  for (const e of ['orientationchange', 'pageshow', 'load']) addEventListener(e, allinea);
  setInterval(allinea, 500);
})();
