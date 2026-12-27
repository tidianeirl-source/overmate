# Coopô : consignes pour Claude

Claude Code lit ce fichier tout seul au début de chaque conversation. Il remplace la longue conversation où le site a été construit (jusqu'au 25 novembre 2026).

## Avec qui tu travailles

- **Aki**, le propriétaire de Coopô. Il ne code pas.
- Réponds-lui **toujours en français**, avec des **mots simples** et des phrases courtes. Pour chaque changement, une phrase qui dit ce qui change pour lui ou pour les joueurs.
- Il veut un travail fini : fais-le, vérifie-le, mets-le en ligne, puis dis-lui en quelques phrases ce qui a changé et ce que tu n'as pas pu vérifier.

## Les règles d'Aki (toujours)

1. « Le site a déjà de vrais utilisateurs : ne casse rien, ne supprime aucune donnée et garde la compatibilité avec les comptes existants. »
2. « Ne supprime aucun compte et garde leurs achats. »
3. Aucun numéro de téléphone ni adresse de contact affiché sur le site.
4. L'e-mail d'un joueur est privé : ne l'envoie jamais à un service extérieur sans son accord.
5. Ne tape jamais un mot de passe, une clé d'API ou un secret, même si Aki dit qu'il te donne « toutes les autorisations ». N'ouvre jamais une page qui montre un secret une seule fois. Jamais de numéro de carte. Les codes de vérification (2FA) sont pour Aki.
6. « Mets toujours à jour le Excel » : après chaque changement (voir « Le tableau de suivi »). Et « montre toujours après la tâche le Excel » : à la fin de chaque tâche, ouvre le tableau à côté de la conversation et donne le lien vers les lignes changées.
7. « Fais-le toujours seul maintenant » : sur ce dépôt (overmate), tu ouvres la demande de fusion (PR) et tu la fusionnes toi-même, sans lui demander de cliquer. Exception : pour le serveur de paiement (dépôt privé `coopo-paiement`), tu prépares la PR et c'est Aki qui la fusionne.
8. « À partir de maintenant, ajoute les limites dans le Excel » : chaque limite d'une fonction (nombre maximum, taille, durée…) va dans la feuille « Limites ».
9. Ne lance pas de sous-agents, sauf si Aki le demande.
10. Ne modifie et ne supprime jamais les vrais messages d'Aki ou des joueurs dans la base.

## Le projet

- **Coopô** : le site pour trouver des mates de jeu (gamers africains francophones). Profils et compatibilité, messages, groupes, appels vocaux et vidéo, annonces, tournois, boutique (thèmes et plaques), flammes.
- **En ligne** : https://tidianeirl-source.github.io/overmate/ (GitHub Pages, branche `main`, publié tout seul après chaque fusion).
- **Dépôt** : `tidianeirl-source/overmate`. Il est **public** : n'y mets jamais de secret ni de donnée personnelle.
- **Comptes et base de données** : Firebase, projet `overmate-1db74`, formule gratuite Spark (donc pas de Cloud Functions). Les règles Firestore sont en ligne dans Firebase : lis-les avant d'y toucher, valide-les avant de les publier, et ne retire jamais un accès dont un vrai compte a besoin.
- **Paiements** : serveur sur Vercel (projet `coopo-paiement`, dépôt privé `tidianeirl-source/coopo-paiement`), prestataire SasPay. Ce sont de **vrais paiements**.
- **Appels** : relais Cloudflare.
- **Âges** : 13 ans minimum. Adultes et 13-17 ans se voient et se parlent, mais pas d'appel vidéo entre un adulte et un 13-17 ans.
- **Thèmes par défaut** (Coopô clair et Sombre) : couleurs unies, sans décor dessiné ; le clair est en noir et blanc. Aki n'aime pas le violet.
- Le rôle de chaque fichier et l'ordre de chargement du code sont dans `README.md`.

## Comment faire un changement

1. Pars de `main` à jour (`git pull`), puis crée une branche.
2. **Avant de changer quoi que ce soit**, lance les vérifications sur `main` : `node tests/tout.js avant`.
3. Fais le changement, et seulement lui.
4. **Change le numéro de version** aux deux endroits : `const V` dans `sw.js` et le `?v=` de chaque `<script src="js/…">` dans `index.html`. Il est à **72** : la prochaine mise en ligne sera 73. Sans ça, les joueurs gardent l'ancien code en cache. `tests/coherence.js` vérifie que les deux sont pareils.
5. Relance `node tests/tout.js apres`, puis `node tests/comparer.js avant apres`. Tout doit être « même », sauf ce que tu as voulu changer. Si une ancienne vérification n'a plus de sens, adapte-la et dis pourquoi dans la PR.
6. Regarde le résultat pour de vrai, avec des captures : téléphone (360 px de large) et ordinateur (1280 px), dans les thèmes Coopô et Sombre.
7. Ouvre la PR en français (ce qui change, comment c'est vérifié), fusionne-la, puis vérifie que GitHub Pages a bien publié et que le site en ligne sert la nouvelle version.
8. Mets à jour le Excel, puis explique à Aki.

## Les vérifications (dossier `tests/`)

- 54 vérifications automatiques, dans un navigateur sans fenêtre (Playwright). Elles utilisent un faux Firebase (`tests/fbmock.js`) : **aucune ne touche la vraie base**.
- Il faut Node.js et Playwright : `npm install playwright` puis `npx playwright install chromium` (une seule fois).
- Le mode d'emploi est dans `tests/README.md`.

## Le tableau de suivi (« le Excel »)

- C'est un tableau dans les artefacts Claude d'Aki : https://claude.ai/artifact/4hJHFdcVWupa1HKJAuJAhT
- Feuilles : **Choses à faire** (une ligne par demande : titre, demande, avancement, taille, état, priorité), **Choses à retenir**, **Limites**, **Journal** (une ligne par jour, la plus récente en haut), **Dépenses**.
- Si tu ne peux pas l'ouvrir d'ici, dis-le à Aki et donne-lui, à la fin, les lignes à ajouter.

## Où on en est (27 décembre 2026)

- **Version 72 (27 décembre) : la flèche ‹ ramène à la page d'avant** (vidéo d'Aki : « Quand j'essaie d'appuyer le bouton en haut à gauche pour dans la page précédente, ça n'arrive pas. Je suis obligé de quitter complètement l'application »). Depuis la version 68, la flèche de la boutique, de l'inventaire, des réglages et de « Modifier mon profil » **ouvrait** la page Profil, et celle du profil **reculait** : on tournait en rond sans fin. Et la page de paiement, un profil ou un groupe introuvable n'avaient aucune sortie sur téléphone.
  - **Le fil des pages** (`FIL`, en haut de `route()` dans `js/navigation.js`) : chaque page de l'historique garde la liste des pages vues avant elle (`history.state.fil`). Une flèche est un lien avec `data-back` : elle recule jusqu'à la vraie page d'avant (`navRetour`), saute les pages de passage (`FIL_PASSAGE` : paiement, connexion, bienvenue…) et ne sort jamais de Coopô ; son `href` ne sert que s'il n'y a pas de page d'avant (lien reçu, notification).
  - **Pour changer de page depuis le code** : `location.hash=…` pour avancer ; `navRemplace('#/…')` pour une redirection, ou quand la page qu'on quitte ne doit pas revenir (formulaire enregistré, connexion, paiement fini) ; `navRetour('#/…')` pour reculer. Jamais `history.back()`, ni `location.replace` ou `history.replaceState` directement : le fil serait perdu (`filAdresse` change l'adresse sans changer de page).
  - Une page en plein écran sur téléphone reçoit toujours une flèche (`cqTete` dans `js/coque.js`). Vérification : `tests/retour.js`, avec de vrais appuis répétés ; elle échoue sur la version 71.
- **Version 71 (27 décembre) : téléphone couché, et essais dans les moteurs de Safari et de Firefox** (« Télécharge les deux »). Téléphone couché (moins de 440 px de haut) : toute la colonne de gauche défile, car les groupes et le « + » étaient hors de l'écran depuis la version 68 ; les menus trop hauts défilent, et les emojis d'un message se mettent à côté du menu. iPhone : `--n-g` et `--n-d` (en haut du bloc `coopo-coque`) gardent la page hors de l'encoche ; `--vvt` (`js/messages.js`) fait suivre la conversation quand le clavier pousse la page. Page en plein écran : la colonne cachée dessous est `inert` (`cqInerte`). Vérification : `tests/couche.js`.
  - **Moteurs de Safari et Firefox** : `node tests/node_modules/playwright/cli.js install webkit firefox`, puis remplacer `chromium` par `webkit` ou `firefox`. Les pages, fenêtres et menus y ont été regardés, téléphone et ordinateur, sans défaut propre à ces moteurs. Le Safari de Playwright pour Windows n'a ni micro, ni appels, ni son, ni notifications : ça ne se vérifie que sur un vrai iPhone, comme le clavier (imité dans `tests/couche.js`).
- **Version 70 (27 décembre) : la liste des messages défile de nouveau au doigt sur téléphone.** Elle était bloquée depuis la version 68 : cette page contient `.dm-shell`, donc `body.a-conv` y est posé, et cette classe coupait le défilement. Sur téléphone, seule une discussion ouverte (`cq-plein`) le coupe maintenant. Vérification : `tests/defile.js`, avec un vrai geste du doigt ; un défilement fait par programme (`scrollTop`) ne voit pas ce genre de défaut. Et le bouton « Activer » des notifications (Réglages) se lit : il était en blanc sur gris clair (`tests/reglages.js`).
- **Version 69 (27 décembre) : bouton « Continuer avec Google » entier.** Il était coupé sur les bords (déjà avant la version 68) : `gsiPlace` dans `js/connexion.js` demande à Google la vraie largeur de la page, entre 200 et 400 px. Vérification : `tests/google.js`. Le faux Google des tests ne montre pas ce genre de défaut : après une mise en ligne, regarder aussi la page de connexion du vrai site.
- **Version 68 (27 décembre) : nouvelle interface façon Root** (deux vidéos de l'appli Root envoyées par Aki : « Je veux qu'on repense presque entièrement les interfaces de coopô. On va prendre celui de root et l'adapter a coopô »). Montrée d'abord sur une page privée, installée après son oui (« oui installe la nouvelle interface sur coopô »). On a pris la disposition et les gestes de Root, **jamais** son logo, ses couleurs, son nom ni ses images.
  - Téléphone (< 1 000 px) : une colonne à gauche remplace la barre du bas (`#coque`, fabriquée par `js/coque.js`) : accueil, messages, matchs, groupes, la fusée (communautés, annonces, sessions, tournois, boutique) et le « + » (feuille des groupes) ; en bas, le profil et la cloche (`#cq-moi`). Elle reste sur les pages de `CQ_RAIL` ; les autres prennent tout l'écran (`cq-plein`). Ordinateur : la même chose, en onglets en haut.
  - `.frame` est le panneau qui défile (`PAN`) : utiliser `pgY()` et `pgTo(y)`, pas `window.scrollY`.
  - Messages sans bulles (`.nm`) ; page d'un groupe avec ses salons et ses membres par rôle (`#/salons/<id>` sur téléphone) ; plaque en bannière sur les profils ; notifications sur une page (`#/notifications`) ; fenêtres qui montent du bas sur téléphone.
  - Styles : bloc `coopo-coque`, le dernier d'`index.html` ; ses règles commencent par `html.nv` et passent devant les anciens blocs, qui sont restés dessous. Les jetons `--n-…` sont en haut du bloc.
  - **Arrondis** : les boutons sont ronds comme chez Root. Trois jetons commandent tout : `--n-pil` (boutons longs), `--n-rd` (boutons ronds), `--n-car` (cartes). Version « plus droite » montrée à Aki : 10px, 12px, 10px.
  - Vieux navigateurs : jamais `:has` pour placer les choses (`cqPose()` pose des classes sur `body` à la place) ; à la fin du bloc, `@supports not (color:color-mix(…))` redonne une couleur simple à chaque `color-mix` : si tu changes l'une, change l'autre.
  - Rien de nouveau dans Firebase : `js/firebase.js` n'a pas changé. Pas encore essayé sur un vrai iPhone (moteurs de Safari et de Firefox : voir la version 71).
- **Version 67 (26 décembre) : l'étincelle**, le logo actuel de Coopô, remplace la planète partout (`icons/v3/`, onglet du navigateur, écran d'ouverture). Les anciennes propositions : https://claude.ai/artifact/G5tZa7pFHpHzcrkXD4vSop.
- **Version 66 (19 décembre) : relecture du code des versions 64 et 65** (demandée par Aki). Un seul défaut trouvé et corrigé : sur un vieux navigateur qui ne connaît pas `:has` (Firefox 115, Safari 15.3…), la colonne de gauche de la Communauté se dessinait par-dessus la page sur ordinateur. La règle qui l'affiche contient maintenant `:has` : ces navigateurs gardent les onglets en haut, comme avant. Vérification : point 5 de `tests/communautes.js`. Le reste a été relu sans défaut : arrondis (aucun élément rond n'a perdu sa forme), Réglages (mêmes règles et même enregistrement que le formulaire du profil).
- **Version 65 (11 décembre) : Réglages façon Root** (capture des réglages de Root envoyée par Aki). `viewSettings(tab)` dans `js/pages.js`, une rubrique par adresse `#/parametres/<rubrique>` : profil, confidentialite, bloques, compte, apparence, notifications, appli, parrainage, aide (et moderation pour les admins). Ordinateur (≥ 1 000 px) : les rubriques à gauche (`set-nav`), la rubrique à droite (`set-main`) avec une croix ; `#/parametres` ouvre « Mon profil ». Téléphone : `#/parametres` montre la liste, chaque rubrique a sa page. « Mon profil » : aperçu en direct (classes `mp-*` du panneau du mate) et « Modifier » pour le pseudo, le statut, la bio et la photo (`saveMePatch` : mêmes règles et même enregistrement que `submitProfile`). « Changer le mot de passe » envoie un lien (`sendPasswordResetEmail`). Styles : bloc `coopo-reglages`. Vérification : `tests/reglages.js`. Pas de changement d'adresse e-mail depuis Coopô.
- **Version 64 (11 décembre) : Communautés façon Root, et moins d'arrondis.** Sur ordinateur (≥ 1 000 px), les quatre onglets de la Communauté sont dans une colonne à gauche (`board-nav` dans `boardHead`, `js/communaute.js`). Les communautés sont de grandes cartes : bannière en couleurs (5 pour 2, jamais de violet : `CM_HUES`) avec le nom en grand ; mes groupes publics y sont, avec « Membre » (`cmPool`, `cmBanner` dans `js/groupes.js`). « Il y a trop d'arrondi » : les jetons `--rf`, `--rc`, `--ri`, `--r` de chaque thème sont baissés, `--rp` vaut 8 px (les boutons ne sont plus des pilules), les étiquettes 6 px ; restent ronds : avatars, pastilles de nombre, interrupteurs. Le bloc `coopo-moins-rond` ne règle que le morceau des plaques (fabriqué par `atelier/plaques`). Vérifications : `tests/communautes.js`, `tests/arrondis.js`.
- **Hype** (ligne 81) : le nom choisi par Aki pour le « boost » des communautés. Proposition envoyée, on attend sa réponse : un Hype = 500 F pour 30 jours ; niveau 1 (2 Hype) bannière perso, niveau 2 (5) bannière animée, niveau 3 (10) mise en avant. Il faudra une collection que seul le serveur de paiement écrit (règles Firebase, sinon un créateur pourrait tricher) et l'accès à `coopo-paiement`.
- **Version 63 : profil du mate, statut et bio** (Aki trouvait Coopô « vide » à côté de Discord). Sur ordinateur large (≥ 1 200 px), un panneau à droite d'une conversation privée montre le mate : bannière, statut, bio, « Joue à », compatibilité, flamme, groupes en commun (`mateSide` dans `js/messages.js`, styles `coopo-profil-mate`). Statut (60 caractères) et bio (190) écrits dans « Modifier mon profil », enregistrés dans le profil (`status`, `bio` : les règles v15 l'acceptent déjà) ; numéros et liens refusés, et jamais affichés (`pSafe`).
- **Version 62 : salons dans les groupes** (ligne 79), façon Discord. Le groupe garde `channels = { c1:'ranked', … }` (8 cases, créateur seulement) et un message porte `ch` ; sans `ch`, il est dans #général. Un salon supprimé garde sa case vide et ses messages reviennent dans #général. Code : `gChans`, `gChansDialog` dans `js/groupes.js`. **Il faut les règles Firebase v15** (Aki les publie lui-même : Claude n'a pas accès à Firebase, Aki colle les règles dans la conversation et Claude lui rend les lignes à changer).
- **Version 61** (27 novembre), demandes d'Aki « tout est trop espacé » et « un onglet communauté comme Root » : toutes les pages plus serrées (quatre blocs de styles à la fin de `index.html` : `coopo-serre-msg`, `coopo-serre-pages`, `coopo-statut-roles`, `coopo-commu`) ; l'heure sur la ligne du message ; statut « Joue à… » (il suit « Je suis dispo ») ; rôles colorés dans les groupes ; onglet Communauté › Communautés (`viewCommus` dans `js/groupes.js`), qui montre les groupes publics en cartes. Rien de nouveau n'est enregistré dans Firebase.
- **Pas encore fait** (lignes 80, 81 du Excel) : salon vocal ouvert (règles Firebase et sans doute un service audio), Hype et décorations animées des communautés (serveur de paiement). La place d'une décoration est prête dans les bannières (`.cm-deco[data-deco]`).
- **Version 60** (27 novembre) : « écrit… » ne s'affiche plus à tort en entrant dans une conversation (ligne 74) ; une conversation sans message montre le jeu en commun ; ligne de la flamme lisible sur téléphone dans tous les thèmes.
- **Tarifs** : Aki veut de nouveaux prix (tableau de Neko : thème 2 000 à 3 000 F, thème limité 5 000 F, plaque limitée 5 000 F, plaques classiques à discuter), ligne 75. Rien n'est changé : il faut ses réponses, et changer en même temps le catalogue du serveur de paiement (`coopo-paiement`), sinon le prix affiché et le prix encaissé ne sont plus les mêmes.
- **Version 59**. Le texte de la flamme se lit dans le thème Coopô clair (ligne 67). L'étiquette « En commun » reste sur une ligne (ligne 56). Bandeau de prudence, avec un bouton Signaler, dans les conversations privées entre un adulte et un 13-17 ans (ligne 25). La page Messages garde le menu du haut entre 861 et 999 px de large. Menu d'une conversation ou d'un groupe dans la liste (appui long, clic droit), d'après une vidéo d'Aki, sans « Archiver » : épingler, marquer comme lu, sourdine, bloquer, signaler, supprimer (ligne 72). Sourdine, épingles de groupes et conversations supprimées sont gardées sur l'appareil (`S.rowp`), sans toucher aux règles Firebase ; « Supprimer » une conversation ne supprime aucun message dans la base.
- **Plaques Koï, Soleil rouge et Nuages** : la PR #6 de `coopo-paiement` (catalogue du serveur) doit être fusionnée par Aki. Ensuite, dans `js/boutique.js`, retirer `soon:true` de ces plaques et passer la ligne 55 à « Fait ».
- **Autres lignes ouvertes** : 59 (passer Vercel en Pro ou déplacer le serveur de paiement), 21 (envoi de vidéos : il faut un service de stockage). Les autres attendent une décision d'Aki (12, 17, 31, 32, 7).
- La liste complète et à jour est dans le Excel.
