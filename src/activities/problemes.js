/* =========================================================================
   Les petits problèmes — le schéma avant le calcul.

   Les quatre étapes de la méthode de Singapour :
     je comprends · je fais un schéma · je calcule · je réponds.

   L'enfant lit l'histoire, choisit le schéma en barres qui la raconte, calcule,
   et sa réponse vient compléter une phrase. Aux deux premiers niveaux, le
   schéma est donné : on apprend à le lire avant d'avoir à le choisir.

   L'autre schéma proposé emploie les mêmes nombres dans une autre histoire.
   C'est l'erreur habituelle : prendre les nombres et tenter une opération.
   ========================================================================= */

import { el } from '../ui/dom.js';
import * as audio from '../core/audio.js';
import * as anim from '../core/anim.js';
import * as retour from '../ui/retour.js';
import { creerPave } from '../ui/pave-numerique.js';
import { schemaBarres } from '../ui/schema-barres.js';
import { creerMinuterie } from './minuterie.js';
import { melanger } from './tirage.js';

export const meta = {
  id: 'problemes',
  nom: 'Les petits problèmes',
  type: 'calcul_mental',
  categorie: 'effort',
  domaine: 'maths',
  ages: [6, 12],
  duree: 110,
  consigne: 'Lis l’histoire, aide-toi du schéma, puis calcule.'
};

const TROU = '___';
const hasard = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const piocher = (l) => l[Math.floor(Math.random() * l.length)];
const borner = (n) => Math.min(10, Math.max(1, Math.round(n)));

/* Prénoms et objets commencent tous par une consonne : ni « de » ni « que »
   n'ont donc à s'élider dans les énoncés composés. */
const PRENOMS = [
  { n: 'Léa', f: true }, { n: 'Rose', f: true }, { n: 'Lucie', f: true }, { n: 'Manon', f: true },
  { n: 'Jules', f: false }, { n: 'Simon', f: false }, { n: 'Paul', f: false }, { n: 'Bastien', f: false }
];
const OBJETS = ['billes', 'cartes', 'perles', 'cerises', 'crayons', 'coquillages', 'timbres', 'bonbons'];

const il = (p) => (p.f ? 'elle' : 'il');
const Il = (p) => (p.f ? 'Elle' : 'Il');
const ils = (a, b) => (a.f && b.f ? 'elles' : 'ils');
const Ils = (a, b) => (a.f && b.f ? 'Elles' : 'Ils');

/* ---- Les schémas -------------------------------------------------------- */

const S = {
  tout: (...parties) => ({ rangs: [{ accolade: '?', cases: parties.map((v) => ({ v, l: v })) }] }),
  partie: (t, a) => ({ rangs: [{ accolade: t, cases: [{ v: a, l: a }, { v: '?', l: t - a }] }] }),
  plus: (A, B, a, d) => ({ rangs: [
    { nom: A, cases: [{ v: a, l: a }] },
    { nom: B, accolade: '?', cases: [{ v: '', l: a }, { v: d, l: d, ecart: true }] }] }),
  moins: (A, B, a, d) => ({ rangs: [
    { nom: A, accolade: a, cases: [{ v: '', l: a - d }, { v: d, l: d, ecart: true }] },
    { nom: B, cases: [{ v: '?', l: a - d }] }] }),
  ecart: (A, B, a, b) => ({ rangs: [
    { nom: A, accolade: a, cases: [{ v: '', l: b }, { v: '?', l: a - b, ecart: true }] },
    { nom: B, cases: [{ v: b, l: b }] }] }),
  groupes: (n, k) => ({ rangs: [{ accolade: '?', cases: Array.from({ length: n }, () => ({ v: k, l: 1 })) }] }),
  parts: (t, n) => ({ rangs: [{ accolade: t, cases: Array.from({ length: n }, (_, i) => ({ v: i ? '' : '?', l: 1 })) }] }),
  fois: (A, B, k, n) => ({ rangs: [
    { nom: A, cases: [{ v: k, l: 1 }] },
    { nom: B, accolade: '?', cases: Array.from({ length: n }, () => ({ v: k, l: 1 })) }] })
};

/* ---- Les histoires ------------------------------------------------------- */

/** Deux parties d'au moins 2, dont la somme ne dépasse pas `max`. */
function deux(max) {
  const t = hasard(Math.max(5, Math.floor(max / 2)), max);
  const a = hasard(2, t - 2);
  return { t, a, b: t - a };
}

const TYPES = {
  reunion(max) {
    const { a, b, t } = deux(max);
    const [A, B] = melanger(PRENOMS), o = piocher(OBJETS);
    const [enonce, phrase] = piocher([
      [`${A.n} a ${a} ${o}. ${B.n} en a ${b}. Combien de ${o} ont-${ils(A, B)} en tout ?`,
        `${Ils(A, B)} ont ${TROU} ${o} en tout.`],
      [`Dans un panier, il y a ${a} pommes rouges et ${b} pommes vertes. Combien y a-t-il de pommes en tout ?`,
        `Il y a ${TROU} pommes en tout.`],
      [`Il y a ${a} voyageurs dans le bus. ${b} voyageurs montent. Combien y a-t-il de voyageurs maintenant ?`,
        `Il y a ${TROU} voyageurs dans le bus.`]
    ]);
    return { enonce, phrase, reponse: t, calcul: `${a} + ${b}`, but: 'On cherche le tout',
      schema: S.tout(a, b), autre: a === b ? S.partie(t, a) : S.partie(Math.max(a, b), Math.min(a, b)) };
  },

  partie(max) {
    const { a, b, t } = deux(max);
    const [A, B] = melanger(PRENOMS), o = piocher(OBJETS);
    const [enonce, phrase] = piocher([
      [`${A.n} a ${t} ${o}. ${Il(A)} en donne ${a} à ${B.n}. Combien de ${o} lui reste-t-il ?`,
        `Il lui reste ${TROU} ${o}.`],
      [`Il y a ${t} enfants dans le parc, dont ${a} filles. Combien y a-t-il de garçons ?`,
        `Il y a ${TROU} garçons.`],
      [`${A.n} veut remplir une boîte de ${t} ${o}. ${Il(A)} en a déjà ${a}. Combien de ${o} lui manque-t-il ?`,
        `Il lui manque ${TROU} ${o}.`]
    ]);
    return { enonce, phrase, reponse: b, calcul: `${t} − ${a}`, but: 'On connaît le tout, on cherche une partie',
      schema: S.partie(t, a), autre: S.tout(t, a) };
  },

  plus(max) {
    const { a, b: d, t } = deux(max);
    const [A, B] = melanger(PRENOMS), o = piocher(OBJETS);
    return { enonce: `${A.n} a ${a} ${o}. ${B.n} en a ${d} de plus. Combien de ${o} ${B.n} a-t-${il(B)} ?`,
      phrase: `${B.n} a ${TROU} ${o}.`, reponse: t, calcul: `${a} + ${d}`, but: `${B.n} en a plus que ${A.n}`,
      schema: S.plus(A.n, B.n, a, d), autre: a - d >= 1 ? S.moins(A.n, B.n, a, d) : S.plus(B.n, A.n, a, d) };
  },

  moins(max) {
    const { a: d, b, t: a } = deux(max);
    const [A, B] = melanger(PRENOMS), o = piocher(OBJETS);
    return { enonce: `${A.n} a ${a} ${o}. ${B.n} en a ${d} de moins. Combien de ${o} ${B.n} a-t-${il(B)} ?`,
      phrase: `${B.n} a ${TROU} ${o}.`, reponse: b, calcul: `${a} − ${d}`, but: `${B.n} en a moins que ${A.n}`,
      schema: S.moins(A.n, B.n, a, d), autre: S.plus(A.n, B.n, a, d) };
  },

  ecart(max) {
    const { a: b, b: r, t: a } = deux(max);
    const [A, B] = melanger(PRENOMS), o = piocher(OBJETS);
    return { enonce: `${A.n} a ${a} ${o} et ${B.n} en a ${b}. Combien de ${o} ${A.n} a-t-${il(A)} de plus que ${B.n} ?`,
      phrase: `${A.n} a ${TROU} ${o} de plus que ${B.n}.`, reponse: r, calcul: `${a} − ${b}`,
      but: 'On cherche la différence', schema: S.ecart(A.n, B.n, a, b), autre: S.tout(a, b) };
  },

  groupes() {
    const n = hasard(2, 5), k = hasard(3, 10);
    const [A] = melanger(PRENOMS), o = piocher(OBJETS);
    const [enonce, phrase] = piocher([
      [`Il y a ${n} boîtes. Dans chaque boîte, il y a ${k} ${o}. Combien y a-t-il de ${o} en tout ?`,
        `Il y a ${TROU} ${o} en tout.`],
      [`${A.n} achète ${n} paquets de ${k} biscuits. Combien de biscuits a-t-${il(A)} en tout ?`,
        `${A.n} a ${TROU} biscuits en tout.`]
    ]);
    return { enonce, phrase, reponse: n * k, calcul: `${n} × ${k}`, but: `Il y a ${n} parts égales`,
      schema: S.groupes(n, k), autre: S.tout(n, k) };
  },

  partage() {
    const n = hasard(2, 6), k = hasard(2, 10), t = n * k;
    const o = piocher(OBJETS);
    const [enonce, phrase] = piocher([
      [`On partage ${t} ${o} entre ${n} enfants, à parts égales. Combien de ${o} chaque enfant reçoit-il ?`,
        `Chaque enfant reçoit ${TROU} ${o}.`],
      [`On range ${t} ${o} dans ${n} boîtes, à parts égales. Combien y a-t-il de ${o} dans chaque boîte ?`,
        `Il y a ${TROU} ${o} dans chaque boîte.`]
    ]);
    return { enonce, phrase, reponse: k, calcul: `${t} ÷ ${n}`, but: `Le tout est coupé en ${n} parts égales`,
      schema: S.parts(t, n), autre: S.partie(t, n) };
  },

  fois() {
    const n = hasard(2, 5), k = hasard(3, 12);
    const [A, B] = melanger(PRENOMS), o = piocher(OBJETS);
    return { enonce: `${A.n} a ${k} ${o}. ${B.n} en a ${n} fois plus. Combien de ${o} ${B.n} a-t-${il(B)} ?`,
      phrase: `${B.n} a ${TROU} ${o}.`, reponse: n * k, calcul: `${n} × ${k}`,
      but: `${B.n} a ${n} barres comme celle de ${A.n}`,
      schema: S.fois(A.n, B.n, k, n), autre: S.plus(A.n, B.n, k, n) };
  },

  deuxEtapes() {
    const [A, B] = melanger(PRENOMS), o = piocher(OBJETS);
    if (Math.random() < 0.5) {
      const a = hasard(5, 30), d = hasard(3, 15);
      const s = S.plus(A.n, B.n, a, d);
      return { enonce: `${A.n} a ${a} ${o}. ${B.n} en a ${d} de plus. Combien de ${o} ont-${ils(A, B)} en tout ?`,
        phrase: `${Ils(A, B)} ont ${TROU} ${o} en tout.`, reponse: 2 * a + d,
        calcul: `${a} + ${d} pour ${B.n}, puis ajoute les ${a} de ${A.n}`, but: 'Il faut deux calculs',
        schema: { rangs: s.rangs.map(({ accolade, ...r }) => r), droite: '?' }, autre: S.tout(a, d) };
    }
    const a = hasard(8, 40), b = hasard(8, 40), d = hasard(4, a + b - 4);
    return { enonce: `${A.n} a ${a} cartes rouges et ${b} cartes bleues. ${Il(A)} en donne ${d}. Combien de cartes lui reste-t-il ?`,
      phrase: `Il lui reste ${TROU} cartes.`, reponse: a + b - d,
      calcul: `${a} + ${b}, puis enlève ${d}`, but: 'Il faut deux calculs',
      schema: { rangs: [
        { nom: 'Au début', cases: [{ v: a, l: a }, { v: b, l: b }] },
        { nom: 'À la fin', cases: [{ v: d, l: d, ecart: true, t: 'données' }, { v: '?', l: a + b - d, t: 'restantes' }] }] },
      autre: S.tout(a, b, d) };
  }
};

/** [types du niveau, nombre maximal, l'enfant choisit-il le schéma ?] */
const PALIERS = [
  [['reunion'], 10, false],
  [['partie'], 10, false],
  [['reunion', 'partie'], 10, true],
  [['reunion', 'partie'], 20, true],
  [['plus', 'moins'], 30, true],
  [['ecart', 'plus', 'moins'], 100, true],
  [['groupes'], 100, true],
  [['partage'], 100, true],
  [['fois'], 100, true],
  [['deuxEtapes'], 100, true]
];

const APERCUS = [
  'trouver le tout, jusqu’à 10', 'trouver une partie, jusqu’à 10', 'choisir le schéma, jusqu’à 10',
  'choisir le schéma, jusqu’à 20', 'de plus, de moins', 'comparer, jusqu’à 100',
  'des parts égales : multiplier', 'partager à parts égales', 'trois fois plus', 'deux calculs à enchaîner'
];

export const apercu = (niveau) => APERCUS[borner(niveau) - 1];

/** Deux fois sur trois le niveau courant ; sinon, une révision. */
export function construire(niveau, exact = false) {
  const n = borner(niveau);
  const [, max, choisir] = PALIERS[n - 1];
  const source = exact || n <= 3 || Math.random() < 0.67 ? n : hasard(Math.max(3, n - 3), n - 1);
  const type = piocher(PALIERS[source - 1][0]);
  return { type, choisir, ...TYPES[type](Math.min(max, PALIERS[source - 1][1])) };
}

export function generer(niveau) {
  const n = borner(niveau);
  return {
    niveau: n,
    consigne: PALIERS[n - 1][2]
      ? 'Lis l’histoire, choisis le schéma qui la raconte, puis calcule.'
      : meta.consigne
  };
}

export function monter(conteneur, exercice, ctx) {
  const niveauCourant = ctx.niveau || (() => exercice.niveau);

  let reussites = 0;
  let erreurs = 0;
  let essais = 0;
  let fini = false;
  let verrou = false;
  let q = null;

  const minuteurs = new Set();
  const attendre = (fn, ms) => {
    const id = setTimeout(() => { minuteurs.delete(id); fn(); }, ms);
    minuteurs.add(id);
    return id;
  };

  const histoire = el('div', {
    style: {
      fontWeight: '600', fontSize: 'clamp(22px, 2.5vw, 30px)', lineHeight: '1.4',
      maxWidth: '40ch', textWrap: 'pretty'
    }
  });
  const ecouter = el('button', {
    class: 'bouton', type: 'button',
    style: { minHeight: '52px', padding: '0 18px', fontSize: '17px', flex: '0 0 auto' }
  }, '🔊 Écouter');
  ecouter.addEventListener('pointerdown', () => { anim.appui(ecouter); if (q) audio.parler(q.enonce); });

  const entete = el('div', {
    style: { display: 'flex', gap: '20px', alignItems: 'center', justifyContent: 'center' }
  }, histoire, ecouter);
  const corps = el('div', {
    style: { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 'clamp(16px, 3vw, 44px)', width: '100%' }
  });

  conteneur.append(el('div', {
    style: {
      flex: '1', minHeight: '0', display: 'flex', flexDirection: 'column',
      justifyContent: 'center', gap: 'clamp(12px, 2.6vh, 26px)'
    }
  }, entete, corps));

  const pave = creerPave({
    longueurMax: 3, affichage: 'aucun', validerAuto: false,
    surChangement: (v) => { if (q && !verrou) ecrire(v); },
    surValider: (v) => { if (v !== '') valider(Number(v)); }
  });

  const message = el('div', {
    role: 'status',
    style: { minHeight: '1.4em', fontSize: '20px', fontWeight: '600', textAlign: 'center', textWrap: 'balance' }
  });
  const phraseEl = el('div', {
    style: {
      fontFamily: 'var(--u-police-titre)', fontWeight: '700', textAlign: 'center',
      fontSize: 'clamp(22px, 2.6vw, 32px)', lineHeight: '1.3'
    }
  });

  function ecrire(saisie, juste) {
    const [avant, apres] = q.phrase.split(TROU);
    phraseEl.replaceChildren(avant, el('span', {
      style: {
        display: 'inline-block', minWidth: '2.2em', textAlign: 'center', fontWeight: '800',
        borderBottom: '4px solid color-mix(in srgb, var(--u-texte) 40%, transparent)',
        color: juste ? 'var(--u-vert-ok)' : 'var(--u-texte)'
      }
    }, saisie || '?'), apres);
  }

  /* ---- Je fais un schéma ------------------------------------------------ */

  function choisirSchema() {
    let manques = 0;
    const cartes = melanger([{ s: q.schema, bon: true }, { s: q.autre, bon: false }]).map(({ s, bon }) => {
      const c = el('button', {
        type: 'button', class: 'carte', dataset: { bon: String(bon) },
        'aria-label': 'Choisir ce schéma',
        style: {
          flex: '1 1 0', maxWidth: '500px', minHeight: '220px', padding: '18px 22px', cursor: 'pointer',
          font: 'inherit', color: 'inherit', display: 'flex', alignItems: 'center'
        }
      }, schemaBarres(s, { hauteur: 54 }));

      c.addEventListener('pointerdown', () => {
        if (verrou) return;
        if (bon) {
          verrou = true;
          audio.son('juste');
          c.style.borderColor = 'var(--u-vert-ok)';
          anim.recompense(c);
          attendre(calculer, 750);
          return;
        }
        audio.son('presque');
        anim.nonNon(c);
        manques++;
        if (manques === 1) {
          retour.echec(conteneur, 'Relis l’histoire. Que cherche-t-on ?');
          return;
        }
        // Deuxième erreur : on montre le bon schéma, et l'on continue avec lui.
        verrou = true;
        for (const x of corps.children) {
          if (x.dataset.bon === 'true') x.style.borderColor = 'var(--u-vert-ok)';
          else x.style.opacity = '.35';
        }
        retour.echec(conteneur, `${q.but}.`, { pause: 0 });
        attendre(calculer, retour.DUREE_ECHEC);
      });
      return c;
    });
    corps.replaceChildren(...cartes);
  }

  /* ---- Je calcule, je réponds ------------------------------------------- */

  function calculer() {
    if (fini) return;
    verrou = false;
    message.textContent = '';
    corps.replaceChildren(
      el('div', {
        style: { flex: '1 1 0', maxWidth: '600px', display: 'grid', gap: 'clamp(12px, 2.6vh, 26px)' }
      }, schemaBarres(q.schema, { hauteur: 62 }), phraseEl, message),
      el('div', { style: { flex: '0 0 auto' } }, pave.element)
    );
    pave.vider();
    ecrire('');
  }

  function valider(valeur) {
    if (fini || verrou) return;

    if (valeur === q.reponse) {
      verrou = true;
      reussites++;
      audio.son('juste');
      message.textContent = '';
      ecrire(String(valeur), true);
      retour.reussite(conteneur);
      attendre(nouvelle, retour.DUREE_REUSSITE);
      return;
    }

    essais++;
    audio.son('presque');
    anim.nonNon(phraseEl);

    if (essais < 3) {
      pave.vider();
      if (essais === 2) message.textContent = `${q.but} : ${q.calcul}.`;
      retour.echec(conteneur, essais === 1 ? 'Presque ! Regarde bien le schéma.' : 'Voici un indice');
      return;
    }

    verrou = true;
    erreurs++;
    message.textContent = '';
    ecrire(String(q.reponse), true);
    retour.reponseMontree(conteneur, `La réponse était ${q.reponse}`);
    attendre(nouvelle, retour.DUREE_REPONSE);
  }

  function nouvelle() {
    if (fini) return;
    // Point de rupture : jamais au milieu d'un problème commencé.
    if (minuterie.doitFinir()) { terminer(); return; }
    q = construire(niveauCourant());
    essais = 0;
    verrou = false;
    histoire.textContent = q.enonce;
    ecouter.hidden = !audio.estActif();
    audio.parler(q.enonce);
    if (q.choisir) choisirSchema(); else calculer();
  }

  const minuterie = creerMinuterie({
    duree: ctx.duree ?? meta.duree * 1000,
    terminer: () => terminer()
  });

  function nettoyer() {
    fini = true;
    minuterie.arreter();
    for (const id of minuteurs) clearTimeout(id);
    minuteurs.clear();
  }

  function terminer() {
    if (fini) return;
    nettoyer();
    ctx.surFin({ reussites, erreurs });
  }

  nouvelle();
  return nettoyer;
}
