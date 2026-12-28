/* =========================================================================
   Le personnage de l'univers, seul ou avec sa bulle.

   Il accompagne l'enfant du menu à la fin de la séance : c'est lui qui pose
   les questions, donne la consigne, félicite et encourage. Un univers qui n'a
   pas encore de personnage dessiné montre son émoji à la place.
   ========================================================================= */

import { el } from './dom.js';
import { personnage, emoji } from '../core/univers.js';

/** Le personnage dans une pose : 'explique', 'felicite' ou 'encourage'. */
export function mascotte(pose = 'explique', hauteur = 'clamp(130px, 27vh, 230px)') {
  const source = personnage(pose);
  if (!source) {
    return el('span', {
      class: 'mascotte', 'aria-hidden': 'true',
      style: { fontSize: `calc(${hauteur} * .56)`, lineHeight: '1' }
    }, emoji());
  }
  return el('img', {
    class: 'mascotte', src: source, alt: '', draggable: false,
    style: { height: hauteur, width: 'auto' }
  });
}

/** Le personnage et sa bulle de BD. `balise` : 'h1' quand la bulle fait titre. */
export function dialogue(pose, texte, { balise = 'div', hauteur } = {}) {
  return el('div', { class: 'dialogue' },
    mascotte(pose, hauteur),
    el(balise, { class: 'bulle' }, texte));
}
