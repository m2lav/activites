/* =========================================================================
   Retours visuels : réussi, presque, réponse montrée.

   Trois exigences :

   - **Se voir d'un coup d'œil**, même pour un enfant de quatre ans : un
     visage dessiné, une couleur stable, quelques mots en grand.
   - **Ne rien cacher.** La vignette se posait au centre, donc sur la phrase
     et la bonne réponse, à l'instant précis où il fallait les relire. Elle
     se place désormais dans l'espace libre, au-dessus ou au-dessous du jeu.
   - **Ne compter qu'une fois.** Pendant qu'elle s'affiche, les appuis sont
     ignorés : quatre appuis sur la bonne réponse valaient quatre réussites.
   ========================================================================= */

import { el, svg } from './dom.js';
import { mouvementReduit } from '../core/anim.js';
import { personnage } from '../core/univers.js';
import { mascotte } from './mascotte.js';

/*
   Durées d'affichage. Elles sont exportées pour que chaque activité attende
   EXACTEMENT ce temps avant d'enchaîner : sinon l'exercice suivant démarre
   sous la vignette et l'enfant n'a pas vu s'il avait bon.
*/
export const DUREE_REUSSITE = 2000;
export const DUREE_ECHEC = 2400;
export const DUREE_REPONSE = 4200;

/** Après une erreur, on ignore les appuis un court instant : un double appui
    nerveux ne doit pas valoir deux essais et griller la réponse. */
const PAUSE_APRES_ECHEC = 550;

/* ---- Verrou des appuis ------------------------------------------------- */

const verrous = new WeakMap();

function verrouiller(hote, ms) {
  if (!ms) return;
  if (!verrous.has(hote)) {
    // En phase de capture : l'appui est arrêté avant d'atteindre un bouton.
    hote.addEventListener('pointerdown', (e) => {
      if (performance.now() < (verrous.get(hote) || 0)) {
        e.stopImmediatePropagation();
        e.preventDefault();
      }
    }, true);
  }
  verrous.set(hote, performance.now() + ms);
}

/* ---- Visages ------------------------------------------------------------ */

/* Dessinés, et non en émoji : ils sont vraiment verts ou orange, et identiques
   sur tous les appareils. Ce sont de simples figures géométriques. */
const BOUCHES = {
  sourire: '<path d="M28 58 Q50 88 72 58 Z" fill="#fff"/>',
  presque: '<path d="M32 66 Q50 76 68 66" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>',
  regarde: '<circle cx="50" cy="69" r="7" fill="#fff"/>'
};

function visage(bouche, couleur) {
  const regard = bouche === 'regarde' ? 4 : 0;
  return svg(`<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">
    <circle cx="50" cy="50" r="46" style="fill:${couleur}" stroke="#fff" stroke-width="5"/>
    <circle cx="35" cy="41" r="8.5" fill="#fff"/><circle cx="65" cy="41" r="8.5" fill="#fff"/>
    <circle cx="35" cy="${42 + regard}" r="4.2" fill="#16301d"/><circle cx="65" cy="${42 + regard}" r="4.2" fill="#16301d"/>
    ${BOUCHES[bouche]}</svg>`);
}

/* ---- Placement ---------------------------------------------------------- */

/** Bande libre la plus haute, au-dessus ou au-dessous de ce qui est affiché. */
function espaceLibre(hote) {
  const cadre = hote.getBoundingClientRect();
  const blocs = hote.children.length === 1 ? hote.children[0].children : hote.children;
  let haut = cadre.bottom, bas = cadre.top;
  for (const b of blocs) {
    if (b.dataset?.retour) continue;
    const r = b.getBoundingClientRect();
    if (r.width < 2 || r.height < 2 || !b.childNodes.length) continue;
    haut = Math.min(haut, r.top);
    bas = Math.max(bas, r.bottom);
  }
  if (bas <= haut) return { cote: 'bas', place: 140 };
  const dessus = haut - cadre.top, dessous = cadre.bottom - bas;
  return dessus > dessous
    ? { cote: 'haut', place: dessus }
    : { cote: 'bas', place: dessous };
}

/** Pose du personnage qui accompagne chaque visage. */
const POSES = { sourire: 'felicite', presque: 'encourage', regarde: 'explique' };

function poser(hote, bouche, texte, couleur, duree) {
  if (getComputedStyle(hote).position === 'static') hote.style.position = 'relative';

  // Un seul retour à la fois : le nouveau remplace le précédent.
  for (const ancien of hote.querySelectorAll(':scope > [data-retour]')) ancien.remove();

  const { cote, place } = espaceLibre(hote);
  const hauteur = Math.round(Math.max(76, Math.min(150, place - 14)));
  const fond = `color-mix(in srgb, ${couleur} 80%, #000)`;

  const pastille = el('div', {
    dataset: { bandeau: 'oui' },
    style: {
      display: 'flex', alignItems: 'center', gap: '16px',
      height: `${Math.round(hauteur * 0.72)}px`, maxWidth: '94%',
      padding: `0 ${Math.round(hauteur * 0.34)}px 0 0`,
      borderRadius: '999px', background: fond, color: '#fff',
      fontFamily: 'var(--u-police-titre)', fontWeight: '800', lineHeight: '1.12',
      fontSize: `${Math.round(Math.max(22, Math.min(42, hauteur * 0.3)))}px`,
      boxShadow: '0 14px 34px -12px rgba(0,0,0,.55)'
    }
  },
    el('div', {
      style: {
        width: `${hauteur}px`, height: `${hauteur}px`, flex: '0 0 auto',
        marginLeft: `-${Math.round(hauteur * 0.12)}px`
      }
    }, visage(bouche, couleur)),
    el('span', {}, texte || '')
  );

  // Le personnage n'entre en scène que s'il a la place d'être vu en entier.
  const taille = Math.round(Math.min(place - 8, 230));
  const compagnon = taille >= 120 && personnage() ? mascotte(POSES[bouche], `${taille}px`) : null;

  const voile = el('div', {
    dataset: { retour: bouche },
    role: 'status',
    style: {
      position: 'absolute', left: '0', right: '0', zIndex: '20',
      [cote === 'haut' ? 'top' : 'bottom']: '2px',
      height: `${Math.max(hauteur, compagnon ? taille + 4 : Math.min(place, 190))}px`,
      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '26px',
      pointerEvents: 'none'
    }
  }, compagnon, pastille);

  hote.appendChild(voile);

  if (!mouvementReduit()) {
    const depart = cote === 'haut' ? -26 : 26;
    voile.animate(
      [{ opacity: 0, transform: `translateY(${depart}px) scale(.86)` },
       { opacity: 1, transform: 'translateY(0) scale(1)', offset: .12 },
       { opacity: 1, transform: 'translateY(0) scale(1)', offset: .88 },
       { opacity: 0, transform: `translateY(${depart / 2}px) scale(.98)` }],
      { duration: duree, easing: 'ease-out', fill: 'both' }
    );
  }
  setTimeout(() => voile.remove(), duree);
  return voile;
}

/* ---- Interface ---------------------------------------------------------- */

/** C'est réussi : visage vert, grand sourire. */
export function reussite(hote, texte = 'Bravo !') {
  verrouiller(hote, DUREE_REUSSITE + 40);
  return poser(hote, 'sourire', texte, 'var(--u-vert-ok)', DUREE_REUSSITE);
}

/**
 * Ce n'est pas encore cela : visage orange, encourageant.
 * `pause: 0` pour les jeux d'adresse et de glisser, où l'enfant doit pouvoir
 * reprendre son geste aussitôt.
 */
export function echec(hote, texte = 'Presque !', { pause = PAUSE_APRES_ECHEC } = {}) {
  verrouiller(hote, pause);
  return poser(hote, 'presque', texte, 'var(--u-orange-presque)', DUREE_ECHEC);
}

/** La bonne réponse est montrée : on l'annonce en grand, sans reproche. */
export function reponseMontree(hote, texte) {
  verrouiller(hote, DUREE_REPONSE + 40);
  return poser(hote, 'regarde', texte, 'var(--u-orange-presque)', DUREE_REPONSE);
}
