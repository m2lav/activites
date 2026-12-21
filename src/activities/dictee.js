/* =========================================================================
   La dictée — orthographe du mot.

   Quatre familles de fautes fréquentes en CE2-CM1 : doubles consonnes,
   cédille, lettres finales muettes, graphies du son [ɛ]. Puis les
   homophones grammaticaux.
   ========================================================================= */

import { creerExercice, selonNiveau } from './francais.js';

/* ---- 1. Doubles consonnes --------------------------------------------- */

const DOUBLES = [
  { phrase: 'Il était ___ de continuer à pêcher.',
    options: ['imposible', 'impossible', 'inpossible'], reponse: 'impossible',
    regle: 'Entre deux voyelles, on écrit SS pour entendre [s]. Un seul S se lirait « impozible ».' },
  { phrase: 'Il ___ rentrer tout de suite.',
    options: ['falait', 'fallait', 'fallet'], reponse: 'fallait',
    regle: 'Falloir prend deux L à toutes ses formes : il faut, il fallait.' },
  { phrase: 'Nous rentrons pour nous ___ à l’abri.',
    options: ['mètre', 'mettre', 'maitre'], reponse: 'mettre',
    regle: 'Mettre prend deux T. « Mètre » avec un accent, c’est la mesure.' },
  { phrase: 'Le ___ grondait au loin.',
    options: ['tonerre', 'tonnerre', 'tonaire'], reponse: 'tonnerre',
    regle: 'Tonnerre : deux N et deux R.' },
  { phrase: 'Les arbres étaient grands et ___.',
    options: ['toufus', 'touffus', 'touphus'], reponse: 'touffus',
    regle: 'Touffu vient de touffe : deux F.' },
  { phrase: 'Elle a mangé une ___ rouge.',
    options: ['pome', 'pomme', 'paume'], reponse: 'pomme',
    regle: 'Pomme prend deux M.' },
  { phrase: 'Il a écrit une longue ___.',
    options: ['letre', 'lettre', 'laitre'], reponse: 'lettre',
    regle: 'Lettre prend deux T.' }
];

/* ---- 2. La cédille ----------------------------------------------------- */

const CEDILLE = [
  { phrase: 'De gros nuages ___ au-dessus de nous.',
    options: ['avansaient', 'avançaient', 'avancaient'], reponse: 'avançaient',
    regle: 'Le C se prononce [k] devant A, O, U. Pour entendre [s], il faut une cédille : ç.' },
  { phrase: 'Nous ___ la journée par une promenade.',
    options: ['commençons', 'commencons', 'commensons'], reponse: 'commençons',
    regle: 'Devant le O de « -ons », le C prend une cédille.' },
  { phrase: 'Il a reçu une belle ___.',
    options: ['leçon', 'lecon', 'leson'], reponse: 'leçon',
    regle: 'Leçon : cédille devant le O.' },
  { phrase: 'Le ___ nage dans la rivière.',
    options: ['garçon', 'garcon', 'garson'], reponse: 'garçon',
    regle: 'Garçon : cédille devant le O.' }
];

/* ---- 3. Lettres finales muettes ---------------------------------------- */

const MUETTES = [
  { phrase: 'Le ciel est ___ tout gris.',
    options: ['devenut', 'devenu', 'devenue'], reponse: 'devenu',
    regle: 'Le participe passé de devenir s’écrit devenu, sans T. Pense à « devenue » au féminin.' },
  { phrase: 'Nous rentrons nous mettre à l’___.',
    options: ['abrie', 'abri', 'abrit'], reponse: 'abri',
    regle: 'Piège ! « Abriter » fait penser à un T, mais abri s’écrit sans lettre muette.' },
  { phrase: 'De ___ nuages arrivaient.',
    options: ['grod', 'gros', 'grot'], reponse: 'gros',
    regle: 'Gros se termine par S. Au féminin on entend la lettre : grosse.' },
  { phrase: 'Il marchait sans faire de ___.',
    options: ['bruit', 'bruis', 'brui'], reponse: 'bruit',
    regle: 'Bruit se termine par T. Pense à « bruiter », « bruitage ».' },
  { phrase: 'Le lapin fait un grand ___.',
    options: ['saut', 'sau', 'saud'], reponse: 'saut',
    regle: 'Cherche un mot de la famille : sauter fait entendre le T.' }
];

/* ---- 4. Le son [ɛ] ----------------------------------------------------- */

const SON_E = [
  { phrase: 'Les arbres ___ leurs feuilles.',
    options: ['pairdaient', 'perdaient', 'perdais'], reponse: 'perdaient',
    regle: 'Dans perdre, on écrit ER et non AIR. Pense au verbe : perdre, je perds.' },
  { phrase: 'Nous ___ des crevettes au bord de la mer.',
    options: ['pêchions', 'paichions', 'pechions'], reponse: 'pêchions',
    regle: 'Pêcher du poisson prend un accent circonflexe, comme la pêche.' },
  { phrase: 'Un ___ déchirait le ciel.',
    options: ['éclair', 'éclaire', 'éclère'], reponse: 'éclair',
    regle: 'L’éclair du ciel se termine par AIR, comme l’air qu’on respire.' },
  { phrase: 'Il est allé à la ___.',
    options: ['forêt', 'foret', 'forait'], reponse: 'forêt',
    regle: 'Forêt prend un accent circonflexe et un T muet : forestier.' }
];

/* ---- 5. Homophones grammaticaux ---------------------------------------- */

const HOMOPHONES = [
  { phrase: 'Il ___ parti à la mer.',
    options: ['est', 'et', 'ais'], reponse: 'est',
    regle: 'EST se remplace par « était ». ET se remplace par « et puis ».' },
  { phrase: 'Elle ___ donné son cahier à son frère.',
    options: ['a', 'à', 'as'], reponse: 'a',
    regle: 'A se remplace par « avait ». À avec accent ne se remplace pas.' },
  { phrase: 'Les enfants ___ rentrés avant l’orage.',
    options: ['sont', 'son', 'sons'], reponse: 'sont',
    regle: 'SONT se remplace par « étaient ». SON se remplace par « le sien ».' },
  { phrase: 'Regarde ___ nuages, là-bas !',
    options: ['ses', 'ces', 'c’est'], reponse: 'ces',
    regle: 'SES = les siennes. CES = celles-là, qu’on montre du doigt.' }
];

const PALIERS = [DOUBLES, [...CEDILLE, ...DOUBLES], [...MUETTES, ...SON_E], [...HOMOPHONES, ...MUETTES, ...SON_E]];

const activite = creerExercice({
  id: 'dictee',
  nom: 'La dictée',
  ages: [7, 12],
  duree: 95,
  consigne: 'Écoute la phrase, puis choisis la bonne écriture.',
  // Sans le son, ce n'est plus une dictée mais un simple exercice écrit :
  // on préfère ne pas la proposer du tout plutôt que de la dénaturer.
  exigeSon: true,
  banque: (niveau) => selonNiveau(PALIERS, niveau),
  resume: (n) => (n <= 3 ? 'doubles consonnes'
    : n <= 6 ? 'cédille et doubles consonnes'
      : n <= 9 ? 'lettres muettes' : 'tout, et les homophones')
});

export const { meta, generer, monter, apercu } = activite;
