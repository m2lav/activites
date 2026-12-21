/* =========================================================================
   Morse — 7-12 ans.

   L'alphabet morse international, parfaitement vérifiable.

   On n'apprend pas un code en devinant : la table des lettres reste donc
   affichée aux premiers niveaux, où l'exercice consiste à s'y retrouver.
   Ensuite elle disparaît, et ne revient qu'après une erreur.
   ========================================================================= */

import { el } from '../ui/dom.js';
import { creerActivite } from './connaissances.js';
import { melanger, tirer } from './tirage.js';

export const ALPHABET = {
  A: '·−',    B: '−···',  C: '−·−·',  D: '−··',   E: '·',     F: '··−·',
  G: '−−·',   H: '····',  I: '··',    J: '·−−−',  K: '−·−',   L: '·−··',
  M: '−−',    N: '−·',    O: '−−−',   P: '·−−·',  Q: '−−·−',  R: '·−·',
  S: '···',   T: '−',     U: '··−',   V: '···−',  W: '·−−',   X: '−··−',
  Y: '−·−−',  Z: '−−··'
};

/* Du plus simple au plus long : c'est l'ordre dans lequel on les introduit. */
const PALIERS = [
  'ETIMAN',
  'ETIMANSODU',
  'ETIMANSODURKGW',
  'ETIMANSODURKGWHBFLPV',
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
];

const MOTS = ['SOS', 'OUI', 'NON', 'EAU', 'FEU', 'NORD', 'LOUP', 'MER', 'CAMP', 'BOIS', 'PONT', 'VENT'];

const lettresDisponibles = (niveau) =>
  [...PALIERS[Math.min(PALIERS.length - 1, Math.floor((niveau - 1) / 2))]];

/** Un signal dessiné : des ronds et des barres, plus lisibles que « ·− ». */
function signal(code, unite = 14, couleur = 'currentColor') {
  return el('span', {
    role: 'img',
    'aria-label': [...code].map((c) => (c === '·' ? 'point' : 'trait')).join(' '),
    style: {
      display: 'inline-flex', gap: `${Math.round(unite * 0.6)}px`,
      alignItems: 'center', justifyContent: 'center', minHeight: `${unite * 1.4}px`
    }
  }, ...[...code].map((c) => el('span', {
    style: {
      width: `${c === '·' ? unite : unite * 2.7}px`, height: `${unite}px`,
      borderRadius: '999px', background: couleur, flex: '0 0 auto'
    }
  })));
}

function table(lettres) {
  return el('div', {
    style: {
      display: 'flex', flexWrap: 'wrap', gap: '6px 8px', justifyContent: 'center',
      maxWidth: 'min(820px, 94vw)', margin: '0 auto'
    }
  }, ...[...lettres].sort().map((l) => el('span', {
    style: {
      display: 'inline-flex', alignItems: 'center', gap: '9px', padding: '5px 11px',
      borderRadius: '10px', background: 'color-mix(in srgb, var(--u-carte) 70%, transparent)',
      fontWeight: '800', fontSize: '17px'
    }
  }, l, signal(ALPHABET[l], 7))));
}

function trois(lettres, bonne) {
  return melanger(lettres.filter((l) => l !== bonne)).slice(0, 2).concat(bonne);
}

/** Lire un signal et retrouver la lettre. */
function dechiffrer(niveau, lettres) {
  const bonne = tirer('morse', lettres, (l) => l);
  return {
    enonce: 'Quelle lettre ce signal cache-t-il ?',
    illustration: signal(ALPHABET[bonne], 34, 'var(--u-secondaire)'),
    options: trois(lettres, bonne),
    reponse: bonne
  };
}

/** Partir de la lettre et retrouver le signal. */
function coder(niveau, lettres) {
  const bonne = tirer('morse', lettres, (l) => l);
  return {
    enonce: `Quel signal correspond à la lettre ${bonne} ?`,
    options: trois(lettres, bonne).map((l) => ALPHABET[l]),
    reponse: ALPHABET[bonne],
    rendu: (code) => signal(code, 18)
  };
}

/** Écrire un mot entier. Les lettres ne figurent plus à côté des signaux :
    elles donnaient la réponse, il n'y avait rien à déchiffrer. */
function motEntier() {
  const mot = tirer('morse:mots', MOTS, (m) => m);
  return {
    forme: 'ordre',
    enonce: `Écris « ${mot} » en morse : touche les signaux dans l’ordre.`,
    etapes: [...mot].map((l) => ALPHABET[l]),
    rendu: (code) => signal(code, 15),
    guide: (i) => `Cherche maintenant la lettre ${mot[i]}.`
  };
}

function banque(niveau) {
  const lettres = lettresDisponibles(niveau);
  const q = niveau >= 7 && Math.random() < 0.3 ? motEntier()
    : Math.random() < 0.6 ? dechiffrer(niveau, lettres) : coder(niveau, lettres);
  return { ...q, aide: () => table(lettres), aideVisible: niveau <= 4 };
}

export const { meta, generer, monter, apercu } = creerActivite({
  id: 'morse',
  nom: 'Le morse',
  ages: [7, 12],
  domaine: 'decouverte',
  duree: 80,
  consigne: 'Déchiffre les messages secrets : chaque lettre s’écrit avec des points et des traits.',
  banque,
  resume: (n) => `${lettresDisponibles(n).length} lettres${n <= 4 ? ', avec la table' : n >= 7 ? ' et des mots entiers' : ', de mémoire'}`
});
