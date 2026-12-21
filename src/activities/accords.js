/* =========================================================================
   Les accords — grammaire du groupe nominal.

   « feuilles colorées » et « feuilles colorés » se prononcent pareil :
   seule la règle permet de trancher, jamais l'oreille.

   Progression : pluriel, féminin, féminin pluriel, puis cas mélangés.
   ========================================================================= */

import { creerExercice, selonNiveau } from './francais.js';

/* ---- 1. Le pluriel s'entend parfois, souvent pas ----------------------- */

const PLURIEL = [
  { phrase: 'Les ___ sont dans le jardin.',
    options: ['chat', 'chats', 'chates'], reponse: 'chats',
    regle: 'Après « les », le nom se met au pluriel : on ajoute un S.' },
  { phrase: 'Il a vu deux grands ___.',
    options: ['arbre', 'arbres', 'arbrs'], reponse: 'arbres',
    regle: 'Deux, trois, plusieurs… : le nom prend un S.' },
  { phrase: 'Les arbres sont très ___.',
    options: ['grand', 'grands', 'grandes'], reponse: 'grands',
    regle: 'L’adjectif s’accorde avec le nom : arbres est masculin pluriel, donc grands.' },
  { phrase: 'Mes ___ sont partis en forêt.',
    options: ['cousin', 'cousins', 'cousines'], reponse: 'cousins',
    regle: 'Mes annonce plusieurs, et « partis » est au masculin : cousins.' }
];

/* ---- 2. Le féminin ------------------------------------------------------ */

const FEMININ = [
  { phrase: 'La feuille est ___.',
    options: ['coloré', 'colorée', 'colorés'], reponse: 'colorée',
    regle: 'Feuille est féminin : l’adjectif prend un E, même si on ne l’entend pas.' },
  { phrase: 'La forêt était très ___.',
    options: ['grand', 'grande', 'grandes'], reponse: 'grande',
    regle: 'Forêt est féminin : grande avec un E.' },
  { phrase: 'Il a trouvé une ___ coquille.',
    options: ['joli', 'jolie', 'jolis'], reponse: 'jolie',
    regle: 'Coquille est féminin : jolie prend un E.' },
  { phrase: 'La mer était ___ ce matin.',
    options: ['calme', 'calmes', 'calmé'], reponse: 'calme',
    regle: 'Calme se termine déjà par E : il ne change pas au féminin.' }
];

/* ---- 3. Féminin pluriel : la faute de la dictée ------------------------- */

const FEMININ_PLURIEL = [
  { phrase: 'Les arbres perdaient leurs feuilles ___.',
    options: ['colorés', 'colorées', 'coloré'], reponse: 'colorées',
    regle: 'Feuilles est féminin ET pluriel : l’adjectif prend E puis S. On ne l’entend pas, on l’écrit.' },
  { phrase: 'Il a ramassé de ___ feuilles.',
    options: ['jolis', 'jolies', 'joli'], reponse: 'jolies',
    regle: 'Feuilles est féminin pluriel : jolies, avec E et S.' },
  { phrase: 'Les vagues étaient ___ ce jour-là.',
    options: ['hauts', 'hautes', 'haute'], reponse: 'hautes',
    regle: 'Vagues est féminin pluriel : hautes.' },
  { phrase: 'Les petites filles étaient ___.',
    options: ['content', 'contentes', 'contents'], reponse: 'contentes',
    regle: 'Filles est féminin pluriel : contentes.' },
  { phrase: 'Elles sont rentrées toutes ___.',
    options: ['mouillés', 'mouillées', 'mouillée'], reponse: 'mouillées',
    regle: 'Elles est féminin pluriel : mouillées.' }
];

/* ---- 4. L'adjectif placé avant le nom ---------------------------------- */

const AVANT_LE_NOM = [
  { phrase: 'De ___ nuages avançaient au-dessus de nous.',
    options: ['grod', 'gros', 'grosses'], reponse: 'gros',
    regle: 'Nuages est masculin pluriel. Gros se termine déjà par S : il ne change pas.' },
  { phrase: 'Les arbres ___ et touffus bordaient le chemin.',
    options: ['immense', 'immenses', 'immensent'], reponse: 'immenses',
    regle: 'Arbres est pluriel : immenses prend un S.' },
  { phrase: 'Il portait de ___ chaussures.',
    options: ['beau', 'belles', 'beaux'], reponse: 'belles',
    regle: 'Chaussures est féminin pluriel : belles.' },
  { phrase: 'Ce sont de ___ garçons.',
    options: ['petit', 'petits', 'petites'], reponse: 'petits',
    regle: 'Garçons est masculin pluriel : petits.' },
  { phrase: 'Les éclairs déchiraient le ciel ___.',
    options: ['gris', 'grise', 'grit'], reponse: 'gris',
    regle: 'Ciel est masculin singulier, et gris se termine déjà par S au masculin.' }
];

const PALIERS = [PLURIEL, FEMININ, FEMININ_PLURIEL, AVANT_LE_NOM];

const activite = creerExercice({
  id: 'accords',
  nom: 'Les accords',
  ages: [7, 12],
  duree: 95,
  consigne: 'Choisis le mot qui s’accorde bien avec le reste.',
  banque: (niveau) => selonNiveau(PALIERS, niveau),
  resume: (n) => (n <= 3 ? 'le pluriel'
    : n <= 6 ? 'le féminin' : n <= 9 ? 'le féminin pluriel' : 'tous les accords')
});

export const { meta, generer, monter, apercu } = activite;
