/* =========================================================================
   La conjugaison.

   Le piège travaillé en priorité : les terminaisons qui ne s'entendent
   pas. « il mangeait » et « ils mangeaient » se prononcent pareil ; seul le
   sujet permet de choisir.
   ========================================================================= */

import { creerExercice, selonNiveau } from './francais.js';

/* ---- 1. Présent d'être et avoir ---------------------------------------- */

const PRESENT_BASE = [
  { phrase: 'Nous ___ en Bretagne pour les vacances.',
    options: ['sommes', 'somme', 'sont'], reponse: 'sommes',
    regle: 'Avec « nous », être fait SOMMES.' },
  { phrase: 'Ils ___ dans le jardin.',
    options: ['sont', 'son', 'est'], reponse: 'sont',
    regle: 'Avec « ils », être fait SONT.' },
  { phrase: 'J’___ un grand frère.',
    options: ['ai', 'ais', 'est'], reponse: 'ai',
    regle: 'Avec « je », avoir fait AI.' },
  { phrase: 'Vous ___ du courage.',
    options: ['avez', 'avais', 'avait'], reponse: 'avez',
    regle: 'Avec « vous », le verbe se termine par -EZ.' }
];

/* ---- 2. Présent du premier groupe -------------------------------------- */

const PRESENT_ER = [
  { phrase: 'Je ___ la forêt avec mes cousins.',
    options: ['explore', 'explores', 'explorent'], reponse: 'explore',
    regle: 'Avec « je », les verbes en -ER se terminent par E.' },
  { phrase: 'Tu ___ au bord de la mer.',
    options: ['pêche', 'pêches', 'pêchent'], reponse: 'pêches',
    regle: 'Avec « tu », le verbe se termine presque toujours par S.' },
  { phrase: 'Les enfants ___ dans le sable.',
    options: ['joue', 'jouent', 'jouons'], reponse: 'jouent',
    regle: 'Avec « ils » ou « elles », les verbes en -ER prennent -ENT, qu’on n’entend pas.' },
  { phrase: 'Nous ___ la maison avant l’orage.',
    options: ['rentrons', 'rentront', 'rentrez'], reponse: 'rentrons',
    regle: 'Avec « nous », terminaison -ONS.' }
];

/* ---- 3. L'imparfait ----------------------------------------------------- */

const IMPARFAIT = [
  { phrase: 'Le tonnerre ___ au loin.',
    options: ['grondait', 'grondais', 'grondaient'], reponse: 'grondait',
    regle: 'Le tonnerre = il, une seule chose : terminaison -AIT.' },
  { phrase: 'Les éclairs ___ le ciel.',
    options: ['déchirait', 'déchiraient', 'déchirais'], reponse: 'déchiraient',
    regle: 'Les éclairs = ils, plusieurs : terminaison -AIENT. Elle ne s’entend pas.' },
  { phrase: 'Les petits enfants ___ de peur.',
    options: ['frissonnait', 'frissonnaient', 'frissonnais'], reponse: 'frissonnaient',
    regle: 'Plusieurs enfants = ils : -AIENT.' },
  { phrase: 'Chaque matin, nous ___ explorer la forêt.',
    options: ['partions', 'partiont', 'partaient'], reponse: 'partions',
    regle: 'À l’imparfait avec « nous » : -IONS.' },
  { phrase: 'J’___ au bord de l’eau.',
    options: ['étais', 'était', 'étaient'], reponse: 'étais',
    regle: 'Avec « je », l’imparfait se termine par -AIS.' }
];

/* ---- 4. Futur et passé composé ----------------------------------------- */

const FUTUR_PASSE = [
  { phrase: 'Demain, nous ___ à la plage.',
    options: ['irons', 'iront', 'irions'], reponse: 'irons',
    regle: 'Au futur avec « nous » : -ONS. Avec « ils » : -ONT.' },
  { phrase: 'Demain, les cousins ___ de bonne heure.',
    options: ['partirons', 'partiront', 'partiraient'], reponse: 'partiront',
    regle: 'Au futur avec « ils » : -RONT. Avec « nous » : -RONS.' },
  { phrase: 'Le ciel est ___ tout gris.',
    options: ['devenu', 'devenue', 'devenus'], reponse: 'devenu',
    regle: 'Le ciel est masculin singulier : le participe ne prend rien.' },
  { phrase: 'Elles sont ___ avant l’orage.',
    options: ['rentré', 'rentrées', 'rentrés'], reponse: 'rentrées',
    regle: 'Avec l’auxiliaire ÊTRE, le participe s’accorde : elles → -ÉES.' },
  { phrase: 'Nous avons ___ des crevettes.',
    options: ['pêché', 'pêchés', 'pêchées'], reponse: 'pêché',
    regle: 'Avec l’auxiliaire AVOIR, le participe ne s’accorde pas avec le sujet.' }
];

const PALIERS = [PRESENT_BASE, PRESENT_ER, IMPARFAIT, FUTUR_PASSE];

const activite = creerExercice({
  id: 'conjugaison',
  nom: 'La conjugaison',
  ages: [7, 12],
  duree: 95,
  consigne: 'Choisis le verbe qui va avec le sujet.',
  banque: (niveau) => selonNiveau(PALIERS, niveau),
  resume: (n) => (n <= 3 ? 'être et avoir'
    : n <= 6 ? 'le présent' : n <= 9 ? 'l’imparfait' : 'futur et passé composé')
});

export const { meta, generer, monter, apercu } = activite;
