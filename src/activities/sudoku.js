/* =========================================================================
   Sudoku des formes — 4 × 4, avec des symboles au lieu de chiffres.

   Ni lecture, ni calcul : uniquement de la déduction. Chaque symbole
   apparaît une fois par ligne, une fois par colonne, une fois par carré de
   quatre. C'est jouable dès cinq ans.

   La grille est fabriquée à partir d'une grille valide que l'on brasse —
   permutation des symboles, échange de lignes à l'intérieur d'une bande,
   échange de colonnes, transposition. Toutes ces opérations conservent la
   validité, donc la grille produite est toujours correcte, et la solution
   toujours connue.

   Autocorrection immédiate : un symbole mal placé ne s'installe pas. Le
   laisser se poser pour ne le signaler qu'à la fin ferait reconstruire tout
   un raisonnement faux.
   ========================================================================= */

import { el } from '../ui/dom.js';
import * as audio from '../core/audio.js';
import * as anim from '../core/anim.js';
import * as retour from '../ui/retour.js';
import { creerMinuterie } from './minuterie.js';

export const meta = {
  id: 'sudoku',
  nom: 'Le sudoku des formes',
  type: 'logique',
  categorie: 'effort',
  domaine: "logique",
  ages: [5, 12],
  duree: 95,
  consigne: 'Chaque dessin apparaît une seule fois par ligne, par colonne et par carré.'
};

const SYMBOLES = ['🦊', '🌻', '⛵', '⭐'];

/** Nombre de cases à vider, par niveau. */
const TROUS = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export function apercu(niveau) {
  return `${TROUS[Math.min(10, Math.max(1, Math.round(niveau))) - 1]} cases à remplir`;
}

/** Grille 4 × 4 valide de base — toutes les autres en dérivent. */
const BASE = [
  [0, 1, 2, 3],
  [2, 3, 0, 1],
  [1, 0, 3, 2],
  [3, 2, 1, 0]
];

function brasser() {
  let g = BASE.map((l) => [...l]);

  // Permutation des symboles.
  const perm = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
  g = g.map((l) => l.map((v) => perm[v]));

  // Échange de deux lignes à l'intérieur d'une même bande, puis de colonnes.
  for (const bande of [0, 2]) {
    if (Math.random() < 0.5) { const t = g[bande]; g[bande] = g[bande + 1]; g[bande + 1] = t; }
  }
  for (const pile of [0, 2]) {
    if (Math.random() < 0.5) for (const l of g) { const t = l[pile]; l[pile] = l[pile + 1]; l[pile + 1] = t; }
  }

  // Échange des deux bandes, puis des deux piles.
  if (Math.random() < 0.5) g = [g[2], g[3], g[0], g[1]];
  if (Math.random() < 0.5) g = g.map((l) => [l[2], l[3], l[0], l[1]]);

  // Transposition : lignes et colonnes jouent le même rôle.
  if (Math.random() < 0.5) g = g[0].map((_, c) => g.map((l) => l[c]));

  return g;
}

/** Nombre de solutions d'une grille, arrêté à deux : au-delà, peu importe. */
export function compterSolutions(grille) {
  const g = grille.map((l) => [...l]);
  let total = 0;

  const possible = (l, c, v) => {
    for (let i = 0; i < 4; i++) if (g[l][i] === v || g[i][c] === v) return false;
    const bl = l - (l % 2), bc = c - (c % 2);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) if (g[bl + i][bc + j] === v) return false;
    return true;
  };

  (function chercher(k) {
    if (total > 1) return;
    if (k === 16) { total++; return; }
    const l = k >> 2, c = k & 3;
    if (g[l][c] !== null) { chercher(k + 1); return; }
    for (let v = 0; v < 4; v++) {
      if (!possible(l, c, v)) continue;
      g[l][c] = v;
      chercher(k + 1);
      g[l][c] = null;
    }
  })(0);
  return total;
}

/*
   Une grille n'est proposée que si elle n'a QU'UNE solution.

   Les cases étaient vidées au hasard : au niveau 10, presque toutes les
   grilles admettaient plusieurs solutions et le jeu n'en acceptait qu'une. Un
   enfant qui raisonnait juste se voyait refuser une réponse valable.
*/
export function generer(niveau) {
  const n = Math.min(10, Math.max(1, Math.round(niveau)));
  const vises = TROUS[n - 1];
  let meilleure = null;

  for (let essai = 0; essai < 60; essai++) {
    const solution = brasser();
    const grille = solution.map((l) => [...l]);
    let vides = 0;

    const positions = Array.from({ length: 16 }, (_, k) => k).sort(() => Math.random() - 0.5);
    for (const k of positions) {
      if (vides === vises) break;
      const l = k >> 2, c = k & 3;
      const garde = grille[l][c];
      grille[l][c] = null;
      if (compterSolutions(grille) === 1) vides++;
      else grille[l][c] = garde;
    }

    if (!meilleure || vides > meilleure.vides) meilleure = { solution, grille, vides };
    if (vides === vises) break;
  }
  return { niveau: n, solution: meilleure.solution, grille: meilleure.grille };
}

export function monter(conteneur, exercice, ctx) {
  const niveauCourant = ctx.niveau || (() => exercice.niveau);

  let courant = exercice;
  let reussites = 0;
  let erreurs = 0;
  let restantes = 0;
  let fini = false;
  let selection = null;
  let cases = [];

  const minuteurs = new Set();
  const attendre = (fn, ms) => {
    const id = setTimeout(() => { minuteurs.delete(id); fn(); }, ms);
    minuteurs.add(id);
    return id;
  };

  /*
     La grille est bâtie en QUATRE BLOCS de quatre cases, séparés par un vrai
     espace, et non en seize cases teintées en damier. Deux nuances d'une même
     couleur ne se distinguent pas assez : on ne voyait pas où commençait un
     carré, ce qui rend la règle du sudoku illisible.
  */
  const grilleEl = el('div', {
    style: {
      display: 'grid', gridTemplateColumns: 'repeat(2, auto)',
      gap: '10px', margin: '0 auto', padding: '10px', borderRadius: '14px',
      background: 'color-mix(in srgb, var(--u-texte) 26%, transparent)'
    }
  });

  const palette = el('div', {
    style: {
      display: 'flex', gap: 'clamp(10px, 2vw, 20px)', justifyContent: 'center',
      flexWrap: 'wrap'
    }
  });

  conteneur.append(el('div', {
    style: {
      flex: '1', minHeight: '0', display: 'flex', flexDirection: 'column',
      justifyContent: 'center', alignItems: 'center',
      gap: 'clamp(14px, 3.5vh, 34px)', position: 'relative'
    }
  }, grilleEl, palette));

  function installer() {
    const dispo = Math.min(
      (conteneur.clientHeight || 400) * 0.5,
      (conteneur.clientWidth || 600) * 0.6
    );
    const cote = Math.max(42, Math.min(Math.floor(dispo / 4) - 6, 96));

    grilleEl.replaceChildren();
    cases = [];
    restantes = 0;
    selection = null;

    // Un conteneur par bloc de quatre cases, pour que l'espace entre blocs
    // soit plus large que l'espace entre cases d'un même bloc.
    const blocs = [];
    for (let b = 0; b < 4; b++) {
      const bloc = el('div', {
        style: {
          display: 'grid', gridTemplateColumns: 'repeat(2, auto)', gap: '3px',
          padding: '3px', borderRadius: '9px',
          background: 'color-mix(in srgb, var(--u-fond) 70%, transparent)'
        }
      });
      blocs.push(bloc);
      grilleEl.appendChild(bloc);
    }

    for (let l = 0; l < 4; l++) {
      for (let c = 0; c < 4; c++) {
        const valeur = courant.grille[l][c];
        const vide = valeur === null;
        if (vide) restantes++;

        // Une case donnée n'est pas un bouton désactivé : le navigateur l'aurait
        // affichée à 30 % d'opacité, donc presque invisible.
        const cellule = el(vide ? 'button' : 'div', {
          ...(vide ? { type: 'button', 'aria-label': 'case vide' } : {}),
          style: {
            width: `${cote}px`, height: `${cote}px`,
            display: 'grid', placeItems: 'center', padding: '0',
            fontSize: `${Math.round(cote * 0.62)}px`, lineHeight: '1',
            color: 'var(--u-texte)', border: 'none', cursor: vide ? 'pointer' : 'default',
            // Une case vide se voit : c'est là qu'on doit poser quelque chose.
            background: vide
              ? 'color-mix(in srgb, var(--u-carte) 95%, transparent)'
              : 'color-mix(in srgb, var(--u-texte) 14%, var(--u-carte))',
            borderRadius: '6px', transition: 'outline-color .15s ease',
            outline: '3px solid transparent', outlineOffset: '-3px'
          }
        }, vide ? '' : SYMBOLES[valeur]);

        const infos = { element: cellule, ligne: l, colonne: c, vide };
        if (vide) cellule.addEventListener('pointerdown', () => selectionner(infos));
        cases.push(infos);
        blocs[Math.floor(l / 2) * 2 + Math.floor(c / 2)].appendChild(cellule);
      }
    }

    palette.replaceChildren(...SYMBOLES.map((s, i) => {
      const b = el('button', {
        class: 'carte', type: 'button',
        style: {
          padding: '10px', minWidth: `${Math.round(cote * 0.95)}px`,
          minHeight: `${Math.round(cote * 0.95)}px`,
          display: 'grid', placeItems: 'center', cursor: 'pointer',
          fontSize: `${Math.round(cote * 0.52)}px`, lineHeight: '1'
        }
      }, s);
      b.addEventListener('pointerdown', () => poser(i, b));
      return b;
    }));

    anim.cascade([...grilleEl.children, ...palette.children], { decalage: 22, depart: 0 });
  }

  function selectionner(infos) {
    if (fini || !infos.vide) return;
    for (const c of cases) c.element.style.outlineColor = 'transparent';
    selection = infos;
    infos.element.style.outlineColor = 'var(--u-secondaire)';
    audio.son('tap');
  }

  function poser(valeur, bouton) {
    if (fini) return;
    if (!selection) { retour.echec(conteneur, 'Touche d’abord une case vide.', { pause: 0 }); return; }

    if (courant.solution[selection.ligne][selection.colonne] !== valeur) {
      erreurs++;
      audio.son('presque');
      anim.nonNon(bouton);
      anim.nonNon(selection.element);
      expliquerRefus(valeur);
      return;
    }

    selection.element.textContent = SYMBOLES[valeur];
    selection.element.style.outlineColor = 'transparent';
    selection.element.style.color = 'var(--u-vert-ok)';
    selection.vide = false;
    courant.grille[selection.ligne][selection.colonne] = valeur;
    selection = null;

    reussites++;
    restantes--;
    audio.son('juste');

    if (restantes === 0) grilleFinie();
  }

  /** Un refus s'explique : on montre le dessin qui se trouve déjà là. */
  function expliquerRefus(valeur) {
    const { ligne, colonne } = selection;
    const memeCarre = (c) => (c.ligne >> 1) === (ligne >> 1) && (c.colonne >> 1) === (colonne >> 1);
    const deja = (test) => cases.find((c) =>
      courant.grille[c.ligne][c.colonne] === valeur && test(c));

    const surLigne = deja((c) => c.ligne === ligne);
    const surColonne = !surLigne && deja((c) => c.colonne === colonne);
    const dansCarre = !surLigne && !surColonne && deja(memeCarre);
    const temoin = surLigne || surColonne || dansCarre;
    if (temoin) anim.recompense(temoin.element);

    retour.echec(conteneur,
      surLigne ? 'Il est déjà sur cette ligne.'
        : surColonne ? 'Il est déjà dans cette colonne.'
          : dansCarre ? 'Il est déjà dans ce carré.'
            : 'Un autre dessin est attendu ici.');
  }

  function grilleFinie() {
    retour.reussite(conteneur, 'La grille est complète !');
    audio.son('recompense');
    attendre(() => {
      if (fini) return;
      // Point de rupture : grille terminée.
      if (minuterie.doitFinir()) { terminer(); return; }
      courant = generer(niveauCourant());
      installer();
    }, retour.DUREE_REUSSITE);
  }

  const minuterie = creerMinuterie({
    duree: ctx.duree ?? meta.duree * 1000,
    terminer: () => terminer()
  });

  function terminer() {
    if (fini) return;
    fini = true;
    minuterie.arreter();
    for (const id of minuteurs) clearTimeout(id);
    minuteurs.clear();
    ctx.surFin({ reussites, erreurs });
  }

  installer();

  return function demonter() {
    fini = true;
    minuterie.arreter();
    for (const id of minuteurs) clearTimeout(id);
    minuteurs.clear();
  };
}
