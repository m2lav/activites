/* =========================================================================
   Les accords — grammaire du groupe nominal.

   « feuilles colorées » et « feuilles colorés » se prononcent pareil :
   seule la règle permet de trancher, jamais l'oreille.

   Progression : pluriel, féminin, féminin pluriel, puis cas mélangés.
   ========================================================================= */

import { creerExercice } from './francais.js';

const PLURIEL = [
  { phrase: 'Les ___ dorment au soleil.',
    options: ['chats', 'chat', 'chatent'], reponse: 'chats',
    regle: '« Les » annonce plusieurs animaux : le nom prend un S.' },
  { phrase: 'Deux grands ___ bordent la rivière.',
    options: ['arbres', 'arbre', 'arbrent'], reponse: 'arbres',
    regle: '« Deux » annonce le pluriel : le nom prend un S. La terminaison -ENT est réservée aux verbes.' },
  { phrase: 'Les sapins sont très ___.',
    options: ['hauts', 'haut', 'hautes'], reponse: 'hauts',
    regle: 'Cherche le nom : « sapins » est masculin pluriel, et l’adjectif s’accorde avec lui.' },
  { phrase: 'Les ___ volent au ras des vagues.',
    options: ['oiseaux', 'oiseaus', 'oiseau'], reponse: 'oiseaux',
    regle: 'Les noms qui se terminent par -EAU prennent un X au pluriel.' },
  { phrase: 'Elle ramasse des ___ au bord de l’eau.',
    options: ['cailloux', 'caillous', 'caillou'], reponse: 'cailloux',
    regle: 'Ce nom fait son pluriel comme « bijou » et « genou » : avec un X.' },
  { phrase: 'Les ___ galopent dans la plaine.',
    options: ['chevaux', 'chevals', 'cheveaux'], reponse: 'chevaux',
    regle: 'Au pluriel, les noms en -AL se terminent presque toujours par -AUX.' },
  { phrase: 'Les toits du village sont ___.',
    options: ['rouges', 'rouge', 'rougent'], reponse: 'rouges',
    regle: '« Toits » est au pluriel : l’adjectif prend un S, même si on ne l’entend pas.' },
  { phrase: 'Plusieurs ___ attendent sur le quai.',
    options: ['voyageurs', 'voyageur', 'voyageurent'], reponse: 'voyageurs',
    regle: '« Plusieurs » annonce toujours un pluriel : le nom prend un S.' }
];

const FEMININ = [
  { phrase: 'Une feuille ___ flotte sur l’étang.',
    options: ['dorée', 'doré', 'dorés'], reponse: 'dorée',
    regle: '« Feuille » est un nom féminin : l’adjectif prend un E, même si on ne l’entend pas.' },
  { phrase: 'La forêt est ___ en automne.',
    options: ['belle', 'beau', 'bel'], reponse: 'belle',
    regle: '« Forêt » est un nom féminin. L’adjectif change de forme, comme « nouveau » et « nouvelle ».' },
  { phrase: 'Il a trouvé une ___ coquille.',
    options: ['jolie', 'joli', 'jolis'], reponse: 'jolie',
    regle: '« Coquille » est un nom féminin : l’adjectif prend un E, même si on ne l’entend pas.' },
  { phrase: 'La mer est ___ ce matin.',
    options: ['calme', 'calmes', 'calmé'], reponse: 'calme',
    regle: 'Au masculin, cet adjectif se termine déjà par un E : il ne change pas au féminin.' },
  { phrase: 'La nuit est claire et ___.',
    options: ['fraîche', 'frais', 'fraîches'], reponse: 'fraîche',
    regle: '« Nuit » est féminin singulier. L’adjectif change de son, comme « blanc » et « blanche ».' },
  { phrase: 'Mon histoire ___ parle d’un dragon.',
    options: ['préférée', 'préféré', 'préférer'], reponse: 'préférée',
    regle: 'On dit « une histoire » : ce nom est féminin, malgré le mot « mon ».' },
  { phrase: 'La soupe est trop ___.',
    options: ['salée', 'salé', 'saler'], reponse: 'salée',
    regle: '« Soupe » est un nom féminin : l’adjectif prend un E, même si on ne l’entend pas.' },
  { phrase: 'Cette ___ maison appartient à mon oncle.',
    options: ['vieille', 'vieux', 'vieil'], reponse: 'vieille',
    regle: '« Maison » est un nom féminin. L’adjectif double son L, comme « pareil » et « pareille ».' }
];

const FEMININ_PLURIEL = [
  { phrase: 'Des feuilles ___ tapissent le sentier.',
    options: ['colorées', 'colorés', 'coloré'], reponse: 'colorées',
    regle: '« Feuilles » est féminin et pluriel : l’adjectif prend un E, puis un S.' },
  { phrase: 'Elle ramasse de ___ pommes.',
    options: ['jolies', 'jolis', 'joli'], reponse: 'jolies',
    regle: 'L’adjectif est placé avant le nom, mais il s’accorde quand même : « pommes » est féminin et pluriel.' },
  { phrase: 'Les vagues sont ___ ce soir.',
    options: ['hautes', 'hauts', 'haute'], reponse: 'hautes',
    regle: '« Vagues » est féminin et pluriel : l’adjectif prend un E, puis un S.' },
  { phrase: 'Les petites filles sont ___ de partir.',
    options: ['contentes', 'contents', 'contente'], reponse: 'contentes',
    regle: '« Filles » est féminin et pluriel : l’adjectif prend un E, puis un S.' },
  { phrase: 'Elles sont rentrées toutes ___.',
    options: ['mouillées', 'mouillés', 'mouillée'], reponse: 'mouillées',
    regle: '« Elles » est féminin et pluriel : on ajoute un E, puis un S.' },
  { phrase: 'Les étoiles sont ___ cette nuit.',
    options: ['brillantes', 'brillants', 'brillante'], reponse: 'brillantes',
    regle: '« Étoiles » est féminin et pluriel : l’adjectif prend un E, puis un S.' },
  { phrase: 'Des nappes ___ couvrent les tables.',
    options: ['brodées', 'brodés', 'brodée'], reponse: 'brodées',
    regle: '« Nappes » est féminin et pluriel : l’adjectif prend un E, puis un S.' },
  { phrase: 'À l’aube, les rues sont ___.',
    options: ['désertes', 'déserts', 'déserte'], reponse: 'désertes',
    regle: '« Rues » est féminin et pluriel : l’adjectif prend un E, puis un S.' }
];

const MELANGE = [
  { phrase: 'De ___ nuages roulent au-dessus de la mer.',
    options: ['gros', 'gro', 'grosses'], reponse: 'gros',
    regle: '« Nuages » est masculin. Au singulier, cet adjectif se termine déjà par un S : il ne change pas.' },
  { phrase: 'Des chênes ___ dominent la clairière.',
    options: ['immenses', 'immense', 'immensent'], reponse: 'immenses',
    regle: '« Chênes » est au pluriel : l’adjectif prend un S. La terminaison -ENT est réservée aux verbes.' },
  { phrase: 'Il porte de ___ chaussures.',
    options: ['belles', 'beaux', 'belle'], reponse: 'belles',
    regle: 'Cherche le nom : « chaussures » est féminin et pluriel.' },
  { phrase: 'Le ciel est ___ depuis ce matin.',
    options: ['gris', 'grit', 'gri'], reponse: 'gris',
    regle: 'Mets l’adjectif au féminin : tu entendras sa dernière lettre.' },
  { phrase: 'Le roi et la reine sont ___.',
    options: ['heureux', 'heureuses', 'heureus'], reponse: 'heureux',
    regle: 'Quand un nom masculin et un nom féminin sont réunis, l’adjectif se met au masculin pluriel.' },
  { phrase: 'Ma sœur et ma cousine sont ___.',
    options: ['parties', 'partis', 'partie'], reponse: 'parties',
    regle: 'Les deux noms sont féminins : l’accord se fait au féminin pluriel.' },
  { phrase: 'Le chat et le chien sont ___.',
    options: ['endormis', 'endormi', 'endormies'], reponse: 'endormis',
    regle: 'Deux noms au singulier, réunis par « et », font un pluriel. Ici, tous deux sont masculins.' },
  { phrase: 'La lumière des étoiles est ___.',
    options: ['douce', 'douces', 'doux'], reponse: 'douce',
    regle: 'Attention au piège : l’adjectif s’accorde avec « lumière », et non avec « étoiles ».' }
];

export const PALIERS = [
  { nom: 'le pluriel', questions: PLURIEL },
  { nom: 'le féminin', questions: FEMININ },
  { nom: 'le féminin pluriel', questions: FEMININ_PLURIEL },
  { nom: 'tous les accords', questions: MELANGE }
];

export const { meta, generer, monter, apercu } = creerExercice({
  id: 'accords',
  nom: 'Les accords',
  ages: [7, 12],
  duree: 95,
  consigne: 'Lis la phrase, puis choisis le mot bien accordé.',
  paliers: PALIERS
});
