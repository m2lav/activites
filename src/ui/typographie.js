/* =========================================================================
   Typographie française.

   Apostrophe courbe, espaces insécables devant ! ? ; : et à l'intérieur des
   guillemets : c'est la règle, et c'est aussi ce qui évite qu'un point
   d'interrogation se retrouve seul au début d'une ligne.

   La règle s'applique à tout ce qui s'affiche, une fois pour toutes, plutôt
   qu'à la main dans chaque phrase où l'on finirait par l'oublier.
   ========================================================================= */

const FINE = '\u202F';
const INSECABLE = '\u00A0';

export function soigner(texte) {
  return texte
    .replace(/([A-Za-zÀ-ÿœŒ])'(?=[A-Za-zÀ-ÿœŒ«])/g, '$1’')
    // « veux-tu » ne se coupe pas en fin de ligne : trait d'union insécable.
    .replace(/-(?=(?:t-)?(?:tu|vous|nous|ils?|elles?|on)(?![A-Za-zÀ-ÿ]))/g, '\u2011')
    .replace(/\bIer\b/g, 'Iᵉʳ')
    .replace(/ +([!?;])/g, `${FINE}$1`)
    .replace(/ +:(?=\s|$)/g, `${INSECABLE}:`)
    .replace(/« +/g, `«${INSECABLE}`)
    .replace(/ +»/g, `${INSECABLE}»`);
}

function traiter(noeud) {
  if (noeud.nodeType === Node.TEXT_NODE) {
    const parent = noeud.parentElement;
    if (!parent || /^(SCRIPT|STYLE|TEXTAREA)$/.test(parent.tagName)) return;
    const propre = soigner(noeud.data);
    if (propre !== noeud.data) noeud.data = propre;
    return;
  }
  for (const enfant of noeud.childNodes) traiter(enfant);
}

/** Surveille la page : tout texte ajouté est soigné avant d'être affiché. */
export function installerTypographie(racine = document.body) {
  traiter(racine);
  new MutationObserver((changements) => {
    for (const c of changements) {
      if (c.type === 'characterData') traiter(c.target);
      else for (const n of c.addedNodes) traiter(n);
    }
  }).observe(racine, { childList: true, subtree: true, characterData: true });
}
