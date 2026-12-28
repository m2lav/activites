/* =========================================================================
   Choix du domaine.

   S'intercale entre le choix de l'enfant et celui de la durée. On peut
   maintenant décider de ne travailler QUE les nombres, QUE les mots, ou de
   laisser l'application mélanger comme avant.

   « Un peu de tout » reste en premier et en avant : c'est le mode par défaut,
   celui qui alterne effort et détente, et il doit rester le plus simple à
   atteindre pour un enfant qui vient juste jouer.

   Les familles vides n'apparaissent pas : un non-lecteur n'a pas d'activité de
   découverte, il ne voit donc pas la case.
   ========================================================================= */

import { el } from '../ui/dom.js';
import * as audio from '../core/audio.js';
import * as anim from '../core/anim.js';
import { domainesPourAge, pourAge } from '../activities/index.js';
import { aller, retour } from '../core/router.js';
import { vider as viderBandeau } from '../ui/bandeau.js';
import { dialogue } from '../ui/mascotte.js';

export async function creer({ profil }) {
  viderBandeau();

  const familles = [
    { id: 'melange', nom: 'Un peu de tout', icone: '🎲', principal: true },
    ...domainesPourAge(profil.age)
  ];

  // Trois cartes par rangée, sauf quand il y en a quatre : deux et deux.
  const base = familles.length === 4 ? '40%' : '30%';
  const cartes = familles.map((f) => carte(profil, f, base));

  const grille = el('div', {
    class: 'cascade',
    style: {
      display: 'flex', gap: 'clamp(12px, 2.2vw, 26px)', justifyContent: 'center',
      flexWrap: 'wrap', alignItems: 'stretch',
      maxWidth: 'clamp(480px, 78vw, 900px)',
      margin: 'clamp(14px, 3vh, 34px) auto 0'
    }
  }, ...cartes);

  const retourner = el('button', {
    class: 'bouton coin coin--gauche', type: 'button',
    'aria-label': 'Revenir au choix de l’enfant'
  }, '←');
  retourner.addEventListener('pointerdown', () => {
    anim.appui(retourner);
    audio.son('tap');
    retour();
  });

  const element = el('div', {
    class: 'ecran ecran--defilable',
    style: { position: 'relative' }
  },
    retourner,
    el('div', { class: 'contenu', style: { textAlign: 'center' } },
      dialogue('explique', `Que veux-tu faire, ${profil.prenom} ?`, { balise: 'h1' }),
      grille
    )
  );

  return {
    element,
    apresMontage() { anim.cascade(grille.children, { decalage: 70, depart: 70 }); }
  };
}

function carte(profil, famille, base) {
  const nombre = famille.id === 'melange'
    ? pourAge(profil.age).length
    : pourAge(profil.age, famille.id).length;

  const b = el('button', {
    class: 'carte', type: 'button',
    style: {
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px',
      flex: `1 1 ${base}`, minWidth: 'clamp(132px, 22vw, 250px)', cursor: 'pointer',
      font: 'inherit', color: 'inherit',
      // Le mode par défaut se repère d'un coup d'œil.
      borderColor: famille.principal ? 'var(--u-secondaire)' : undefined
    }
  },
    el('span', {
      style: { fontSize: 'clamp(42px, 6.5vw, 68px)', lineHeight: '1' }
    }, famille.icone),
    el('span', {
      style: {
        fontFamily: 'var(--u-police-titre)', fontWeight: '700',
        fontSize: 'clamp(18px, 2.3vw, 25px)'
      }
    }, famille.nom),
    el('span', {
      style: { fontSize: '14px', color: 'var(--u-texte-doux)' }
    }, `${nombre} jeu${nombre > 1 ? 'x' : ''}`)
  );

  b.addEventListener('pointerdown', async () => {
    anim.appui(b);
    audio.son('juste');
    await aller('duree', { profil, domaine: famille.id });
  }, { once: true });

  return b;
}
