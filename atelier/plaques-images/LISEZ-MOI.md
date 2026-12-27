# L'atelier des plaques en images

Douze plaques de Coopô sont de petites scènes en 3D, dessinées par la carte graphique de l'ordinateur puis enregistrées en images : Classique, Rubis, Saphir, Émeraude, Onyx, Sunset (`aurore`), Lagune, Holo, Koï, Nuages, Galaxie et Foudre. Les joueurs ne chargent que les images finies, rangées dans `plaques/` à la racine du dépôt.

- `scenes/` : un fichier par dessin (`gemmes.js` contient les trois pierres, `brillants.js` contient Holo et deux dessins qui ne servent pas).
- `commun.js` : les outils de dessin partagés. `moteur.js` : le studio (lumière, boucle, compression). `rendre.js` : le programme à lancer.

## Refaire une plaque

Il faut Node.js, Playwright (le même que pour `tests/`) et un ordinateur avec une carte graphique.

```
cd atelier/plaques-images
export PW="$(pwd)/../../tests/node_modules/playwright"
node rendre.js photo koi          # une image, pour regarder : sortie/_planche.png
node rendre.js suite koi 6        # six moments de l'animation : sortie/_suite.png
node rendre.js film koi 150       # les deux fichiers du site : sortie/koi.webp et sortie/koi.avif (150 Ko au plus)
```

Puis :

1. copier `sortie/koi.webp` et `sortie/koi.avif` dans `plaques/` ;
2. dans `atelier/plaques/images.css`, changer le `?v=` des **deux** adresses de cette plaque (`koi.webp?v=2`, `koi.avif?v=2`), sinon les joueurs gardent l'ancien dessin en mémoire ;
3. relancer `gen.py` puis `poser.py` dans `atelier/plaques`, qui remettent les styles dans `index.html` ;
4. lancer `tests/coherence.js`, `tests/boutique.js` et `tests/plaques.js`.

## Les règles d'une plaque

- 896 × 168 points (16 de large pour 3 de haut). Le sujet est à droite, la gauche est sombre et calme : le pseudo est écrit dessus.
- L'animation est une boucle, et sa première image est exactement l'image fixe.
- Jamais plus de trois éclairs par seconde (sécurité des joueurs sensibles à la lumière).
- La couleur `--pa` (dans `images.css`) est celle du bord gauche : elle sert de fond, de voile sous le pseudo et de halo autour des lettres. Le contraste du texte doit rester au-dessus de 4,5 pendant toute l'animation.
