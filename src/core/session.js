/* =========================================================================
   Moteur de séance.

   Il compose l'enchaînement des activités à partir du catalogue, du temps
   restant et de l'âge de l'enfant. Deux règles tiennent tout le reste :

   1. On ménage des détentes entre les efforts. Une séance n'est pas un examen.
   2. **On ne coupe jamais au milieu d'une activité.** Le temps imparti n'est
      consulté qu'entre deux activités : quand il est écoulé, l'activité en
      cours va à son terme, puis la séance s'achève. C'est pour cela que la
      vérification vit ici et nulle part ailleurs.
   ========================================================================= */

import * as store from './store.js';
import { pourAge } from '../activities/index.js';

/** Durée d'une activité en mode test : juste assez pour la juger. */
const DUREE_TEST = 22_000;

/** Durée visée d'une activité, et temps du carton de consigne. */
const DUREE_CIBLE = 75_000;
const ANNONCE = 2_200;

/**
 * @param {Map<string, number>} [vues]  id d'activité → date de la dernière partie
 */
export function creerSeance({
  profil, niveaux, dureeMinutes, mode = 'normal', domaine = 'melange', vues = new Map()
}) {
  const test = mode === 'test';
  const dureeMs = dureeMinutes * 60_000;
  const debut = Date.now();
  const resultats = [];
  let derniere = null;
  let indexTest = 0;

  /*
     La séance se compte en ACTIVITÉS, pas en minutes.

     Un enfant ne sait pas ce que vaut une minute ; il sait compter « encore
     trois jeux ». On découpe donc le temps demandé en un nombre entier
     d'activités, et c'est ce nombre que le sablier affiche — une case par
     activité. Chaque case vaut le temps d'une activité, pas une minute.
  */
  const nombreActivites = Math.max(3, Math.round(dureeMs / (DUREE_CIBLE + ANNONCE)));
  const budgetActivite = Math.max(35_000, Math.round(dureeMs / nombreActivites) - ANNONCE);
  let indice = -1;
  let depuisDetente = 0;            // activités d'effort depuis la dernière détente
  const joues = new Map();          // id → nombre de fois dans CETTE séance

  const ecoule = () => Date.now() - debut;
  const restant = () => Math.max(0, dureeMs - ecoule());

  /**
   * Activité suivante, ou null quand la séance est terminée.
   *
   * On s'arrête sur un COMPTE d'activités, plus sur l'horloge. Le temps
   * demandé a déjà servi à fixer ce compte ; le consulter à nouveau ici
   * rouvrirait la porte aux fins de séance arbitraires au milieu de rien.
   */
  function prochaine() {
    // Mode test : on parcourt le catalogue dans l'ordre, une fois chacune.
    // Le but n'est pas de jouer une séance mais de voir défiler les activités.
    if (test) {
      const jouables = pourAge(profil.age, domaine);
      const meta = jouables[indexTest++] || null;
      if (meta) { indice++; derniere = meta; }
      return meta;
    }

    if (indice + 1 >= nombreActivites) return null;

    const jouables = pourAge(profil.age, domaine);
    if (!jouables.length) return null;

    const meta = choisir(jouables);

    joues.set(meta.id, (joues.get(meta.id) || 0) + 1);
    depuisDetente = meta.categorie === 'detente' ? 0 : depuisDetente + 1;
    indice++;
    derniere = meta;
    return meta;
  }

  /**
   * Choix de l'activité suivante.
   *
   * L'alternance était stricte : une détente après chaque effort. Or, à huit
   * ans, il n'existe que trois jeux de détente pour une quinzaine d'autres : la
   * moitié de chaque séance se passait sur les trois mêmes. Le rythme suit
   * désormais la composition du catalogue, d'une détente sur deux à une sur
   * quatre, et rien ne revient tant qu'il reste du nouveau à proposer.
   */
  function choisir(jouables) {
    const detentes = jouables.filter((m) => m.categorie === 'detente');
    const efforts = jouables.filter((m) => m.categorie !== 'detente');

    let liste = jouables;
    if (detentes.length && efforts.length) {
      const rythme = Math.min(3, Math.max(1, Math.round(efforts.length / detentes.length)));
      liste = depuisDetente >= rythme ? detentes : efforts;
    }

    // Les moins jouées de la séance, et jamais deux fois de suite la même.
    const autres = liste.filter((m) => m.id !== derniere?.id);
    if (autres.length) liste = autres;
    else if (jouables.length > 1) liste = jouables.filter((m) => m.id !== derniere?.id);
    const fois = (m) => joues.get(m.id) || 0;
    const minimum = Math.min(...liste.map(fois));
    liste = liste.filter((m) => fois(m) === minimum);

    // On change de famille quand c'est possible : pas deux dictées d'affilée.
    const ailleurs = liste.filter((m) => m.domaine !== derniere?.domaine);
    if (ailleurs.length) liste = ailleurs;

    // Parmi celles qui restent, on favorise les plus délaissées.
    const parAnciennete = [...liste].sort((a, b) => (vues.get(a.id) || 0) - (vues.get(b.id) || 0));
    const poids = parAnciennete.map((_, i) => parAnciennete.length - i);
    let tirage = Math.random() * poids.reduce((s, x) => s + x, 0);
    return parAnciennete.find((_, i) => (tirage -= poids[i]) < 0) || parAnciennete[0];
  }

  /** Niveau de CE jeu. Tant qu'il n'a pas été réglé, celui de sa famille. */
  function niveauDe(meta) {
    return niveaux?.[store.cleJeu(meta.id)] ?? niveaux?.[meta.type] ?? 5;
  }

  /**
   * Budget d'une activité, en millisecondes. Identique pour toutes : c'est ce
   * qui permet à une case du sablier de valoir exactement une activité.
   *
   * Ce budget est une échéance douce, pas un couperet — voir
   * activities/minuterie.js : l'activité s'arrête au point de rupture suivant.
   */
  function dureeActivite() {
    return test ? DUREE_TEST : budgetActivite;
  }

  /**
   * Change un niveau pendant la séance (roue de réglage).
   * La valeur est écrite en base tout de suite : si l'app est fermée juste
   * après, le réglage est conservé pour la prochaine fois.
   */
  async function definirNiveau(meta, valeur) {
    const v = Math.min(10, Math.max(1, Math.round(valeur)));
    const cle = store.cleJeu(meta.id);
    if (niveaux) niveaux[cle] = v;
    await store.definirNiveau(profil.id, cle, v).catch(() => {});
    return v;
  }

  function enregistrer(meta, { reussites = 0, erreurs = 0, temps = 0, tempsMoyen = null }) {
    resultats.push({
      id: meta.id,
      nom: meta.nom,
      type: meta.type,
      niveau: niveauDe(meta),
      reussites, erreurs, temps,
      ...(tempsMoyen != null ? { tempsMoyen } : {})
    });
  }

  /** Matière première de l'écran de fin. Jamais présenté comme une note. */
  function bilan() {
    const reussites = resultats.reduce((s, r) => s + r.reussites, 0);
    const erreurs = resultats.reduce((s, r) => s + r.erreurs, 0);
    return {
      profil,
      duree_prevue: dureeMinutes,
      duree_reelle: Math.round(ecoule() / 1000),
      activites: resultats,
      reussites,
      erreurs,
      nombre: resultats.length
    };
  }

  async function sauvegarder() {
    const b = bilan();
    // Une séance de test ne doit pas polluer le suivi de l'enfant.
    if (test) return b;
    try {
      await store.enregistrerSession({
        profil_id: profil.id,
        duree_prevue: b.duree_prevue,
        duree_reelle: b.duree_reelle,
        activites: b.activites
      });
    } catch (e) {
      // Une séance non enregistrée ne doit jamais gâcher la fin de séance.
      console.warn('Séance non enregistrée.', e);
    }
    return b;
  }

  return {
    profil, dureeMs, dureeMinutes, nombreActivites, test,
    indice: () => Math.max(0, indice),
    ecoule, restant, prochaine, dureeActivite,
    niveauDe, definirNiveau,
    enregistrer, bilan, sauvegarder
  };
}

/** Charge tous les niveaux d'un enfant : par famille, et par jeu réglé. */
export async function niveauxDe(profilId) {
  const d = (await store.difficultes(profilId)) || {};
  const n = { ...d };
  for (const t of store.TYPES_ACTIVITE) n[t] = d[t] ?? 5;
  return n;
}

/** Date de la dernière partie de chaque activité, d'après les séances passées. */
export async function dernieresVues(profilId) {
  const vues = new Map();
  for (const s of await store.sessionsDe(profilId).catch(() => [])) {
    const t = Date.parse(s.date) || 0;
    for (const a of s.activites || []) vues.set(a.id, Math.max(vues.get(a.id) || 0, t));
  }
  return vues;
}
