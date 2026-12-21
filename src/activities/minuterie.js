/* =========================================================================
   Minuterie d'activité.

   Règle du projet, sans exception : **on ne coupe jamais un enfant au milieu
   de ce qu'il fait.** Le temps écoulé lève un drapeau, et l'activité
   s'arrête d'elle-même au prochain point de rupture naturel : labyrinthe
   résolu, question répondue, plateau terminé.

   Un ancien garde-fou concluait quand même après 1,8 fois la durée prévue :
   un labyrinthe un peu long disparaissait donc encore sous le doigt. Le seul
   cas où l'on conclut sans point de rupture est désormais l'ABSENCE : plus
   personne n'a touché l'écran depuis trois minutes, et le temps est écoulé.
   ========================================================================= */

const ABSENCE = 180_000;

/**
 * @param {object} o
 * @param {number} o.duree         budget alloué, en millisecondes
 * @param {() => void} o.terminer  appelé seulement si l'enfant est parti
 * @param {number} [o.absence]     délai sans aucun geste, en millisecondes
 */
export function creerMinuterie({ duree, terminer, absence = ABSENCE }) {
  const debut = Date.now();
  let dernierGeste = debut;

  const surGeste = () => { dernierGeste = Date.now(); };
  const GESTES = ['pointerdown', 'pointermove'];
  for (const g of GESTES) window.addEventListener(g, surGeste, { capture: true, passive: true });

  const arreter = () => {
    clearInterval(battement);
    for (const g of GESTES) window.removeEventListener(g, surGeste, { capture: true });
  };

  const battement = setInterval(() => {
    const maintenant = Date.now();
    if (maintenant - debut < duree) return;
    if (maintenant - dernierGeste >= absence) { arreter(); terminer(); }
  }, 1000);

  return {
    /** À consulter à chaque point de rupture naturel. */
    doitFinir: () => Date.now() - debut >= duree,
    ecoule: () => Date.now() - debut,
    arreter
  };
}
