/* =========================================================================
   Tirage sans répétition.

   Un tirage au hasard pur repose la même question bien plus souvent qu'on ne
   l'imagine : sur six questions, près d'une sur deux était déjà passée. On
   tient donc un journal de ce qui a été posé, et l'on pioche parmi ce qui
   n'a pas été vu depuis le plus longtemps.

   Le journal est gardé d'une séance à l'autre sur l'appareil. Il ne contient
   que des empreintes de questions : aucun prénom, aucune réponse d'enfant.
   ========================================================================= */

const CLE = 'activites:deja-vu';
const MEMOIRE_MAX = 200;

let journal = null;

function charger() {
  if (journal) return journal;
  try { journal = JSON.parse(localStorage.getItem(CLE)) || {}; } catch { journal = {}; }
  return journal;
}

function sauver() {
  try { localStorage.setItem(CLE, JSON.stringify(journal)); } catch { /* sans mémoire, on joue quand même */ }
}

function empreinte(texte) {
  let h = 5381;
  for (let i = 0; i < texte.length; i++) h = ((h * 33) ^ texte.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

export function melanger(liste) {
  const t = [...liste];
  for (let i = t.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [t[i], t[j]] = [t[j], t[i]];
  }
  return t;
}

export const piocher = (liste) => liste[Math.floor(Math.random() * liste.length)];

/**
 * Tire un élément de `liste` parmi les moins récemment vus.
 * @param {string} banque  nom du journal
 * @param {Array} liste
 * @param {(x:any)=>string} texte  ce qui identifie l'élément
 */
export function tirer(banque, liste, texte = (x) => x.phrase || x.enonce) {
  const vus = charger()[banque] || (journal[banque] = []);
  const rang = new Map(vus.map((k, i) => [k, i]));

  // Jamais vus d'abord, puis du plus ancien au plus récent.
  const ordre = melanger(liste)
    .map((x) => ({ x, k: empreinte(texte(x)) }))
    .sort((a, b) => (rang.get(a.k) ?? -1) - (rang.get(b.k) ?? -1));

  // On choisit dans le premier quart : varié, mais jamais du tout récent.
  const { x, k } = ordre[Math.floor(Math.random() * Math.max(1, Math.floor(liste.length / 4)))];

  const i = vus.indexOf(k);
  if (i !== -1) vus.splice(i, 1);
  vus.push(k);
  if (vus.length > MEMOIRE_MAX) vus.splice(0, vus.length - MEMOIRE_MAX);
  sauver();
  return x;
}

/** Indice du palier pour un niveau de 1 à 10, réparti également. */
export function indexPalier(paliers, niveau) {
  const n = Math.min(10, Math.max(1, Math.round(niveau)));
  return Math.min(paliers.length - 1, Math.floor(((n - 1) * paliers.length) / 10));
}

/**
 * Question adaptée au niveau. Deux fois sur trois dans le palier courant, une
 * fois sur trois en révision d'un palier précédent : l'acquis se revoit.
 * @param {{nom:string, questions:Array}[]} paliers  du plus simple au plus dur
 */
export function selonNiveau(banque, paliers, niveau) {
  const i = indexPalier(paliers, niveau);
  const j = i === 0 || Math.random() < 0.67 ? i : Math.floor(Math.random() * i);
  return tirer(`${banque}:${j}`, paliers[j].questions);
}
