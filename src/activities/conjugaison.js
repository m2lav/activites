/* =========================================================================
   La conjugaison.

   Le piège travaillé en priorité : les terminaisons qui ne s'entendent
   pas. « il mangeait » et « ils mangeaient » se prononcent pareil ; seul le
   sujet permet de choisir.
   ========================================================================= */

import { creerExercice } from './francais.js';

const ETRE_AVOIR = [
  { phrase: 'Nous ___ en Bretagne pour les vacances.',
    options: ['sommes', 'somme', 'sont'], reponse: 'sommes',
    regle: 'C’est le verbe être. Avec « nous », le verbe se termine toujours par un S.' },
  { phrase: 'Ils ___ dans le jardin.',
    options: ['sont', 'son', 'sons'], reponse: 'sont',
    regle: 'C’est le verbe être : on peut le remplacer par « étaient ».' },
  { phrase: 'J’___ une grande sœur.',
    options: ['ai', 'ait', 'est'], reponse: 'ai',
    regle: 'C’est le verbe avoir. Avec « je », il s’écrit en deux lettres seulement.' },
  { phrase: 'Vous ___ du courage.',
    options: ['avez', 'avé', 'aver'], reponse: 'avez',
    regle: 'Avec « vous », presque tous les verbes se terminent par -EZ.' },
  { phrase: 'Tu ___ raison.',
    options: ['as', 'a', 'à'], reponse: 'as',
    regle: 'Avec « tu », le verbe se termine presque toujours par un S.' },
  { phrase: 'Tu ___ en avance.',
    options: ['es', 'est', 'et'], reponse: 'es',
    regle: 'Avec « tu », le verbe se termine presque toujours par un S.' },
  { phrase: 'Elle ___ les yeux bleus.',
    options: ['a', 'as', 'à'], reponse: 'a',
    regle: 'C’est le verbe avoir : on peut le remplacer par « avait ». Il ne prend pas d’accent.' },
  { phrase: 'Elles ___ très faim.',
    options: ['ont', 'on', 'onts'], reponse: 'ont',
    regle: 'C’est le verbe avoir : on peut le remplacer par « avaient ».' }
];

const PRESENT = [
  { phrase: 'J’___ la forêt avec mes cousins.',
    options: ['explore', 'explores', 'explorent'], reponse: 'explore',
    regle: 'Avec « je », les verbes en -ER se terminent par un E.' },
  { phrase: 'Tu ___ au bord de l’étang.',
    options: ['pêches', 'pêche', 'pêchent'], reponse: 'pêches',
    regle: 'Avec « tu », le verbe se termine presque toujours par un S.' },
  { phrase: 'Les enfants ___ dans le sable.',
    options: ['jouent', 'joue', 'joues'], reponse: 'jouent',
    regle: '« Les enfants » se remplace par « ils » : le verbe prend -ENT, que l’on n’entend pas.' },
  { phrase: 'Nous ___ avant l’orage.',
    options: ['rentrons', 'rentront', 'rentrez'], reponse: 'rentrons',
    regle: 'Avec « nous », le verbe se termine par -ONS.' },
  { phrase: 'Vous ___ très bien.',
    options: ['chantez', 'chanter', 'chanté'], reponse: 'chantez',
    regle: 'Avec « vous », presque tous les verbes se terminent par -EZ.' },
  { phrase: 'Le vent ___ dans les branches.',
    options: ['souffle', 'souffles', 'soufflent'], reponse: 'souffle',
    regle: '« Le vent » se remplace par « il » : les verbes en -ER se terminent alors par un E.' },
  { phrase: 'Au printemps, les hirondelles ___.',
    options: ['reviennent', 'revient', 'reviennes'], reponse: 'reviennent',
    regle: '« Les hirondelles » se remplace par « elles » : le verbe prend -ENT.' },
  { phrase: 'Le spectacle ___ à huit heures.',
    options: ['finit', 'finis', 'finie'], reponse: 'finit',
    regle: 'Avec « il » ou « elle », les verbes comme « grandir » se terminent par un T.' },
  { phrase: 'Je ___ mon manteau.',
    options: ['mets', 'met', 'mes'], reponse: 'mets',
    regle: 'C’est le verbe « mettre ». Avec « je » comme avec « tu », il se termine par un S.' }
];

const IMPARFAIT = [
  { phrase: 'Le tonnerre ___ au loin.',
    options: ['grondait', 'grondais', 'grondaient'], reponse: 'grondait',
    regle: '« Le tonnerre » se remplace par « il » : à l’imparfait, le verbe se termine par -AIT.' },
  { phrase: 'Des éclairs ___ le ciel.',
    options: ['déchiraient', 'déchirait', 'déchirais'], reponse: 'déchiraient',
    regle: '« Des éclairs » se remplace par « ils » : à l’imparfait, le verbe se termine par -AIENT.' },
  { phrase: 'Les voyageurs ___ de froid.',
    options: ['frissonnaient', 'frissonnait', 'frissonnais'], reponse: 'frissonnaient',
    regle: '« Les voyageurs » se remplace par « ils » : à l’imparfait, le verbe se termine par -AIENT.' },
  { phrase: 'Chaque matin, nous ___ à l’aventure.',
    options: ['partions', 'partiont', 'partillons'], reponse: 'partions',
    regle: 'À l’imparfait, avec « nous », le verbe se termine par -IONS.' },
  { phrase: 'J’___ au bord de l’eau.',
    options: ['étais', 'était', 'étaient'], reponse: 'étais',
    regle: 'À l’imparfait, avec « je », le verbe se termine par -AIS.' },
  { phrase: 'Tu ___ toujours la même chanson.',
    options: ['chantais', 'chantait', 'chantaient'], reponse: 'chantais',
    regle: 'À l’imparfait, avec « tu », le verbe se termine par -AIS.' },
  { phrase: 'Ma grand-mère ___ du pain le dimanche.',
    options: ['faisait', 'fesait', 'faisais'], reponse: 'faisait',
    regle: 'Le début s’écrit comme dans « nous faisons ». Avec « elle », la terminaison est -AIT.' },
  { phrase: 'Autrefois, vous ___ à la campagne.',
    options: ['habitiez', 'habitier', 'habitié'], reponse: 'habitiez',
    regle: 'À l’imparfait, avec « vous », le verbe se termine par -IEZ.' }
];

const FUTUR_PASSE = [
  { phrase: 'Demain, nous ___ à la plage.',
    options: ['irons', 'iront', 'iron'], reponse: 'irons',
    regle: 'Au futur, avec « nous », le verbe se termine par -RONS.' },
  { phrase: 'Demain, mes cousins ___ de bonne heure.',
    options: ['partiront', 'partirons', 'partiron'], reponse: 'partiront',
    regle: '« Mes cousins » se remplace par « ils » : au futur, le verbe se termine par -RONT.' },
  { phrase: 'Ce soir, je te ___ une histoire.',
    options: ['raconterai', 'raconteré', 'raconterez'], reponse: 'raconterai',
    regle: 'Au futur, avec « je », le verbe se termine par -RAI.' },
  { phrase: 'Samedi, tu ___ la mer.',
    options: ['verras', 'verra', 'veras'], reponse: 'verras',
    regle: 'Au futur, « voir » prend deux R. Et avec « tu », le verbe se termine par un S.' },
  { phrase: 'Le ciel est ___ tout gris.',
    options: ['devenu', 'devenue', 'devenut'], reponse: 'devenu',
    regle: 'Avec l’auxiliaire être, le participe passé s’accorde avec le sujet : « ciel » est masculin singulier.' },
  { phrase: 'Elles sont ___ avant l’orage.',
    options: ['rentrées', 'rentrés', 'rentré'], reponse: 'rentrées',
    regle: 'Avec l’auxiliaire être, le participe passé s’accorde avec le sujet : « elles » est féminin pluriel.' },
  { phrase: 'Nous avons ___ des crevettes.',
    options: ['pêché', 'pêchés', 'pêcher'], reponse: 'pêché',
    regle: 'Avec l’auxiliaire avoir, le participe passé ne s’accorde jamais avec le sujet.' },
  { phrase: 'Il a ___ la fenêtre.',
    options: ['fermé', 'fermer', 'fermée'], reponse: 'fermé',
    regle: 'Remplace le mot par « ouvert ». Si la phrase est juste, il faut le participe passé, et non l’infinitif.' },
  { phrase: 'Nous allons ___ la tente.',
    options: ['monter', 'monté', 'montez'], reponse: 'monter',
    regle: 'Remplace le mot par « vendre ». Si la phrase est juste, il faut l’infinitif, qui se termine par -ER.' }
];

export const PALIERS = [
  { nom: 'être et avoir', questions: ETRE_AVOIR },
  { nom: 'le présent', questions: PRESENT },
  { nom: 'l’imparfait', questions: IMPARFAIT },
  { nom: 'le futur et le passé composé', questions: FUTUR_PASSE }
];

export const { meta, generer, monter, apercu } = creerExercice({
  id: 'conjugaison',
  nom: 'La conjugaison',
  ages: [7, 12],
  duree: 95,
  consigne: 'Lis la phrase, puis choisis le verbe bien conjugué.',
  paliers: PALIERS
});
