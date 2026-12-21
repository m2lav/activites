/* =========================================================================
   Le vocabulaire.

   Contraires, synonymes, sens précis, puis familles de mots : un mot de la
   même famille fait souvent entendre la lettre muette (gros, grosseur).
   ========================================================================= */

import { creerExercice } from './francais.js';

const CONTRAIRES = [
  { phrase: 'Le contraire de « grand » est « ___ ».',
    options: ['petit', 'gros', 'long'], reponse: 'petit',
    regle: 'Un contraire dit exactement l’inverse, et pas seulement autre chose.' },
  { phrase: 'Le contraire de « chaud » est « ___ ».',
    options: ['froid', 'tiède', 'sec'], reponse: 'froid',
    regle: '« Tiède » se trouve à mi-chemin : cherche plus loin.' },
  { phrase: 'Le contraire de « monter » est « ___ ».',
    options: ['descendre', 'trébucher', 'avancer'], reponse: 'descendre',
    regle: 'Cherche le mouvement inverse : celui qui mène vers le bas.' },
  { phrase: 'Le contraire de « jour » est « ___ ».',
    options: ['nuit', 'soir', 'matin'], reponse: 'nuit',
    regle: 'Le matin et le soir font encore partie de la journée.' },
  { phrase: 'Le contraire de « courageux » est « ___ ».',
    options: ['peureux', 'prudent', 'joyeux'], reponse: 'peureux',
    regle: 'On peut être prudent et courageux à la fois. Cherche celui que tout effraie.' },
  { phrase: 'Le contraire de « se souvenir » est « ___ ».',
    options: ['oublier', 'apprendre', 'raconter'], reponse: 'oublier',
    regle: 'Cherche le verbe qui dit que le souvenir s’est envolé.' },
  { phrase: 'Le contraire de « silencieux » est « ___ ».',
    options: ['bruyant', 'muet', 'rapide'], reponse: 'bruyant',
    regle: '« Muet » veut presque dire la même chose. Cherche ce que l’on entend de loin.' },
  { phrase: 'Le contraire de « généreux » est « ___ ».',
    options: ['avare', 'riche', 'bavard'], reponse: 'avare',
    regle: 'Cherche celui qui garde tout pour lui.' }
];

const SYNONYMES = [
  { phrase: '« Immense » a presque le même sens que « ___ ».',
    options: ['gigantesque', 'magnifique', 'lointain'], reponse: 'gigantesque',
    regle: 'Cherche un mot qui parle de la taille.' },
  { phrase: '« Content » a presque le même sens que « ___ ».',
    options: ['joyeux', 'calme', 'poli'], reponse: 'joyeux',
    regle: 'Cherche un mot qui parle de bonheur.' },
  { phrase: '« Effrayé » a presque le même sens que « ___ ».',
    options: ['apeuré', 'fatigué', 'étonné'], reponse: 'apeuré',
    regle: 'Cherche l’adjectif dans lequel se cache le mot « peur ».' },
  { phrase: '« Débuter » a presque le même sens que « ___ ».',
    options: ['commencer', 'terminer', 'continuer'], reponse: 'commencer',
    regle: 'Cherche le verbe qui désigne le tout premier moment.' },
  { phrase: '« Une demeure » a presque le même sens que « une ___ ».',
    options: ['maison', 'forêt', 'route'], reponse: 'maison',
    regle: 'Pense au verbe « demeurer », qui signifie « habiter ».' },
  { phrase: '« Se hâter » a presque le même sens que « se ___ ».',
    options: ['dépêcher', 'cacher', 'reposer'], reponse: 'dépêcher',
    regle: 'On se hâte lorsqu’on craint d’arriver en retard.' },
  { phrase: '« Murmurer » a presque le même sens que « ___ ».',
    options: ['chuchoter', 'crier', 'chanter'], reponse: 'chuchoter',
    regle: 'On murmure un secret à l’oreille d’un ami.' },
  { phrase: '« Épuisé » a presque le même sens que « très ___ ».',
    options: ['fatigué', 'affamé', 'fâché'], reponse: 'fatigué',
    regle: 'C’est l’état du marcheur au bout d’une longue route.' }
];

const SENS = [
  { phrase: 'Des nuages qui annoncent l’orage sont ___.',
    options: ['menaçants', 'joyeux', 'transparents'], reponse: 'menaçants',
    regle: 'Cherche le mot qui annonce un danger.' },
  { phrase: 'Un feuillage très épais est ___.',
    options: ['touffu', 'clairsemé', 'fané'], reponse: 'touffu',
    regle: 'Pense à une touffe d’herbe, aux brins bien serrés.' },
  { phrase: 'Quand le froid nous fait trembler, nous ___.',
    options: ['frissonnons', 'grognons', 'bâillons'], reponse: 'frissonnons',
    regle: 'Cherche un léger tremblement, celui qui parcourt la peau.' },
  { phrase: 'La toute première lueur du jour s’appelle ___.',
    options: ['l’aube', 'la veillée', 'l’ombre'], reponse: 'l’aube',
    regle: 'La veillée a lieu le soir. Cherche ce qui vient juste avant le lever du soleil.' },
  { phrase: 'Une maison où personne ne vit est ___.',
    options: ['inhabitée', 'étroite', 'lumineuse'], reponse: 'inhabitée',
    regle: 'Cherche l’adjectif construit à partir du verbe « habiter ».' },
  { phrase: 'L’endroit où naît une rivière s’appelle sa ___.',
    options: ['source', 'rive', 'berge'], reponse: 'source',
    regle: 'La rive et la berge longent l’eau. Cherche l’endroit où elle sort de terre.' },
  { phrase: 'Les petits de la louve sont les ___.',
    options: ['louveteaux', 'lionceaux', 'oursons'], reponse: 'louveteaux',
    regle: 'Le nom des petits ressemble à celui de leur mère.' },
  { phrase: 'Celui qui commande un navire est le ___.',
    options: ['capitaine', 'facteur', 'berger'], reponse: 'capitaine',
    regle: 'À bord, c’est lui qui donne les ordres.' }
];

const FAMILLES = [
  { phrase: '« Dent » et « ___ » sont de la même famille.',
    options: ['dentiste', 'dindon', 'dedans'], reponse: 'dentiste',
    regle: 'Les mots d’une même famille partagent une idée. Cherche celui qui soigne.' },
  { phrase: 'La lettre muette de « gros » s’entend dans « ___ ».',
    options: ['grosseur', 'grotte', 'grillon'], reponse: 'grosseur',
    regle: 'Cherche un mot de la même famille, qui parle lui aussi de la taille.' },
  { phrase: 'La lettre muette de « bruit » s’entend dans « ___ ».',
    options: ['bruitage', 'brume', 'brûlure'], reponse: 'bruitage',
    regle: 'Cherche un mot de la même famille, qui parle lui aussi de sons.' },
  { phrase: 'La lettre muette de « forêt » s’entend dans « ___ ».',
    options: ['forestier', 'formidable', 'fortune'], reponse: 'forestier',
    regle: 'Cherche un mot de la même famille, qui parle lui aussi des bois.' },
  { phrase: 'La lettre muette de « grand » s’entend dans « ___ ».',
    options: ['grandir', 'grange', 'granit'], reponse: 'grandir',
    regle: 'C’est ce que fait un enfant, année après année.' },
  { phrase: '« Mer » et « ___ » sont de la même famille.',
    options: ['marin', 'merle', 'merci'], reponse: 'marin',
    regle: 'Attention, la voyelle peut changer. Cherche le métier que l’on exerce sur l’eau salée.' },
  { phrase: '« Fleur » et « ___ » sont de la même famille.',
    options: ['fleuriste', 'flaque', 'fluide'], reponse: 'fleuriste',
    regle: 'Cherche la personne qui compose des bouquets.' },
  { phrase: 'La lettre muette de « lait » s’entend dans « ___ ».',
    options: ['laitier', 'lainage', 'laideur'], reponse: 'laitier',
    regle: 'Cherche celui qui vend ce que donnent les vaches.' }
];

export const PALIERS = [
  { nom: 'les contraires', questions: CONTRAIRES },
  { nom: 'les synonymes', questions: SYNONYMES },
  { nom: 'le sens précis des mots', questions: SENS },
  { nom: 'les familles de mots', questions: FAMILLES }
];

export const { meta, generer, monter, apercu } = creerExercice({
  id: 'vocabulaire',
  nom: 'Le vocabulaire',
  ages: [6, 12],
  duree: 90,
  consigne: 'Lis la phrase, puis choisis le mot juste.',
  paliers: PALIERS
});
