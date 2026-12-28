/* =========================================================================
   Registre des activités.

   Chaque activité expose le même contrat — c'est lui qui permet au moteur de
   séance de composer un enchaînement sans rien savoir du contenu :

     export const meta = {
       id,          // identifiant stable, sert de clé en base
       nom,         // libellé affiché
       type,        // axe de difficulté : calcul_mental, adresse, memoire…
       categorie,   // 'effort' | 'detente'  → pilote l'alternance
       ages,        // [min, max] inclus
       duree        // durée visée en secondes
     };

     export function generer(niveau)                  // 1-10 → un exercice
     export function monter(conteneur, exercice, ctx) // → fonction de démontage
     export function apercu(niveau)                   // facultatif : un exemple

   `ctx` contient :
     surFin({reussites, erreurs})  à appeler quand l'activité se termine
     niveau()                      le niveau courant, relu à chaque question —
                                   c'est ce qui permet à la roue de réglage de
                                   prendre effet sans quitter la séance
     profil                        l'enfant en cours

   Une activité qui enchaîne plusieurs questions ne les tire donc pas dans
   `generer` : elle les produit une par une avec `ctx.niveau()`.

   `apercu(niveau)` sert à la roue de réglage : elle montre à quoi ressemble
   un niveau avant de l'appliquer.

   Ajouter une activité = créer le module et l'ajouter à CATALOGUE.
   ========================================================================= */

import * as audio from '../core/audio.js';

import * as etoiles from './etoiles.js';
import * as labyrinthe from './labyrinthe.js';
import * as memoire from './memoire.js';
import * as suites from './suites.js';
import * as quantites from './quantites.js';
import * as calculMental from './calcul-mental.js';
import * as mariages from './mariages.js';
import * as problemes from './problemes.js';
import * as lecture from './lecture.js';
import * as tri from './tri.js';
import * as noeuds from './noeuds.js';
import * as culture from './culture.js';
import * as morse from './morse.js';
import * as tangram from './tangram.js';
import * as encastrement from './encastrement.js';
import * as matrices from './matrices.js';
import * as sudoku from './sudoku.js';
import * as balance from './balance.js';
import * as paniers from './paniers.js';
import * as codeSecret from './code-secret.js';
import * as dictee from './dictee.js';
import * as accords from './accords.js';
import * as conjugaison from './conjugaison.js';
import * as vocabulaire from './vocabulaire.js';

/** Les familles proposées au menu. L'ordre est celui du menu. */
export const DOMAINES = [
  { id: 'maths', nom: 'Les nombres', icone: '🔢' },
  { id: 'francais', nom: 'Les mots', icone: '🔤' },
  { id: 'logique', nom: 'Réfléchir', icone: '🧩' },
  { id: 'decouverte', nom: 'Découvrir', icone: '🔭' },
  { id: 'loisir', nom: 'Jouer', icone: '🎈' }
];

export const CATALOGUE = [
  calculMental, mariages, problemes, lecture, dictee, accords, conjugaison, vocabulaire,
  suites, memoire, quantites, tri, noeuds, culture, morse,
  matrices, sudoku, balance, paniers, codeSecret,
  labyrinthe, tangram, encastrement, etoiles
];

/**
 * Activités jouables par un enfant de cet âge, et d'un domaine donné.
 * Sans domaine, ou avec 'melange', tout le catalogue de son âge.
 */
export function pourAge(age, domaine) {
  return CATALOGUE
    .map((m) => m.meta)
    .filter((m) => age >= m.ages[0] && age <= m.ages[1])
    .filter((m) => !domaine || domaine === 'melange' || m.domaine === domaine)
    // Une activité qui exige le son disparaît quand le son est coupé :
    // l'application sert souvent en silence, et mieux vaut ne pas la
    // proposer que la proposer dénaturée.
    .filter((m) => !m.exigeSon || audio.estActif());
}

/** Domaines réellement disponibles pour cet enfant, dans l'ordre d'affichage. */
export function domainesPourAge(age) {
  const presents = new Set(pourAge(age).map((m) => m.domaine));
  return DOMAINES.filter((d) => presents.has(d.id));
}

export function module(id) {
  return CATALOGUE.find((m) => m.meta.id === id) || null;
}
