# Les images du ticket par e-mail

Après un achat, le serveur de paiement envoie « Le ticket » à l'adresse du joueur. Le ticket est écrit dans `lib/ticket.js` du dépôt `coopo-paiement` ; ses images sont ici, et servies par le site dans `emails/v1/`.

## La règle à ne jamais oublier

**Ne jamais renommer ni effacer une image de `emails/`.** Un ticket déjà reçu va la chercher à la même adresse, même des mois plus tard : c'est le reçu du joueur. Pour un nouveau dessin du ticket, faire un nouveau dossier (`emails/v2/`) et changer l'adresse dans `lib/ticket.js`. Quand une plaque ou un thème change de décor, son image se refait au même endroit, sous le même nom : la commande plus bas suffit.

## Refaire les images

```
node atelier/emails/images.js
```

Il faut Playwright (voir `tests/README.md`). Compter une demi-minute. Tout est refait dans `emails/v1/` :

- `icone.png`, `tampon.png`, `barres.png`, `konami.png` : les petits dessins, dans `dessins.js` ;
- une image par plaque (`koi.jpg`…), prise dans `plaques/` ;
- une image par thème (`theme-ocean.jpg`…) : une photo du vrai décor du site, avec un voile à gauche pour que le nom se lise ;
- les deux packs, `plaques.jpg` et `themes.jpg`.

## Une nouvelle plaque ou un nouveau thème

1. L'ajouter dans `images.js` et relancer la commande. Le script s'arrête si le texte posé dessus ne se lit pas assez bien.
2. Mettre sa couleur dans `PLAQUES` ou `THEMES`, dans `lib/ticket.js` du serveur : elle se voit quand la boîte mail bloque les images.
3. `node tests/tout.js ici ticket` : il réclame une image pour chaque article en vente.

Dans un e-mail, seulement du PNG et du JPG : Gmail et Outlook n'affichent ni SVG, ni WebP, ni AVIF.
