/* =========================================================================
   Tangram — remplir un carré avec toutes ses pièces, sans laisser de vide.

   Les pièces ne sont pas les sept du tangram classique : elles sont
   **découpées à la volée** dans le carré, ce qui donne un puzzle différent
   à chaque fois et une difficulté réglable de trois à sept pièces.

   Le carré est VIDE : dessiner la place des pièces donnait la solution. On
   pose donc librement, on reprend une pièce, on essaie ailleurs — et toute
   façon de remplir le carré est juste, pas seulement celle du découpage.
   L'enfant bloqué demande un indice : la place d'une pièce apparaît.

   Aucune rotation à ce stade : les pièces sont présentées dans le bon sens.
   Faire tourner une pièce au doigt est un geste difficile avant sept ans, et
   l'ajouter avant que le reste soit solide ferait trébucher tout le monde.

   Le découpage se fait par croissance de régions à partir de graines, ce qui
   garantit que chaque pièce est d'un seul tenant — jamais de morceau en deux
   parties, qui serait impossible à saisir.
   ========================================================================= */

import { el, svg } from '../ui/dom.js';
import * as audio from '../core/audio.js';
import * as anim from '../core/anim.js';
import * as retour from '../ui/retour.js';
import { creerMinuterie } from './minuterie.js';
import { rendreDeplacable } from '../ui/glisser.js';

export const meta = {
  id: 'tangram',
  nom: 'Le tangram',
  type: 'logique',
  categorie: 'detente',
  domaine: "loisir",
  ages: [4, 12],
  duree: 85,
  consigne: 'Remplis tout le carré : fais glisser les pièces, sans laisser de vide.'
};

/** [côté de la grille, nombre de pièces] par niveau. */
const PALIERS = [
  [3, 3], [3, 3], [4, 4], [4, 4], [4, 5],
  [4, 5], [5, 6], [5, 6], [5, 7], [5, 7]
];

const COULEURS = [
  'var(--u-primaire)', 'var(--u-secondaire)', 'var(--u-accent)',
  'color-mix(in srgb, var(--u-primaire) 55%, var(--u-texte))',
  'color-mix(in srgb, var(--u-secondaire) 55%, var(--u-texte))',
  'color-mix(in srgb, var(--u-accent) 60%, var(--u-texte))',
  'color-mix(in srgb, var(--u-primaire) 40%, var(--u-secondaire))'
];

const VOISINS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export function apercu(niveau) {
  const [cote, pieces] = PALIERS[Math.min(10, Math.max(1, Math.round(niveau))) - 1];
  return `${pieces} pièces à placer`;
}

/** Découpe un carré cote × cote en `nombre` régions d'un seul tenant. */
function decouper(cote, nombre) {
  const cases = [];
  for (let y = 0; y < cote; y++) for (let x = 0; x < cote; x++) cases.push({ x, y });

  const attribue = new Map();
  const regions = Array.from({ length: nombre }, () => []);

  const melange = [...cases].sort(() => Math.random() - 0.5);
  for (let i = 0; i < nombre; i++) {
    const c = melange[i];
    attribue.set(`${c.x},${c.y}`, i);
    regions[i].push(c);
  }

  let restants = cases.length - nombre;
  while (restants > 0) {
    const ordre = [...regions.keys()].sort(() => Math.random() - 0.5);
    let agrandi = false;

    for (const i of ordre) {
      const candidats = [];
      for (const c of regions[i]) {
        for (const [dx, dy] of VOISINS) {
          const nx = c.x + dx, ny = c.y + dy;
          if (nx < 0 || ny < 0 || nx >= cote || ny >= cote) continue;
          if (attribue.has(`${nx},${ny}`)) continue;
          candidats.push({ x: nx, y: ny });
        }
      }
      if (!candidats.length) continue;

      const c = candidats[Math.floor(Math.random() * candidats.length)];
      attribue.set(`${c.x},${c.y}`, i);
      regions[i].push(c);
      restants--;
      agrandi = true;
      break;
    }
    if (!agrandi) break;   // sécurité : plus rien ne peut grandir
  }

  return regions.filter((r) => r.length).map((cells) => {
    const minX = Math.min(...cells.map((c) => c.x));
    const minY = Math.min(...cells.map((c) => c.y));
    return {
      origine: { x: minX, y: minY },
      largeur: Math.max(...cells.map((c) => c.x)) - minX + 1,
      hauteur: Math.max(...cells.map((c) => c.y)) - minY + 1,
      cases: cells.map((c) => ({ x: c.x - minX, y: c.y - minY }))
    };
  });
}

export function generer(niveau) {
  const n = Math.min(10, Math.max(1, Math.round(niveau)));
  const [cote, nombre] = PALIERS[n - 1];
  const pieces = decouper(cote, nombre);
  return { niveau: n, cote, pieces, ordre: pieces.map((_, i) => i).sort(() => Math.random() - 0.5) };
}

/** Forme d'une pièce, indépendante de sa place dans la figure. */
export function empreinte(piece) {
  return piece.cases.map((c) => `${c.x}.${c.y}`).sort().join(' ');
}

/**
 * Complète un carré déjà en partie rempli. Rend la place de chaque pièce
 * restante, dans l'ordre reçu, ou null si c'est impossible.
 * @param {Set<string>} occupees  cases prises, « x,y »
 */
export function resoudre(cote, occupees, pieces) {
  const prises = new Set(occupees);
  const places = pieces.map(() => null);

  const suite = () => {
    let vide = null;
    for (let y = 0; y < cote && !vide; y++) for (let x = 0; x < cote; x++) {
      if (!prises.has(`${x},${y}`)) { vide = { x, y }; break; }
    }
    if (!vide) return true;

    for (let i = 0; i < pieces.length; i++) {
      if (places[i]) continue;
      // La première case libre ne peut recevoir que la première case d'une pièce.
      const tete = [...pieces[i].cases].sort((a, b) => a.y - b.y || a.x - b.x)[0];
      const p = { x: vide.x - tete.x, y: vide.y - tete.y };
      if (!convient(cote, prises, pieces[i], p)) continue;
      const cles = clesDe(pieces[i], p);
      cles.forEach((c) => prises.add(c));
      places[i] = p;
      if (suite()) return true;
      places[i] = null;
      cles.forEach((c) => prises.delete(c));
    }
    return false;
  };
  return suite() ? places : null;
}

const clesDe = (piece, p) => piece.cases.map((c) => `${c.x + p.x},${c.y + p.y}`);

function convient(cote, prises, piece, p) {
  return piece.cases.every((c) => {
    const x = c.x + p.x, y = c.y + p.y;
    return x >= 0 && y >= 0 && x < cote && y < cote && !prises.has(`${x},${y}`);
  });
}

/** Bords extérieurs d'une pièce : ceux qui ne touchent pas une de ses cases. */
function contour(piece) {
  const pleines = new Set(piece.cases.map((c) => `${c.x},${c.y}`));
  const traits = [];
  for (const { x, y } of piece.cases) {
    const X = x * 10, Y = y * 10;
    if (!pleines.has(`${x},${y - 1}`)) traits.push(`M${X} ${Y}h10`);
    if (!pleines.has(`${x},${y + 1}`)) traits.push(`M${X} ${Y + 10}h10`);
    if (!pleines.has(`${x - 1},${y}`)) traits.push(`M${X} ${Y}v10`);
    if (!pleines.has(`${x + 1},${y}`)) traits.push(`M${X + 10} ${Y}v10`);
  }
  return traits.join('');
}

/** Dessine une pièce d'un seul tenant. `creux` : le simple tracé d'un indice. */
function dessinerPiece(piece, cote, { couleur, creux = false }) {
  const fond = piece.cases.map((c) =>
    `<rect x="${c.x * 10}" y="${c.y * 10}" width="10.05" height="10.05"/>`).join('');
  return svg(
    `<svg viewBox="0 0 ${piece.largeur * 10} ${piece.hauteur * 10}"
       width="${piece.largeur * cote}" height="${piece.hauteur * cote}"
       style="display:block;overflow:visible">
       <g style="fill:${creux ? 'transparent' : couleur}">${fond}</g>
       <path d="${contour(piece)}" fill="none" stroke-linecap="round" stroke-width="${creux ? 1.3 : 0.7}"
         ${creux ? 'stroke-dasharray="2.4 2.6"' : ''}
         style="stroke:${creux ? 'var(--u-texte)' : 'color-mix(in srgb, #000 42%, transparent)'}"/>
     </svg>`
  );
}

export function monter(conteneur, exercice, ctx) {
  const niveauCourant = ctx.niveau || (() => exercice.niveau);

  let courant = exercice;
  let reussites = 0;
  let erreurs = 0;
  let indices = 0;
  let fini = false;
  let cote = 40;
  let etats = [];          // une entrée par pièce : { piece, vue, prise, place }
  let trace = null;        // l'indice affiché dans le carré

  const minuteurs = new Set();
  const attendre = (fn, ms) => {
    const id = setTimeout(() => { minuteurs.delete(id); fn(); }, ms);
    minuteurs.add(id);
    return id;
  };

  const figure = el('div', {
    style: {
      position: 'relative', margin: '0 auto',
      color: 'var(--u-texte-doux)',
      borderRadius: '10px', outline: '4px solid color-mix(in srgb, var(--u-texte) 55%, transparent)',
      background: 'color-mix(in srgb, var(--u-texte) 10%, var(--u-fond))'
    }
  });

  const indice = el('button', {
    class: 'bouton', type: 'button',
    style: { minHeight: '60px', padding: '0 20px', whiteSpace: 'nowrap' }
  }, '💡 Indice');
  indice.addEventListener('pointerdown', () => { anim.appui(indice); donnerIndice(); });

  const mot = el('div', {
    role: 'status',
    style: {
      minHeight: '2.6em', maxWidth: '17ch', fontSize: '17px', fontWeight: '600', lineHeight: '1.3'
    }
  });

  // Le carré reste au centre, l'indice à sa droite.
  const plateau = el('div', {
    style: {
      display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center',
      gap: 'clamp(16px, 3vw, 40px)', width: '100%'
    }
  }, el('div'), figure, el('div', {
    style: { display: 'grid', gap: '10px', justifyItems: 'start' }
  }, indice, mot));

  const reserve = el('div', {
    style: {
      display: 'flex', gap: 'clamp(8px, 1.8vw, 20px)', justifyContent: 'center',
      flexWrap: 'wrap', alignItems: 'center'
    }
  });

  conteneur.append(el('div', {
    style: {
      flex: '1', minHeight: '0', display: 'flex', flexDirection: 'column',
      justifyContent: 'center', alignItems: 'center',
      gap: 'clamp(14px, 4vh, 40px)', position: 'relative'
    }
  }, plateau, reserve));

  /** Cases prises par les pièces posées, sauf celle que l'on tient. */
  const occupees = (sauf) => new Set(etats
    .filter((e) => e.place && e !== sauf)
    .flatMap((e) => clesDe(e.piece, e.place)));

  /**
   * Le carré et la réserve doivent tenir l'un au-dessus de l'autre. Selon les
   * pièces, la réserve occupe une ou deux lignes : on mesure au lieu de deviner.
   */
  function installer() {
    delete reserve.dataset.retour;
    const dispo = (conteneur.clientHeight || 420) - 12;
    for (cote = 74; cote >= 26; cote -= 4) {
      dessiner();
      const espace = parseFloat(getComputedStyle(plateau.parentElement).rowGap) || 0;
      if (plateau.offsetHeight + espace + reserve.offsetHeight <= dispo) break;
    }
    anim.cascade(reserve.children, { decalage: 55, depart: 80 });
  }

  function dessiner() {
    figure.style.width = `${courant.cote * cote}px`;
    figure.style.height = `${courant.cote * cote}px`;
    // Un quadrillage léger aide à viser, sans rien dire de la forme des pièces.
    const trait = 'color-mix(in srgb, var(--u-texte) 13%, transparent)';
    figure.style.backgroundImage =
      `linear-gradient(to right, ${trait} 1px, transparent 1px), linear-gradient(to bottom, ${trait} 1px, transparent 1px)`;
    figure.style.backgroundSize = `${cote}px ${cote}px`;
    effacerIndice();
    indices = 0;

    etats = courant.pieces.map((piece, i) => {
      const vue = el('div', {
        style: { position: 'relative', willChange: 'transform', lineHeight: '0' }
      }, dessinerPiece(piece, cote, { couleur: COULEURS[i % COULEURS.length] }));
      const etat = { piece, vue, prise: null, place: null };
      etat.prise = rendreDeplacable(vue, {
        surPrise: () => audio.son('tap'),
        surDepot: (centre) => deposer(etat, centre)
      });
      return etat;
    });

    // Les pièces arrivent dans un ordre indépendant du carré.
    reserve.replaceChildren(...courant.ordre.map((i) => etats[i].vue));
  }

  /** Pose la pièce là où le doigt la lâche, si la place est libre. */
  function deposer(etat, centre) {
    const f = figure.getBoundingClientRect();
    const r = etat.vue.getBoundingClientRect();
    const visee = { x: (r.left - f.left) / cote, y: (r.top - f.top) / cote };
    const prises = occupees(etat);

    let mieux = null, distance = 0.8;     // tolérance, en cases
    for (let y = 0; y <= courant.cote - etat.piece.hauteur; y++) {
      for (let x = 0; x <= courant.cote - etat.piece.largeur; x++) {
        const d = Math.hypot(visee.x - x, visee.y - y);
        if (d < distance && convient(courant.cote, prises, etat.piece, { x, y })) {
          mieux = { x, y }; distance = d;
        }
      }
    }

    if (!mieux) {
      const dedans = centre.x > f.left && centre.x < f.right && centre.y > f.top && centre.y < f.bottom;
      // Lâchée hors du carré, la pièce retourne dans la réserve. Sur une place
      // déjà prise, elle revient d'où elle vient : ce n'est pas une faute.
      if (dedans) { audio.son('presque'); return false; }
      etat.place = null;
      etat.prise.poser(0, 0);
      return true;
    }

    const p = etat.prise.position();
    etat.prise.poser(
      p.x + f.left + mieux.x * cote - r.left,
      p.y + f.top + mieux.y * cote - r.top
    );
    etat.place = mieux;
    effacerIndice();
    audio.son('touche');
    if (etats.every((e) => e.place)) figureFinie();
    return true;
  }

  function effacerIndice() {
    trace?.remove();
    trace = null;
    mot.textContent = '';
  }

  /**
   * Montre la place d'une pièce. Si les pièces déjà posées empêchent de finir,
   * celle qui gêne retourne d'abord dans la réserve.
   */
  function donnerIndice() {
    if (fini || etats.every((e) => e.place) || trace) return;
    indices++;

    const solution = (sans) => {
      const posees = etats.filter((e) => e.place && !sans.includes(e));
      const libres = etats.filter((e) => !posees.includes(e));
      const places = resoudre(courant.cote,
        new Set(posees.flatMap((e) => clesDe(e.piece, e.place))), libres.map((e) => e.piece));
      return places && { libres, places };
    };

    const s = solution([]);
    if (!s) {
      const posees = etats.filter((e) => e.place);
      const gene = posees.find((e) => solution([e])) || posees.at(-1);
      gene.place = null;
      gene.prise.poser(0, 0);
      audio.son('presque');
      mot.textContent = 'Cette pièce gênait. Essaie-la ailleurs.';
      return;
    }

    // La plus grande pièce restante : c'est elle qui débloque le mieux.
    const i = s.libres.reduce((m, e, k) =>
      (e.piece.cases.length > s.libres[m].piece.cases.length ? k : m), 0);
    const { piece, vue } = s.libres[i], place = s.places[i];

    trace = el('div', {
      dataset: { indice: 'oui' },
      style: {
        position: 'absolute', left: `${place.x * cote}px`, top: `${place.y * cote}px`,
        lineHeight: '0', pointerEvents: 'none'
      }
    }, dessinerPiece(piece, cote, { creux: true }));
    figure.appendChild(trace);
    mot.textContent = 'Regarde le tracé : quelle pièce va là ?';
    audio.son('tap');

    // La pièce concernée se signale. On anime son dessin, jamais la pièce
    // elle-même : sa position est portée par `transform`.
    if (!anim.mouvementReduit()) {
      vue.firstElementChild.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }],
        { duration: 650, iterations: 3, easing: 'ease-in-out' });
    }
  }

  function figureFinie() {
    for (const e of etats) e.prise.verrouiller();
    reserve.dataset.retour = 'libre';   // vide : le visage peut s'y poser
    // Une pièce trouvée seul compte comme une réussite, un indice comme une aide.
    reussites += Math.max(0, etats.length - indices);
    erreurs += Math.min(indices, etats.length);
    retour.reussite(conteneur, 'Le carré est complet !');
    audio.son('recompense');
    attendre(() => {
      if (fini) return;
      // Point de rupture : le carré est plein, on peut conclure proprement.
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
    window.removeEventListener('resize', surRedimension);
    ctx.surFin({ reussites, erreurs });
  }

  const surRedimension = () => { if (!fini && !etats.some((e) => e.place)) installer(); };
  window.addEventListener('resize', surRedimension);

  installer();

  return function demonter() {
    fini = true;
    minuterie.arreter();
    for (const id of minuteurs) clearTimeout(id);
    minuteurs.clear();
    window.removeEventListener('resize', surRedimension);
  };
}
