# Coopô

Le site pour trouver des mates de jeu : des joueurs compatibles, des messages et des groupes, des appels vocaux, des annonces et des tournois.
En ligne : https://tidianeirl-source.github.io/overmate/ (GitHub Pages). Les comptes et les données sont dans Firebase (projet `overmate-1db74`).

## Les fichiers

| Fichier | Ce qu'il y a dedans |
| --- | --- |
| `index.html` | La page : le HTML, tout le CSS (thèmes compris) et les petits scripts qui doivent tourner avant le premier affichage (thème, logo). |
| `js/ouverture.js` | L'écran d'ouverture : dix logos animés sur téléphone, huit écrans dessinés sur ordinateur, un tiré au hasard à chaque ouverture (`OUVERTURE`). Chargé avant tout le reste, il ne dépend d'aucun autre fichier. |
| `js/base.js` | Configuration, données de démo, moteur de compatibilité, état local (`S`, `save`), composants d'affichage (`avatar`, `toast`, fenêtres). `protege(f)` : lance f sans jamais arrêter la suite, l'erreur reste dans la console. |
| `js/navigation.js` | `route()` qui affiche chaque page (une page qui plante laisse sa place à un message, les menus et les messages continuent), glissement du doigt pour revenir en arrière, animations après affichage. |
| `js/coque.js` | Ce qui entoure les pages : la barre de gauche, le profil et la cloche en bas, les menus de la fusée et du « + », le haut des pages, la page des notifications ; et où l'on arrive en ouvrant Coopô (`cqEntree`). |
| `js/bannieres.js` | La bannière d'un profil (un dessin, une couleur ou une image du joueur), la couleur de sa fiche, et la feuille « Ta bannière » pour choisir la sienne (`setBan`). La bannière animée d'une communauté : lire un GIF, l'alléger, le jouer (`banPlanche`, `banTour`). |
| `js/pages.js` | Mon profil (`viewProfileHub` : ses quatre onglets, sa barre du bas), la liste des plus compatibles (`#/matchs/liste`), recherche, réglages (`viewSettings` : une rubrique par adresse `#/parametres/<rubrique>`). |
| `js/fiche.js` | La fiche d'un joueur (`#/joueur/<id>`) : tout son profil, mes notes, sa plaque, les actions. Sur téléphone, une feuille qui monte du bas et qu'on tire pour la fermer. |
| `js/accueil.js` | Là où l'on arrive : la page « Mates » de l'ordinateur (`#/mates`), et ce qu'elle partage avec la liste des messages du téléphone : mes mates en ligne, « Je suis dispo » et ce qui m'attend. Des joueurs, le tournoi et « À la une » : ordinateur seulement. Tout suit en direct (`lbMaj`). |
| `js/themes.js` | Les décors des thèmes : ce qui bouge dans les paysages (`PAYSAGES`), les effets animés, les carpes koï de Lotus (`POND`). |
| `js/boutique.js` | Boutique, paiement, inventaire, retour de paiement. |
| `js/appareil.js` | Notifications du téléphone et « push », parrainage, appli installable, enregistrement du service worker. |
| `js/apparence.js` | Polices des thèmes, changement de thème (`applySkin`), fond des conversations. |
| `js/connexion.js` | Connexion Google et e-mail (Firebase Authentication), inscription ; dit à l'écran d'ouverture quand le site est prêt (`splashSync`). |
| `js/mates.js` | Langues, rangs des jeux, demandes de mate, mates épinglés, notifications. |
| `js/cherche.js` | L'onglet Matchs (`#/matchs`) : un paquet de cartes et un bouton. « Chercher un mate » (`#/chercher`) : les cartes des joueurs se retournent, la dernière est celle du meilleur mate ; un petit bouton ouvre ensuite la liste. |
| `js/messages.js` | Messages privés : la liste (téléphone, là où l'on arrive), la colonne des contacts (ordinateur), une conversation, « Vu » et « écrit… », historique des appels. |
| `js/appels.js` | Appels vocaux, sonnerie, haut-parleur. |
| `js/medias.js` | Photos, stickers, messages vocaux, modifier ou supprimer un message, réactions. |
| `js/sessions-flammes.js` | Sessions d'un soir, et l'aile de deux mates qui s'écrivent chaque jour (les anciennes « flammes » : le code et la base gardent ce nom). |
| `js/groupes.js` | Groupes : création, invitations, discussion. |
| `js/hype.js` | Hype : ce que les membres d'une communauté lui offrent, et ce qu'elle y gagne (sa bannière, une bannière animée, une mise en avant, des salons, un tag, des rôles en couleurs). La page `#/hype/<id>`. Pas encore en vente : `HY.ouvert` vaut `false`, seuls les modérateurs ont un aperçu. |
| `js/horizon.js` | Horizon, l'abonnement des joueurs : sa page (`#/horizon`), l'essai de 7 jours, le soleil à côté du pseudo, le fond des conversations, la bannière de profil animée, le Hype offert. Pas encore en vente : `HZ.ouvert` vaut `false`, seuls les modérateurs ont un aperçu. |
| `js/communaute.js` | Annonces « Je cherche », tournois, partage de profil. |
| `js/pages-infos.js` | Aide, CGU, confidentialité, cookies, remboursement, « Nous écrire », modération, premiers pas. |
| `js/firebase.js` | `DB` : toutes les lectures et écritures de la base de données Firestore. |
| `js/demarrage.js` | Démarrage : premier affichage (`route()`) et connexion, chaque étape protégée. Si un fichier n'arrive pas, le garde-fou d'`index.html` (après `#splash`) affiche un message et un bouton. |
| `sw.js` | Service worker : le site s'ouvre vite, marche hors connexion et se met à jour tout seul ; notifications d'appel. |
| `manifest.webmanifest`, `icons/` | L'appli installable (nom, icônes). |
| `plaques/` | Les images de douze plaques nominatives : `<nom>.webp` (fixe) et `<nom>.avif` (animée). |
| `bannieres/` | Les douze dessins de bannières (`<nom>.webp`, trois fois plus larges que hauts) et leurs vignettes. |
| `atelier/bannieres/` | L'atelier qui dessine les images de `bannieres/`. |
| `hype/` | Les cristaux de la page Hype (`cristaux.svg`). |
| `atelier/hype/` | L'atelier qui taille ces cristaux dans l'étincelle du logo. |
| `horizon/` | Le soleil et les éclats de la page Horizon (`cristaux.svg`). |
| `atelier/horizon/` | L'atelier qui les taille, et ce qu'il faut faire pour ouvrir Horizon. |
| `atelier/petits-dessins/` | L'atelier du petit soleil d'Horizon et de l'aile des jours d'affilée, posés dans `index.html` (`--soleil`, `--aile`). |
| `themes/` | Les paysages de quatre thèmes (Samouraï, Lo-fi, Esthétique, Lotus), en images, et les vignettes de la boutique (`vignettes.webp`). |
| `atelier/themes/` | L'atelier qui dessine les images de `themes/`, et les styles des paysages (`paysages.css`, posés dans `index.html` par `poser.js`). |
| `emails/` | Les images du ticket envoyé par e-mail après un achat (`emails/v1/`). **Ne jamais les renommer ni les effacer** : les tickets déjà reçus vont les chercher là. |
| `atelier/emails/` | L'atelier qui fabrique les images de `emails/`. |
| `pc/` | L'appli Coopô pour Windows, côté site. `index.html` et `page.js` : la page où on la télécharge (fabriquée par l'atelier, ne pas la changer à la main). `appli.js` et `appli.css` : ce que l'appli montre en plus (l'onglet Jeux, les notifications de Windows), jamais chargés par un navigateur. `version.json` : la version à télécharger. |
| `atelier/appli-pc/` | L'atelier de l'appli Windows : son code (C#), l'installateur, la page de téléchargement et leurs dessins. Mode d'emploi : `atelier/appli-pc/LISEZ-MOI.md`. |
| `atelier/plaques/` | Outils (Python) qui fabriquent les styles des plaques dans `index.html`. |
| `atelier/plaques-images/` | L'atelier qui dessine les images de `plaques/` (petites scènes en 3D). |

## Comment le code se charge

Les fichiers de `js/` sont des scripts classiques, pas des modules : `index.html` les charge l'un après l'autre, dans l'ordre du tableau, et tout ce que l'un déclare (fonctions, constantes) est utilisable par les autres. Au chargement, un fichier ne doit rien appeler qui soit déclaré dans un fichier plus bas : les appels entre fichiers se font plus tard, quand le site tourne (le démarrage est à la fin, dans `js/demarrage.js`).

## À chaque mise en ligne

Changer le numéro de version au même endroit dans les deux fichiers :

- `sw.js` : `const V = 94;`
- `index.html` : le `?v=94` de chaque balise `<script src="js/…">`, et des `<link rel="preload">` qui préparent ces mêmes fichiers

Ainsi, la page et son code vont toujours ensemble : jamais une page neuve avec un vieux fichier gardé en cache.
