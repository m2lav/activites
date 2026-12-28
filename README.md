# La Cabane

Application web d'activités éducatives et de récréations, pour trois enfants
d'une même famille. Aucun serveur, aucun compte, aucune donnée qui sort de
l'appareil.

> **Ce dépôt ne contient aucune donnée personnelle**, et ne doit jamais en
> contenir : ni prénoms, ni âges, ni photos. Les enfants sont saisis une seule
> fois sur la tablette, à la première ouverture, et restent dessus.

## Ce qui est en place

| Brique | Fichier | Rôle |
|---|---|---|
| Coquille PWA | `index.html`, `manifest.webmanifest` | Installation sur l'écran d'accueil, plein écran, paysage |
| Hors ligne | `sw.js` | Cache local ; code « réseau d'abord », médias « cache d'abord » |
| Stockage | `src/core/store.js` | IndexedDB : profils, difficulté 1-10 par enfant et par matière, sessions, réglages, export/import JSON |
| Navigation | `src/core/router.js` | Pile d'écrans, transitions attendues avant démontage |
| Animation | `src/core/anim.js` | Glissement d'écran, arrivée en cascade, récompense, retour d'appui |
| Audio | `src/core/audio.js` | Déblocage iOS, effets synthétisés, voix fr-FR, silence global |
| Univers | `src/core/univers.js` + `assets/univers/` | Palette et typographie pilotées par manifeste JSON |
| Ambiances | idem | Trois déclinaisons — nuit, jour, papier — commutables à chaud |
| Moteur de séance | `src/core/session.js` | Enchaînement effort / détente, temps imparti, bilan |
| Sablier | `src/ui/sablier.js` | Un segment par minute, visible en permanence |
| Pavé numérique | `src/ui/pave-numerique.js` | Dix touches dessinées, jamais le clavier iOS |
| Roue de difficulté | `src/ui/reglage-difficulte.js` | Appui long pendant la séance, effet à l'exercice suivant |
| Activités | `src/activities/` | Registre + contrat commun à toutes les activités |

Parcours complet : démarrage → première configuration → choix du profil →
choix de la durée → séance → fin de séance. Plus l'espace parent, protégé par
un code, accessible par **appui long sur la roue dentée** de l'écran d'accueil.

### La règle qui structure tout

**On ne coupe jamais un enfant au milieu de ce qu'il fait.** Elle s'applique à
deux niveaux, et c'est le second qui a manqué à la première version :

- **Entre activités** — la séance se compte en activités, pas en minutes
  (`seance.nombreActivites`). Une case du sablier = une activité.
- **Dans une activité** — le budget écoulé ne coupe rien : il lève un drapeau
  que l'activité consulte à son prochain **point de rupture naturel**
  (labyrinthe résolu, question répondue, plateau terminé). Voir
  `activities/minuterie.js`. Un labyrinthe qui disparaît à deux cases de la
  sortie, c'est le défaut qu'on ne veut plus.

### Retour à l'enfant

`ui/retour.js` — visage vert qui sourit sur réussite, visage orange sur erreur,
en grand et au centre. Vert et orange sont **hors des palettes d'univers** :
« bon » et « pas tout à fait » doivent se reconnaître à l'identique partout.
Orange et jamais rouge.

### Consigne

Avant chaque activité, le personnage de l'univers (`mascotte` dans le
manifeste) apparaît avec une bulle de BD portant `meta.consigne` — quelques
mots, lus à voix haute.

### Ambiances — phase d'essai

Deux axes indépendants : l'**univers** est choisi par l'enfant (décor,
typographie, arrondis) ; l'**ambiance** est un réglage global qui décide du
fond. Trois pistes cohabitent le temps de trancher :

| Ambiance | Direction |
|---|---|
| Nuit | Fonds profonds, couleurs vives. Doux le soir. |
| Jour | Fonds clairs et aplats francs, d'après la planche Canva validée. |
| Papier | Crème et encre, esprit cahier de vacances. |

Chaque univers fournit ses trois déclinaisons dans son manifeste, sous
`ambiances`. On bascule depuis **Espace parent → Réglages → Ambiance**, effet
immédiat. Une fois la décision prise, les deux autres seront retirées.

### Ajouter une activité

Créer un module dans `src/activities/` exposant `meta`, `generer(niveau)` et
`monter(conteneur, exercice, ctx)`, puis l'ajouter à `CATALOGUE` dans
`src/activities/index.js`. Le moteur s'occupe du reste : rien d'autre à
modifier. Voir `etoiles.js` comme patron.

### Le catalogue

| Activité | Axe | Catégorie | Âges | Paramètre piloté par le niveau |
|---|---|---|---|---|
| Calcul mental | calcul_mental | effort | 5-12 | opérations, plafond, retenue, jetons d'aide |
| Les mots | lecture | effort | 5-10 | reconnaître → reconstituer avec image → sans image |
| Suites logiques | logique | effort | 4-12 | formes → nombres → intrus |
| Les paires | memoire | effort | 3-12 | 3 à 12 paires |
| Combien ? | calcul_mental | effort | 3-6 | une rangée de cinq → boîte de dix → deux boîtes |
| Les mariages de nombres | calcul_mental | effort | 4-10 | poser des jetons → les voir → calculer, de 4 à 1 000 |
| Les petits problèmes | calcul_mental | effort | 6-12 | schéma donné → à choisir ; tout, partie, écart, parts égales, deux calculs |
| Ranger et associer | logique | effort | 3-7 | nombre d'éléments, taille puis silhouette |
| Les nœuds marins | culture | effort | 7-12 | usages, puis étapes du nœud de chaise |
| Repères d'histoire | culture | effort | 7-12 | repères simples → dates → chronologie |
| Le morse | culture | effort | 7-12 | lettres courtes → alphabet complet → mots |
| La case manquante | logique | effort | 5-12 | 2×2 → 3×3, puis variation des tailles |
| Le sudoku des formes | logique | effort | 5-12 | 3 à 12 cases à retrouver |
| La balance | logique | effort | 6-12 | un équilibre, puis deux à enchaîner |
| La règle secrète | logique | effort | 7-10 | règles perceptibles → catégorielles |
| Le code secret | logique | effort | 7-12 | 3 à 5 cases, 3 à 6 couleurs, répétitions |
| Le labyrinthe | labyrinthe | détente | 3-12 | 5×5 à 17×17, impasses à partir du niveau 3 |
| Le tangram | logique | détente | 4-12 | 3 à 7 pièces sur 3×3 à 5×5, carré vide, indice à la demande |
| Les formes | logique | détente | 3-7 | 2 à 6 formes, de plus en plus semblables |
| Les étoiles | adresse | détente | 3-12 | taille, durée de vie, cadence |

Vingt-quatre activités, filtrées par âge. La dictée n'est proposée que si le
son est actif (`exigeSon`).

### Glisser-déposer

`ui/glisser.js` sert au tangram et à l'encastrement. Trois règles : la pièce
suit le doigt sans décalage, elle revient en glissant si le dépôt est refusé
(rien ne se perd), et l'aimantation est généreuse — c'est l'emplacement le
plus proche qui gagne, dans un rayon proportionnel à sa taille.

Les trois activités de connaissances partagent un moteur commun
(`connaissances.js`) : ajouter un thème, c'est écrire une banque de questions.

Reste à écrire : **scoutisme** — dont les signes de piste attendent une
validation. (Ancienne note sur le glisser-déposer
géométrique, qui mérite sa propre passe) et **scoutisme** — dont les signes de
piste attendent une validation, le brief demandant de les traiter avec justesse.

### Parcours

démarrage → qui joue → **quoi faire** (les nombres, les mots, réfléchir,
découvrir, jouer, ou un peu de tout) → combien de temps → séance.
Le domaine filtre le catalogue ; « un peu de tout » le laisse entier.

### Consigne

Le carton de consigne **attend que l'enfant touche « C'est parti ! »**.
Il ne part plus tout seul. Garde-fou de 30 s pour ne pas bloquer la séance.

Une activité qui change de forme d'un tirage à l'autre (tri, lecture)
renvoie sa propre consigne depuis generer() : elle prime sur celle du meta,
et le type est figé pour toute la durée de l'activité.

### Mode test

**Espace parent → Mode test → un enfant.** Fait défiler toutes ses activités
dans l'ordre du catalogue, 22 secondes chacune, avec ⏭ pour passer. Rien n'est
enregistré dans le suivi.

C'est la séance qui fixe la durée d'une activité (`seance.dureeActivite`), pas
l'activité elle-même : sans ce point unique, rien ne serait raccourcissable.

### Les dix niveaux du calcul mental

Décrits dans `PALIERS`, en tête de `calcul-mental.js` — c'est le seul endroit à
toucher pour réétalonner la progression :

| Niveau | Opérations | Plafond | Retenue | Jetons à compter |
|---|---|---|---|---|
| 1-2 | + | 5 puis 10 | non | oui |
| 3-4 | + − | 10 puis 20 | non | oui |
| 5 | + − | 20 | non | non |
| 6 | + − | 20 | oui | non |
| 7-8 | + − × | 50 puis 100 | oui | non |
| 9-10 | + − × | 100 puis 200 | oui | non |

Générateur vérifié sur 20 000 tirages : aucun résultat négatif, aucun
dépassement de plafond, aucune retenue là où elle est exclue.

## Tester sur le PC

```bash
node outils/serveur.mjs
```

Puis ouvrir `http://localhost:5173`.

## Tester sur l'iPad

Le PC et l'iPad doivent être sur le même Wi-Fi. La commande ci-dessus affiche
une seconde adresse du type `http://192.168.1.xx:5173` : c'est celle-là qu'on
ouvre dans Safari sur l'iPad.

**Une limite à connaître** : en `http://`, Safari refuse d'activer le mode hors
ligne (il l'exige en `https://`). Tout le reste — son, voix, animations,
stockage, installation sur l'écran d'accueil — se teste normalement.
Le fonctionnement hors ligne ne se vérifie donc qu'une fois l'app publiée.

## Publier

Adresse en ligne : **https://m2lav.github.io/activites/**
Dépôt : https://github.com/m2lav/activites

Chaque envoi met l'app à jour sur l'iPad, sans rien réinstaller. Compter une à
deux minutes entre le `push` et la mise en ligne :

```bash
git add -A && git commit -m "Mise à jour" && git push
```

## Installer sur l'iPad

Ouvrir https://m2lav.github.io/activites/ dans **Safari** (pas Chrome : sur
iOS, lui seul sait installer une application). Bouton Partager → faire défiler
→ « Sur l'écran d'accueil ». L'app s'ouvre ensuite sans barre d'URL.

## À savoir

- **Code parent par défaut : `1234`.** À changer depuis l'espace parent (lot 2).
- **Les données vivent uniquement sur l'iPad.** Retirer l'app de l'écran
  d'accueil les efface. D'où le bouton « Copier la sauvegarde » : il met tout
  l'historique dans le presse-papiers, à coller dans une note.
- **À chaque livraison**, incrémenter `VERSION` en tête de `sw.js`, sinon les
  anciens fichiers restent en cache sur l'iPad.

## Reste à faire

Lot 4 : le reste du catalogue (lecture, logique, labyrinthes, tangram, mémoire,
nœuds, scoutisme, Montessori). Lot 5 : assets définitifs, déclinaison par
univers, musiques et finition.

## Mathématiques : la méthode de Singapour (version 16)

- **Concret, imagé, abstrait.** Un jeu de nombres commence par des jetons que
  l'on pose, passe par un dessin, et finit par les nombres seuls.
- **La boîte de dix** (`ui/boite-dix.js`) sert à toute quantité affichée. Pas
  de dessins en vrac.
- **Le schéma en barres** (`ui/schema-barres.js`) précède le calcul dans les
  problèmes. Le mauvais schéma emploie les mêmes nombres dans une autre
  histoire.
- **Les indices décomposent** : 8 + 5, c'est 8 + 2, puis 3. Ils laissent
  toujours le dernier calcul à l'enfant.

## Images des univers (version 15)

- **Origine.** Les personnages et les décors des pompiers et des princesses
  (`assets/univers/pompiers` et `chateau`) ont été générés avec l'intelligence artificielle de Canva. Chaque fichier en porte la
  mention dans ses métadonnées : ne pas la retirer, et ne pas présenter ces
  images comme dessinées à la main.
- **Quatre univers dessinés par le code (version 18).** Police, dinosaures, mer
  et louveteaux viennent de `outils/dessins-personnages.mjs` et
  `outils/dessins-decors.mjs`, écrits par Claude. Un même squelette porte les
  trois poses ; pour changer une tenue, on modifie le script, jamais l'image.
- **Contenu d'un univers.** Un décor 4:3 au centre vide, et un personnage en
  trois poses : `explique`, `felicite`, `encourage` (clé `images` du
  manifeste). Une pose absente est remplacée par « explique » ; un univers sans
  image garde son fond uni et son émoji.
- **Préparation des images de Canva.** Toujours passer par `outils/detourer.py` : il détoure,
  compresse, garde la mention d'origine et écarte le nom de l'auteur, que
  l'export de Canva inscrit dans ses fichiers.
- **Essais muets.** L'application n'émet aucun son dans un navigateur piloté
  par un programme, ni avec `?muet` dans l'adresse.

## Règles ajoutées avec la version 14

- **Un exercice n'a qu'une réponse juste.** `outils/controle.html` monte les
  jeux et vérifie aussi leurs réponses : sudoku à solution unique, propositions
  distinctes, règles qui ne contiennent jamais le mot attendu, enchaînement des
  séances. À lancer avant chaque livraison ; tout doit être vert.
- **Un appui compte une fois.** Le verrou vit dans `ui/retour.js`.
- **On n'interrompt jamais une partie.** L'ancien garde-fou de durée a disparu :
  seule une absence de trois minutes, une fois le temps écoulé, conclut un jeu.
- **Un niveau par jeu.** La clé `jeu:<id>` prime sur le niveau de la famille,
  qui ne sert plus que de point de départ.
- **Pas de répétition.** `activities/tirage.js` pioche parmi ce qui n'a pas été
  vu depuis le plus longtemps, d'une séance à l'autre.
- **Une consigne se comprend sans lire ni entendre.** `ui/demonstrations.js`
  montre le geste. Toute activité ouverte aux quatre ans et moins en exige une.
- **Un français soigné.** Tutoiement et inversion pour l'enfant (« Que veux-tu
  faire ? »), vouvoiement dans l'espace parent. `ui/typographie.js` pose les
  apostrophes et les espaces insécables à l'affichage.
