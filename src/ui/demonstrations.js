/* =========================================================================
   Démonstrations animées des consignes.

   L'application sert souvent sans le son. Pour un enfant qui ne lit pas, la
   consigne n'existait alors plus du tout. Chaque jeu accessible aux petits
   montre donc le geste : une main touche, glisse ou trace, en boucle.

   Les scènes sont volontairement plus simples que les vraies parties, et ne
   donnent jamais la réponse de l'exercice qui suit.
   ========================================================================= */

import { el, svg } from './dom.js';
import { mouvementReduit } from '../core/anim.js';

const L = 420, H = 170;        // dimensions de la scène, en pixels
const VERT = 'var(--u-vert-ok)';

/* ---- Petites briques --------------------------------------------------- */

const pose = (x, y, taille, contenu, style = {}) => el('div', {
  style: {
    position: 'absolute', left: `${x - taille / 2}px`, top: `${y - taille / 2}px`,
    width: `${taille}px`, height: `${taille}px`, display: 'grid', placeItems: 'center',
    fontSize: `${Math.round(taille * 0.72)}px`, lineHeight: '1', fontWeight: '800', ...style
  }
}, contenu);

const case_ = (x, y, taille, contenu, style = {}) => pose(x, y, taille, contenu, {
  borderRadius: '14px', background: 'var(--u-carte)', fontSize: `${Math.round(taille * 0.56)}px`,
  border: '3px solid color-mix(in srgb, var(--u-texte) 26%, transparent)', ...style
});

const disque = (x, y, taille, couleur) => pose(x, y, taille, '', { borderRadius: '50%', background: couleur });

/** Une scène : des éléments, et une durée de boucle commune à toutes ses animations. */
function scene(duree, construire) {
  const cadre = el('div', {
    'aria-hidden': 'true',
    dataset: { demonstration: 'oui' },
    style: {
      position: 'relative', width: `${L}px`, height: `${H}px`, maxWidth: '94vw',
      borderRadius: '22px', overflow: 'hidden', flex: '0 0 auto',
      background: 'color-mix(in srgb, var(--u-carte) 55%, transparent)',
      border: '2px dashed color-mix(in srgb, var(--u-texte) 22%, transparent)'
    }
  });
  const fixe = mouvementReduit();

  const outil = {
    ajouter(...e) { cadre.append(...e); return e[0]; },

    /** Images clés [instant 0-1, propriétés]. */
    animer(element, images) {
      if (fixe) { Object.assign(element.style, images.at(-1)[1]); return; }
      element.animate(images.map(([offset, p]) => ({ offset, ...p })),
        { duration: duree, iterations: Infinity, easing: 'ease-in-out' });
    },

    /** La main passe par des points ; `appui` marque un toucher. */
    main(points) {
      const m = el('div', {
        style: {
          position: 'absolute', left: '-14px', top: '-4px', fontSize: '46px', lineHeight: '1',
          zIndex: '5', filter: 'drop-shadow(0 3px 4px rgba(0,0,0,.45))', transformOrigin: '30% 0'
        }
      }, '👆');
      cadre.append(m);
      this.animer(m, points.map(([t, x, y, appui]) => [t, {
        transform: `translate(${x}px, ${y}px) scale(${appui ? 0.82 : 1})`
      }]));
    },

    /** L'élément réagit au toucher à l'instant t. */
    valide(element, t) {
      const avant = { boxShadow: `0 0 0 0 ${VERT}`, transform: 'scale(1)' };
      const apres = { boxShadow: `0 0 0 6px ${VERT}`, transform: 'scale(1.08)' };
      this.animer(element, [[0, avant], [t, avant], [Math.min(0.99, t + 0.06), apres], [1, apres]]);
    }
  };
  construire(outil);
  return cadre;
}

/* ---- Les scènes -------------------------------------------------------- */

const toucherUnChoix = (haut, choix, bon) => () => scene(3600, (s) => {
  const place = (i, n, pas) => L / 2 + (i - (n - 1) / 2) * pas;
  haut.forEach((h, i) => s.ajouter(pose(place(i, haut.length, 56), 44, 50, h)));
  const cartes = choix.map((c, i) => s.ajouter(case_(place(i, choix.length, 92), 122, 66, c)));
  const x = place(bon, choix.length, 92);
  s.main([[0, 380, 130], [0.35, x, 122], [0.45, x, 122, true], [0.55, x, 122], [1, x, 126]]);
  s.valide(cartes[bon], 0.44);
});

const glisserVers = (piece, creux) => () => scene(3800, (s) => {
  s.ajouter(creux());
  const p = s.ajouter(piece());
  const dep = 'translate(0px, 0px)', arr = 'translate(210px, 0px)';
  s.animer(p, [[0, { transform: dep }], [0.25, { transform: dep }], [0.62, { transform: arr }], [1, { transform: arr }]]);
  s.main([[0, 60, 130], [0.18, 105, 88], [0.25, 105, 88, true], [0.62, 315, 88, true], [0.72, 315, 92], [1, 340, 118]]);
});

const SCENES = {
  quantites: toucherUnChoix(['🍓', '🍓', '🍓'], ['2', '3', '4'], 1),
  suites: toucherUnChoix(['🔴', '🔵', '🔴', '🔵', '❔'], ['🔵', '🔴', '🟢'], 1),

  'lecture-reconnaitre': () => scene(3600, (s) => {
    s.ajouter(pose(80, 84, 92, '👜'));
    const mot = (y, texte) => s.ajouter(el('div', {
      style: {
        position: 'absolute', left: '180px', top: `${y}px`, width: '180px', height: '58px',
        display: 'grid', placeItems: 'center', borderRadius: '14px', fontWeight: '800', fontSize: '26px',
        letterSpacing: '.06em', background: 'var(--u-carte)',
        border: '3px solid color-mix(in srgb, var(--u-texte) 26%, transparent)'
      }
    }, texte));
    mot(18, 'LIT');
    const bon = mot(92, 'SAC');
    s.main([[0, 380, 40], [0.35, 300, 118], [0.45, 300, 118, true], [0.55, 300, 118], [1, 300, 122]]);
    s.valide(bon, 0.44);
  }),

  'lecture-lettres': () => scene(5200, (s) => {
    s.ajouter(pose(60, 84, 80, '👜'));
    [...'SAC'].forEach((l, i) => {
      const but = s.ajouter(case_(190 + i * 66, 44, 56, l));
      const t = 0.18 + i * 0.25;
      s.animer(but, [[0, { color: 'transparent' }], [t, { color: 'transparent' }],
        [t + 0.03, { color: 'var(--u-texte)' }], [1, { color: 'var(--u-texte)' }]]);
    });
    const xs = { C: 190, S: 256, A: 322 };
    for (const [l, x] of Object.entries(xs)) s.ajouter(case_(x, 124, 56, l));
    s.main([[0, 380, 130], [0.14, 256, 126], [0.18, 256, 126, true], [0.24, 256, 126],
      [0.39, 322, 126], [0.43, 322, 126, true], [0.49, 322, 126],
      [0.64, 190, 126], [0.68, 190, 126, true], [0.76, 190, 126], [1, 190, 132]]);
  }),

  etoiles: () => scene(4200, (s) => {
    const a = s.ajouter(pose(110, 60, 62, '⭐'));
    const b = s.ajouter(pose(290, 100, 62, '⭐'));
    s.main([[0, 200, 130], [0.2, 110, 62], [0.26, 110, 62, true], [0.34, 110, 62],
      [0.6, 290, 102], [0.66, 290, 102, true], [0.75, 290, 102], [1, 200, 130]]);
    const part = (e, t) => s.animer(e, [
      [0, { transform: 'scale(1)', opacity: 1 }], [t, { transform: 'scale(1)', opacity: 1 }],
      [t + 0.12, { transform: 'scale(1.7)', opacity: 0 }], [1, { transform: 'scale(1)', opacity: 0 }]]);
    part(a, 0.26); part(b, 0.66);
  }),

  labyrinthe: () => scene(4200, (s) => {
    const chemin = 'M60 120 H190 V50 H340';
    const trait = svg(`<svg viewBox="0 0 ${L} ${H}" width="${L}" height="${H}" style="position:absolute;inset:0">
      <path d="${chemin}" fill="none" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"
        style="stroke:color-mix(in srgb, var(--u-texte) 16%, transparent)"/>
      <path data-trace d="${chemin}" fill="none" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"
        pathLength="100" stroke-dasharray="100" style="stroke:var(--u-secondaire)"/></svg>`);
    s.ajouter(trait);
    s.ajouter(pose(356, 46, 44, '🏁'));
    // Longueurs : 130, 70 et 150 sur 350, d'où les instants des virages.
    s.animer(trait.querySelector('[data-trace]'), [
      [0, { strokeDashoffset: '100' }], [0.12, { strokeDashoffset: '100' }], [0.39, { strokeDashoffset: '63' }],
      [0.53, { strokeDashoffset: '43' }], [0.84, { strokeDashoffset: '0' }], [1, { strokeDashoffset: '0' }]]);
    s.main([[0, 60, 120], [0.12, 60, 120, true], [0.39, 190, 120, true], [0.53, 190, 50, true],
      [0.84, 340, 50, true], [1, 340, 54]]);
  }),

  memoire: () => scene(4600, (s) => {
    const xs = [96, 172, 248, 324], faces = ['🍎', '⭐', '🐟', '🍎'];
    const instants = { 0: 0.2, 3: 0.52 };
    xs.forEach((x, i) => {
      s.ajouter(case_(x, 82, 68, faces[i]));
      const dos = s.ajouter(case_(x, 82, 68, '?', { background: 'var(--u-primaire)', color: 'var(--u-sur-primaire)' }));
      const t = instants[i];
      if (t) s.animer(dos, [[0, { opacity: 1, transform: 'scaleX(1)' }], [t, { opacity: 1, transform: 'scaleX(1)' }],
        [t + 0.08, { opacity: 0, transform: 'scaleX(0)' }], [1, { opacity: 0, transform: 'scaleX(0)' }]]);
    });
    s.main([[0, 210, 130], [0.16, 96, 96], [0.2, 96, 96, true], [0.28, 96, 100],
      [0.48, 324, 96], [0.52, 324, 96, true], [0.6, 324, 100], [1, 324, 118]]);
  }),

  encastrement: glisserVers(
    () => pose(105, 80, 76, '', { borderRadius: '50%', background: 'var(--u-primaire)' }),
    () => pose(315, 80, 84, '', { borderRadius: '50%', border: '4px dashed color-mix(in srgb, var(--u-texte) 60%, transparent)' })),

  mariages: () => scene(4200, (s) => {
    // Quatre en haut, deux en bas à gauche : on en pose deux dans le rond vide.
    const rond = (x, y, vide) => pose(x, y, 74, '', {
      borderRadius: '50%', background: 'var(--u-carte)', boxSizing: 'border-box',
      border: vide ? '3px dashed var(--u-texte)' : '3px solid var(--u-secondaire)'
    });
    const points = (x, y, n, c) => Array.from({ length: n }, (_, i) =>
      disque(x + (i % 2 ? 10 : -10), y + (n > 2 ? (i < 2 ? -10 : 10) : 0), 16, c));
    s.ajouter(svg(`<svg viewBox="0 0 ${L} ${H}" width="${L}" height="${H}" style="position:absolute;inset:0">
      <path d="M140 46L70 126M140 46L210 126" stroke-width="4" style="stroke:color-mix(in srgb, var(--u-texte) 45%, transparent)"/></svg>`));
    s.ajouter(rond(140, 44), rond(70, 124), rond(210, 124, true));
    s.ajouter(...points(140, 44, 4, 'var(--u-secondaire)'), ...points(70, 124, 2, 'var(--u-primaire)'));
    s.ajouter(case_(340, 78, 70, '+'));
    points(210, 124, 2, 'var(--u-accent)').forEach((p, i) => {
      s.ajouter(p);
      const t = i ? 0.55 : 0.28;
      s.animer(p, [[0, { opacity: 0, transform: 'scale(.4)' }], [t, { opacity: 0, transform: 'scale(.4)' }],
        [t + 0.07, { opacity: 1, transform: 'scale(1)' }], [1, { opacity: 1, transform: 'scale(1)' }]]);
    });
    s.main([[0, 390, 140], [0.2, 340, 84], [0.27, 340, 84, true], [0.36, 340, 88],
      [0.48, 340, 84], [0.54, 340, 84, true], [0.64, 340, 88], [1, 370, 120]]);
  }),

  tangram: glisserVers(
    () => pose(105, 80, 58, '', { background: 'var(--u-secondaire)', borderRadius: '6px' }),
    // Un cadre à moitié rempli : on voit qu'il faut combler le vide.
    () => el('div', {}, pose(344, 80, 124, '', {
      height: '66px', top: '47px', borderRadius: '8px',
      border: '4px solid color-mix(in srgb, var(--u-texte) 55%, transparent)'
    }), pose(373, 80, 58, '', { background: 'var(--u-primaire)', borderRadius: '4px' }))),

  'tri-taille': () => scene(4600, (s) => {
    const objets = [[110, 96, '🎈'], [210, 44, '🎈'], [310, 70, '🎈']].map(([x, t, c]) =>
      s.ajouter(pose(x, 80, t, c, { borderRadius: '50%' })));
    s.main([[0, 60, 135], [0.18, 210, 84], [0.22, 210, 84, true], [0.3, 210, 84],
      [0.46, 310, 84], [0.5, 310, 84, true], [0.58, 310, 84], [0.74, 110, 84], [0.78, 110, 84, true], [1, 110, 90]]);
    s.valide(objets[1], 0.22); s.valide(objets[2], 0.5); s.valide(objets[0], 0.78);
  }),

  'tri-ombre': () => scene(3600, (s) => {
    s.ajouter(pose(100, 84, 96, '🐘', { filter: 'brightness(0) opacity(.6)' }));
    const cartes = [[230, '🐟'], [330, '🐘']].map(([x, c]) => s.ajouter(case_(x, 84, 78, c)));
    s.main([[0, 200, 140], [0.35, 330, 88], [0.45, 330, 88, true], [0.55, 330, 88], [1, 330, 94]]);
    s.valide(cartes[1], 0.44);
  }),

  paniers: () => scene(4200, (s) => {
    // Le panier contient des fruits, la caisse autre chose : la poire va au panier.
    s.ajouter(pose(110, 118, 78, '🧺'), pose(310, 118, 78, '📦'));
    s.ajouter(pose(92, 58, 32, '🍎'), pose(128, 58, 32, '🍌'), pose(292, 58, 32, '🚗'), pose(328, 58, 32, '🔑'));
    const poire = s.ajouter(pose(210, 44, 60, '🍐'));
    s.main([[0, 240, 130], [0.35, 110, 116], [0.42, 110, 116, true], [0.52, 110, 118], [1, 130, 122]]);
    s.animer(poire, [[0, { transform: 'translate(0,0) scale(1)' }], [0.44, { transform: 'translate(0,0) scale(1)' }],
      [0.66, { transform: 'translate(-100px, 50px) scale(.6)' }], [1, { transform: 'translate(-100px, 50px) scale(.6)' }]]);
  }),

  balance: () => scene(3800, (s) => {
    s.ajouter(pose(70, 46, 44, '🍉'), pose(118, 46, 36, '='), pose(166, 46, 40, '🍎'), pose(208, 46, 40, '🍎'));
    s.ajouter(pose(62, 122, 44, '🍉'), pose(106, 122, 44, '🍉'), pose(150, 122, 36, '='), pose(190, 122, 40, '❔'));
    const cartes = [['3', 268], ['4', 344]].map(([c, x]) => s.ajouter(case_(x, 122, 62, c)));
    s.main([[0, 240, 70], [0.4, 344, 122], [0.5, 344, 122, true], [0.6, 344, 122], [1, 344, 128]]);
    s.valide(cartes[1], 0.49);
  }),

  matrices: () => scene(3800, (s) => {
    const g = [['var(--u-primaire)', 0], ['var(--u-secondaire)', 0], ['var(--u-primaire)', 1]];
    const forme = (x, y, c, carre, t = 42) => pose(x, y, t, '', { background: c, borderRadius: carre ? '6px' : '50%' });
    s.ajouter(forme(66, 48, ...g[0]), forme(126, 48, ...g[1]), forme(66, 118, ...g[2]), case_(126, 118, 54, '?'));
    const cartes = [['var(--u-secondaire)', 0], ['var(--u-secondaire)', 1], ['var(--u-primaire)', 0]].map(([c, k], i) => {
      const carte = case_(220 + i * 74, 84, 62, '');
      const dessin = forme(31, 31, c, k, 34);
      dessin.style.position = 'static';
      carte.append(dessin);
      return s.ajouter(carte);
    });
    s.main([[0, 200, 140], [0.4, 294, 86], [0.5, 294, 86, true], [0.6, 294, 86], [1, 294, 94]]);
    s.valide(cartes[1], 0.49);
  }),

  sudoku: () => scene(4200, (s) => {
    const rangee = ['🍎', '⭐', '', '🐟'];
    const cases = rangee.map((c, i) => s.ajouter(case_(120 + i * 60, 48, 54, c)));
    const cible = s.ajouter(pose(240, 48, 40, '🌙'));
    const choix = ['⭐', '🌙', '🍎'].map((c, i) => s.ajouter(case_(144 + i * 68, 126, 58, c)));
    s.main([[0, 360, 130], [0.2, 240, 52], [0.25, 240, 52, true], [0.33, 240, 52],
      [0.55, 212, 126], [0.6, 212, 126, true], [0.68, 212, 126], [1, 212, 132]]);
    s.valide(choix[1], 0.6);
    s.animer(cible, [[0, { opacity: 0 }], [0.62, { opacity: 0 }], [0.7, { opacity: 1 }], [1, { opacity: 1 }]]);
    s.animer(cases[2], [[0, { background: 'var(--u-carte)' }], [0.25, { background: 'var(--u-carte)' }],
      [0.3, { background: 'color-mix(in srgb, var(--u-accent) 55%, var(--u-carte))' }],
      [1, { background: 'color-mix(in srgb, var(--u-accent) 55%, var(--u-carte))' }]]);
  }),

  // Pas de main ici : c'est le sens des points qu'il faut montrer.
  'code-secret': () => scene(4000, (s) => {
    const rangee = (y, couleurs) => couleurs.forEach((c, i) => s.ajouter(disque(150 + i * 52, y, 40, c)));
    s.ajouter(pose(70, 48, 44, '🔒'), pose(70, 120, 44, '👆'));
    rangee(48, ['#e4572e', '#2f7de1', '#f2b705']);
    rangee(120, ['#e4572e', '#f2b705', '#8e5bd0']);
    const vert = s.ajouter(disque(330, 120, 24, VERT));
    const orange = s.ajouter(disque(366, 120, 24, 'var(--u-orange-presque)'));
    for (const [e, t] of [[vert, 0.25], [orange, 0.5]]) {
      s.animer(e, [[0, { opacity: 0, transform: 'scale(.4)' }], [t, { opacity: 0, transform: 'scale(.4)' }],
        [t + 0.1, { opacity: 1, transform: 'scale(1)' }], [1, { opacity: 1, transform: 'scale(1)' }]]);
    }
  })
};

/**
 * Scène animée d'une activité, ou null s'il n'y en a pas.
 * @param {string} id          identifiant de l'activité
 * @param {object} [exercice]  certaines activités changent de forme
 */
export function demonstration(id, exercice) {
  // Au-delà du niveau 3, on écrit la réponse au lieu de poser des jetons.
  if (id === 'mariages' && exercice?.niveau > 3) return null;
  const cle = id === 'tri' ? `tri-${exercice?.mode === 'ombre' ? 'ombre' : 'taille'}`
    : id === 'lecture' ? `lecture-${exercice?.palier === 'reconnaitre' ? 'reconnaitre' : 'lettres'}`
      : id;
  return SCENES[cle] ? SCENES[cle]() : null;
}
