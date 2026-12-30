# L'atelier des deux petits dessins

Le **soleil** d'Horizon et l'**aile** des jours d'affilée. Ils se voient en tout petit (16 à 30 px), à côté d'un pseudo ou dans un bouton :
des facettes à plat, des bords nets, ni dégradé, ni lueur, ni flou.

| Fichier | À quoi il sert |
| --- | --- |
| `dessins.js` | Taille les deux dessins et les pose dans `index.html`, au début du bloc `coopo-profil` (`--soleil` et `--aile`, 2,7 Ko à eux deux). |

## Changer un dessin

Il faut Node.js, rien d'autre.

1. Dans `dessins.js`, `soleil()` et `aile()` donnent les points et les couleurs de chaque facette, sur une grille de 48.
2. `node atelier/petits-dessins/dessins.js` les refait dans `index.html`. S'il répond « rien à changer », la page a déjà ce dessin.
3. Les regarder à leur vraie taille (16, 20 et 30 px), sur un fond clair et sur un fond sombre : un détail de moins d'un pixel ne se voit pas, ou fait sale.
4. Lancer `tests/profil.js`.

## Où ils sont

- Le soleil : `HZ_SVG` et `hzSoleil` dans `js/horizon.js` (classes `hz-sol` et `hz-so`). `HZ_TRAIT` est le même en traits fins, pour les boutons.
- L'aile : `AILE` dans `js/sessions-flammes.js` (classe `ai`).
- Sur une plaque, les deux prennent la couleur du pseudo (`mask`) : sinon ils ne se lisent pas partout.
- Le grand soleil et les éclats de la page Horizon sont un autre dessin : `atelier/horizon/`.

## Ce qu'Aki a choisi (30 décembre 2026)

- Le soleil « Les rayons », le troisième de trois : « Jaime bien le 3 ».
- L'aile à la place de la flamme : « Et pour les flammes au lieu de flamme on va prendre une aile », puis « faire notre propre aile », donc pas l'emoji. Il a pris la toute première esquisse, d'un seul bloc, plutôt que les trois suivantes.
