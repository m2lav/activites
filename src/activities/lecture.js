/* =========================================================================
   Lecture — 5-10 ans.

   Trois paliers, du plus concret au plus abstrait :
   - niveaux 1-3 : une image, trois mots, retrouver le bon
   - niveaux 4-6 : reconstituer le mot avec l'image en appui
   - niveaux 7-10 : reconstituer sans image, sur des mots plus longs

   Les mots sont en capitales sans accent : c'est ce que l'école présente en
   premier, et ça évite à un lecteur débutant de buter sur la graphie avant
   de buter sur le son.
   ========================================================================= */

import { el } from '../ui/dom.js';
import * as audio from '../core/audio.js';
import * as anim from '../core/anim.js';
import * as retour from '../ui/retour.js';
import { creerMinuterie } from './minuterie.js';
import { melanger, piocher, tirer } from './tirage.js';

export const meta = {
  id: 'lecture',
  nom: 'Les mots',
  type: 'lecture',
  categorie: 'effort',
  domaine: "francais",
  ages: [5, 10],
  duree: 85,
  consigne: 'Trouve le mot qui correspond à l’image.'
};

/*
   Les accents sont écrits : ces mots sont des modèles d'orthographe, et
   « GATEAU » ou « VELO » apprenaient à mal écrire. Chaque image ne désigne
   qu'un seul mot : « nuit » a disparu, sa lune se confondait avec « lune », de
   même que « roi », représenté par une couronne.

   `autres` : les mots que l'on forme avec les mêmes lettres. Sans image, ils
   sont justes eux aussi ; avec l'image, on explique pourquoi ce n'est pas eux.
*/
export const MOTS = [
  { m: 'CLÉ', i: '🔑' }, { m: 'FEU', i: '🔥' }, { m: 'COQ', i: '🐓' }, { m: 'ŒUF', i: '🥚' },
  { m: 'CHAT', i: '🐱' }, { m: 'LUNE', i: '🌙' }, { m: 'VÉLO', i: '🚲' }, { m: 'LOUP', i: '🐺' },
  { m: 'OURS', i: '🐻' }, { m: 'LION', i: '🦁', autres: ['LOIN'] }, { m: 'PAIN', i: '🥖' },
  { m: 'MAIN', i: '✋' }, { m: 'ROBE', i: '👗' },
  { m: 'POMME', i: '🍎' }, { m: 'FLEUR', i: '🌸' }, { m: 'CHIEN', i: '🐶', autres: ['NICHE', 'CHINE'] },
  { m: 'ARBRE', i: '🌳', autres: ['BARRE'] }, { m: 'TRAIN', i: '🚂', autres: ['RIANT', 'TIRAN'] },
  { m: 'LIVRE', i: '📖' }, { m: 'NUAGE', i: '☁️' }, { m: 'TIGRE', i: '🐯' },
  { m: 'SINGE', i: '🐵', autres: ['SIGNE'] }, { m: 'FUSÉE', i: '🚀' }, { m: 'AVION', i: '✈️' },
  { m: 'TENTE', i: '⛺', autres: ['NETTE'] }, { m: 'LAPIN', i: '🐰', autres: ['ALPIN'] },
  { m: 'POULE', i: '🐔', autres: ['LOUPE'] }, { m: 'SAPIN', i: '🎄' }, { m: 'VACHE', i: '🐮' },
  { m: 'BATEAU', i: '⛵' }, { m: 'MAISON', i: '🏠', autres: ['AIMONS'] }, { m: 'SOLEIL', i: '☀️' },
  { m: 'GÂTEAU', i: '🎂' }, { m: 'ÉTOILE', i: '⭐' }, { m: 'CAMION', i: '🚚' }, { m: 'CITRON', i: '🍋' },
  { m: 'BANANE', i: '🍌' }, { m: 'TORTUE', i: '🐢' }, { m: 'RENARD', i: '🦊' }, { m: 'CANARD', i: '🦆' },
  { m: 'TOMATE', i: '🍅' }, { m: 'FRAISE', i: '🍓' }, { m: 'COCHON', i: '🐷' },
  { m: 'DRAGON', i: '🐉', autres: ['GRONDA'] }, { m: 'BALLON', i: '🎈' },
  { m: 'POISSON', i: '🐟' }, { m: 'CHÂTEAU', i: '🏰' }, { m: 'ABEILLE', i: '🐝' },
  { m: 'GUITARE', i: '🎸' }, { m: 'CAROTTE', i: '🥕' }, { m: 'VOITURE', i: '🚗' }, { m: 'BALEINE', i: '🐳' },
  { m: 'MONTAGNE', i: '⛰️' }, { m: 'ESCARGOT', i: '🐌' }, { m: 'PAPILLON', i: '🦋' },
  { m: 'COURONNE', i: '👑' }, { m: 'ÉLÉPHANT', i: '🐘' },
  { m: 'CROCODILE', i: '🐊' }, { m: 'PARAPLUIE', i: '☂️' }, { m: 'CHAMPIGNON', i: '🍄' }
];

/** Longueur maximale des mots proposés à ce niveau. */
function plafond(niveau) {
  return [4, 4, 5, 5, 5, 6, 6, 7, 8, 10][Math.min(10, Math.max(1, Math.round(niveau))) - 1];
}

function corpus(niveau) {
  const max = plafond(niveau);
  const l = MOTS.filter((x) => x.m.length <= max);
  return l.length ? l : MOTS;
}

export function apercu(niveau) {
  const n = Math.min(10, Math.max(1, Math.round(niveau)));
  if (n <= 3) return 'un mot à reconnaître';
  if (n <= 6) return 'un mot à reconstituer, avec l’image';
  return 'un mot à reconstituer, sans l’image';
}

const CONSIGNES = {
  reconnaitre: 'Trouve le mot qui correspond à l’image.',
  avecImage: 'Remets les lettres dans l’ordre : l’image t’aidera.',
  sansImage: 'Remets les lettres dans l’ordre pour former un mot.'
};

/* Le palier est fixé au tirage, pour que la consigne annoncée soit la bonne. */
export function generer(niveau) {
  const n = Math.min(10, Math.max(1, Math.round(niveau)));
  const palier = n <= 3 ? 'reconnaitre' : n <= 6 ? 'avecImage' : 'sansImage';
  return { niveau: n, palier, consigne: CONSIGNES[palier] };
}

export function monter(conteneur, exercice, ctx) {
  const niveauCourant = ctx.niveau || (() => exercice.niveau);
  const DUREE = ctx.duree ?? meta.duree * 1000;

  let reussites = 0;
  let erreurs = 0;
  let fini = false;
  let essais = 0;

  const minuteurs = new Set();
  const attendre = (fn, ms) => {
    const id = setTimeout(() => { minuteurs.delete(id); fn(); }, ms);
    minuteurs.add(id);
    return id;
  };

  const image = el('div', {
    style: { fontSize: 'clamp(52px, 9vw, 96px)', lineHeight: '1', textAlign: 'center', minHeight: '1em' }
  });

  const zone = el('div', {
    style: {
      display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap', minHeight: '64px'
    }
  });

  const choix = el('div', {
    style: { display: 'flex', gap: 'clamp(10px, 2vw, 20px)', justifyContent: 'center', flexWrap: 'wrap' }
  });

  const message = el('div', {
    style: { textAlign: 'center', minHeight: '24px', fontSize: '16px', color: 'var(--u-texte-doux)' }
  });

  conteneur.append(el('div', {
    style: {
      flex: '1', minHeight: '0', display: 'flex', flexDirection: 'column',
      justifyContent: 'center', gap: 'clamp(12px, 2.6vh, 28px)'
    }
  }, image, zone, message, choix));

  /* ---- Palier 1 : reconnaître le mot --------------------------------- */

  function reconnaitre(niveau) {
    const liste = corpus(niveau);
    const bon = tirer('mots', liste, (x) => x.m);
    const options = new Set([bon.m]);
    while (options.size < 3 && options.size < liste.length) options.add(piocher(liste).m);

    image.textContent = bon.i;
    zone.replaceChildren();
    choix.replaceChildren(...[...options].sort(() => Math.random() - 0.5).map((mot) => {
      const b = el('button', {
        class: 'carte', type: 'button',
        style: {
          padding: '16px 22px', cursor: 'pointer', font: 'inherit', color: 'inherit',
          fontFamily: 'var(--u-police-titre)', fontWeight: '800',
          fontSize: 'clamp(22px, 3.2vw, 34px)', letterSpacing: '.08em'
        }
        // Dès le niveau 3, les mots s'affichent en minuscules, comme dans un livre.
      }, niveau >= 3 ? mot.toLowerCase() : mot);
      b.addEventListener('pointerdown', () => {
        if (mot === bon.m) gagne(b);
        else rate(b, () => { message.textContent = `Le mot était « ${bon.m} ».`; });
      });
      return b;
    }));

    anim.cascade(choix.children, { decalage: 70, depart: 0 });
  }

  /* ---- Palier 2 : reconstituer le mot -------------------------------- */

  function reconstituer(niveau, avecImage) {
    const bon = tirer('mots', corpus(niveau).filter((x) => x.m.length > 2), (x) => x.m);
    // Mélangées pour de vrai : jamais le mot déjà écrit dans l'ordre.
    let lettres = melanger([...bon.m]);
    for (let i = 0; i < 20 && lettres.join('') === bon.m; i++) lettres = melanger([...bon.m]);
    const saisie = [];

    image.textContent = avecImage ? bon.i : '';

    const cases = [...bon.m].map(() => el('div', {
      style: {
        width: 'clamp(38px, 5.6vw, 58px)', height: 'clamp(48px, 6.6vw, 68px)',
        borderRadius: '12px', display: 'grid', placeItems: 'center',
        border: '3px dashed color-mix(in srgb, var(--u-texte) 26%, transparent)',
        fontFamily: 'var(--u-police-titre)', fontWeight: '800',
        fontSize: 'clamp(22px, 3.2vw, 32px)'
      }
    }));
    zone.replaceChildren(...cases);

    const jetons = lettres.map((lettre) => {
      const b = el('button', {
        class: 'carte', type: 'button',
        style: {
          padding: '0', width: 'clamp(52px, 7vw, 72px)', height: 'clamp(52px, 7vw, 72px)',
          display: 'grid', placeItems: 'center', cursor: 'pointer',
          font: 'inherit', color: 'inherit',
          fontFamily: 'var(--u-police-titre)', fontWeight: '800',
          fontSize: 'clamp(24px, 3.4vw, 34px)'
        }
      }, lettre);

      b.addEventListener('pointerdown', () => {
        if (fini || b.disabled || saisie.length >= bon.m.length) return;
        b.disabled = true;
        b.style.opacity = '.28';
        saisie.push({ lettre, bouton: b });
        cases[saisie.length - 1].textContent = lettre;
        audio.son('touche');
        if (saisie.length === bon.m.length) verifier();
      });
      return b;
    });
    choix.replaceChildren(...jetons);

    // Retirer la dernière lettre posée : l'erreur doit rester réparable.
    const effacer = el('button', {
      class: 'bouton', type: 'button',
      style: { minHeight: '52px', padding: '0 18px', fontSize: '20px' }
    }, '⌫');
    effacer.addEventListener('pointerdown', () => {
      const dernier = saisie.pop();
      if (!dernier) return;
      dernier.bouton.disabled = false;
      dernier.bouton.style.opacity = '1';
      cases[saisie.length].textContent = '';
      audio.son('tap');
    });
    choix.appendChild(effacer);

    function verifier() {
      const propose = saisie.map((s) => s.lettre).join('');
      if (propose === bon.m) { gagne(zone); return; }
      if (bon.autres?.includes(propose)) {
        // Un autre vrai mot, avec les mêmes lettres. Sans image, c'est juste.
        if (!avecImage) { gagne(zone, `Bravo ! On peut aussi écrire « ${bon.m} ».`); return; }
        audio.son('presque');
        retour.echec(conteneur, `« ${propose} » existe, mais regarde l’image.`);
        attendre(rendre, 900);
        return;
      }
      rate(zone, () => {
        for (const [i, c] of cases.entries()) c.textContent = bon.m[i];
        message.textContent = `Le mot était « ${bon.m} ».`;
      });
      // On rend les lettres pour pouvoir réessayer.
      if (essais > 1) return;       // la réponse est affichée, on la laisse lire
      attendre(rendre, 700);
    }

    function rendre() {
        if (fini) return;
        for (const s of saisie) { s.bouton.disabled = false; s.bouton.style.opacity = '1'; }
        saisie.length = 0;
        for (const c of cases) c.textContent = '';
    }

    anim.cascade(choix.children, { decalage: 55, depart: 0 });
  }

  /* ---- Retours -------------------------------------------------------- */

  function gagne(cible, texte = 'Bravo !') {
    reussites++;
    audio.son('juste');
    anim.recompense(cible);
    retour.reussite(conteneur, texte);
    message.textContent = '';
    attendre(nouvelle, retour.DUREE_REUSSITE);
  }

  function rate(cible, montrerReponse) {
    essais++;
    audio.son('presque');
    anim.nonNon(cible);

    if (essais === 1) {
      retour.echec(conteneur, 'Presque ! Essaie encore.');
      return;
    }
    erreurs++;
    montrerReponse();
    retour.reponseMontree(conteneur, message.textContent);
    attendre(nouvelle, retour.DUREE_REPONSE);
  }

  function nouvelle() {
    if (fini) return;
    // Point de rupture : si le temps est écoulé, on conclut ICI, jamais au
    // milieu d'un exercice commencé.
    if (minuterie.doitFinir()) { terminer(); return; }
    essais = 0;
    message.textContent = '';
    // On garde le palier annoncé au départ pendant toute l'activité.
    const n = niveauCourant();
    if (exercice.palier === 'reconnaitre') reconnaitre(n);
    else reconstituer(n, exercice.palier === 'avecImage');
  }

  // Échéance douce : le temps écoulé ne coupe rien, il lève un drapeau que
  // l'activité consulte à ses points de rupture naturels.
  const minuterie = creerMinuterie({ duree: DUREE, terminer: () => terminer() });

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
