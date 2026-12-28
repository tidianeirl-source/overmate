# L'atelier des plaques nominatives

Une **plaque nominative**, c'est le bandeau décoré qui s'affiche derrière la ligne d'un joueur
(sa photo, son pseudo, son statut) et sur toute la barre du haut de sa conversation : une couleur de fond, un dessin à droite, et une animation.
Depuis la version 83, elle n'est plus la bannière du profil : un joueur choisit sa bannière à part (`atelier/bannieres/`), et sa fiche a un bouton « Voir sa plaque ».

Depuis la version 75, il y a deux sortes de plaques :

- **les plaques en images** (douze) : Classique, Rubis, Saphir, Émeraude, Onyx, Sunset, Lagune, Holo, Koï, Nuages, Galaxie, Foudre.
  Leur dessin est dans `plaques/` à la racine du dépôt ; il se refait dans `atelier/plaques-images/` (lire son mode d'emploi) ;
- **les plaques dessinées par le navigateur** : Pixel, et les dix-sept plaques retirées de la vente, que leurs propriétaires gardent.
  **Ne supprime jamais leur dessin** : des joueurs les ont achetées ou gagnées.

Ce dossier ne sert pas au site lui-même : il **fabrique la feuille de style** des plaques, qui est ensuite rangée dans `index.html`
(bloc `coopo-plaques` : ne le modifie jamais à la main).

| Fichier | À quoi il sert |
| --- | --- |
| `images.css` | Les plaques en images : une ligne par plaque (ses couleurs et ses deux fichiers), et les règles qu'elles partagent. |
| `dessins.py` | Les dessins des autres plaques, forme par forme (un cercle ici, une flamme là…). |
| `outils.py` | Les petits outils de dessin réutilisés partout (étoile, éclat, dégradé, courbe…). |
| `gen.py` | Transforme le tout en feuille de style (`plaques.css`) et fabrique `galerie.html`, une page pour voir les plaques dessinées. |
| `contexte.css` | Les règles écrites à la main : où la plaque s'affiche (messages, Matchs, groupes, boutique). |
| `poser.py` | Remet la feuille de style dans `index.html`. |

## Changer une plaque

1. Modifier sa ligne dans `images.css`, ou son dessin dans `dessins.py` (les couleurs du fond sont `pa` à gauche et `pb` à droite).
2. Lancer `python3 atelier/plaques/gen.py`, puis `python3 atelier/plaques/poser.py` : la page `index.html` est mise à jour.
   (Sur Windows : `PYTHONUTF8=1 python …`.)
3. Lancer `tests/coherence.js`, `tests/boutique.js` et `tests/plaques.js`, puis regarder la plaque dans la boutique, dans les Matchs et en haut d'une conversation.

## Ajouter une plaque

1. Dessiner ses deux images dans `atelier/plaques-images/` et les ranger dans `plaques/`.
2. Ajouter sa ligne dans `images.css`, et son nom dans `EN_IMAGES` (`gen.py`). Lancer `gen.py` puis `poser.py`.
3. Dans `js/boutique.js`, l'ajouter à la liste `PLATES` avec le même nom : `monid:{label:'Mon nom',cat:'…',im:true,soon:true}`.
   Sa famille (`cat`) décide de son prix et de son rayon (`PLATE_PRIX`, `PLATE_RAYONS`).
   `soon:true` : on la voit dans la boutique sous « Bientôt », avec un aperçu, mais personne ne peut l'acheter.
4. L'ajouter au catalogue du serveur de paiement (`lib/catalogue.js` dans `coopo-paiement`) : c'est lui qui décide des prix et des achats.
   Dès qu'il la vend, elle passe en vente toute seule sur le site.

## Retirer une plaque de la vente

L'ajouter à `RETIRED_PLATES` (`js/boutique.js`) et l'enlever du catalogue du serveur. Ne rien effacer d'autre : ceux qui l'ont la gardent, et la voient toujours.

## Deux règles

- **N'utiliser que des images dont on a les droits** : faites ici, commandées à un artiste, ou sous une licence qui autorise la vente.
  Une image trouvée sur Internet appartient à son auteur ; la vendre dans la boutique peut faire retirer le site.
- **Des fichiers légers** (moins de 60 Ko pour l'image fixe, moins de 160 Ko pour l'animation) : beaucoup de joueurs sont sur téléphone avec un forfait limité.
