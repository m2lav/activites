/* =========================================================================
   Le vocabulaire.

   Contraires, synonymes, sens précis, puis familles de mots : un mot de la
   même famille fait souvent entendre la lettre muette (gros, grosse).
   ========================================================================= */

import { creerExercice, selonNiveau } from './francais.js';

/* ---- 1. Les contraires -------------------------------------------------- */

const CONTRAIRES = [
  { phrase: 'Le contraire de « grand », c’est ___.',
    options: ['petit', 'gros', 'long'], reponse: 'petit',
    regle: 'Un contraire dit exactement l’inverse, pas seulement autre chose.' },
  { phrase: 'Le contraire de « chaud », c’est ___.',
    options: ['froid', 'tiède', 'doux'], reponse: 'froid',
    regle: 'Tiède est entre les deux : ce n’est pas le contraire.' },
  { phrase: 'Le contraire de « monter », c’est ___.',
    options: ['descendre', 'tomber', 'sauter'], reponse: 'descendre',
    regle: 'Tomber, c’est subir ; descendre, c’est l’inverse de monter.' },
  { phrase: 'Le contraire de « jour », c’est ___.',
    options: ['nuit', 'soir', 'matin'], reponse: 'nuit',
    regle: 'Le soir et le matin font partie de la journée.' }
];

/* ---- 2. Les synonymes --------------------------------------------------- */

const SYNONYMES = [
  { phrase: 'Un mot qui veut dire la même chose que « immense », c’est ___.',
    options: ['énorme', 'joli', 'lourd'], reponse: 'énorme',
    regle: 'Immense et énorme parlent tous les deux de la taille.' },
  { phrase: 'Un mot qui veut dire la même chose que « rapide », c’est ___.',
    options: ['vif', 'fort', 'haut'], reponse: 'vif',
    regle: 'Vif parle de la vitesse, fort de la puissance.' },
  { phrase: 'Un mot qui veut dire la même chose que « content », c’est ___.',
    options: ['heureux', 'calme', 'gentil'], reponse: 'heureux',
    regle: 'Calme et gentil disent autre chose que la joie.' },
  { phrase: 'Un mot qui veut dire la même chose que « effrayé », c’est ___.',
    options: ['apeuré', 'fatigué', 'étonné'], reponse: 'apeuré',
    regle: 'Apeuré vient de peur, comme effrayé vient d’effroi.' }
];

/* ---- 3. Le sens précis -------------------------------------------------- */

const SENS = [
  { phrase: 'Les nuages qui annoncent l’orage sont ___.',
    options: ['menaçants', 'joyeux', 'légers'], reponse: 'menaçants',
    regle: 'Menaçant veut dire qui annonce un danger.' },
  { phrase: 'Un bois très épais, où l’on voit à peine, est ___.',
    options: ['touffu', 'clair', 'sec'], reponse: 'touffu',
    regle: 'Touffu vient de touffe : beaucoup de feuilles serrées.' },
  { phrase: 'Se mettre à l’abri, c’est se mettre ___.',
    options: ['au sec', 'au large', 'au loin'], reponse: 'au sec',
    regle: 'Un abri protège, notamment de la pluie.' },
  { phrase: 'Quand on tremble de froid ou de peur, on ___.',
    options: ['frissonne', 'grogne', 'glisse'], reponse: 'frissonne',
    regle: 'Frissonner, c’est trembler un petit peu.' }
];

/* ---- 4. Les familles de mots : l'orthographe par la famille ------------- */

const FAMILLES = [
  { phrase: 'Dans la famille de « dent », il y a ___.',
    options: ['dentiste', 'dentelle', 'dedans'], reponse: 'dentiste',
    regle: 'Un mot de la même famille parle de la même chose : le dentiste soigne les dents.' },
  { phrase: 'Le S muet de « gros » s’entend dans ___.',
    options: ['grosse', 'grotte', 'gras'], reponse: 'grosse',
    regle: 'Au féminin, la lettre muette s’entend : gros → grosse.' },
  { phrase: 'Le T muet de « bruit » s’entend dans ___.',
    options: ['bruitage', 'brûler', 'brume'], reponse: 'bruitage',
    regle: 'Cherche un mot de la même famille : la lettre muette y réapparaît.' },
  { phrase: 'Le T muet de « forêt » s’entend dans ___.',
    options: ['forestier', 'fort', 'format'], reponse: 'forestier',
    regle: 'Forêt, forestier : même famille, et le T s’entend dans le second.' },
  { phrase: 'Le D muet de « grand » s’entend dans ___.',
    options: ['grandir', 'grange', 'gronder'], reponse: 'grandir',
    regle: 'Grand, grande, grandir : même famille, et le D s’entend.' }
];

const PALIERS = [CONTRAIRES, SYNONYMES, SENS, FAMILLES];

const activite = creerExercice({
  id: 'vocabulaire',
  nom: 'Le vocabulaire',
  ages: [6, 12],
  duree: 90,
  consigne: 'Lis la phrase et choisis le mot qui convient.',
  banque: (niveau) => selonNiveau(PALIERS, niveau),
  resume: (n) => (n <= 3 ? 'les contraires'
    : n <= 6 ? 'les synonymes' : n <= 9 ? 'le sens des mots' : 'les familles de mots')
});

export const { meta, generer, monter, apercu } = activite;
