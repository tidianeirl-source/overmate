# L'atelier des thèmes

Quatre thèmes de Coopô ont un paysage : Samouraï, Lo-fi, Esthétique et Lotus (`ocean` dans le code). Il est dessiné par la carte graphique de l'ordinateur, comme les plaques (même studio : `../plaques-images`), puis enregistré en images dans `themes/`.

Coopô et Sombre n'ont que des couleurs unies. **Soft n'est pas ici** : Aki a préféré son dessin d'avant (29 décembre 2026). Il est fabriqué par `bloomSVG`, dans `js/pages.js`.

## Ce qu'Aki aime

Des formes nettes et des couleurs à plat, comme Samouraï. Pas de brillant, pas de flou, pas de grain, pas de fleurs toutes pareilles : « ça fait trop IA ». Un nouveau dessin reste proche de l'ancien (même sujet, mêmes couleurs), et Aki le voit avant qu'il soit en ligne : ces thèmes sont payants.

## Les fichiers

- `scenes/` : un fichier par thème. `_prairie.js` (l'herbe et les fleurs de Lo-fi) et `_lotus.js` (les fleurs de Lotus) sont dessinés au trait.
- `outils.js` : la perspective commune à tous les paysages. `trait.js` : les formes nettes, en aplats.
- `rendre.js` : le programme à lancer. `calques.json` : la place de ce qui bouge, écrite par `rendre.js`.
- `paysages.css` : tous les styles. `poser.js` les met dans `index.html`, dans le bloc `coopo-paysages`. **On change `paysages.css`, jamais le bloc d'`index.html`.**
- `vignettes.js` : les petites images de la boutique.

## Les images d'un thème

| Nom | Où elle se voit | Taille |
| --- | --- | --- |
| `<thème>-p.webp` | téléphone : le haut des messages et la barre de gauche | 828 × 1656 |
| `<thème>-l.webp` | ordinateur et tablette : le haut de la page où l'on arrive et la barre de gauche | 1920 × 960 |
| `<thème>-t.webp` | le haut des pages | 1600 × 320 |
| `<thème>-s.webp` | le bas des pages | 1600 × 400 |
| `<thème>-c.webp` | le dos des cartes (« Chercher un mate ») | 504 × 720 |
| `<thème>-<calque>-p.webp` et `-l.webp` | ce qui bouge, découpé avec sa transparence | |

Une image ne se télécharge que si le thème est choisi et la page ouverte.

## Refaire un dessin

Il faut Node.js, Playwright (le même que pour `tests/`) et un ordinateur avec une carte graphique.

```
cd atelier/themes
export PW="$(pwd)/../../tests/node_modules/playwright"
node rendre.js photo lofi         # pour regarder : sortie/_lofi.png
node rendre.js photo lofi:l 24    # un seul format, plus vite
node rendre.js site lofi          # les cinq images du site
node rendre.js calques lofi       # ce qui bouge, et sa place dans calques.json
node poser.js                     # remet les styles dans index.html
```

Puis :

1. changer le `?v=` des adresses de ce thème dans `paysages.css` (et `V` dans `poser.js` pour ce qui bouge), sinon les joueurs gardent l'ancien dessin en mémoire ;
2. refaire les vignettes : `node rendre.js photo "samurai:l;lofi:l;esth:l;ocean:l" 24`, puis `node vignettes.js` ;
3. refaire l'image du ticket par e-mail : `node ../emails/images.js` (mêmes noms de fichiers, toujours) ;
4. lancer `tests/themes.js`, `tests/ocean.js` et `tests/boutique.js`.

## Ce qui bouge

Des images posées sur le paysage : l'appareil les déplace sans rien redessiner, ce qui ne coûte presque rien. Elles sont listées dans `PAYSAGES` (`js/themes.js`), leurs mouvements sont dans `paysages.css`.

- Tout s'arrête quand la page défile, sur les autres pages, en mode léger, avec « réduire les animations » et sur un téléphone de moins de 4 Go.
- Une animation ne change que `transform` et `opacity`.
- Les carpes de Lotus sont à part : elles nagent sur un canevas (`POND`, dans `js/themes.js`), entre l'eau et les nénuphars.

## Les règles

- Le texte se lit partout : les titres passent devant le ciel, les chiffres sont dans des cases sombres. Vérifier sur 360, 768 et 1280 px de large.
- Ma première conversation se voit sans faire défiler sur un téléphone de 360 × 740.
- Aucune image de plus de 100 Ko ; moins de 260 Ko en tout pour la page où l'on arrive sur téléphone.
