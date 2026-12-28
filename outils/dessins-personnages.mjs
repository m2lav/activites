/* =========================================================================
   Les personnages dessinés sans Canva : police, dinosaures, mer, louveteaux.

   Un seul squelette pour tous, trois poses. Le visage et la tenue ne sont
   décrits qu'une fois : le personnage est donc le même d'une pose à l'autre.

     node outils/dessins-personnages.mjs <dossier de sortie>
   ========================================================================= */

import fs from 'node:fs';
import path from 'node:path';

/* ---- Outils de tracé ---------------------------------------------------- */

const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const f = (p) => p.map((v) => v.toFixed(1)).join(' ');

/** Un membre : deux segments, l'articulation arrondie. `fin` le raccourcit. */
function membre([a, b, c], fin = 1) {
  const bout = fin >= 1 ? c : mix(b, c, Math.max(fin, 0.56));
  return `M${f(a)}L${f(mix(a, b, 0.45))}Q${f(b)} ${f(mix(b, c, 0.55))}L${f(bout)}`;
}
const trait = (d, couleur, largeur, extra = '') =>
  `<path d="${d}" fill="none" stroke="${couleur}" stroke-width="${largeur}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const forme = (d, couleur, extra = '') => `<path d="${d}" fill="${couleur}" ${extra}/>`;
const rond = (x, y, r, c, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${extra}/>`;
const ovale = (x, y, rx, ry, c, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${extra}/>`;

/* ---- Les trois poses ---------------------------------------------------- */

// Le bras droit du personnage est à gauche de l'image.
const POSES = {
  explique: {
    brasA: [[172, 262], [104, 352], [100, 246]], mainA: 'index',
    brasB: [[308, 262], [352, 352], [350, 440]], mainB: 'pendante',
    jambes: [[[205, 470], [201, 580], [198, 690]], [[275, 470], [279, 580], [282, 690]]],
    pieds: [0, 0], tete: 0, corps: 0, visage: 'ouvert'
  },
  felicite: {
    brasA: [[176, 262], [104, 222], [76, 122]], mainA: 'poing',
    brasB: [[304, 262], [376, 222], [404, 122]], mainB: 'poing',
    jambes: [[[205, 470], [172, 560], [150, 650]], [[275, 470], [322, 545], [306, 640]]],
    pieds: [16, -20], tete: -4, corps: 2, visage: 'joie'
  },
  encourage: {
    brasA: [[172, 266], [112, 368], [206, 262]], mainA: 'menton',
    brasB: [[308, 262], [398, 338], [318, 408]], mainB: 'hanche',
    jambes: [[[205, 470], [201, 580], [198, 690]], [[275, 470], [279, 580], [282, 690]]],
    pieds: [0, 0], tete: -8, corps: 0, visage: 'doux'
  }
};

/* ---- Visage ------------------------------------------------------------- */

function visage(genre, o = {}) {
  const { yeux = '#3a2419', sourcils = '#4a2c1b', joues = '#f79a90', ecart = 32, y = 142, yb = 178, sansSourcils } = o;
  const g = 240 - ecart, d = 240 + ecart;
  const s = [];
  s.push(rond(g - 13, y + 25, 13, joues, 'opacity=".75"'), rond(d + 13, y + 25, 13, joues, 'opacity=".75"'));
  if (genre === 'joie') {
    for (const x of [g, d]) s.push(trait(`M${x - 11} ${y + 4}Q${x} ${y - 12} ${x + 11} ${y + 4}`, yeux, 5.5));
  } else {
    for (const x of [g, d]) s.push(ovale(x, y, 8.6, 11, yeux), rond(x + 3, y - 4, 2.6, '#fff', 'opacity=".9"'));
  }
  if (!sansSourcils) {
    const h = genre === 'joie' ? y - 27 : y - 25;
    s.push(trait(`M${g - 13} ${h + 4}Q${g - 2} ${h - 6} ${g + 11} ${h + 1}`, sourcils, 5));
    s.push(trait(`M${d + 13} ${h + 4 - (genre === 'doux' ? 4 : 0)}Q${d + 2} ${h - 6 - (genre === 'doux' ? 5 : 0)} ${d - 11} ${h + 1}`, sourcils, 5));
  }
  if (genre === 'doux') {
    s.push(trait(`M222 ${yb}Q240 ${yb + 14} 258 ${yb - 2}`, '#8f3f33', 5));
  } else {
    const l = genre === 'joie' ? 27 : 23, p = genre === 'joie' ? 32 : 25, b = yb - 6;
    const id = `b${genre}`;
    s.push(`<clipPath id="${id}"><path d="M${240 - l} ${b}Q240 ${b + 7} ${240 + l} ${b}Q${240 + l - 3} ${b + p} 240 ${b + p}Q${240 - l + 3} ${b + p} ${240 - l} ${b}Z"/></clipPath>`);
    s.push(`<g clip-path="url(#${id})">${ovale(240, b + p / 2, l + 6, p, '#a5322f')}${ovale(240, b + p + 1, l * 0.62, p * 0.42, '#f08078')}<rect x="${240 - l}" y="${b - 4}" width="${2 * l}" height="11.5" fill="#fff"/></g>`);
  }
  return s.join('');
}

/* ---- Mains -------------------------------------------------------------- */

function main(genre, [x, y], c, ombre, cote) {
  const t = (d, l = 3.2) => trait(d, ombre, l);
  if (genre === 'index') {
    return trait(`M${x - 2} ${y - 10}L${x - 3} ${y - 56}`, c, 15)
      + `<rect x="${x - 23}" y="${y - 24}" width="45" height="43" rx="18" fill="${c}"/>`
      + trait(`M${x + 13} ${y - 12}Q${x + 2} ${y - 5} ${x - 8} ${y - 2}`, c, 14)
      + t(`M${x + 15} ${y - 4}Q${x + 3} ${y + 1} ${x - 7} ${y + 4}`) + t(`M${x + 5} ${y - 21}L${x + 5} ${y - 13}`);
  }
  if (genre === 'poing') {
    return `<rect x="${x - 23}" y="${y - 25}" width="46" height="44" rx="18" fill="${c}"/>`
      + t(`M${x - 8} ${y - 22}V${y - 9}M${x + 3} ${y - 23}V${y - 10}M${x + 13} ${y - 20}V${y - 9}`)
      + trait(`M${x - cote * 16} ${y + 2}Q${x - cote * 2} ${y + 3} ${x + cote * 7} ${y - 2}`, c, 12) + t(`M${x - cote * 14} ${y + 9}Q${x} ${y + 10} ${x + cote * 10} ${y + 3}`);
  }
  if (genre === 'menton') {
    return trait(`M${x + 6} ${y - 8}L${x + 24} ${y - 39}`, c, 14)
      + `<rect x="${x - 16}" y="${y - 27}" width="50" height="40" rx="18" fill="${c}"/>`
      + t(`M${x + 14} ${y - 14}L${x + 30} ${y - 12}M${x + 12} ${y - 4}L${x + 28} ${y - 2}`);
  }
  if (genre === 'hanche') return `<rect x="${x - 26}" y="${y - 20}" width="42" height="36" rx="16" fill="${c}"/>` + t(`M${x - 23} ${y - 5}H${x - 9}M${x - 21} ${y + 4}H${x - 9}`);
  return ovale(x, y + 8, 18, 24, c) + trait(`M${x - 13} ${y}L${x - 17} ${y + 15}`, c, 11) + t(`M${x} ${y + 17}V${y + 27}`);
}

/* ---- Assemblage --------------------------------------------------------- */

function personnage(p, nom) {
  const pose = POSES[nom];
  const bras = (pts, genre, cote) => {
    const d = membre(pts);
    const l = p.bras || 42;
    let s = `<g clip-path="url(#torse)">${trait(membre([mix(pts[0], pts[1], 0.24), pts[1], pts[2]]), p.couture, l + 7, 'style="stroke-linecap:butt"')}</g>`;
    s += trait(d, p.peau, l * 0.8);
    if (p.manche) {
      const m = membre(pts, p.longueurManche ?? 0.86);
      s += trait(m, p.manche, l, 'style="stroke-linecap:butt"') + rond(pts[0][0], pts[0][1], l / 2, p.manche);
      if (p.rayures) s += trait(m, p.rayures, l, 'style="stroke-linecap:butt" stroke-dasharray="9 13" stroke-dashoffset="-14"');
      if (p.poignet) {
        const [, b, c] = pts;
        s += trait(`M${f(mix(b, c, 0.74))}L${f(mix(b, c, 0.86))}`, p.poignet, l + 3, 'style="stroke-linecap:butt"');
      }
    }
    return s + main(genre, pts[2], p.peau, p.peauOmbre, cote);
  };
  // Les animaux ont les pattes plus courtes.
  const court = p.court || 0;
  const jambe = ([h, g, b], i) => p.jambe([h, [g[0], g[1] - court * 0.5], [b[0], b[1] - court]], pose.pieds[i], i ? 1 : -1);
  const devant = nom === 'encourage';       // la main au menton passe devant la tête
  const tete = `<g transform="rotate(${pose.tete} 240 225)">${p.tete(visage(pose.visage, p.visage), pose)}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -50 510 840" width="1020" height="1680">
<defs><clipPath id="torse"><path d="${p.contour}"/></clipPath></defs>
<g transform="rotate(${pose.corps} 240 420)">
${p.dos ? p.dos(pose) : ''}
${pose.jambes.map(jambe).join('')}
${p.torse}
${bras(pose.brasB, pose.mainB, 1)}
${devant ? '' : bras(pose.brasA, pose.mainA, -1)}
${p.col || ''}
${tete}
${devant ? bras(pose.brasA, pose.mainA, -1) : ''}
</g></svg>`;
}

/* ---- Humains ------------------------------------------------------------ */

const PEAU = '#fbc79b', PEAU_OMBRE = '#dc9566';
const TORSE = 'M178 236Q240 220 302 236Q324 244 324 284L330 474Q240 492 150 474L156 284Q156 244 178 236Z';

const chaussure = ([x, y], angle, cote, c, semelle) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${cote} 1)">${forme('M-27 -10H22Q26 8 48 15Q62 21 60 37H-27Z', c)}<rect x="-28" y="33" width="89" height="10" rx="4.5" fill="${semelle}"/>${trait('M8 6L24 2M14 14L31 10', semelle, 3)}</g>`;

const cou = (c, o) => `<rect x="219" y="196" width="42" height="42" rx="14" fill="${c}"/>${forme('M219 212Q240 230 261 212V222Q240 240 219 222Z', o)}`;

const crane = `${ovale(174, 150, 15, 19, PEAU)}${ovale(306, 150, 15, 19, PEAU)}${trait('M170 144Q178 149 172 158M310 144Q302 149 308 158', PEAU_OMBRE, 3.5)}`
  + forme('M176 122Q176 62 240 62Q304 62 304 122V148Q304 212 240 212Q176 212 176 148Z', PEAU)
  + trait('M236 160Q241 165 246 160', PEAU_OMBRE, 4);

const police = {
  peau: PEAU, peauOmbre: PEAU_OMBRE, couture: '#5d8fcb', manche: '#86b6ea', poignet: '#6d9fda',
  contour: TORSE, visage: { sourcils: '#5b3420' },
  jambe: (pts, a, c) => chaussure(pts[2], a, c, '#2b2d33', '#17181c')
    + trait(membre(pts), '#1f3563', 66, 'style="stroke-linecap:butt"') + rond(pts[0][0], pts[0][1], 33, '#1f3563'),
  torse: forme(TORSE, '#86b6ea')
    + `<g clip-path="url(#torse)">${forme('M284 220H340V500H268Q300 380 284 220Z', '#76a8e0')}
      <rect x="140" y="440" width="200" height="28" fill="#20242e"/><rect x="224" y="437" width="32" height="34" rx="6" fill="#cfd6e0"/><rect x="232" y="445" width="16" height="18" rx="3" fill="#20242e"/>
      <rect x="140" y="468" width="200" height="30" fill="#1f3563"/></g>`
    + `<rect x="176" y="308" width="42" height="42" rx="6" fill="#76a8e0"/><rect x="174" y="302" width="46" height="13" rx="5" fill="#6d9fda"/>`
    + forme('M281 300L300 307V322Q300 338 281 346Q262 338 262 322V307Z', '#e3e8ef') + forme('M281 300L300 307V322Q300 338 281 346Z', '#c3ccd8')
    + forme('M232 246H248L254 366L240 386L226 366Z', '#1f3563') + forme('M229 236H251L247 258H233Z', '#2b4a86'),
  col: cou(PEAU, PEAU_OMBRE) + forme('M206 226L240 246L222 270L196 236Z', '#a9cdf3') + forme('M274 226L240 246L258 270L284 236Z', '#a9cdf3'),
  dos: () => '',
  tete: (v) => trait('M296 178Q344 196 330 262Q326 280 312 286', '#7a4526', 34) + trait('M314 196Q338 218 326 262', '#8e5531', 9) + rond(306, 184, 13, '#2b4a86')
    + forme('M166 128Q160 44 240 44Q320 44 314 128Q316 176 302 190L294 120H186L178 190Q164 176 166 128Z', '#7a4526')
    + crane
    + forme('M176 128Q176 78 240 74Q304 78 304 128Q286 118 272 98Q236 122 176 128Z', '#7a4526')
    + trait('M196 112Q234 106 262 92', '#8e5531', 5)
    // La casquette
    + forme('M132 48Q138 -6 240 -8Q342 -6 348 48Q346 66 314 74H166Q134 66 132 48Z', '#24407a')
    + forme('M240 -8Q342 -6 348 48Q346 66 314 74H262Q300 40 240 -8Z', '#1d3565')
    + forme('M164 58Q240 38 316 58V90Q240 74 164 90Z', '#162a52')
    + forme('M168 88Q240 70 312 88Q306 112 240 104Q174 112 168 88Z', '#20242e') + trait('M186 92Q240 80 294 92', '#4a5060', 4)
    + forme('M240 18L257 25V40Q257 54 240 61Q223 54 223 40V25Z', '#e3e8ef') + forme('M240 18L257 25V40Q257 54 240 61Z', '#c3ccd8')
    + v
};

const mer = {
  peau: '#f0b283', peauOmbre: '#c98350', couture: '#c3cedd', manche: '#ffffff', rayures: '#24507f', longueurManche: 0.8,
  contour: TORSE, visage: { sourcils: '#a06a32' },
  jambe: (pts, a, c) => {
    const [x, y] = pts[2];
    return trait(membre(pts), '#f0b283', 38, 'style="stroke-linecap:butt"')
      + chaussure([x, y], a, c, '#19a8a0', '#ffffff')
      + trait(`M${f(pts[0])}L${f(mix(pts[0], pts[1], 0.86))}`, '#24507f', 70, 'style="stroke-linecap:butt"') + rond(pts[0][0], pts[0][1], 35, '#24507f');
  },
  torse: forme(TORSE, '#ffffff')
    + `<g clip-path="url(#torse)">${[262, 284, 306, 328, 350, 372, 394, 416, 438].map((y) => `<rect x="140" y="${y}" width="200" height="9" fill="#24507f"/>`).join('')}<rect x="140" y="446" width="200" height="50" fill="#24507f"/></g>`
    // Le gilet
    + forme('M182 238Q206 232 214 236Q222 268 240 272Q258 268 266 236Q274 232 298 238Q314 300 322 430Q240 448 158 430Q166 300 182 238Z', '#f58220')
    + forme('M266 236Q274 232 298 238Q314 300 322 430Q300 436 274 438Q296 340 266 236Z', '#e06f10')
    + trait('M240 272V440', '#b9560a', 5)
    + `<rect x="161" y="322" width="158" height="15" fill="#2f3b4a"/><rect x="159" y="384" width="162" height="15" fill="#2f3b4a"/>`
    + `<rect x="225" y="316" width="30" height="27" rx="6" fill="#4c5b6d"/><rect x="225" y="378" width="30" height="27" rx="6" fill="#4c5b6d"/>`
    + `<rect x="180" y="284" width="34" height="13" rx="4" fill="#ffe9a8"/><rect x="266" y="284" width="34" height="13" rx="4" fill="#ffe9a8"/>`,
  col: cou('#f0b283', '#c98350'),
  tete: (v) => forme('M168 120Q162 60 240 58Q318 60 312 120L310 172Q300 180 296 160L290 110H190L184 160Q180 180 170 172Z', '#d79a4a')
    + crane.replaceAll(PEAU, '#f0b283').replaceAll(PEAU_OMBRE, '#c98350')
    + forme('M178 122Q184 88 240 86Q296 88 302 122Q288 118 280 104Q268 122 252 106Q238 124 222 106Q206 124 196 108Q190 120 178 122Z', '#d79a4a')
    // Le bob
    + forme('M176 76Q178 -8 240 -8Q302 -8 304 76Z', '#ffffff') + forme('M258 -6Q302 2 304 76H274Q284 30 258 -6Z', '#e3ebf2')
    + forme('M176 58Q240 40 304 58V80Q240 62 176 80Z', '#19a8a0')
    + forme('M176 74Q240 58 304 74Q340 92 346 112Q330 122 304 106Q240 86 176 106Q150 122 134 112Q140 92 176 74Z', '#ffffff')
    + trait('M150 107Q172 90 240 84Q308 90 330 107', '#d5e0ea', 4)
    + v
};

/* ---- Animaux ------------------------------------------------------------ */

const patte = ([x, y], a, cote, c, griffe) =>
  `<g transform="translate(${x} ${y}) rotate(${a}) scale(${cote} 1)">${forme('M-34 -8Q-34 -26 -14 -26H10Q28 -26 32 -4Q38 8 50 14Q64 24 58 38Q56 44 46 44H-28Q-40 44 -38 30Z', c)}${griffe}</g>`;

const VENTRE_DINO = 'M178 232Q240 214 302 232Q348 290 350 392Q348 498 240 504Q132 498 130 392Q132 290 178 232Z';
const VERT = '#6cbf5b', VERT_O = '#56a548', VERT_F = '#4a9440', CREME = '#fdf1cf', ORANGE = '#f58a35';
const plaque = (x, y, a, t = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${t})">${forme('M-24 12Q-20 -22 0 -36Q20 -22 24 12Z', ORANGE)}${forme('M0 -36Q20 -22 24 12H4Q10 -14 0 -36Z', '#de7423')}</g>`;

const dinosaures = {
  peau: VERT, peauOmbre: VERT_F, couture: VERT_O, bras: 50, contour: VENTRE_DINO, court: 95,
  visage: { ecart: 47, y: 112, yb: 176, sansSourcils: true, joues: '#f79a80' },
  dos: () => plaque(350, 372, 62, .9) + plaque(394, 440, 48, .85) + plaque(436, 474, 30, .7)
    + forme('M300 372Q352 470 424 486Q466 492 476 466Q486 494 462 516Q400 556 300 498Q262 470 300 372Z', VERT)
    + forme('M286 470Q352 530 462 516Q400 556 300 498Z', VERT_O),
  jambe: (pts, a, c) => ovale(pts[0][0] - c * -6, pts[0][1] + 2, 50, 58, VERT) + trait(membre(pts), VERT, 72, 'style="stroke-linecap:butt"')
    + trait(`M${pts[2][0] - 34} ${pts[2][1] - 16}Q${pts[2][0]} ${pts[2][1] - 6} ${pts[2][0] + 34} ${pts[2][1] - 16}`, VERT_O, 5, a ? 'opacity="0"' : '')
    + patte(pts[2], a, c, VERT, [4, 24, 44].map((x) => ovale(x, 38, 8, 7, CREME)).join('')),
  torse: forme(VENTRE_DINO, VERT)
    + `<g clip-path="url(#torse)">${ovale(240, 398, 78, 116, CREME)}${trait('M150 330Q240 350 330 330M150 372Q240 392 330 372M150 414Q240 434 330 414M150 456Q240 474 330 456', '#f0dcaa', 5, 'clip-path="url(#ventre)"')}</g>`
    + `<clipPath id="ventre">${ovale(240, 398, 78, 116, '#000')}</clipPath>`
    + rond(151, 402, 9, VERT_F) + rond(163, 434, 6, VERT_F) + rond(327, 396, 8, VERT_F),
  tete: (v) => plaque(240, -4, 0, 1.15) + plaque(188, 12, -26, .95) + plaque(292, 12, 26, .95)
    + plaque(150, 54, -50, .8) + plaque(330, 54, 50, .8)
    + forme('M136 112Q138 -2 240 -4Q342 -2 344 112Q360 132 354 168Q344 224 240 226Q136 224 126 168Q120 132 136 112Z', VERT)
    + forme('M126 158Q140 132 240 134Q340 132 354 158Q352 224 240 226Q128 224 126 158Z', '#84cf72')
    + rond(212, 148, 5, VERT_F) + rond(268, 148, 5, VERT_F)
    + rond(196, 36, 9, VERT_F) + rond(218, 24, 6, VERT_F) + rond(290, 42, 8, VERT_F)
    + v
};

const GRIS = '#a08f82', GRIS_O = '#86766b', GRIS_F = '#6d5f56', LAIT = '#fbf1e2';
const TORSE_LOUP = 'M182 236Q240 222 298 236Q330 262 334 372Q336 484 240 490Q144 484 146 372Q150 262 182 236Z';
const louveteaux = {
  peau: GRIS, peauOmbre: GRIS_F, couture: GRIS_O, bras: 46, contour: TORSE_LOUP, court: 75,
  visage: { ecart: 38, y: 128, yb: 182, sourcils: GRIS_F, joues: '#f2a08c' },
  dos: () => forme('M296 420Q356 430 384 372Q396 340 432 330Q462 356 458 404Q448 486 366 500Q310 504 288 470Z', GRIS_O)
    + forme('M432 330Q462 356 458 404Q452 436 434 458Q436 420 404 408Q396 396 408 362Q416 340 432 330Z', LAIT),
  jambe: (pts, a, c) => ovale(pts[0][0] + c * 4, pts[0][1] - 4, 40, 50, GRIS) + trait(membre(pts), GRIS, 58, 'style="stroke-linecap:butt"')
    + patte(pts[2], a, c, GRIS, trait('M22 28V40M38 28V40', GRIS_F, 4)),
  torse: forme(TORSE_LOUP, GRIS)
    + forme('M240 262Q304 282 300 372Q296 462 240 470Q184 462 180 372Q176 282 240 262Z', LAIT)
    + trait('M206 344L216 356L226 344M254 344L264 356L274 344M230 388L240 400L250 388', '#e6d6c0', 5),
  // Le foulard, sans insigne
  col: forme('M170 226Q240 204 310 226Q318 244 306 256Q240 290 174 256Q162 244 170 226Z', '#e6b422')
    + forme('M176 254Q240 288 304 254L240 330Z', '#f0c43c') + forme('M240 272Q276 268 304 254L240 330Z', '#dba91b')
    + trait('M178 246Q240 276 302 246', '#c4930f', 4)
    + `<rect x="226" y="262" width="28" height="22" rx="8" fill="#8a5a2b"/>`,
  tete: (v) => forme('M150 96Q136 10 158 -26Q196 -8 220 52Z', GRIS) + forme('M330 96Q344 10 322 -26Q284 -8 260 52Z', GRIS)
    + forme('M164 72Q154 20 164 0Q186 14 202 54Z', '#e9b8a4') + forme('M316 72Q326 20 316 0Q294 14 278 54Z', '#e9b8a4')
    + forme('M150 108Q152 28 240 28Q328 28 330 108Q352 140 352 172L330 170Q334 188 326 200L306 192Q284 222 240 222Q196 222 174 192L154 200Q146 188 150 170L128 172Q128 140 150 108Z', GRIS)
    + forme('M240 28Q328 28 330 108Q352 140 352 172L330 170Q334 188 326 200L306 192Q300 202 290 208Q336 120 240 28Z', '#948377')
    + forme('M240 128Q252 84 288 92Q326 104 318 152Q306 218 240 220Q174 218 162 152Q154 104 192 92Q228 84 240 128Z', LAIT)
    + forme('M224 44Q240 74 240 96Q240 74 256 44L248 60L240 40L232 60Z', GRIS_F)
    + `<ellipse cx="240" cy="154" rx="15" ry="11" fill="#33292a"/><ellipse cx="235" cy="150" rx="4.5" ry="2.8" fill="#fff" opacity=".6"/>`
    + trait('M240 164V174', '#33292a', 4)
    + v
};

/* ---- Sortie ------------------------------------------------------------- */

const sortie = process.argv[2] || '.';
for (const [id, p] of Object.entries({ police, dinosaures, mer, louveteaux })) {
  for (const pose of Object.keys(POSES)) {
    fs.writeFileSync(path.join(sortie, `${id}-${pose}.svg`), personnage(p, pose));
  }
}
