/* =========================================================================
   Espace parent.

   Protégé par un code à quatre chiffres, saisi au pavé dessiné — jamais au
   clavier système. Cinq sections : les enfants, le mode test, le suivi, les
   réglages, la sauvegarde.

   Rappel de cadrage : le réglage de la difficulté ne vit PAS ici. Il se fait
   en cours de jeu, à la roue (lot 3). Cet écran ne fait que montrer où en
   sont les niveaux.
   ========================================================================= */

import { el } from '../ui/dom.js';
import * as store from '../core/store.js';
import { cleJeu } from '../core/store.js';
import * as audio from '../core/audio.js';
import * as anim from '../core/anim.js';
import {
  UNIVERS, AMBIANCES, manifeste, palette, appliquer,
  ambianceActive, definirAmbiance, universActif
} from '../core/univers.js';
import { creerPave } from '../ui/pave-numerique.js';
import { aller, retour } from '../core/router.js';
import { vider as viderBandeau } from '../ui/bandeau.js';
import { CATALOGUE, DOMAINES } from '../activities/index.js';

export async function creer() {
  viderBandeau();

  const scene = el('div', {
    style: { flex: '1', minHeight: '0', display: 'flex', flexDirection: 'column' }
  });

  const element = el('div', { class: 'ecran' }, scene);

  const codeAttendu = String(await store.reglage('code_parent') ?? '1234');

  /* ---- Verrou --------------------------------------------------------- */

  function montrerVerrou() {
    const pave = creerPave({
      longueurMax: 4,
      affichage: 'points',
      validerAuto: true,
      surValider(valeur) {
        if (valeur === codeAttendu) {
          audio.son('juste');
          montrerContenu();
        } else {
          pave.refuser();
        }
      }
    });

    const annuler = el('button', { class: 'bouton', type: 'button' }, '← Retour');
    annuler.addEventListener('pointerdown', () => { anim.appui(annuler); retour(); });

    const bloc = el('div', {
      class: 'cascade',
      style: {
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        gap: '18px', margin: 'auto'
      }
    },
      el('div', { style: { fontSize: '42px' } }, '🔒'),
      el('h1', { class: 'titre', style: { margin: '0', fontSize: 'clamp(24px, 3.4vw, 36px)' } },
        'Espace parent'),
      pave.element,
      annuler
    );

    scene.replaceChildren(bloc);
    anim.cascade(bloc.children, { decalage: 70, depart: 60 });
  }

  /* ---- Contenu -------------------------------------------------------- */

  async function montrerContenu() {
    const profils = await store.profils();
    const sections = el('div', {
      class: 'cascade',
      style: { display: 'flex', flexDirection: 'column', gap: '18px' }
    },
      await sectionEnfants(profils),
      sectionTest(profils),
      await sectionSuivi(profils),
      await sectionReglages(),
      sectionSauvegarde(),
      el('p', {
        style: { margin: '0', fontSize: '14px', textAlign: 'center', color: 'var(--u-texte-doux)' }
      }, 'Les personnages et les décors ont été créés avec l’intelligence artificielle : celle de Canva pour les pompiers et les princesses, Claude pour les autres.')
    );

    const fermer = el('button', { class: 'bouton', type: 'button' }, '← Retour');
    fermer.addEventListener('pointerdown', () => { anim.appui(fermer); audio.son('tap'); retour(); });

    const enveloppe = el('div', {
      style: {
        flex: '1', minHeight: '0', overflowY: 'auto',
        WebkitOverflowScrolling: 'touch', paddingRight: '4px'
      }
    }, sections);

    const controle = el('button', {
      class: 'bouton', type: 'button',
      'aria-label': 'Contrôle technique',
      style: { width: 'var(--touche-min)', padding: '0', fontSize: '20px', marginLeft: 'auto' }
    }, '🩺');
    controle.addEventListener('pointerdown', () => {
      anim.appui(controle);
      aller('diagnostic', { profil: profils[0] });
    });

    scene.replaceChildren(
      el('div', {
        style: {
          display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '14px'
        }
      },
        fermer,
        el('h1', { class: 'titre', style: { margin: '0', fontSize: 'clamp(22px, 3vw, 32px)' } },
          'Espace parent'),
        controle
      ),
      enveloppe
    );
    anim.cascade(sections.children, { decalage: 90, depart: 60 });
  }

  return {
    element,
    apresMontage() { montrerVerrou(); }
  };
}

/* ---- Les enfants ------------------------------------------------------ */

const AGE_MIN = 2, AGE_MAX = 12;

/** Prénom, âge et univers de chaque enfant. Tout s'enregistre aussitôt. */
async function sectionEnfants(profils) {
  const manifestes = (await Promise.all(UNIVERS.map((id) => manifeste(id).catch(() => null)))).filter(Boolean);
  return bloc('Les enfants', profils.map((p) => carteEnfant(p, manifestes)));
}

function carteEnfant(p, manifestes) {
  const petit = { fontSize: '14px', color: 'var(--u-texte-doux)' };

  const prenom = el('input', {
    type: 'text', value: p.prenom, maxLength: 20, 'aria-label': 'Prénom',
    autocomplete: 'off', autocapitalize: 'words', spellcheck: false,
    style: {
      font: 'inherit', fontWeight: '700', fontSize: '20px', width: '230px',
      minHeight: '52px', padding: '0 14px', borderRadius: '14px', color: 'var(--u-texte)',
      background: 'color-mix(in srgb, var(--u-fond) 55%, transparent)',
      border: '2px solid color-mix(in srgb, var(--u-texte) 22%, transparent)'
    }
  });
  prenom.addEventListener('input', async () => {
    const valeur = prenom.value.trim();
    if (!valeur) return;                 // un prénom vide n'est jamais enregistré
    p.prenom = valeur;
    for (const e of document.querySelectorAll('[data-nom-de]')) {
      if (e.dataset.nomDe === p.id) e.textContent = valeur;
    }
    for (const e of document.querySelectorAll('[data-initiale-de]')) {
      if (e.dataset.initialeDe === p.id) e.textContent = valeur[0];
    }
    await store.ecrire('profils', p);
  });
  prenom.addEventListener('blur', () => { prenom.value = p.prenom; });
  prenom.addEventListener('keydown', (e) => { if (e.key === 'Enter') prenom.blur(); });

  const age = el('strong', { style: { minWidth: '68px', textAlign: 'center' } }, `${p.age} ans`);
  const pas = (delta, signe, libelle) => {
    const b = el('button', {
      class: 'bouton', type: 'button', 'aria-label': libelle,
      style: { width: '52px', minHeight: '52px', padding: '0', borderRadius: '50%', fontSize: '24px' }
    }, signe);
    b.addEventListener('pointerdown', async () => {
      const valeur = Math.min(AGE_MAX, Math.max(AGE_MIN, p.age + delta));
      anim.appui(b);
      if (valeur === p.age) return;
      audio.son('touche');
      age.textContent = `${valeur} ans`;
      await store.changerAge(p, valeur);
    });
    return b;
  };

  const choix = manifestes.map((m) => {
    const b = el('button', {
      type: 'button', class: 'bouton', dataset: { univers: m.id },
      style: { minHeight: '48px', padding: '0 16px', fontSize: '15px' }
    }, `${m.mascotte || ''} ${m.nom}`.trim());
    b.addEventListener('pointerdown', async () => {
      anim.appui(b);
      audio.son('tap');
      p.univers_prefere = m.id;
      p.univers_debloques = [...new Set([...(p.univers_debloques || []), m.id])];
      marquer();
      await store.ecrire('profils', p);
    });
    return b;
  });
  const marquer = () => {
    for (const b of choix) {
      const oui = b.dataset.univers === p.univers_prefere;
      b.setAttribute('aria-pressed', String(oui));
      b.style.background = oui ? 'var(--u-primaire)' : '';
      b.style.color = oui ? 'var(--u-sur-primaire)' : '';
    }
  };
  marquer();

  return el('div', { class: 'carte', dataset: { enfant: p.id }, style: { display: 'grid', gap: '12px' } },
    el('div', { style: { display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' } },
      prenom,
      el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' } },
        pas(-1, '−', 'Un an de moins'), age, pas(1, '+', 'Un an de plus'))),
    el('div', { style: petit }, 'Son univers :'),
    el('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } }, ...choix));
}

/* ---- Mode test -------------------------------------------------------- */

/**
 * Enchaîne toutes les activités jouables par un enfant, dans l'ordre du
 * catalogue, vingt secondes chacune, avec un bouton pour passer à la
 * suivante. Rien n'est enregistré dans le suivi : c'est une planche
 * d'essai, pas une séance.
 */
function sectionTest(profils) {
  const boutons = profils.map((p) => {
    const b = el('button', {
      class: 'bouton', type: 'button',
      style: { minHeight: '48px', padding: '0 18px', fontSize: '16px' }
    }, '▶ ', el('span', { dataset: { nomDe: p.id } }, p.prenom));

    b.addEventListener('pointerdown', async () => {
      anim.appui(b);
      audio.son('juste');
      // On bascule dans l'univers de l'enfant : sans ça le test se jouerait
      // avec la mascotte et les couleurs d'un autre, ce qui fausse le jugement.
      await appliquer(p.univers_prefere).catch(() => {});
      await aller('seance', { profil: p, dureeMinutes: 10, mode: 'test' });
    }, { once: true });

    return b;
  });

  return bloc('Mode test', [
    el('div', { class: 'carte', style: { display: 'grid', gap: '10px' } },
      el('p', { style: { margin: '0', fontSize: '14px', color: 'var(--u-texte-doux)' } },
        'Toutes les activités de l’enfant défilent, une vingtaine de secondes chacune. Le bouton ⏭ permet de passer à la suivante. Rien n’est enregistré dans le suivi.'),
      el('div', { style: { display: 'flex', gap: '10px', flexWrap: 'wrap' } }, ...boutons)
    )
  ]);
}

/* ---- Suivi ------------------------------------------------------------ */

async function sectionSuivi(profils) {
  const cartes = [];

  for (const p of profils) {
    const sessions = await store.sessionsDe(p.id).catch(() => []);
    const activites = sessions.flatMap((s) => s.activites || []);
    const reussites = activites.reduce((s, a) => s + (a.reussites || 0), 0);
    const erreurs = activites.reduce((s, a) => s + (a.erreurs || 0), 0);
    const secondes = sessions.reduce((s, x) => s + (x.duree_reelle || 0), 0);
    const niveaux = (await store.difficultes(p.id)) || {};

    // Par jeu, et non plus par grande famille : « Culture 60 % » mélangeait le
    // morse, les nœuds et l'histoire, et ne disait pas quoi travailler.
    const parJeu = new Map();
    for (const a of activites) {
      const j = parJeu.get(a.id) || { r: 0, e: 0, temps: [] };
      j.r += a.reussites || 0;
      j.e += a.erreurs || 0;
      if (a.tempsMoyen != null) j.temps.push(a.tempsMoyen);
      parJeu.set(a.id, j);
    }

    const metas = CATALOGUE.map((m) => m.meta);
    const groupes = DOMAINES.map((d) => {
      const jeux = metas.filter((m) => m.domaine === d.id && parJeu.has(m.id));
      return jeux.length && el('div', { style: { display: 'grid', gap: '6px' } },
        el('strong', { style: { fontSize: '15px' } }, d.nom),
        ...jeux.map((m) => ligneJeu(m, parJeu.get(m.id), niveaux)));
    }).filter(Boolean);

    const jamais = metas
      .filter((m) => p.age >= m.ages[0] && p.age <= m.ages[1] && !parJeu.has(m.id))
      .map((m) => m.nom);

    cartes.push(el('div', { class: 'carte', style: { display: 'grid', gap: '12px' } },
      el('div', { style: { display: 'flex', alignItems: 'center', gap: '12px' } },
        el('div', {
          style: {
            width: '34px', height: '34px', borderRadius: '50%',
            background: p.couleur, display: 'grid', placeItems: 'center',
            fontWeight: '800', color: '#fff'
          },
          dataset: { initialeDe: p.id }
        }, p.prenom[0]),
        el('strong', { style: { fontSize: '19px' }, dataset: { nomDe: p.id } }, p.prenom),
        el('span', { style: { marginLeft: 'auto', fontSize: '14px', color: 'var(--u-texte-doux)' } },
          sessions.length
            ? `${pluriel(sessions.length, 'séance')} · ${Math.max(1, Math.round(secondes / 60))} min · ${pluriel(reussites, 'réussite')}`
            : 'Aucune séance pour l’instant')
      ),
      groupes.length ? el('div', { style: { display: 'grid', gap: '14px' } }, ...groupes) : null,
      sessions.length && jamais.length ? el('p', {
        style: { margin: '0', fontSize: '14px', color: 'var(--u-texte-doux)' }
      }, `Pas encore essayés : ${jamais.join(', ')}.`) : null
    ));
  }

  return bloc('Suivi', cartes);
}

const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

function ligneJeu(meta, d, niveaux) {
  const total = d.r + d.e;
  const taux = total ? Math.round((d.r / total) * 100) : null;
  const niveau = niveaux[cleJeu(meta.id)] ?? niveaux[meta.type] ?? 5;
  const moyen = d.temps.length
    ? Math.round(d.temps.reduce((s, t) => s + t, 0) / d.temps.length) : null;

  return el('div', {
    style: {
      display: 'grid', gridTemplateColumns: '1.2fr 84px 1fr 56px',
      alignItems: 'center', gap: '12px', fontSize: '15px'
    }
  },
    el('span', {}, meta.nom + (moyen != null ? ` · ${Math.max(1, moyen)} s par réponse` : '')),
    el('span', { style: { fontWeight: '700', textAlign: 'center' } }, `niveau ${niveau}`),
    jauge(taux),
    el('span', { style: { textAlign: 'right', color: 'var(--u-texte-doux)' } },
      taux == null ? '' : `${taux} %`)
  );
}

function jauge(taux) {
  if (taux == null) {
    return el('span', { style: { fontSize: '13px', color: 'var(--u-texte-doux)', opacity: '.6' } },
      'pas encore de réponse');
  }
  return el('div', {
    style: {
      height: '10px', borderRadius: '999px', overflow: 'hidden',
      background: 'color-mix(in srgb, var(--u-texte) 12%, transparent)'
    }
  }, el('div', {
    style: {
      height: '100%', width: `${taux}%`,
      background: 'var(--u-secondaire)', borderRadius: '999px'
    }
  }));
}

/* ---- Réglages --------------------------------------------------------- */

async function sectionReglages() {
  const contenus = [];

  contenus.push(await choixAmbiance());

  // Son
  const sonActif = await store.reglage('son_actif');
  contenus.push(interrupteur('Son et musique', sonActif !== false, async (v) => {
    audio.silence(!v);
    await store.definirReglage('son_actif', v);
  }));

  // Code parent
  const zoneCode = el('div', { style: { display: 'grid', gap: '10px' } });
  const changer = el('button', { class: 'bouton', type: 'button' }, 'Changer le code');
  changer.addEventListener('pointerdown', () => {
    anim.appui(changer);
    const message = el('p', { style: { fontSize: '14px', color: 'var(--u-texte-doux)', margin: '0' } },
      'Saisissez le nouveau code à quatre chiffres.');
    const pave = creerPave({
      longueurMax: 4,
      affichage: 'chiffres',   // visible : un code saisi à l'aveugle se perd
      validerAuto: true,
      async surValider(valeur) {
        if (valeur.length !== 4) { pave.refuser(); return; }
        await store.definirReglage('code_parent', valeur);
        audio.son('recompense');
        zoneCode.replaceChildren(el('p', {
          style: { color: 'var(--u-secondaire)', fontSize: '15px', margin: '0' }
        }, `Nouveau code enregistré : ${valeur}`), changer);
      }
    });
    zoneCode.replaceChildren(message, pave.element);
  });
  zoneCode.appendChild(changer);
  contenus.push(el('div', { class: 'carte', style: { display: 'grid', gap: '10px' } },
    el('strong', {}, 'Code parent'), zoneCode));

  return bloc('Réglages', contenus);
}

/**
 * Choix de l'ambiance globale.
 *
 * Phase d'essai : les trois pistes cohabitent pour qu'on puisse les comparer
 * sur l'iPad, en vrai, plutôt que sur une capture. Une fois la décision prise,
 * on gardera la retenue et cette section disparaîtra.
 */
async function choixAmbiance() {
  const reference = universActif() || 'mer';
  const m = await manifeste(reference).catch(() => null);
  const courante = ambianceActive();

  const cartes = AMBIANCES.map((a) => {
    const p = m ? palette(m, a.id) : {};

    const echantillon = el('div', {
      style: {
        height: '54px', borderRadius: '10px', background: p.fond || '#888',
        border: '1px solid color-mix(in srgb, var(--u-texte) 18%, transparent)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px'
      }
    }, ...['primaire', 'secondaire', 'accent'].map((c) => el('div', {
      style: { width: '17px', height: '17px', borderRadius: '50%', background: p[c] || '#555' }
    })));

    const b = el('button', {
      type: 'button',
      style: {
        flex: '1 1 150px', minWidth: '140px', padding: '12px', cursor: 'pointer',
        display: 'grid', gap: '8px', textAlign: 'left',
        font: 'inherit', color: 'inherit',
        background: 'color-mix(in srgb, var(--u-carte) 55%, transparent)',
        borderRadius: '14px',
        border: `2px solid ${a.id === courante ? 'var(--u-secondaire)' : 'transparent'}`
      },
      dataset: { ambiance: a.id }
    },
      echantillon,
      el('strong', { style: { fontSize: '16px' } }, a.nom),
      el('span', { style: { fontSize: '13px', color: 'var(--u-texte-doux)' } }, a.description)
    );

    b.addEventListener('pointerdown', async () => {
      anim.appui(b);
      audio.son('tap');
      await definirAmbiance(a.id);
      await store.definirReglage('ambiance', a.id);
      for (const autre of cartes) {
        autre.style.borderColor = autre.dataset.ambiance === a.id
          ? 'var(--u-secondaire)' : 'transparent';
      }
    });

    return b;
  });

  return el('div', { class: 'carte', style: { display: 'grid', gap: '12px' } },
    el('strong', {}, 'Ambiance'),
    el('p', { style: { margin: '0', fontSize: '14px', color: 'var(--u-texte-doux)' } },
      'Touchez une ambiance pour l’essayer : le changement est immédiat.'),
    el('div', { style: { display: 'flex', gap: '10px', flexWrap: 'wrap' } }, ...cartes)
  );
}

function interrupteur(libelle, valeurInitiale, surChangement) {
  let valeur = valeurInitiale;
  const b = el('button', {
    class: 'bouton', type: 'button',
    style: { minHeight: '46px', padding: '0 18px' }
  }, valeur ? 'Activé' : 'Coupé');

  b.addEventListener('pointerdown', async () => {
    valeur = !valeur;
    b.textContent = valeur ? 'Activé' : 'Coupé';
    anim.appui(b);
    await surChangement(valeur);
  });

  return el('div', {
    class: 'carte',
    style: { display: 'flex', alignItems: 'center', gap: '14px' }
  }, el('strong', { style: { flex: '1' } }, libelle), b);
}

/* ---- Sauvegarde ------------------------------------------------------- */

function sectionSauvegarde() {
  const message = el('p', {
    style: { fontSize: '14px', color: 'var(--u-texte-doux)', margin: '0' }
  }, 'Toutes les données restent sur cet iPad. Si l’application est retirée de l’écran d’accueil, elles sont effacées : pensez à en garder une copie de temps en temps.');

  const zone = el('textarea', {
    class: 'selectionnable',
    placeholder: 'Pour restaurer une sauvegarde, collez-la ici.',
    rows: 4,
    style: {
      width: '100%', font: 'inherit', fontSize: '13px',
      fontFamily: 'ui-monospace, Menlo, monospace',
      background: 'color-mix(in srgb, var(--u-fond) 55%, transparent)',
      color: 'var(--u-texte)', borderRadius: '12px', padding: '10px',
      border: '2px solid color-mix(in srgb, var(--u-texte) 16%, transparent)',
      resize: 'vertical'
    }
  });

  const retourUtilisateur = el('p', {
    style: { fontSize: '14px', margin: '0', minHeight: '20px', color: 'var(--u-secondaire)' }
  }, '');

  const copier = el('button', { class: 'bouton', type: 'button' }, '📋 Copier la sauvegarde');
  copier.addEventListener('pointerdown', async () => {
    anim.appui(copier);
    const texte = await store.exporterJSON();
    zone.value = texte;
    try {
      await navigator.clipboard.writeText(texte);
      retourUtilisateur.textContent = 'La sauvegarde est copiée. Collez-la dans une note ou dans un e-mail.';
    } catch {
      // Le presse-papiers est parfois refusé : le texte reste sélectionnable.
      retourUtilisateur.textContent = 'La copie a été refusée. Sélectionnez le texte ci-dessous, puis copiez-le.';
    }
  });

  const restaurer = el('button', { class: 'bouton', type: 'button' }, '↩︎ Restaurer');
  restaurer.addEventListener('pointerdown', async () => {
    anim.appui(restaurer);
    try {
      await store.importerJSON(zone.value);
      audio.son('recompense');
      retourUtilisateur.textContent = 'La sauvegarde est restaurée. Fermez l’application, puis rouvrez-la.';
    } catch (e) {
      audio.son('presque');
      anim.nonNon(zone);
      retourUtilisateur.style.color = 'var(--u-accent)';
      retourUtilisateur.textContent = e.message;
    }
  });

  return bloc('Sauvegarde', [
    el('div', { class: 'carte', style: { display: 'grid', gap: '12px' } },
      message,
      el('div', { style: { display: 'flex', gap: '10px', flexWrap: 'wrap' } }, copier, restaurer),
      zone,
      retourUtilisateur
    )
  ]);
}

/* ---- Habillage commun -------------------------------------------------- */

function bloc(titre, contenus) {
  return el('section', { style: { display: 'grid', gap: '10px' } },
    el('h2', {
      style: {
        fontFamily: 'var(--u-police-titre)', fontSize: '15px', letterSpacing: '.08em',
        textTransform: 'uppercase', color: 'var(--u-texte-doux)', margin: '0'
      }
    }, titre),
    ...contenus.filter(Boolean)
  );
}
