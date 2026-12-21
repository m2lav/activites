/* =========================================================================
   Moteur des exercices de français.

   Une phrase, un mot manquant, trois graphies au choix. La phrase complète
   est **lue à voix haute**, et un bouton permet de la réentendre.

   C'est tout l'intérêt du dispositif : à l'oral, « imposible » et
   « impossible » se prononcent exactement pareil. Entendre la phrase ne
   donne donc jamais la réponse — ça donne le mot, et il reste à savoir
   l'écrire. C'est très exactement l'exercice de la dictée, sans clavier.

   Anti-frustration en trois temps, comme partout ailleurs : on réessaie,
   puis on donne LA RÈGLE (pas la réponse), puis on montre la réponse.
   L'indice est une règle et non un indice-réponse : c'est ce qui fait la
   différence entre retenir un mot et comprendre une famille de mots.

   Une banque renvoie, pour un niveau :
     { phrase, options, reponse, regle }
   où `phrase` contient ___ à l'emplacement du mot manquant.
   ========================================================================= */

import { el } from '../ui/dom.js';
import * as audio from '../core/audio.js';
import * as store from '../core/store.js';
import * as anim from '../core/anim.js';
import * as retour from '../ui/retour.js';
import { creerMinuterie } from './minuterie.js';

const TROU = '___';

export function creerExercice({
  id, nom, ages, duree = 90, consigne, domaine = 'francais',
  type = 'lecture', categorie = 'effort', exigeSon = false, banque, resume
}) {
  const meta = { id, nom, type, categorie, ages, duree, consigne, domaine, exigeSon };

  const apercu = (niveau) => (resume ? resume(niveau) : null);
  const generer = (niveau) => ({ niveau: Math.min(10, Math.max(1, Math.round(niveau))) });

  function monter(conteneur, exercice, ctx) {
    const niveauCourant = ctx.niveau || (() => exercice.niveau);

    let reussites = 0;
    let erreurs = 0;
    let fini = false;
    let essais = 0;
    let q = null;

    const minuteurs = new Set();
    const attendre = (fn, ms) => {
      const id2 = setTimeout(() => { minuteurs.delete(id2); fn(); }, ms);
      minuteurs.add(id2);
      return id2;
    };

    const phraseEl = el('div', {
      style: {
        fontFamily: 'var(--u-police-titre)', fontWeight: '700',
        fontSize: 'clamp(20px, 2.9vw, 34px)', lineHeight: '1.5',
        textAlign: 'center', maxWidth: '26ch', margin: '0 auto'
      }
    });

    /*
       Le son est un CONFORT, jamais une condition.

       L'application sert souvent en voiture, son coupé : l'exercice doit
       rester entièrement soluble en silence, et c'est le cas — la phrase et
       les trois graphies sont à l'écran. Entendre la phrase ne fait que
       donner le mot, pas son orthographe.

       Quand le son est coupé, le bouton le dit et permet de le rallumer d'un
       seul appui : on ne découvre pas qu'on a raté la lecture après coup.
    */
    const ecouter = el('button', {
      class: 'bouton', type: 'button',
      style: { minHeight: '52px', padding: '0 20px', fontSize: '18px' }
    });

    function majEcouter() {
      const actif = audio.estActif();
      ecouter.textContent = actif ? '🔊 Réécouter' : '🔇 Son coupé — activer';
      ecouter.setAttribute('aria-label',
        actif ? 'Réécouter la phrase' : 'Activer le son');
    }

    ecouter.addEventListener('pointerdown', async () => {
      anim.appui(ecouter);
      if (!audio.estActif()) {
        audio.silence(false);
        majEcouter();
        await store.definirReglage('son_actif', true).catch(() => {});
      }
      if (q) audio.parler(phraseComplete(q));
    });
    majEcouter();

    const options = el('div', {
      style: {
        display: 'flex', gap: 'clamp(10px, 2vw, 22px)', justifyContent: 'center',
        flexWrap: 'wrap'
      }
    });

    const regleEl = el('div', {
      style: {
        textAlign: 'center', minHeight: '26px', fontSize: 'clamp(15px, 1.9vw, 19px)',
        color: 'var(--u-accent)', maxWidth: '34ch', margin: '0 auto', fontWeight: '600'
      }
    });

    conteneur.append(el('div', {
      style: {
        flex: '1', minHeight: '0', display: 'flex', flexDirection: 'column',
        justifyContent: 'center', alignItems: 'center',
        gap: 'clamp(12px, 2.8vh, 28px)', position: 'relative', overflowY: 'auto'
      }
    }, phraseEl, ecouter, regleEl, options));

    const phraseComplete = (question) => question.phrase.replace(TROU, question.reponse);

    /** La phrase, avec un creux bien visible à la place du mot. */
    function dessinerPhrase(rempli) {
      const [avant, apres] = q.phrase.split(TROU);
      phraseEl.replaceChildren(
        document.createTextNode(avant),
        el('span', {
          style: {
            display: 'inline-block', minWidth: '4.5em', padding: '0 10px',
            borderBottom: '4px solid color-mix(in srgb, var(--u-texte) 32%, transparent)',
            color: rempli ? 'var(--u-vert-ok)' : 'var(--u-texte-doux)',
            textAlign: 'center'
          }
        }, rempli || '?'),
        document.createTextNode(apres ?? '')
      );
    }

    function nouvelle() {
      if (fini) return;
      // Point de rupture : jamais au milieu d'une phrase en cours.
      if (minuterie.doitFinir()) { terminer(); return; }

      q = banque(niveauCourant());
      essais = 0;
      regleEl.textContent = '';
      dessinerPhrase(null);

      options.replaceChildren(...[...q.options].sort(() => Math.random() - 0.5).map((mot) => {
        const b = el('button', {
          class: 'carte', type: 'button',
          style: {
            padding: '14px 26px', cursor: 'pointer', font: 'inherit', color: 'inherit',
            fontFamily: 'var(--u-police-titre)', fontWeight: '800',
            fontSize: 'clamp(19px, 2.5vw, 29px)', minHeight: '64px'
          }
        }, mot);
        b.addEventListener('pointerdown', () => choisir(mot, b));
        return b;
      }));

      // On énonce la phrase entière : l'oral donne le mot, jamais sa graphie.
      // Sans son, la phrase et les trois graphies suffisent à trancher.
      majEcouter();
      audio.parler(phraseComplete(q));
      anim.cascade(options.children, { decalage: 70, depart: 0 });
    }

    function choisir(mot, bouton) {
      if (fini || !q) return;

      if (mot === q.reponse) {
        reussites++;
        audio.son('juste');
        anim.recompense(bouton);
        dessinerPhrase(mot);
        retour.reussite(conteneur);
        attendre(nouvelle, retour.DUREE_REUSSITE);
        return;
      }

      essais++;
      audio.son('presque');
      anim.nonNon(bouton);

      if (essais === 1) {
        // On donne la RÈGLE, pas la réponse : c'est elle qui se réutilise
        // sur les autres mots de la même famille.
        regleEl.textContent = q.regle || '';
        retour.echec(conteneur, 'Presque !');
        return;
      }

      erreurs++;
      dessinerPhrase(q.reponse);
      for (const autre of options.children) {
        if (autre.textContent === q.reponse) {
          autre.style.borderColor = 'var(--u-vert-ok)';
          anim.recompense(autre);
        }
      }
      retour.reponseMontree(conteneur, q.reponse);
      attendre(nouvelle, retour.DUREE_REPONSE);
    }

    const minuterie = creerMinuterie({
      duree: ctx.duree ?? meta.duree * 1000,
      terminer: () => terminer()
    });

    function terminer() {
      if (fini) return;
      fini = true;
      minuterie.arreter();
      for (const id2 of minuteurs) clearTimeout(id2);
      minuteurs.clear();
      ctx.surFin({ reussites, erreurs });
    }

    nouvelle();

    return function demonter() {
      fini = true;
      minuterie.arreter();
      for (const id2 of minuteurs) clearTimeout(id2);
      minuteurs.clear();
    };
  }

  return { meta, generer, monter, apercu };
}

/** Tire une entrée au hasard dans une liste. */
export const piocher = (liste) => liste[Math.floor(Math.random() * liste.length)];

/**
 * Choisit la banque correspondant au niveau.
 * `paliers` est un tableau de listes, du plus simple au plus difficile ; à
 * partir du niveau 4 on retire aussi des questions des paliers précédents,
 * pour que ce qui est acquis continue d'être revu.
 */
export function selonNiveau(paliers, niveau) {
  const n = Math.min(10, Math.max(1, Math.round(niveau)));
  const indexMax = Math.min(paliers.length - 1, Math.floor((n - 1) / 3));
  const disponibles = paliers.slice(0, indexMax + 1);
  // Deux tirages sur trois dans le palier courant, un sur trois en révision.
  const palier = (Math.random() < 0.66 || disponibles.length === 1)
    ? disponibles[indexMax]
    : piocher(disponibles.slice(0, indexMax));
  return piocher(palier);
}
