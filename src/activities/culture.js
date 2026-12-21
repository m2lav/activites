/* =========================================================================
   Repères d'histoire — 7-12 ans.

   Des questions dont la réponse ne prête pas à discussion. Le niveau règle la
   difficulté du repère, pas la longueur de la question : un enfant de huit
   ans lit vite, il bute sur le contenu, pas sur le nombre de mots.
   ========================================================================= */

import { creerActivite } from './connaissances.js';

const PREMIERS = [
  { enonce: 'Qui vivait dans les châteaux forts ?', illustration: '🏰',
    options: ['Les seigneurs et les chevaliers', 'Les Gaulois', 'Les hommes préhistoriques'],
    reponse: 'Les seigneurs et les chevaliers' },
  { enonce: 'Où les hommes de la Préhistoire peignaient-ils des animaux ?', illustration: '🦬',
    options: ['Sur les parois des grottes', 'Sur des vitraux', 'Dans des livres'],
    reponse: 'Sur les parois des grottes',
    explication: 'On peut en admirer à Lascaux, en Dordogne.' },
  { enonce: 'Quel peuple Vercingétorix a-t-il conduit au combat ?', illustration: '⚔️',
    options: ['Les Gaulois', 'Les Romains', 'Les Égyptiens'], reponse: 'Les Gaulois' },
  { enonce: 'Quel roi a fait de Versailles un immense château ?', illustration: '👑',
    options: ['Louis XIV', 'Clovis', 'Charlemagne'], reponse: 'Louis XIV',
    explication: 'On le surnommait « le Roi-Soleil ».' },
  { enonce: 'Quel peuple a bâti la grande pyramide de Gizeh ?', illustration: '🐪',
    options: ['Les Égyptiens', 'Les Romains', 'Les Vikings'], reponse: 'Les Égyptiens' },
  { enonce: 'Comment appelait-on le roi de l’Égypte ancienne ?', illustration: '🏺',
    options: ['Le pharaon', 'Le tsar', 'Le druide'], reponse: 'Le pharaon' },
  { enonce: 'Qui combattait dans les arènes romaines ?', illustration: '🏟️',
    options: ['Les gladiateurs', 'Les mousquetaires', 'Les corsaires'], reponse: 'Les gladiateurs' },
  { enonce: 'D’où venaient les Vikings ?', illustration: '🛶',
    options: ['Du nord de l’Europe', 'D’Afrique', 'D’Amérique'], reponse: 'Du nord de l’Europe' },
  { enonce: 'Que portait un chevalier pour se protéger ?', illustration: '🛡️',
    options: ['Une armure', 'Une toge', 'Un kimono'], reponse: 'Une armure' },
  { enonce: 'Avec quelle pierre les hommes préhistoriques taillaient-ils leurs outils ?', illustration: '🪨',
    options: ['Le silex', 'Le diamant', 'L’ardoise'], reponse: 'Le silex' },
  { enonce: 'Sur quoi les anciens Égyptiens écrivaient-ils ?', illustration: '📜',
    options: ['Sur du papyrus', 'Sur du carton', 'Sur du tissu imprimé'], reponse: 'Sur du papyrus' },
  { enonce: 'Quel monument de Paris date de 1889 ?', illustration: '🗼',
    options: ['La tour Eiffel', 'Notre-Dame', 'Le Louvre'], reponse: 'La tour Eiffel' }
];

const PERSONNAGES = [
  { enonce: 'Quelle héroïne a délivré la ville d’Orléans ?', illustration: '⚔️',
    options: ['Jeanne d’Arc', 'Marie Curie', 'Marie-Antoinette'], reponse: 'Jeanne d’Arc' },
  { enonce: 'Qui a atteint l’Amérique en 1492 ?', illustration: '⛵',
    options: ['Christophe Colomb', 'Jules César', 'Louis XIV'], reponse: 'Christophe Colomb' },
  { enonce: 'Quel empereur a été vaincu à Waterloo ?', illustration: '🎖️',
    options: ['Napoléon Ier', 'Charlemagne', 'Jules César'], reponse: 'Napoléon Ier' },
  { enonce: 'Qui a vaincu Vercingétorix à Alésia ?', illustration: '🏛️',
    options: ['Jules César', 'Clovis', 'François Ier'], reponse: 'Jules César' },
  { enonce: 'Quel roi des Francs s’est fait baptiser à Reims ?', illustration: '⛪',
    options: ['Clovis', 'Henri IV', 'Louis XVI'], reponse: 'Clovis' },
  { enonce: 'Selon la légende, quel roi rendait la justice sous un chêne ?', illustration: '🌳',
    options: ['Saint Louis', 'Louis XVI', 'François Ier'], reponse: 'Saint Louis' },
  { enonce: 'Qui a peint la Joconde ?', illustration: '🖼️',
    options: ['Léonard de Vinci', 'Claude Monet', 'Pablo Picasso'], reponse: 'Léonard de Vinci' },
  { enonce: 'Quel savant a mis au point le vaccin contre la rage ?', illustration: '🔬',
    options: ['Louis Pasteur', 'Victor Hugo', 'Gustave Eiffel'], reponse: 'Louis Pasteur' },
  { enonce: 'Qui a marché le premier sur la Lune ?', illustration: '🌙',
    options: ['Neil Armstrong', 'Thomas Pesquet', 'Christophe Colomb'], reponse: 'Neil Armstrong',
    explication: 'C’était en juillet 1969.' },
  { enonce: 'Qui a mis au point l’imprimerie en Europe ?', illustration: '📖',
    options: ['Gutenberg', 'Molière', 'Louis Pasteur'], reponse: 'Gutenberg' },
  { enonce: 'Quelle prison le peuple de Paris a-t-il prise le 14 juillet 1789 ?', illustration: '🔥',
    options: ['La Bastille', 'Le Louvre', 'Notre-Dame'], reponse: 'La Bastille' },
  { forme: 'ordre', enonce: 'Range ces personnages, du plus ancien au plus récent.', illustration: '⏳',
    etapes: ['Vercingétorix', 'Charlemagne', 'Jeanne d’Arc', 'Louis XIV', 'Napoléon Ier'] }
];

const DATES = [
  { enonce: 'En quelle année la Révolution française a-t-elle commencé ?', illustration: '📜',
    options: ['1789', '1515', '1914'], reponse: '1789' },
  { enonce: 'En quelle année Charlemagne a-t-il été couronné empereur ?', illustration: '👑',
    options: ['En 800', 'En 1515', 'En 1789'], reponse: 'En 800' },
  { enonce: 'Quel roi a remporté la bataille de Marignan, en 1515 ?', illustration: '⚔️',
    options: ['François Ier', 'Louis XIV', 'Clovis'], reponse: 'François Ier' },
  { enonce: 'En quelle année la Première Guerre mondiale a-t-elle commencé ?', illustration: '🕊️',
    options: ['1914', '1870', '1939'], reponse: '1914' },
  { enonce: 'En quelle année la Seconde Guerre mondiale a-t-elle pris fin ?', illustration: '🕊️',
    options: ['1945', '1918', '1958'], reponse: '1945' },
  { enonce: 'Qui a lancé l’appel du 18 juin 1940 ?', illustration: '📻',
    options: ['Le général de Gaulle', 'Napoléon Ier', 'Jules Ferry'], reponse: 'Le général de Gaulle' },
  { enonce: 'Où les Alliés ont-ils débarqué le 6 juin 1944 ?', illustration: '🌊',
    options: ['En Normandie', 'En Alsace', 'En Savoie'], reponse: 'En Normandie' },
  { enonce: 'Quel ministre a rendu l’école gratuite et obligatoire ?', illustration: '🏫',
    options: ['Jules Ferry', 'Jules Verne', 'Jules César'], reponse: 'Jules Ferry' },
  { enonce: 'En quelle année les Françaises ont-elles obtenu le droit de vote ?', illustration: '🗳️',
    options: ['1944', '1789', '1981'], reponse: '1944' },
  { enonce: 'Quelle savante a reçu deux prix Nobel ?', illustration: '🧪',
    options: ['Marie Curie', 'Jeanne d’Arc', 'George Sand'], reponse: 'Marie Curie' },
  { enonce: 'Quelle invention marque la fin de la Préhistoire ?', illustration: '✍️',
    options: ['L’écriture', 'La roue', 'L’imprimerie'], reponse: 'L’écriture' },
  { enonce: 'Quel roi a signé l’édit de Nantes ?', illustration: '📜',
    options: ['Henri IV', 'Louis XVI', 'Clovis'], reponse: 'Henri IV',
    explication: 'En 1598, ce texte a permis aux protestants de pratiquer leur religion.' },
  { forme: 'ordre', enonce: 'Range ces grandes périodes, de la plus ancienne à la plus récente.', illustration: '⏳',
    etapes: ['La Préhistoire', 'L’Antiquité', 'Le Moyen Âge', 'Les Temps modernes', 'L’époque contemporaine'] },
  { forme: 'ordre', enonce: 'Range ces inventions, de la plus ancienne à la plus récente.', illustration: '💡',
    etapes: ['La maîtrise du feu', 'La roue', 'L’imprimerie', 'Le train à vapeur', 'La fusée spatiale'] }
];

export const PALIERS = [
  { nom: 'les premiers repères', questions: PREMIERS },
  { nom: 'les grands personnages', questions: PERSONNAGES },
  { nom: 'les dates et la chronologie', questions: DATES }
];

export const { meta, generer, monter, apercu } = creerActivite({
  id: 'culture',
  nom: 'Repères d’histoire',
  ages: [7, 12],
  domaine: 'decouverte',
  duree: 80,
  consigne: 'Remontons le temps ! Lis la question, puis choisis ta réponse.',
  paliers: PALIERS
});
