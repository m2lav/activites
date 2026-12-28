/* =========================================================================
   La boîte de dix.

   Deux rangées de cinq cases, que l'on remplit de gauche à droite. C'est le
   support de la méthode de Singapour, suivie à l'école : une quantité rangée
   se voit d'un coup d'œil — cinq et deux, sept ; il en manque trois pour
   dix — alors que des dessins en vrac ne peuvent que se compter un par un.

   Au-delà de dix, une seconde boîte s'ouvre : 14, c'est une boîte pleine et 4.
   ========================================================================= */

import { el } from './dom.js';

/**
 * @param {object} o
 * @param {{n:number, couleur?:string, objet?:string, barre?:boolean}[]} o.groupes
 *        quantités posées à la suite ; `barre` : jetons que l'on retire
 * @param {number} [o.cases]   5 pour une seule rangée, 10 sinon
 * @param {number} [o.taille]  côté d'une case, en pixels
 */
export function boites({ groupes, cases = 10, taille = 34 }) {
  const jetons = groupes.flatMap((g) => Array.from({ length: g.n }, () => g));
  const nombre = Math.max(1, Math.ceil(jetons.length / cases));
  const bord = `${Math.max(1, Math.round(taille / 22))}px solid color-mix(in srgb, var(--u-texte) 38%, transparent)`;

  return el('div', {
    'aria-hidden': 'true',
    style: { display: 'flex', gap: `${Math.round(taille * 0.5)}px`, justifyContent: 'center', flexWrap: 'wrap' }
  }, ...Array.from({ length: nombre }, (_, b) => el('div', {
    dataset: { boite: 'oui' },
    style: {
      display: 'grid', gridTemplateColumns: `repeat(5, ${taille}px)`, gridAutoRows: `${taille}px`,
      borderTop: bord, borderLeft: bord, borderRadius: '6px', overflow: 'hidden',
      background: 'color-mix(in srgb, var(--u-carte) 80%, transparent)'
    }
  }, ...Array.from({ length: cases }, (_, i) => el('div', {
    style: { borderRight: bord, borderBottom: bord, display: 'grid', placeItems: 'center' }
  }, jeton(jetons[b * cases + i], taille))))));
}

function jeton(g, taille) {
  if (!g) return null;
  if (g.objet) {
    return el('span', {
      dataset: { jeton: 'oui' },
      style: { fontSize: `${Math.round(taille * 0.7)}px`, lineHeight: '1' }
    }, g.objet);
  }
  const t = `${Math.round(taille * 0.72)}px`;
  return el('span', {
    dataset: { jeton: 'oui' },
    style: {
      width: t, height: t, borderRadius: '50%', boxSizing: 'border-box', display: 'grid', placeItems: 'center',
      background: g.barre ? 'transparent' : g.couleur || 'var(--u-primaire)',
      border: g.barre ? '2px dashed var(--u-texte-doux)' : 'none',
      color: 'var(--u-texte-doux)', fontSize: `${Math.round(taille * 0.5)}px`, lineHeight: '1', fontWeight: '800'
    }
  }, g.barre ? '×' : null);
}
