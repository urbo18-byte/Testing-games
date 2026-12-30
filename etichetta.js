/**
 * Alcuni servizi gratuiti mostrano un'etichetta fissa in basso a destra.
 * Non va nascosta: qui le si lascia il posto, così non copre i comandi dei giochi.
 */
(() => {
  const root = document.documentElement;
  const SPAZIO = 62;
  const presente = () => root.classList.contains('posto-etichetta');
  /** Altezza utile per il gioco, tolta l'eventuale etichetta. */
  window.altezza = () => innerHeight - (presente() ? SPAZIO : 0);
  const controlla = () => {
    const c = Boolean(document.getElementById('nl-badge-frame'));
    if (c === presente()) return;
    root.classList.toggle('posto-etichetta', c);
    dispatchEvent(new Event('resize'));
  };
  addEventListener('DOMContentLoaded', () => {
    new MutationObserver(controlla).observe(document.body, { childList: true });
    controlla();
  });
})();
