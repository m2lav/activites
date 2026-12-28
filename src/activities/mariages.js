/* =========================================================================
   Les mariages de nombres — un tout, deux parties.

   10, c'est 7 et 3. C'est la brique du calcul mental dans la méthode de
   Singapour : qui connaît ces mariages passe par la dizaine sans compter sur
   ses doigts, et comprend que 7 + 3, 10 − 7 et 10 − 3 disent la même chose.

   Trois étapes, dans l'ordre de la méthode :
   - niveaux 1 à 3, on MANIPULE : l'enfant pose lui-même les jetons ;
   - niveaux 4 et 5, on VOIT : les jetons sont là, la réponse s'écrit ;
   - niveaux 6 à 10, on CALCULE : il ne reste que les nombres.
   ========================================================================= */

import { el, svg } from '../ui/dom.js';
import * as audio from '../core/audio.js';
import * as anim from '../core/anim.js';
import * as retour from '../ui/retour.js';
import { creerPave } from '../ui/pave-numerique.js';
import { creerMinuterie } from './minuterie.js';

export const meta = {
  id: 'mariages',
  nom: 'Les mariages de nombres',
  type: 'calcul_mental',
  categorie: 'effort',
  domaine: 'maths',
  ages: [4, 10],
  duree: 80,
  consigne: 'Trouve le nombre qui manque.'
};

const CONSIGNES = {
  poser: 'Pose les jetons qui manquent dans le rond vide.',
  voir: 'Trouve le nombre qui manque : les jetons t’aideront.',
  calculer: 'Trouve le nombre qui manque.'
};

/** tout : [min, max] ; pas : les parties sont des multiples ; cherche : ce qui manque. */
const PALIERS = [
  { etape: 'poser', tout: [2, 4], pas: 1, cherche: ['tout'] },
  { etape: 'poser', tout: [3, 5], pas: 1, cherche: ['partie'] },
  { etape: 'poser', tout: [5, 8], pas: 1, cherche: ['partie', 'tout'] },
  { etape: 'voir', tout: [10, 10], pas: 1, cherche: ['partie'] },
  { etape: 'voir', tout: [6, 10], pas: 1, cherche: ['partie', 'partie', 'tout'] },
  { etape: 'calculer', tout: [11, 20], pas: 1, cherche: ['partie', 'partie', 'tout'] },
  { etape: 'calculer', tout: [100, 100], pas: 10, cherche: ['partie'] },
  { etape: 'calculer', tout: [100, 100], pas: 5, cherche: ['partie'] },
  { etape: 'calculer', tout: [100, 100], pas: 1, cherche: ['partie'] },
  { etape: 'calculer', tout: [1000, 1000], pas: 50, cherche: ['partie'] }
];

const borner = (n) => Math.min(10, Math.max(1, Math.round(n)));
const hasard = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const piocher = (l) => l[Math.floor(Math.random() * l.length)];

/** Un mariage : tout = a + b. `reponse` est le nombre caché. */
export function construire(niveau) {
  const p = PALIERS[borner(niveau) - 1];
  const tout = hasard(p.tout[0], p.tout[1]);
  const a = hasard(1, tout / p.pas - 1) * p.pas;
  const b = tout - a;
  const cherche = piocher(p.cherche);
  return { etape: p.etape, tout, a, b, cherche, reponse: cherche === 'tout' ? tout : b };
}

export function apercu(niveau) {
  const q = construire(niveau);
  return q.cherche === 'tout' ? `${q.a} et ${q.b}, ça fait ?` : `${q.tout}, c’est ${q.a} et ?`;
}

export function generer(niveau) {
  const n = borner(niveau);
  return { niveau: n, consigne: CONSIGNES[PALIERS[n - 1].etape] };
}

/** Un chemin vers la réponse, jamais la réponse. */
export function indice(q) {
  if (q.cherche === 'tout') return `On réunit les deux parties : ${q.a} + ${q.b}.`;
  if (q.etape !== 'calculer') return `Pars de ${q.a} et compte jusqu’à ${q.tout}.`;
  const base = q.tout >= 1000 ? 100 : 10;
  const palier = Math.ceil((q.a + 1) / base) * base;
  return q.a % base && palier < q.tout
    ? `Va d’abord de ${q.a} à ${palier}, puis de ${palier} à ${q.tout}.`
    : `Pars de ${q.a} et avance jusqu’à ${q.tout}.`;
}

const COULEURS = { a: 'var(--u-primaire)', b: 'var(--u-accent)', tout: 'var(--u-secondaire)' };
const L = 440, H = 330, R = 156;       // dimensions du dessin, en pixels
const PLACES = { tout: [L / 2, R / 2 + 2], a: [R / 2 + 2, H - R / 2 - 2], b: [L - R / 2 - 2, H - R / 2 - 2] };

export function monter(conteneur, exercice, ctx) {
  const niveauCourant = ctx.niveau || (() => exercice.niveau);

  let reussites = 0;
  let erreurs = 0;
  let essais = 0;
  let poses = 0;
  let fini = false;
  let verrou = false;
  let q = null;

  const minuteurs = new Set();
  const attendre = (fn, ms) => {
    const id = setTimeout(() => { minuteurs.delete(id); fn(); }, ms);
    minuteurs.add(id);
    return id;
  };

  const phrase = el('div', {
    style: {
      fontFamily: 'var(--u-police-titre)', fontWeight: '800', textAlign: 'center',
      fontSize: 'clamp(26px, 3.6vw, 42px)', lineHeight: '1.2'
    }
  });
  const dessin = el('div', { style: { position: 'relative', width: `${L}px`, height: `${H}px`, flex: '0 0 auto' } });
  const message = el('div', {
    role: 'status',
    style: { minHeight: '1.4em', fontSize: '20px', fontWeight: '600', textAlign: 'center' }
  });
  const gauche = el('div', {
    style: {
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', gap: 'clamp(8px, 2vh, 20px)', flex: '0 1 520px'
    }
  }, phrase, dessin, message);
  const droite = el('div', {
    style: { flex: '0 1 370px', display: 'flex', alignItems: 'center', justifyContent: 'center' }
  });

  conteneur.append(el('div', {
    style: {
      flex: '1', minHeight: '0', display: 'flex', alignItems: 'center',
      justifyContent: 'center', gap: 'clamp(16px, 4vw, 60px)'
    }
  }, gauche, droite));

  const pave = creerPave({
    longueurMax: 4, affichage: 'aucun', validerAuto: false,
    surChangement: (v) => { if (q && !verrou) dessiner(v); },
    surValider: (v) => { if (v !== '') valider(Number(v)); }
  });

  /* ---- Le dessin : un rond en haut, deux ronds en bas ------------------ */

  const cle = () => (q.cherche === 'tout' ? 'tout' : 'b');

  function rond(nom, contenu, vide) {
    const [x, y] = PLACES[nom];
    return el('div', {
      dataset: { rond: nom },
      style: {
        position: 'absolute', left: `${x - R / 2}px`, top: `${y - R / 2}px`,
        width: `${R}px`, height: `${R}px`, borderRadius: '50%', boxSizing: 'border-box',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '4px',
        background: 'var(--u-carte)',
        border: vide ? '5px dashed var(--u-texte)' : `5px solid ${COULEURS[nom]}`
      }
    }, ...contenu);
  }

  const point = (couleur, prop = {}) => el('span', {
    ...prop,
    style: {
      width: '21px', height: '21px', borderRadius: '50%', flex: '0 0 auto', boxSizing: 'border-box',
      ...(couleur ? { background: couleur } : { border: '2px dashed var(--u-texte-doux)' })
    }
  });

  const tas = (points) => el('div', {
    style: {
      display: 'grid', gridTemplateColumns: `repeat(${Math.min(5, Math.max(1, points.length))}, 21px)`,
      gap: '3px', justifyContent: 'center'
    }
  }, ...points);

  const chiffre = (texte, grand) => el('span', {
    style: {
      fontFamily: 'var(--u-police-titre)', fontWeight: '800', lineHeight: '1.05',
      fontSize: grand ? (String(texte).length > 3 ? '46px' : '58px') : '34px'
    }
  }, String(texte));

  /** @param {string} saisie  ce que l'enfant est en train d'écrire */
  function dessiner(saisie = '', { fantomes = false, reponse = false } = {}) {
    const images = q.etape !== 'calculer';
    const traits = svg(`<svg viewBox="0 0 ${L} ${H}" width="${L}" height="${H}" style="position:absolute;inset:0">
      <path d="M${PLACES.tout[0]} ${PLACES.tout[1]}L${PLACES.a[0]} ${PLACES.a[1]}M${PLACES.tout[0]} ${PLACES.tout[1]}L${PLACES.b[0]} ${PLACES.b[1]}"
        fill="none" stroke-width="7" stroke-linecap="round" style="stroke:color-mix(in srgb, var(--u-texte) 45%, transparent)"/></svg>`);

    const contenu = (nom) => {
      const n = q[nom];
      if (nom !== cle() || reponse) {
        // Le tout garde les deux couleurs de ses parties, dès qu'on les connaît.
        const points = nom === 'tout' && (reponse || q.cherche === 'tout')
          ? [...Array.from({ length: q.a }, () => point(COULEURS.a)), ...Array.from({ length: q.b }, () => point(COULEURS.b))]
          : Array.from({ length: n }, () => point(COULEURS[nom]));
        return images ? [tas(points), chiffre(n)] : [chiffre(n, true)];
      }
      if (q.etape === 'poser') {
        const mis = Array.from({ length: poses }, () => point(COULEURS[nom], { dataset: { pose: 'oui' } }));
        const reste = fantomes ? Array.from({ length: Math.max(0, q.reponse - poses) }, () => point(null)) : [];
        return [...(mis.length + reste.length ? [tas([...mis, ...reste])] : []), chiffre('?')];
      }
      const aide = fantomes && images ? [tas(Array.from({ length: q.reponse }, () => point(null)))] : [];
      return [...aide, chiffre(saisie || '?', !aide.length)];
    };

    dessin.replaceChildren(traits, ...['tout', 'a', 'b'].map((nom) => rond(nom, contenu(nom), nom === cle() && !reponse)));

    if (q.etape === 'poser' && !reponse) {
      const vide = dessin.querySelector(`[data-rond="${cle()}"]`);
      vide.style.cursor = 'pointer';
      // Toucher le rond en retire un jeton : on peut toujours se raviser.
      vide.addEventListener('pointerdown', () => {
        if (verrou || !poses) return;
        poses--; audio.son('touche'); dessiner('', { fantomes });
      });
    }
  }

  /* ---- La réserve de jetons, pour les plus jeunes ----------------------- */

  function reserve() {
    const jeton = el('button', {
      type: 'button', class: 'carte', 'aria-label': 'Ajouter un jeton',
      style: {
        width: '190px', height: '150px', display: 'grid', placeItems: 'center', cursor: 'pointer',
        font: 'inherit', color: 'inherit'
      }
    }, el('div', { style: { display: 'flex', alignItems: 'center', gap: '14px' } },
      el('span', { style: { fontSize: '52px', fontWeight: '800', lineHeight: '1' } }, '+'),
      el('span', { style: { width: '62px', height: '62px', borderRadius: '50%', background: COULEURS[cle()] } })));
    jeton.addEventListener('pointerdown', () => {
      if (verrou || poses >= 10) return;
      anim.appui(jeton); audio.son('touche');
      poses++;
      dessiner('', { fantomes: essais >= 2 });
    });

    const pret = el('button', {
      type: 'button', class: 'bouton bouton--primaire',
      style: { minWidth: '190px', minHeight: '78px', fontSize: '26px' }
    }, 'J’ai fini !');
    pret.addEventListener('pointerdown', () => {
      if (verrou) return;
      anim.appui(pret);
      if (!poses) { anim.nonNon(jeton); return; }
      valider(poses);
    });
    return el('div', { style: { display: 'flex', flexDirection: 'column', gap: '22px', alignItems: 'center' } }, jeton, pret);
  }

  /* ---- Cycle d'une question --------------------------------------------- */

  function nouvelle() {
    if (fini) return;
    // Point de rupture : jamais au milieu d'une question commencée.
    if (minuterie.doitFinir()) { terminer(); return; }

    const avant = q;
    for (let i = 0; i < 12; i++) {
      q = construire(niveauCourant());
      if (!avant || q.tout !== avant.tout || q.a !== avant.a || q.cherche !== avant.cherche) break;
    }
    essais = 0; poses = 0; verrou = false;
    message.textContent = '';
    phrase.textContent = q.cherche === 'tout' ? `${q.a} et ${q.b}, ça fait…` : `${q.tout}, c’est ${q.a} et…`;
    droite.replaceChildren(q.etape === 'poser' ? reserve() : pave.element);
    pave.vider();
    dessiner();
    audio.parler(q.cherche === 'tout' ? `${q.a} et ${q.b}, ça fait combien ?` : `${q.tout}, c’est ${q.a} et combien ?`);
  }

  function valider(valeur) {
    if (fini || verrou) return;

    if (valeur === q.reponse) {
      verrou = true;
      reussites++;
      audio.son('juste');
      message.textContent = '';
      dessiner('', { reponse: true });
      phrase.textContent = `${q.tout}, c’est ${q.a} et ${q.b}.`;
      anim.recompense(dessin.querySelector(`[data-rond="${cle()}"]`));
      retour.reussite(conteneur);
      attendre(nouvelle, retour.DUREE_REUSSITE);
      return;
    }

    essais++;
    audio.son('presque');
    anim.nonNon(dessin.querySelector(`[data-rond="${cle()}"]`));

    if (essais < 3) {
      if (essais === 2) message.textContent = indice(q);
      retour.echec(conteneur, essais === 1 ? 'Presque ! Essaie encore.' : 'Voici un indice');
      pave.vider();
      dessiner('', { fantomes: essais === 2 });
      return;
    }

    verrou = true;
    erreurs++;
    message.textContent = '';
    dessiner('', { reponse: true });
    phrase.textContent = `${q.tout}, c’est ${q.a} et ${q.b}.`;
    retour.reponseMontree(conteneur, `Il manquait ${q.reponse}`);
    attendre(nouvelle, retour.DUREE_REPONSE);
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
