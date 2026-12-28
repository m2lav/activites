/* =========================================================================
   Le schéma en barres de la méthode de Singapour.

   Chaque quantité est une barre, dont la longueur suit la valeur. Ce que l'on
   cherche porte un point d'interrogation. Le schéma dit quelle opération
   faire : c'est lui, et non un mot de l'énoncé, qui doit guider l'enfant.

     { rangs: [{ nom?, accolade?, cases: [{ v, l, ecart?, t? }] }], droite? }

   v : ce qui est écrit · l : longueur · ecart : morceau de différence
   t : petite légende · accolade : total du rang · droite : total des rangs
   ========================================================================= */

import { el, svg } from './dom.js';

const MINIMUM = 0.17;      // une barre trop courte ne laisserait pas lire son nombre

export function schemaBarres(schema, { hauteur = 58 } = {}) {
  const brut = Math.max(...schema.rangs.map((r) => r.cases.reduce((s, c) => s + c.l, 0)));
  const large = (c) => Math.max(MINIMUM, c.l / brut);
  const total = Math.max(...schema.rangs.map((r) => r.cases.reduce((s, c) => s + large(c), 0)));
  const nomme = schema.rangs.some((r) => r.nom);
  const encre = 'color-mix(in srgb, var(--u-texte) 70%, transparent)';

  const nombre = (v, taille) => el('span', {
    style: {
      fontFamily: 'var(--u-police-titre)', fontWeight: '800', lineHeight: '1', fontSize: `${v === '?' ? Math.round(taille * 1.2) : taille}px`
    }
  }, String(v));

  const rangs = schema.rangs.map((r) => {
    const barre = el('div', {
      style: {
        display: 'flex', height: `${hauteur}px`, border: `3px solid ${encre}`, borderRadius: '8px', overflow: 'hidden'
      }
    }, ...r.cases.map((c, i) => el('div', {
      style: {
        // Multiplié : sous un total de 1, `flex` ne remplit pas toute la barre.
        flex: `${large(c) * 100} 1 0`, minWidth: '0', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: '2px',
        borderLeft: i ? `3px solid ${encre}` : 'none',
        background: c.v === '?' ? 'var(--u-carte)'
          : c.ecart ? 'color-mix(in srgb, var(--u-accent) 42%, var(--u-carte))'
            : 'color-mix(in srgb, var(--u-secondaire) 34%, var(--u-carte))'
      }
    }, c.v === '' ? null : nombre(c.v, Math.round(hauteur * 0.46)),
      c.t ? el('span', { style: { fontSize: '13px', lineHeight: '1', fontWeight: '600' } }, c.t) : null)));

    const part = r.cases.reduce((s, c) => s + large(c), 0) / total;
    return el('div', { style: { display: 'flex', alignItems: 'flex-end', gap: '10px' } },
      nomme ? el('div', {
        style: { width: '78px', flex: '0 0 auto', height: `${hauteur}px`, display: 'grid', alignItems: 'center', fontWeight: '700', fontSize: '17px', textAlign: 'right' }
      }, r.nom || '') : null,
      el('div', { style: { flex: '1', minWidth: '0' } },
        el('div', { style: { width: `${part * 100}%` } },
          r.accolade != null ? el('div', { style: { textAlign: 'center' } },
            nombre(r.accolade, Math.round(hauteur * 0.46)),
            accolade()) : null,
          barre)));
  });

  const colonne = el('div', {
    style: { flex: '1', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '12px' }
  }, ...rangs);

  return el('div', {
    dataset: { schema: 'oui' }, 'aria-hidden': 'true',
    style: { display: 'flex', alignItems: 'stretch', gap: '8px', width: '100%' }
  }, colonne, schema.droite != null ? el('div', {
    style: { display: 'flex', alignItems: 'center', gap: '10px' }
  }, el('div', {
    style: {
      alignSelf: 'stretch', width: '14px', border: `3px solid ${encre}`, borderLeft: 'none', borderRadius: '0 12px 12px 0'
    }
  }), nombre(schema.droite, Math.round(hauteur * 0.52))) : null);
}

/** Une accolade horizontale, étirée à la largeur de sa barre. */
function accolade() {
  return svg(`<svg viewBox="0 0 100 10" preserveAspectRatio="none" width="100%" height="13" style="display:block;margin:2px 0 3px">
    <path d="M1 10C1 5 3 5 8 5H44Q49 5 50 0Q51 5 56 5H92C97 5 99 5 99 10" fill="none" stroke-width="2.6"
      vector-effect="non-scaling-stroke" style="stroke:color-mix(in srgb, var(--u-texte) 70%, transparent)"/></svg>`);
}
