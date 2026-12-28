# L'atelier des bannières de profil

Une **bannière**, c'est la grande image en haut du profil d'un joueur. Il la choisit lui-même : un dessin de Coopô, une couleur,
ou une image à lui. Les douze dessins de Coopô sont fabriqués ici, en 3D, dans le même studio que les plaques (`../plaques-images/`).

| Fichier | À quoi il sert |
| --- | --- |
| `scenes.js` | Les douze scènes : leur nom, leurs formes, leurs lumières, et la couleur de la fiche en dessous (`pf`). |
| `rendre.js` | Transforme les scènes en images. |
| `sortie/` | Les essais (ne partent pas sur GitHub). |

## Changer un dessin, ou en ajouter un

Il faut Node.js et Playwright (`tests/README.md`), et dire où il est : `PW=…/tests/node_modules/playwright`.

1. Modifier la scène dans `scenes.js`, puis la regarder : `node rendre.js photo ville` → `sortie/ville.png`, et `sortie/_planche.png` telle qu'on la verra sur une fiche.
2. Quand elle est bonne : `node rendre.js site` → `../../bannieres/<nom>.webp` (1200 × 400, 60 Ko au plus) et `vignettes.webp` (les douze, l'une sous l'autre, dans le même ordre).
3. Dans `js/bannieres.js` : un nouveau dessin s'ajoute à `BANS` (son nom, sa couleur), **à la même place que dans `scenes.js`** ; un dessin qui change demande d'augmenter `BAN_VER`, et le `?v=` de `vignettes.webp` dans `index.html`.
4. Lancer `tests/bannieres.js` et `tests/fiche.js` (le texte doit rester lisible sur la couleur de la fiche).

## Trois règles

- La couleur de la fiche (`pf`) est toujours très foncée : le texte y est blanc. Jamais de violet.
- Le bas de l'image se fond dans cette couleur, et la photo du joueur couvre le coin en bas à gauche : rien d'important à cet endroit.
- Ne retire jamais un dessin de `BANS` sans raison : ceux qui l'ont choisi reviendraient à la couleur de leur photo.

## Les images des joueurs

Elles ne passent pas par ici : le téléphone du joueur recadre et allège l'image (`banImage`, `js/bannieres.js`), puis la range dans `banners/{uid}`.
Il faut que la règle `banners` soit publiée dans Firebase ; tant qu'elle ne l'est pas, le bouton « Importer une image » reste caché.
