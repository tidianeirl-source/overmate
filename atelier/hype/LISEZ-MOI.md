# L'atelier des cristaux de Hype

La page **Hype** d'une communauté (`#/hype/<id>`, `js/hype.js`) montre des cristaux verts qui flottent. Ils sont taillés dans l'étincelle
du logo de Coopô (`icons/v4/logo.svg`) : une forme en relief, des facettes à plat, aucun dégradé, aucune lueur.

| Fichier | À quoi il sert |
| --- | --- |
| `cristal.py` | Donne du relief à l'étincelle, la tourne, et écrit les six cristaux dans `../../hype/cristaux.svg` (15 Ko). |

## Changer un cristal

Il faut Python 3, rien d'autre.

1. Dans `cristal.py`, `SIX` dit comment chacun des six (`a` à `f`) est tourné, en degrés. `a` est aussi celui des trois niveaux.
2. `python3 cristal.py` refait `hype/cristaux.svg`. Il affiche aussi le tracé de l'étincelle à plat : c'est la petite icône, `HY_SVG` dans `js/hype.js`.
3. Changer le `?v=` de `hype/cristaux.svg` dans `js/hype.js` (`hyTaille`) : `sw.js` garde ce fichier d'une version à l'autre.
4. Lancer `tests/hype.js`, puis regarder la page sur téléphone (360 px) et sur ordinateur (1 280 px), dans Coopô et Sombre.

## Changer une couleur, une taille ou un mouvement

Tout est dans le bloc `coopo-hype` d'`index.html`, rien à refaire ici :

- `--k0` (à l'ombre) à `--k5` (en pleine lumière) : les six verts des facettes ;
- `--hy-c` : le vert de la page (le cadre, la colonne conseillée) ; `--hy-i` : celui de la petite étincelle ;
- `.hy-fl.a` à `.hy-fl.f` : où flotte chaque cristal, sa taille, son rythme.

## Ce qu'Aki veut ici

- Un fond uni, peu de couleurs, des formes nettes. Pas de paysage, pas de lueur, pas de flou, pas de dégradé.
- **Coopô ne choisit jamais une bannière à la place d'une communauté** : sur cette page, une place vide dit « Ta bannière ici ».
- On prend l'idée de la page de Discord, jamais son nom (« Boost »), son logo, ses couleurs ni ses images.
