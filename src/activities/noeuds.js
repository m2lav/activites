/* =========================================================================
   Nœuds et navigation — 7-12 ans.

   Le brief est explicite : on ne prétend pas apprendre à FAIRE un nœud sur
   un écran, ça ne marche pas. On travaille donc ce qui se retient
   vraiment : à quoi sert chaque nœud, les mots du bord, et l'ordre des
   gestes du nœud de chaise et du nœud de huit.
   ========================================================================= */

import { creerActivite } from './connaissances.js';

const BORD = [
  { enonce: 'De quel côté se trouve bâbord ?', illustration: '⛵',
    options: ['À gauche, en regardant vers l’avant', 'À droite, en regardant vers l’avant', 'À l’arrière du bateau'],
    reponse: 'À gauche, en regardant vers l’avant',
    explication: 'Une astuce : dans le mot « batterie », on lit « ba » à gauche et « tri » à droite.' },
  { enonce: 'De quel côté se trouve tribord ?', illustration: '⛵',
    options: ['À droite, en regardant vers l’avant', 'À gauche, en regardant vers l’avant', 'À l’avant du bateau'],
    reponse: 'À droite, en regardant vers l’avant',
    explication: 'Une astuce : dans le mot « batterie », on lit « ba » à gauche et « tri » à droite.' },
  { enonce: 'Comment s’appelle l’avant d’un bateau ?', illustration: '🚢',
    options: ['La proue', 'La poupe', 'La quille'], reponse: 'La proue' },
  { enonce: 'Comment s’appelle l’arrière d’un bateau ?', illustration: '🚢',
    options: ['La poupe', 'La proue', 'La cale'], reponse: 'La poupe' },
  { enonce: 'À quoi sert une ancre ?', illustration: '⚓',
    options: ['À retenir le bateau sur place', 'À diriger le bateau', 'À gonfler les voiles'],
    reponse: 'À retenir le bateau sur place' },
  { enonce: 'Que tient-on pour diriger un bateau ?', illustration: '🧭',
    options: ['La barre', 'La drisse', 'La coque'], reponse: 'La barre' },
  { enonce: 'Que signifie « larguer les amarres » ?', illustration: '⛵',
    options: ['Détacher le bateau pour partir', 'Jeter l’ancre', 'Replier les voiles'],
    reponse: 'Détacher le bateau pour partir' },
  { enonce: 'Que signifie « amarrer » un bateau ?', illustration: '⚓',
    options: ['L’attacher au quai', 'Le mettre à l’eau', 'Le repeindre'], reponse: 'L’attacher au quai' }
];

const NOEUDS = [
  { enonce: 'À quoi sert le nœud de chaise ?', illustration: '🪢',
    options: ['À former une boucle qui ne se resserre pas', 'À raccourcir un cordage', 'À arrêter un cordage dans une poulie'],
    reponse: 'À former une boucle qui ne se resserre pas',
    explication: 'Il est si utile que les marins le surnomment « le roi des nœuds ».' },
  { enonce: 'Quel nœud réunit deux cordages de même grosseur ?', illustration: '🪢',
    options: ['Le nœud plat', 'Le nœud de huit', 'Le nœud de cabestan'], reponse: 'Le nœud plat' },
  { enonce: 'À quoi sert un nœud de huit, au bout d’un cordage ?', illustration: '🪢',
    options: ['À l’empêcher de s’échapper d’une poulie', 'À l’attacher à un poteau', 'À le raccourcir'],
    reponse: 'À l’empêcher de s’échapper d’une poulie',
    explication: 'On dit que c’est un nœud d’arrêt : il forme une boule qui bloque le passage.' },
  { enonce: 'Quel nœud réunit deux cordages de grosseurs différentes ?', illustration: '🪢',
    options: ['Le nœud d’écoute', 'Le nœud plat', 'Le nœud de huit'], reponse: 'Le nœud d’écoute' },
  { enonce: 'Quel nœud fixe rapidement un cordage autour d’un poteau ?', illustration: '🪵',
    options: ['Le nœud de cabestan', 'Le nœud plat', 'Le nœud d’écoute'], reponse: 'Le nœud de cabestan' },
  { enonce: 'Quel nœud permet d’amarrer un bateau à un anneau ?', illustration: '⚓',
    options: ['Un tour mort et deux demi-clés', 'Un nœud plat', 'Un nœud de huit'],
    reponse: 'Un tour mort et deux demi-clés' },
  { forme: 'ordre', enonce: 'Remets dans l’ordre les gestes du nœud de chaise.', illustration: '🐍',
    etapes: ['Forme une petite boucle : c’est le puits.', 'Le serpent sort du puits.',
      'Il passe derrière l’arbre.', 'Il redescend dans le puits.', 'Serre le nœud.'] }
];

const MARINS = [
  { enonce: 'Quel mot les marins évitent-ils de prononcer à bord ?', illustration: '🏴‍☠️',
    options: ['Corde', 'Voile', 'Vague'], reponse: 'Corde',
    explication: 'Ils préfèrent dire « bout », qui se prononce « boute ».' },
  { enonce: 'Comment s’appelle le cordage qui règle une voile ?', illustration: '⛵',
    options: ['L’écoute', 'La drisse', 'L’amarre'], reponse: 'L’écoute' },
  { enonce: 'Comment s’appelle le cordage qui hisse une voile ?', illustration: '⛵',
    options: ['La drisse', 'L’écoute', 'L’amarre'], reponse: 'La drisse' },
  { enonce: 'Dans quelle unité mesure-t-on la vitesse d’un bateau ?', illustration: '🌊',
    options: ['En nœuds', 'En litres', 'En brasses'], reponse: 'En nœuds',
    explication: 'Autrefois, les marins comptaient les nœuds d’un cordage qui filait dans l’eau.' },
  { enonce: 'Que signifie « souquer » un nœud ?', illustration: '🪢',
    options: ['Le serrer très fort', 'Le défaire', 'Le mouiller'], reponse: 'Le serrer très fort' },
  { enonce: 'Quel nœud raccourcit un cordage sans le couper ?', illustration: '🪢',
    options: ['La jambe de chien', 'Le nœud de chaise', 'Le nœud plat'], reponse: 'La jambe de chien' },
  { enonce: 'À quoi sert un taquet ?', illustration: '⚓',
    options: ['À bloquer un cordage', 'À mesurer la profondeur', 'À éclairer le pont'], reponse: 'À bloquer un cordage' },
  { forme: 'ordre', enonce: 'Remets dans l’ordre les gestes du nœud de huit.', illustration: '🪢',
    etapes: ['Forme une boucle avec le cordage.', 'Passe le bout derrière le cordage.',
      'Ramène-le par-devant, dans la boucle.', 'Tire pour serrer le nœud.'] }
];

export const PALIERS = [
  { nom: 'les mots du bord', questions: BORD },
  { nom: 'à quoi sert chaque nœud', questions: NOEUDS },
  { nom: 'les secrets des marins', questions: MARINS }
];

export const { meta, generer, monter, apercu } = creerActivite({
  id: 'noeuds',
  nom: 'Nœuds et navigation',
  ages: [7, 12],
  domaine: 'decouverte',
  duree: 80,
  consigne: 'À bord, moussaillon ! Lis la question, puis choisis ta réponse.',
  paliers: PALIERS
});
