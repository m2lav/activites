/* =========================================================================
   La dictée — orthographe du mot.

   Fautes fréquentes en CE2-CM1 : consonnes doubles, cédille, lettres finales
   muettes, graphies du son « è », puis homophones grammaticaux.

   Deux exigences, vérifiées par outils/controle.html : la règle donne le
   MOYEN de trouver, jamais le mot attendu ; et une seule des trois graphies
   doit convenir à la phrase.
   ========================================================================= */

import { creerExercice } from './francais.js';

const DOUBLES = [
  { phrase: 'Il est ___ de compter toutes les étoiles.',
    options: ['impossible', 'imposible', 'inpossible'], reponse: 'impossible',
    regle: 'Entre deux voyelles, un seul S se lit « z », comme dans « rose ». Et devant un P, on écrit M, jamais N.' },
  { phrase: 'Il ___ rentrer avant la nuit.',
    options: ['fallait', 'falait', 'falaie'], reponse: 'fallait',
    regle: 'C’est le verbe « falloir » : il garde ses deux L à l’imparfait.' },
  { phrase: 'Le ___ gronde derrière la colline.',
    options: ['tonnerre', 'tonerre', 'tonnère'], reponse: 'tonnerre',
    regle: 'Dans ce mot, deux consonnes sont doublées : le N et le R.' },
  { phrase: 'Des buissons ___ cachent un nid.',
    options: ['touffus', 'toufus', 'touphus'], reponse: 'touffus',
    regle: 'Pense à « une touffe d’herbe » : la consonne y est doublée.' },
  { phrase: 'Elle croque une ___ bien mûre.',
    options: ['pomme', 'pome', 'paume'], reponse: 'pomme',
    regle: 'Ce fruit s’écrit comme « gomme » et comme « homme ».' },
  { phrase: 'J’ai reçu une longue ___ de ma grand-mère.',
    options: ['lettre', 'letre', 'lètre'], reponse: 'lettre',
    regle: 'Devant une consonne double, le E se lit « è » sans accent, comme dans « belle ».' },
  { phrase: 'Nous avons ___ nos bottes dans l’entrée.',
    options: ['laissé', 'laisé', 'laicé'], reponse: 'laissé',
    regle: 'Entre deux voyelles, un seul S se lirait « z ». Ici, on entend « s ».' },
  { phrase: 'Elle range ses ___ dans l’armoire.',
    options: ['affaires', 'afaires', 'affères'], reponse: 'affaires',
    regle: 'Les mots qui commencent par « af » prennent presque toujours deux F, comme « affiche ».' }
];

const CEDILLE = [
  { phrase: 'De gros nuages ___ lentement vers la côte.',
    options: ['avançaient', 'avancaient', 'avansaient'], reponse: 'avançaient',
    regle: 'Devant un A, la lettre C se lit « k ». Pour qu’elle se lise « s », il lui faut une cédille.' },
  { phrase: 'Nous ___ la journée par une promenade.',
    options: ['commençons', 'commencons', 'commensons'], reponse: 'commençons',
    regle: 'C’est le verbe « commencer ». Devant un O, son C a besoin d’une cédille pour garder le même son.' },
  { phrase: 'Elle révise sa ___ de piano.',
    options: ['leçon', 'lecon', 'leson'], reponse: 'leçon',
    regle: 'Devant un O, la lettre C se lit « k ». Pour qu’elle se lise « s », il lui faut une cédille.' },
  { phrase: 'Un petit ___ lance son cerf-volant.',
    options: ['garçon', 'garcon', 'garson'], reponse: 'garçon',
    regle: 'Devant un O, la lettre C se lit « k ». Il lui faut une cédille pour se lire « s ».' },
  { phrase: 'Le lierre recouvre la ___ de la maison.',
    options: ['façade', 'facade', 'fassade'], reponse: 'façade',
    regle: 'Ce mot vient de « face ». Devant un A, son C prend une cédille.' },
  { phrase: 'Un ___ flotte dans la limonade.',
    options: ['glaçon', 'glacon', 'glasson'], reponse: 'glaçon',
    regle: 'Ce mot vient de « glace ». Devant un O, son C prend une cédille.' },
  { phrase: 'J’ai ___ une carte postale de Bretagne.',
    options: ['reçu', 'recu', 'ressu'], reponse: 'reçu',
    regle: 'C’est le verbe « recevoir ». Devant un U, son C prend une cédille.' },
  { phrase: 'Cette recette est très ___.',
    options: ['facile', 'façile', 'fassile'], reponse: 'facile',
    regle: 'Devant un E, un I ou un Y, la lettre C se lit déjà « s » : la cédille est inutile.' },
  { phrase: 'Marchons ___, le bébé dort.',
    options: ['doucement', 'douçement', 'dousement'], reponse: 'doucement',
    regle: 'Devant un E, la lettre C se lit déjà « s » : la cédille est inutile.' }
];

const MUETTES = [
  { phrase: 'Il pleut : courons nous mettre à l’___ !',
    options: ['abri', 'abrit', 'abrie'], reponse: 'abri',
    regle: 'Le verbe « abriter » fait croire à un T final. C’est un piège : ce mot n’a pas de lettre muette.' },
  { phrase: 'De ___ nuages cachent le soleil.',
    options: ['gros', 'gro', 'grot'], reponse: 'gros',
    regle: 'Mets l’adjectif au féminin : tu entendras sa dernière lettre.' },
  { phrase: 'Il avance sans faire de ___.',
    options: ['bruit', 'brui', 'bruis'], reponse: 'bruit',
    regle: 'Pense à « bruitage » : ce mot de la même famille fait entendre la lettre muette.' },
  { phrase: 'D’un ___, le chat atteint le mur.',
    options: ['bond', 'bon', 'bont'], reponse: 'bond',
    regle: 'Pense au verbe « bondir » : il fait entendre la lettre muette.' },
  { phrase: 'Le vent du ___ est glacial.',
    options: ['nord', 'nor', 'nort'], reponse: 'nord',
    regle: 'Pense à « nordique » : ce mot de la même famille fait entendre la lettre muette.' },
  { phrase: 'Un ___ traverse la clairière.',
    options: ['renard', 'renar', 'renars'], reponse: 'renard',
    regle: 'Pense à la femelle, la « renarde » : tu entendras la lettre muette.' },
  { phrase: 'Le ___ de la rivière est tapissé de galets.',
    options: ['fond', 'fon', 'font'], reponse: 'fond',
    regle: 'Pense à « une eau profonde » : ce mot de la même famille fait entendre la lettre muette.' },
  { phrase: 'Il fait bien ___ près de la cheminée.',
    options: ['chaud', 'chau', 'chaut'], reponse: 'chaud',
    regle: 'Pense à « une soupe chaude » : tu entendras la lettre muette.' }
];

const SON_E = [
  { phrase: 'Les arbres ___ leurs feuilles une à une.',
    options: ['perdaient', 'pairdaient', 'pèrdaient'], reponse: 'perdaient',
    regle: 'Devant un R suivi d’une autre consonne, le E se lit « è » sans accent, comme dans « herbe ».' },
  { phrase: 'Demain, nous irons à la ___ aux crevettes.',
    options: ['pêche', 'pèche', 'paiche'], reponse: 'pêche',
    regle: 'Un accent circonflexe a remplacé un ancien S, comme dans « fête », cousine de « festin ».' },
  { phrase: 'Un ___ illumine le ciel.',
    options: ['éclair', 'éclère', 'éclerre'], reponse: 'éclair',
    regle: 'Ce mot parle de lumière : il est de la même famille que « clair » et « clarté ».' },
  { phrase: 'Nous traversons la ___ à pied.',
    options: ['forêt', 'forait', 'forèt'], reponse: 'forêt',
    regle: 'Pense à « forestier » : le S a disparu, un accent circonflexe a pris sa place.' },
  { phrase: 'Elle pose sa ___ sur l’oreiller.',
    options: ['tête', 'tète', 'taite'], reponse: 'tête',
    regle: 'Un accent circonflexe a remplacé un ancien S, comme dans « bête », cousine de « bestiole ».' },
  { phrase: 'La ___ est tombée toute la nuit.',
    options: ['neige', 'nège', 'naige'], reponse: 'neige',
    regle: 'Ici, le son « è » s’écrit avec deux voyelles, comme dans « reine » et dans « treize ».' },
  { phrase: 'Ma ___ nous lit une histoire.',
    options: ['mère', 'maire', 'mer'], reponse: 'mère',
    regle: 'L’un de ces mots désigne l’élu de la commune, un autre l’étendue d’eau salée. Il te reste la maman.' },
  { phrase: 'Je bois un grand verre de ___.',
    options: ['lait', 'lai', 'let'], reponse: 'lait',
    regle: 'Pense à « laitage » : ce mot de la même famille fait entendre la lettre muette.' }
];

const HOMOPHONES = [
  { phrase: 'La mer ___ calme ce matin.',
    options: ['est', 'et', 'ait'], reponse: 'est',
    regle: 'Remplace le mot par « était ». Si la phrase garde son sens, il s’agit du verbe être.' },
  { phrase: 'Il fait froid ___ la nuit tombe.',
    options: ['et', 'est', 'ait'], reponse: 'et',
    regle: 'Remplace le mot par « était » : la phrase n’a plus de sens. Il ne s’agit donc pas du verbe être.' },
  { phrase: 'Elle ___ rangé ses livres.',
    options: ['a', 'à', 'as'], reponse: 'a',
    regle: 'Remplace le mot par « avait ». Si la phrase garde son sens, c’est le verbe avoir, sans accent.' },
  { phrase: 'Nous partons ___ la montagne.',
    options: ['à', 'a', 'as'], reponse: 'à',
    regle: 'Remplace le mot par « avait » : la phrase perd son sens. Il ne s’agit donc pas du verbe avoir.' },
  { phrase: 'Les bateaux ___ rentrés au port.',
    options: ['sont', 'son', 'sons'], reponse: 'sont',
    regle: 'Remplace le mot par « étaient ». Si la phrase garde son sens, c’est le verbe être.' },
  { phrase: 'Il promène ___ chien au bord du canal.',
    options: ['son', 'sont', 'sons'], reponse: 'son',
    regle: 'Ce mot indique à qui appartient l’animal : on pourrait dire « mon » ou « ton ».' },
  { phrase: 'Regarde ___ nuages, là-haut !',
    options: ['ces', 'ses', 'c’est'], reponse: 'ces',
    regle: 'On montre quelque chose du doigt, comme avec « cette » ou « cet ».' },
  { phrase: 'Chaque oiseau nourrit ___ propres petits.',
    options: ['ses', 'ces', 'c’est'], reponse: 'ses',
    regle: 'Ce mot indique à qui sont les petits : on pourrait dire « mes » ou « tes ».' },
  { phrase: 'Les enfants ont rangé ___ jouets.',
    options: ['leurs', 'leur', 'leures'], reponse: 'leurs',
    regle: 'Le nom qui suit est au pluriel : ce petit mot en prend la marque, lui aussi.' },
  { phrase: 'Je ne sais pas ___ il habite.',
    options: ['où', 'ou', 'oû'], reponse: 'où',
    regle: 'Essaie « ou bien » : la phrase perd son sens. Ce mot indique un lieu, il prend donc un accent grave.' }
];

export const PALIERS = [
  { nom: 'les consonnes doubles', questions: DOUBLES },
  { nom: 'la cédille', questions: CEDILLE },
  { nom: 'les lettres muettes', questions: MUETTES },
  { nom: 'les écritures du son « è »', questions: SON_E },
  { nom: 'les mots qui se prononcent pareil', questions: HOMOPHONES }
];

export const { meta, generer, monter, apercu } = creerExercice({
  id: 'dictee',
  nom: 'La dictée',
  ages: [7, 12],
  duree: 95,
  consigne: 'Écoute la phrase, puis choisis le mot bien écrit.',
  // Sans le son, ce n'est plus une dictée mais un simple exercice écrit :
  // on préfère ne pas la proposer du tout plutôt que de la dénaturer.
  exigeSon: true,
  paliers: PALIERS
});
