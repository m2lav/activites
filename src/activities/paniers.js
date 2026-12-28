/* =========================================================================
   Les deux paniers — trouver la règle en la cherchant.

   On ne dit JAMAIS la règle. Un objet se présente, l'enfant choisit un
   panier, et c'est la réaction qui lui apprend s'il a vu juste. Au bout de
   trois ou quatre objets, la règle se révèle d'elle-même.

   C'est la différence avec « Ranger et associer » : ici la consigne est
   volontairement incomplète, et c'est l'incomplétude qui fait l'exercice.
   C'est aussi pour cela qu'une erreur ne compte pas comme une faute au
   début : se tromper fait partie de la méthode.

   Les règles vont du perceptible (la couleur, la taille) au catégoriel
   (les animaux, ce qui se mange, ce qui vole).
   ========================================================================= */

import { el } from '../ui/dom.js';
import * as audio from '../core/audio.js';
import * as anim from '../core/anim.js';
import * as retour from '../ui/retour.js';
import { creerMinuterie } from './minuterie.js';
import { melanger, tirer } from './tirage.js';

export const meta = {
  id: 'paniers',
  nom: 'La règle secrète',
  type: 'logique',
  categorie: 'effort',
  domaine: "logique",
  ages: [7, 10],       // deviner une règle cachée : trop abstrait avant
  duree: 80,
  consigne: 'Le panier suit une règle secrète. Observe les exemples, puis range chaque dessin : panier ou caisse ?'
};

/*
   Chaque règle sépare ce qui va dans le panier (« oui ») de ce qui va dans la
   caisse (« non »). Aucun dessin ne doit prêter à discussion : la tortue, qui
   vit dans l'eau ou sur terre selon l'espèce, a été retirée, comme le ballon,
   qui flotte plus qu'il ne vole.
*/
export const REGLES = [
  {
    difficulte: 1, nom: 'les animaux',
    oui: ['🐶', '🐱', '🐭', '🦊', '🐸', '🐢', '🐝', '🦋'],
    non: ['🍎', '🚗', '⛵', '🎈', '📖', '🔑', '🌻', '🪁']
  },
  {
    difficulte: 1, nom: 'ce qui se mange',
    oui: ['🍎', '🍌', '🍇', '🥕', '🍰', '🧀', '🍓', '🥐'],
    non: ['🚗', '📖', '🔑', '🎈', '⛵', '🪁', '🧦', '🪑']
  },
  {
    difficulte: 1, nom: 'les vêtements',
    oui: ['🧦', '👗', '🧤', '🧣', '👕', '👟', '🎩', '👖'],
    non: ['🍎', '🚗', '🪑', '📖', '🌻', '⛵', '🐟', '🔑']
  },
  {
    difficulte: 2, nom: 'ce qui vole',
    oui: ['🦋', '🐝', '🕊️', '✈️', '🪁', '🦅', '🚁', '🦉'],
    non: ['🐢', '🚗', '⛵', '🐟', '🪑', '🍎', '🚂', '🦔']
  },
  {
    difficulte: 2, nom: 'ce qui roule',
    oui: ['🚗', '🚲', '🚂', '🚌', '🛴', '🚜', '🏎️', '🚚'],
    non: ['⛵', '🐟', '🌻', '📖', '🦋', '🍎', '🪑', '🔑']
  },
  {
    difficulte: 2, nom: 'ce qui est rouge',
    oui: ['🍎', '🍓', '🍅', '🚒', '🌹', '🐞', '🍒', '❤️'],
    non: ['🍌', '🐸', '🥦', '🌻', '🐳', '🥕', '🍋', '🌳']
  },
  {
    difficulte: 2, nom: 'les instruments de musique',
    oui: ['🎸', '🥁', '🎺', '🎻', '🎹', '🎷', '🪗', '🪕'],
    non: ['🔑', '🍎', '🚗', '📖', '🪑', '🌻', '🎈', '🧦']
  },
  {
    difficulte: 3, nom: 'ce qui vit dans l’eau',
    oui: ['🐟', '🐙', '🦈', '🐬', '🦀', '🐠', '🐳', '🦑'],
    non: ['🦊', '🐝', '🐰', '🦔', '🦋', '🐘', '🦉', '🐱']
  },
  {
    difficulte: 3, nom: 'ce qui pousse dans la terre',
    oui: ['🌻', '🌳', '🌷', '🥕', '🍄', '🌵', '🌾', '🍀'],
    non: ['🚗', '🐶', '⛵', '🔑', '🎈', '📖', '🧦', '🐟']
  },
  {
    difficulte: 3, nom: 'ce qui n’a pas de pattes',
    oui: ['🐟', '🐍', '🐌', '🐳', '🐬', '🦈', '🐠', '🪱'],
    non: ['🐶', '🐘', '🐝', '🦋', '🦔', '🦅', '🐢', '🦀']
  }
];

const DANS = { true: 'dans le panier', false: 'dans la caisse' };

export function apercu(niveau) {
  return `${reglesDuNiveau(niveau).length} règles possibles`;
}

function reglesDuNiveau(niveau) {
  const n = Math.min(10, Math.max(1, Math.round(niveau)));
  const max = n <= 3 ? 1 : n <= 6 ? 2 : 3;
  return REGLES.filter((r) => r.difficulte <= max);
}

export function generer(niveau) {
  const n = Math.min(10, Math.max(1, Math.round(niveau)));
  const regle = tirer('regles', reglesDuNiveau(n), (r) => r.nom);

  // Un exemple déjà rangé de chaque côté, puis trois dessins par côté : aucune
  // répétition, et jamais une série entière du même côté.
  const oui = melanger(regle.oui), non = melanger(regle.non);
  const exemples = [{ objet: oui.pop(), gauche: true }, { objet: non.pop(), gauche: false }];
  const suite = melanger([
    ...oui.slice(0, 3).map((objet) => ({ objet, gauche: true })),
    ...non.slice(0, 3).map((objet) => ({ objet, gauche: false }))
  ]);

  return { niveau: n, regle, exemples, suite };
}

export function monter(conteneur, exercice, ctx) {
  const niveauCourant = ctx.niveau || (() => exercice.niveau);

  let courant = exercice;
  let index = 0;
  let reussites = 0;
  let erreurs = 0;
  let fini = false;
  let occupe = false;

  const minuteurs = new Set();
  const attendre = (fn, ms) => {
    const id = setTimeout(() => { minuteurs.delete(id); fn(); }, ms);
    minuteurs.add(id);
    return id;
  };

  const objetEl = el('div', {
    style: {
      fontSize: 'clamp(56px, 10vw, 110px)', lineHeight: '1', textAlign: 'center',
      minHeight: '1.1em'
    }
  });

  const compteur = el('div', {
    style: {
      textAlign: 'center', fontSize: '15px', color: 'var(--u-texte-doux)',
      fontWeight: '700', minHeight: '20px'
    }
  });

  function panier(gauche) {
    const contenu = el('div', {
      style: {
        display: 'flex', gap: '4px', flexWrap: 'wrap', justifyContent: 'center',
        maxWidth: '220px', minHeight: '76px', alignContent: 'flex-start',
        fontSize: '32px', lineHeight: '1.1'
      }
    });

    const b = el('button', {
      class: 'carte', type: 'button',
      style: {
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px',
        padding: '16px 20px', minWidth: 'clamp(170px, 24vw, 260px)',
        cursor: 'pointer', font: 'inherit', color: 'inherit'
      }
    },
      el('span', { style: { fontSize: 'clamp(38px, 6vw, 58px)', lineHeight: '1' } },
        gauche ? '🧺' : '📦'),
      contenu
    );

    b.addEventListener('pointerdown', () => choisir(gauche, b, contenu));
    return { element: b, contenu };
  }

  const gauche = panier(true);
  const droite = panier(false);

  conteneur.append(el('div', {
    style: {
      flex: '1', minHeight: '0', display: 'flex', flexDirection: 'column',
      justifyContent: 'center', alignItems: 'center',
      gap: 'clamp(14px, 3.5vh, 34px)', position: 'relative'
    }
  },
    objetEl, compteur,
    el('div', {
      style: {
        display: 'flex', gap: 'clamp(16px, 4vw, 48px)', justifyContent: 'center',
        flexWrap: 'wrap', alignItems: 'flex-start'
      }
    }, gauche.element, droite.element)
  ));

  /** Les exemples : sans eux, le premier dessin se jouait à pile ou face. */
  function poserExemples() {
    gauche.contenu.replaceChildren();
    droite.contenu.replaceChildren();
    for (const e of courant.exemples) {
      (e.gauche ? gauche : droite).contenu.append(el('span', {}, e.objet));
    }
  }

  function montrer() {
    if (fini) return;
    if (index >= courant.suite.length) { serieFinie(); return; }
    occupe = false;
    objetEl.textContent = courant.suite[index].objet;
    compteur.textContent = `${index + 1} / ${courant.suite.length}`;
    anim.cascade([objetEl], { depart: 0, decalage: 0 });
  }

  function choisir(aGauche, bouton, contenu) {
    if (fini || occupe || index >= courant.suite.length) return;
    const item = courant.suite[index];

    if (item.gauche === aGauche) {
      occupe = true;
      reussites++;
      audio.son('juste');
      anim.recompense(bouton);
      contenu.append(el('span', {}, item.objet));
      retour.reussite(conteneur, 'Bien vu !');
      index++;
      attendre(montrer, retour.DUREE_REUSSITE);
      return;
    }

    // Se tromper fait partie de la méthode : on montre où il allait, on avance.
    occupe = true;
    erreurs++;
    audio.son('presque');
    anim.nonNon(bouton);
    retour.echec(conteneur, `Il allait ${DANS[item.gauche]}.`);

    const bon = item.gauche ? gauche : droite;
    bon.contenu.append(el('span', {}, item.objet));
    anim.recompense(bon.element);
    index++;
    attendre(montrer, retour.DUREE_ECHEC + 300);
  }

  function serieFinie() {
    // On révèle la règle à la fin : c'est le moment où elle s'apprend.
    retour.reussite(conteneur, `Dans le panier : ${courant.regle.nom}`);
    audio.son('recompense');
    audio.parler(`Voici la règle. Dans le panier : ${courant.regle.nom}.`);
    attendre(() => {
      if (fini) return;
      // Point de rupture : la série est finie.
      if (minuterie.doitFinir()) { terminer(); return; }
      courant = generer(niveauCourant());
      index = 0;
      poserExemples();
      montrer();
    }, 3200);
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

  poserExemples();
  montrer();

  return function demonter() {
    fini = true;
    minuterie.arreter();
    for (const id of minuteurs) clearTimeout(id);
    minuteurs.clear();
  };
}
