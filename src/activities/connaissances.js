/* =========================================================================
   Moteur de questions de connaissances.

   Nœuds marins, culture, scoutisme : même mécanique, contenus différents.
   Plutôt que trois activités qui se recopient, une fabrique et trois
   banques de questions. Ajouter un thème, c'est écrire une banque.

   Deux formes de question :
   - 'choix' : un énoncé, une illustration facultative, trois ou quatre
     réponses proposées.
   - 'ordre' : des étapes à remettre dans le bon ordre en les touchant.
     C'est ce que demandait le brief pour le nœud de chaise — on n'apprend
     pas à faire un nœud sur un écran, mais on peut en retenir la suite.

   Anti-frustration identique partout : réessayer, puis la bonne réponse se
   signale d'elle-même, et on passe à la suite sans commentaire.
   ========================================================================= */

import { el } from '../ui/dom.js';
import * as audio from '../core/audio.js';
import * as anim from '../core/anim.js';
import * as retour from '../ui/retour.js';
import { creerMinuterie } from './minuterie.js';
import { melanger, selonNiveau, indexPalier } from './tirage.js';

/**
 * @param {object} o
 * @param {string} o.id, o.nom
 * @param {[number,number]} o.ages
 * @param {{nom:string, questions:object[]}[]} [o.paliers]  questions écrites
 * @param {(niveau:number)=>object} [o.banque]  ou fonction qui en fabrique une
 * @param {(niveau:number)=>string} [o.resume] texte de l'aperçu de la roue
 */
export function creerActivite({
  id, nom, ages, duree = 80, type = 'culture', categorie = 'effort',
  consigne, domaine, paliers, banque, resume
}) {
  const meta = { id, nom, type, categorie, ages, duree, consigne, domaine };

  const poserQuestion = banque || ((niveau) => selonNiveau(id, paliers, niveau));
  const apercu = (niveau) => (resume ? resume(niveau)
    : paliers ? paliers[indexPalier(paliers, niveau)].nom : null);
  const generer = (niveau) => ({ niveau: Math.min(10, Math.max(1, Math.round(niveau))) });

  function monter(conteneur, exercice, ctx) {
    const niveauCourant = ctx.niveau || (() => exercice.niveau);
    const DUREE = ctx.duree ?? meta.duree * 1000;

    let reussites = 0;
    let erreurs = 0;
    let fini = false;
    let essais = 0;

    const minuteurs = new Set();
    const attendre = (fn, ms) => {
      const id2 = setTimeout(() => { minuteurs.delete(id2); fn(); }, ms);
      minuteurs.add(id2);
      return id2;
    };

    const illustration = el('div', {
      style: { textAlign: 'center', minHeight: '0', lineHeight: '1' }
    });

    const enonce = el('div', {
      style: {
        textAlign: 'center', fontFamily: 'var(--u-police-titre)', fontWeight: '700',
        fontSize: 'clamp(22px, 3.2vw, 38px)', lineHeight: '1.25',
        maxWidth: '32ch', margin: '0 auto', textWrap: 'balance'
      }
    });

    const reponses = el('div', {
      style: {
        display: 'flex', gap: 'clamp(10px, 1.8vw, 18px)', justifyContent: 'center',
        flexWrap: 'wrap', maxWidth: 'min(980px, 94vw)', margin: '0 auto'
      }
    });

    const message = el('div', {
      style: {
        textAlign: 'center', minHeight: '1.4em', fontSize: 'clamp(17px, 2vw, 22px)',
        fontWeight: '600', maxWidth: '52ch', margin: '0 auto', textWrap: 'balance'
      }
    });

    // Aide-mémoire facultatif (la table du morse, par exemple).
    const aideEl = el('div', {});

    conteneur.append(el('div', {
      style: {
        flex: '1', minHeight: '0', display: 'flex', flexDirection: 'column',
        justifyContent: 'center', gap: 'clamp(12px, 2.6vh, 26px)', overflowY: 'auto'
      }
    }, illustration, enonce, message, reponses, aideEl));

    /** Une réponse : du texte, ou un dessin fourni par la question. */
    function carteReponse(q, valeur) {
      const b = carteVide(q.rendu ? q.rendu(valeur) : valeur);
      b.dataset.valeur = valeur;
      return b;
    }

    function montrerAide(q) {
      if (q.aide && !aideEl.childNodes.length) aideEl.replaceChildren(q.aide());
    }

    function carteVide(contenu) {
      return el('button', {
        class: 'carte', type: 'button',
        style: {
          padding: '16px 24px', cursor: 'pointer', font: 'inherit', color: 'inherit',
          fontWeight: '600', fontSize: 'clamp(18px, 2.2vw, 25px)', lineHeight: '1.25',
          maxWidth: '340px', minWidth: '110px', minHeight: '76px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          textAlign: 'center'
        }
      }, contenu);
    }

    /* ---- Question à choix ------------------------------------------- */

    function poserChoix(q) {
      reponses.replaceChildren(...melanger(q.options).map((opt) => {
        const b = carteReponse(q, opt);
        b.addEventListener('pointerdown', () => {
          if (fini) return;
          if (opt === q.reponse) { gagne(b); return; }
          montrerAide(q);
          rate(b, () => {
            for (const autre of reponses.children) {
              if (autre.dataset.valeur === q.reponse) {
                autre.style.borderColor = 'var(--u-vert-ok)';
                autre.style.borderWidth = '4px';
                anim.recompense(autre);
              }
            }
            if (q.explication) message.textContent = q.explication;
          });
        });
        return b;
      }));
      anim.cascade(reponses.children, { decalage: 70, depart: 0 });
    }

    /* ---- Question à remettre dans l'ordre ---------------------------- */

    function poserOrdre(q) {
      let attendu = 0;
      let rates = 0;         // erreurs d'affilée sur la même étape
      const guider = () => { if (q.guide) message.textContent = q.guide(attendu); };
      guider();
      reponses.replaceChildren(...melanger(q.etapes).map((etape) => {
        const rang = el('span', {
          style: {
            display: 'inline-grid', placeItems: 'center', minWidth: '34px', height: '34px', flex: '0 0 auto',
            borderRadius: '50%', marginRight: '12px', fontWeight: '800', fontSize: '18px',
            background: 'color-mix(in srgb, var(--u-texte) 12%, transparent)'
          }
        }, '');

        const b = carteReponse(q, etape);
        b.prepend(rang);
        b.style.textAlign = 'left';

        b.addEventListener('pointerdown', () => {
          if (fini || b.disabled) return;
          if (etape === q.etapes[attendu]) {
            attendu++;
            b.disabled = true;
            rang.textContent = String(attendu);
            rates = 0;
            rang.style.background = 'var(--u-vert-ok)';
            rang.style.color = '#fff';
            b.style.borderColor = 'var(--u-vert-ok)';
            b.style.color = 'var(--u-texte)';
            audio.son('touche');
            if (attendu === q.etapes.length) gagne(reponses); else guider();
          } else {
            erreurs++;
            rates++;
            audio.son('presque');
            anim.nonNon(b);
            montrerAide(q);
            retour.echec(conteneur, 'Son tour viendra plus tard.');
            // Au bout de deux essais, l'étape attendue se signale d'elle-même.
            if (rates >= 2) {
              const bon = [...reponses.children].find((x) => !x.disabled && x.dataset.valeur === q.etapes[attendu]);
              if (bon) anim.recompense(bon);
            }
          }
        });
        return b;
      }));
      anim.cascade(reponses.children, { decalage: 60, depart: 0 });
    }

    /* ---- Retours ------------------------------------------------------ */

    function gagne(cible) {
      reussites++;
      audio.son('juste');
      anim.recompense(cible);
      retour.reussite(conteneur);
      message.textContent = '';
      attendre(nouvelle, retour.DUREE_REUSSITE);
    }

    function rate(cible, montrer) {
      essais++;
      audio.son('presque');
      anim.nonNon(cible);
      if (essais === 1) { retour.echec(conteneur, 'Presque ! Essaie encore.'); return; }
      erreurs++;
      montrer();
      retour.reponseMontree(conteneur, 'Voici la bonne réponse');
      attendre(nouvelle, retour.DUREE_REPONSE);
    }

    function nouvelle() {
      if (fini) return;
      // Point de rupture : jamais au milieu d'une question.
      if (minuterie.doitFinir()) { terminer(); return; }
      essais = 0;
      message.textContent = '';

      const q = poserQuestion(niveauCourant());
      enonce.textContent = q.enonce;
      aideEl.replaceChildren();
      if (q.aideVisible) montrerAide(q);
      illustration.replaceChildren();
      if (q.illustration) {
        illustration.appendChild(typeof q.illustration === 'string'
          ? el('span', { style: { fontSize: 'clamp(40px, 7vw, 72px)' } }, q.illustration)
          : q.illustration);
      }

      if (q.forme === 'ordre') poserOrdre(q); else poserChoix(q);
    }

    // Échéance douce : on ne coupe pas une question en cours de réponse.
    const minuterie = creerMinuterie({ duree: DUREE, terminer: () => terminer() });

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
