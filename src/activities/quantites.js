/* =========================================================================
   Combien y en a-t-il ? — Montessori, pour un non-lecteur.

   Associer une quantité à un chiffre, du concret vers l'abstrait. Aucun
   texte : la consigne est portée par l'image et par la voix.

   Autocorrection plutôt que correction : si l'enfant se trompe, le chiffre
   qu'il a choisi se couvre du nombre de jetons qu'il représente vraiment.
   Il voit lui-même que ça ne correspond pas — on ne lui dit pas qu'il a eu
   faux, on lui montre.
   ========================================================================= */

import { el } from '../ui/dom.js';
import * as audio from '../core/audio.js';
import * as anim from '../core/anim.js';
import * as retour from '../ui/retour.js';
import { boites } from '../ui/boite-dix.js';
import { creerMinuterie } from './minuterie.js';

export const meta = {
  id: 'quantites',
  nom: 'Combien ?',
  type: 'calcul_mental',
  categorie: 'effort',
  domaine: "maths",
  ages: [3, 6],
  duree: 70,
  consigne: 'Compte les dessins, puis touche le bon nombre.'
};

const OBJETS = ['🍎', '🐞', '⭐', '🐟', '🌻', '🦕', '🚗', '🎈'];

const hasard = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

export function apercu(niveau) {
  const max = plafond(niveau);
  return `compter jusqu’à ${max}`;
}

/** Quantité maximale : une rangée de cinq, puis la boîte de dix, puis deux boîtes. */
function plafond(niveau) {
  return [3, 5, 6, 7, 8, 10, 10, 12, 15, 20][Math.min(10, Math.max(1, Math.round(niveau))) - 1];
}

const casesPar = (niveau) => (niveau <= 2 ? 5 : 10);

export function generer(niveau) {
  return { niveau: Math.min(10, Math.max(1, Math.round(niveau))) };
}

export function monter(conteneur, exercice, ctx) {
  const niveauCourant = ctx.niveau || (() => exercice.niveau);

  let reussites = 0;
  let erreurs = 0;
  let fini = false;
  let q = null;

  const minuteurs = new Set();
  const attendre = (fn, ms) => {
    const id = setTimeout(() => { minuteurs.delete(id); fn(); }, ms);
    minuteurs.add(id);
    return id;
  };

  const scene = el('div', {
    style: {
      display: 'flex', flexWrap: 'wrap', gap: 'clamp(8px, 1.6vw, 16px)',
      justifyContent: 'center', alignItems: 'center',
      minHeight: 'clamp(110px, 22vh, 200px)', maxWidth: 'min(620px, 90vw)', margin: '0 auto'
    }
  });

  const choixEl = el('div', {
    style: {
      display: 'flex', gap: 'clamp(12px, 2.4vw, 26px)', justifyContent: 'center',
      flexWrap: 'wrap'
    }
  });

  conteneur.append(el('div', {
    style: {
      flex: '1', minHeight: '0', display: 'flex', flexDirection: 'column',
      justifyContent: 'center', gap: 'clamp(14px, 3vh, 34px)'
    }
  }, scene, choixEl));

  function nouvelle() {
    if (fini) return;
    // Point de rupture : si le temps est écoulé, on conclut ICI, jamais au
    // milieu d'un exercice commencé.
    if (minuterie.doitFinir()) { terminer(); return; }

    const max = plafond(niveauCourant());
    // Une boîte de dix presque vide n'apprend rien : on relève aussi le minimum.
    const n = niveauCourant();
    const combien = hasard(n >= 8 ? 8 : n >= 4 ? 3 : 1, max);
    const objet = OBJETS[Math.floor(Math.random() * OBJETS.length)];

    // Les voisins du bon nombre : pour choisir entre 7 et 8, il faut vraiment voir.
    const propositions = new Set([combien]);
    for (const e of [1, -1, 2, -2, 3].sort(() => Math.random() - 0.5)) {
      const p = combien + e;
      if (propositions.size < 3 && p >= 1 && p <= Math.max(max, 3)) propositions.add(p);
    }

    q = {
      combien, objet,
      options: [...propositions].sort(() => Math.random() - 0.5)
    };

    // Les dessins se rangent dans la boîte : la quantité se voit, au lieu de
    // seulement se compter.
    const cases = casesPar(niveauCourant());
    scene.replaceChildren(boites({
      groupes: [{ n: combien, objet }], cases, taille: cases === 5 ? 92 : combien > 10 ? 56 : 80
    }));

    choixEl.replaceChildren(...q.options.map((n) => carteChiffre(n)));

    const poses = scene.querySelectorAll('[data-jeton]');
    anim.cascade(poses, { decalage: 70, depart: 0 });
    anim.cascade(choixEl.children, { decalage: 90, depart: combien * 70 + 150 });

    // un non-lecteur ne lit pas : la consigne passe par la voix.
    audio.parler('Combien en vois-tu ?');
  }

  function carteChiffre(n) {
    const chiffre = el('span', {
      style: {
        fontFamily: 'var(--u-police-titre)', fontWeight: '800',
        fontSize: 'clamp(38px, 6vw, 62px)', lineHeight: '1'
      }
    }, String(n));

    const jetons = el('div');

    const b = el('button', {
      type: 'button',
      'aria-label': `${n}`,
      class: 'carte',
      style: {
        minWidth: 'clamp(96px, 15vw, 130px)', minHeight: 'clamp(96px, 15vw, 130px)',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', gap: '8px', cursor: 'pointer',
        font: 'inherit', color: 'inherit'
      }
    }, chiffre, jetons);

    b.addEventListener('pointerdown', () => choisir(n, b, jetons));
    return b;
  }

  function choisir(n, bouton, jetons) {
    if (fini || !q) return;

    if (n === q.combien) {
      reussites++;
      audio.son('recompense');
      anim.recompense(bouton);
      retour.reussite(conteneur);
      attendre(nouvelle, retour.DUREE_REUSSITE);
      return;
    }

    erreurs++;
    audio.son('presque');
    anim.nonNon(bouton);
    retour.echec(conteneur, 'Compte encore une fois.');

    // Autocorrection : le chiffre choisi montre ce qu'il vaut réellement.
    jetons.replaceChildren(boites({
      groupes: [{ n, couleur: 'var(--u-accent)' }], cases: casesPar(niveauCourant()), taille: 15
    }));
  }

  // Échéance douce : le temps écoulé ne coupe rien, il lève un drapeau que
  // l'activité consulte à ses points de rupture naturels.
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

  nouvelle();

  return function demonter() {
    fini = true;
    minuterie.arreter();
    for (const id of minuteurs) clearTimeout(id);
    minuteurs.clear();
  };
}
