# Coopô : consignes pour Claude et pour Codex

Claude Code lit ce fichier tout seul au début de chaque conversation. Codex le lit aussi : `AGENTS.md` l'y envoie. Une consigne s'écrit donc ici, une seule fois. Ce fichier remplace la longue conversation où le site a été construit (jusqu'au 25 novembre 2026).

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
6. « Mets toujours à jour le Excel » : après chaque changement. Depuis le 27 décembre 2026, « le Excel » est le carnet Obsidian d'Aki (« Il remplace le Excel », voir « Le carnet de suivi »). Et « montre toujours après la tâche le Excel » : à la fin de chaque tâche, ouvre le tableau dans Obsidian, dis quelles lignes ont changé, et envoie une image si Aki n'est pas devant son PC.
7. « Fais-le toujours seul maintenant » : sur ce dépôt (overmate), tu ouvres la demande de fusion (PR) et tu la fusionnes toi-même, sans lui demander de cliquer. Pour le serveur de paiement (dépôt privé `coopo-paiement`), Claude fait pareil depuis le 28 décembre 2026 (« à partir de maintenant fais-le sans ma permission ») ; Codex prépare la PR et c'est Aki qui la fusionne. Avant de la fusionner : `node tests/commandes.js` tout bon et le contrôle Vercel au vert. Juste après : relire `/api/config` et la vraie boutique, puis dire à Aki ce qui a changé. Les prix et ce qui est en vente restent son choix.
8. « À partir de maintenant, ajoute les limites dans le Excel » : chaque limite d'une fonction (nombre maximum, taille, durée…) va dans la page « Limites » du carnet.
9. Ne lance pas de sous-agents, sauf si Aki le demande.
10. Ne modifie et ne supprime jamais les vrais messages d'Aki ou des joueurs dans la base.

## Le projet

- **Coopô** : le site pour trouver des mates de jeu (gamers africains francophones). Profils et compatibilité, messages, groupes, appels vocaux et vidéo, annonces, tournois, boutique (thèmes et plaques), flammes.
- **En ligne** : https://tidianeirl-source.github.io/overmate/ (GitHub Pages, branche `main`, publié tout seul après chaque fusion).
- **Dépôt** : `tidianeirl-source/overmate`. Il est **public** : n'y mets jamais de secret ni de donnée personnelle.
- **Comptes et base de données** : Firebase, projet `overmate-1db74`, formule gratuite Spark (donc pas de Cloud Functions). Les règles Firestore sont en ligne dans Firebase : lis-les avant d'y toucher, valide-les avant de les publier, et ne retire jamais un accès dont un vrai compte a besoin.
- **Paiements** : serveur sur Vercel (projet `coopo-paiement`, dépôt privé `tidianeirl-source/coopo-paiement`), prestataire SasPay. Ce sont de **vrais paiements**. Les prix et les articles en vente sont dans `lib/catalogue.js` ; le site les reçoit de ce serveur. Avant d'y toucher : `node tests/commandes.js` (fausse base, aucun vrai paiement).
- **Appels** : relais Cloudflare.
- **Âges** : 13 ans minimum. Adultes et 13-17 ans se voient et se parlent, mais pas d'appel vidéo entre un adulte et un 13-17 ans.
- **Thèmes par défaut** (Coopô clair et Sombre) : couleurs unies, sans décor dessiné ; le clair est en noir et blanc. Aki n'aime pas le violet.
- Le rôle de chaque fichier et l'ordre de chargement du code sont dans `README.md`.

## Comment faire un changement

1. Pars de `main` à jour (`git pull`), puis crée une branche. Claude et GPT travaillent parfois en même temps : fais ton changement dans un dossier à part (`git worktree add`), jamais dans celui d'Aki, et refais `git fetch` juste avant de fusionner. Si `main` a avancé entre-temps, garde ce que l'autre a fait et prends le numéro de version suivant.
2. **Avant de changer quoi que ce soit**, lance les vérifications sur `main` : `node tests/tout.js avant`.
3. Fais le changement, et seulement lui.
4. **Change le numéro de version** aux deux endroits : `const V` dans `sw.js` et le `?v=` de chaque `<script src="js/…">` et de chaque `<link rel="preload">` dans `index.html`. Il est à **78** : la prochaine mise en ligne sera 79. Sans ça, les joueurs gardent l'ancien code en cache. `tests/coherence.js` vérifie que les deux sont pareils.
5. Relance `node tests/tout.js apres`, puis `node tests/comparer.js avant apres`. Tout doit être « même », sauf ce que tu as voulu changer. Si une ancienne vérification n'a plus de sens, adapte-la et dis pourquoi dans la PR.
6. Regarde le résultat pour de vrai, avec des captures : téléphone (360 px de large) et ordinateur (1280 px), dans les thèmes Coopô et Sombre.
7. Ouvre la PR en français (ce qui change, comment c'est vérifié), fusionne-la, puis vérifie que GitHub Pages a bien publié et que le site en ligne sert la nouvelle version.
8. Mets à jour le carnet Obsidian (la ligne, le journal, les limites, les choix, et le plan du site si une page a changé), puis explique à Aki.

## Les vérifications (dossier `tests/`)

- 58 vérifications automatiques, dans un navigateur sans fenêtre (Playwright). Elles utilisent un faux Firebase (`tests/fbmock.js`) : **aucune ne touche la vraie base**.
- Il faut Node.js et Playwright : `npm install playwright` puis `npx playwright install chromium` (une seule fois).
- Le mode d'emploi est dans `tests/README.md`.

## Le carnet de suivi (Obsidian, à la place du « Excel »)

- C'est le dossier `Coopô` du coffre Obsidian d'Aki, sur son PC : `Documents/Obsidian Vault/Coopô/` (dans OneDrive). Ce sont de simples fichiers. L'ancien tableau Claude est dans un autre compte et ne sert plus.
- Pour l'ouvrir : `obsidian://open?vault=Obsidian%20Vault&file=Coop%C3%B4%2FTableau.base`. Trois vues : **À toi de jouer** (ce qu'Aki doit décider), **Colonnes** (une carte se déplace à la souris, et ça change son statut) et **Toutes les lignes**.
- **Une ligne du tableau = une note** dans `Choses à faire/`. Le nom du fichier est le titre (sans `\ / : * ? " < > | # ^ [ ]`). Tout est en haut de la note :

  ```yaml
  ---
  Numéro: 103
  Statut: En cours
  Priorité: Haute
  Taille: Petite
  Partie: "[[Boutique]]"
  Backend:
    - "[[Vercel (serveur de paiement)]]"
  À toi: "Ce qu'Aki doit décider ou faire"
  Demande: "Ce que ça demande"
  Avancement: "Où on en est"
  Fini le: 2026-12-27
  Version: 76
  ---
  ```

  - `Statut` : À discuter, À préciser, À faire, En cours ou Fait. `Priorité` : Haute, Moyenne, Basse, ou pas de ligne. `Taille` : Petite, Moyenne ou Grande.
  - `À toi` seulement s'il y a quelque chose à décider : la ligne se montre alors dans « À toi de jouer ». On l'enlève quand c'est réglé. `Fini le` et `Version` quand c'est en ligne.
  - `Partie` : toujours, et une seule : une note de `Parties du site/` (Accueil et mates, Messages, Appels, Groupes et communauté, Boutique, Compte et sécurité, Apparence, Technique), ou `[[Coopô]]` si on ne sait pas encore. `Backend` : une liste de notes de `Backends/`, seulement si la ligne change quelque chose sur ce backend.
  - Les numéros ne changent jamais (ce sont ceux de ce fichier et des anciennes demandes). Une nouvelle ligne prend le plus grand numéro du tableau, plus un. Une note sans numéro vient d'Aki : lui en donner un et compléter le reste, sans changer ses mots.
- **Les autres pages** : `Limites.md` ; `Journal.md` (une partie par jour, la plus récente en haut) ; `Choix.md` (ce qu'Aki a décidé : à lire avant de travailler) ; `Idées.md` (Aki y écrit en vrac sous « À trier » ; à « trie mes idées », en faire des lignes du tableau et dire ce qui a été compris).
- **Le plan du site** (`Plan du site.canvas`, un Canvas d'Obsidian ; ses photos sont dans `Images du plan/`) : les 24 pages principales, le chemin d'un nouveau joueur et, sous une page, ce qu'Aki doit décider. Aki écrit sous une page, puis dit « **lis mon plan** ». Les outils sont sur son PC, dans `Documents/Projets Web & Code/Coopo/Plan du site/` (mode d'emploi : `LISEZ-MOI.md`) :
  - `python plan.py lire` donne ses cartes, et la page dont chacune parle. En faire des lignes du tableau, dire ce qui a été compris, puis `python plan.py lu`.
  - `python plan.py faite <id>` quand sa demande est en ligne : sa carte passe en vert.
  - `python plan.py a-jour` après avoir changé une ligne qui a, ou avait, « À toi ».
  - `node photos.js "Matchs" --pose` refait la photo d'une page qui a changé.
  - Ne jamais refaire le plan en entier, ni effacer une carte d'Aki.
- **Le graphe en couleurs** (Ctrl + G dans Obsidian) : `Coopô.md` au centre, une couleur par partie du site, les backends en rouge (Firebase, Vercel, SasPay, Cloudflare, GitHub). Il se fait tout seul avec `Partie` et `Backend`.
  - Le petit tableau de chaque partie et de chaque backend se remplit tout seul aussi. Aki peut y ajouter une ligne avec « + Nouveau ».
  - Quand un backend change (rôle, prix, limite), corriger sa note. Un nouveau backend : une note dans `Backends/`, un lien dans `Backends.md` et dans les parties qui s'en servent.
  - Les couleurs sont dans `.obsidian/graph.json`. Une copie est sur le PC d'Aki, dans `Documents/Projets Web & Code/Coopo/Graphe en couleurs/` : ne la remettre que si le graphe est fermé dans Obsidian.
- **Le lien direct avec Obsidian** (depuis le 28 décembre 2026) : le plugin officiel « obsidian » de Claude, et « Interface en ligne de commande » allumée dans les paramètres d'Obsidian. Il faut être sur le PC d'Aki, avec Obsidian ouvert. La commande est `obsidian` ; si elle est introuvable, `%LOCALAPPDATA%\Programs\Obsidian\Obsidian.com`. Elle ne signale pas ses échecs par un code d'erreur : lire sa réponse.
  - Lire : `obsidian base:query path="Coopô/Tableau.base" view="À toi de jouer" format=md` ; liens cassés : `obsidian unresolved total` (doit rester à 0).
  - Montrer : `obsidian open path="Coopô/Tableau.base" newtab` ; le graphe : `obsidian command id=graph:open` (il remplace la page de l'onglet ouvert : en ouvrir un nouveau avant) ; une image pour Aki : `obsidian dev:screenshot path=…`, à regarder avant de l'envoyer.
  - Retrouver une ancienne version d'une note : `obsidian history path=…`, puis `history:read`.
  - `rename` et `move` posent une question sur l'écran d'Aki et attendent sa réponse : le prévenir avant.
  - Jamais sans son oui : `delete`, `eval`, un module complémentaire (`plugin:install`), Sync ou Publish.
- **Relire une note juste avant de la changer** : Aki a pu la modifier. Écrire les notes une par une, avec une petite pause (50 ms) : au-delà d'une douzaine d'un coup, Obsidian en rate. Ne rien toucher d'autre dans le coffre. Jamais de secret, d'e-mail ni de donnée d'un joueur.
- Les feuilles « Dépenses » et « Sites utilisés » de l'ancien tableau n'ont jamais été retrouvées : ne rien inventer.
- Si tu ne peux pas ouvrir le carnet d'ici, dis-le à Aki et donne-lui, à la fin, les lignes à ajouter.

## Où on en est (28 décembre 2026)

- **Version 78 (28 décembre) : nouvel accueil, « le lobby »** (Aki a choisi parmi huit dessins : « 3 · Le lobby », « 5 · La console », « Mélange les deux », puis « Oui, installe-le »). Il remplace les affiches. Code : `js/accueil.js` ; styles : bloc `coopo-accueil`, le dernier d'`index.html` ; tous les noms commencent par `lb`.
  - **La scène** : mes cartes, dans cet ordre : moi, ceux qui m'écrivent, les demandes, les mates en ligne, puis des joueurs pour moi. La carte touchée remplit la scène, de la couleur de sa photo (`LB_FONDS` : huit couleurs, jamais de violet) ; un second appui ouvre le profil. En arrivant, c'est la carte de celui qui m'a écrit, sinon la mienne.
  - **Dessous** : ce qui m'attend (ou mes dernières conversations), des joueurs pour moi, mes groupes, le prochain tournoi, « À la une ». Pour ajouter une nouveauté : une ligne de plus dans `lbUne`, avec sa date de fin.
  - **Il suit en direct** : quand une donnée change, appeler `lbMaj()`. Seul ce qui a changé est touché (`lbChange`), jamais sous un doigt ni pendant que ça défile. Ne pas l'appeler depuis `renderNotifBadge`, qui passe à chaque page. Rien n'est lu en plus dans Firebase.
  - **Âges** : l'accueil ne propose que des joueurs du même groupe d'âge, comme « Chercher un mate ». Un mate, ou un joueur qui me demande, a toujours sa carte. Les Matchs et la recherche montrent tout le monde.
  - L'aperçu « Communauté » a quitté l'accueil : une annonce reste dans « À la une », toutes sont dans la fusée.
  - Vérification : `tests/accueil.js`, qui remplace `aff-interact.js`.
- **Version 77 (28 décembre, faite par GPT) : ma plaque, en bas sur téléphone, bouge sans s'arrêter.** Réglages › Apparence › « Animer ma plaque en continu » (`S.plateMotion`, gardé sur l'appareil) la rend fixe. Vérification : `tests/plaques.js`.
- **Version 76 (28 décembre) : les nouveaux prix, et Holo, Koï, Nuages et le pack des plaques en vente** (choix d'Aki, qui a fusionné la demande n° 7 de `coopo-paiement`). Le serveur envoie ses prix et ce qu'il vend. Le site garde les mêmes dans `CURRENCIES` (`js/boutique.js`), pour le jour où il ne répond pas : **un prix se change d'abord dans `lib/catalogue.js` du serveur, puis dans `CURRENCIES`**, et dans `PRIX` de `tests/boutique.js`. `soon:true` ne sert plus à aucune plaque, mais marche toujours pour la prochaine : la mettre dans `PLATES`, elle attend sous « Bientôt » jusqu'à ce que le serveur la vende.
- **Version 75 (27 décembre) : douze nouvelles plaques, treize retirées, un seul pack, et une ouverture plus rapide** (« oui » d'Aki à : « Je mets les 12 nouveaux dessins sur le site, je retire les 13 plaques de la boutique et je répare l'ouverture lente ? »).
  - **Plaques en images** (`im:true` dans `PLATES`) : Classique, Rubis, Saphir, Émeraude, Onyx, Sunset (`aurore`), Lagune, Holo, Koï, Nuages, Galaxie, Foudre. Une image fixe `.webp` et une animation `.avif` dans `plaques/`, dessinées dans `atelier/plaques-images/` ; leurs styles sont dans `atelier/plaques/images.css`. L'animation ne se télécharge que quand la plaque bouge (jamais en mode économie). `sw.js` garde ces images d'une version à l'autre : si un dessin change, changer le `?v=` de ses deux adresses. Pixel garde son ancien dessin.
  - **Retirées de la vente** (`RETIRED_PLATES`) : Ambre, Néon, Manette, Circuit, Damier, Coquelicots, Bouffon, Dragon, Soleil rouge, et les quatre plaques des flammes (une flamme de 10, 30, 100 ou 365 jours se fête toujours, sans plaque). Ceux qui les ont **les gardent** : ne jamais effacer leur dessin ni leur ligne dans `PLATES`.
  - **Un seul pack de plaques** : « Toutes les plaques », 6 000 F, dix plaques (sans l'édition limitée). Holo revient en boutique, à 1 000 F.
  - **Les prix viennent du serveur** : `/api/config` envoie les prix et ce qui est en vente (`payCatalogue`), et le prix affiché part avec chaque commande (`createPayment` le refuse s'il n'est plus le bon). Prix choisis par Aki : thème 2 000 F, tous les thèmes 9 000 F, plaque limitée 5 000 F (Lotus reste à 3 000 F). En place depuis la version 76.
  - **Ouverture** : Chrome demandait les 21 fichiers de `js/` l'un après l'autre, parce que la balise de sécurité (CSP) d'`index.html` coupe sa lecture en avance. Les `<link rel="preload">` placés avant `#splash` les demandent d'un coup : première visite sur un téléphone lent, 8,5 s avant, 3,2 s après. Un fichier ajouté dans `js/` doit y être aussi (`tests/coherence.js` le vérifie).
  - Aussi : le petit mot sous « Dispo maintenant » se lit dans les thèmes payants (il était blanc sur blanc), et le texte des listes ne passe plus sous leur flèche.
  - Vérifications : `tests/boutique.js` (nouvelle), `tests/plaques.js`, `tests/coherence.js`.
- **Version 74 (27 décembre) : les plaques dans Messages et dans mon profil** (demandes d'Aki : « même si les autres ont acheté les plaques nominatives, ça ne s'affiche pas directement. C'est lorsqu'on clique sur la conversation que ça s'affiche », et « je veux que le profil nous montre quelle plaque nominative on a », sur téléphone seulement).
  - **Liste des messages** : aucune plaque. Elle se montre sur la conversation ouverte : sa ligne sur ordinateur (`mLigne` dans `js/messages.js`) et le haut de la conversation partout (`viewChat`). Les listes des Matchs, les membres d'un groupe et les profils n'ont pas changé.
  - **Mon profil en bas (téléphone)** : ma plaque en est le fond (`renderNav` dans `js/coque.js`). Ce bloc n'est réécrit que s'il a changé, sinon la plaque repartirait de zéro à chaque page. Les plaques qui bougent image par image (`plqF…`, `plqHolo`) jouent 8 s à l'arrivée sur une page puis se reposent (`cqPlaque`) : sans ça, elles prenaient 9 à 21 % d'un petit processeur, contre 0,2 % pour les autres. (Depuis la version 77, elles bougent sans s'arrêter, au choix du joueur.)
  - **Lecture** : un halo de la couleur de la plaque (`--pts`) autour du pseudo et du statut ; contraste mesuré à 4,5 ou plus sur les 30 plaques, aux trois endroits. En haut d'une conversation, un long pseudo ou un long nom de salon finit par « … » (il était coupé net, et dépassait sur la plaque).
  - Vérification : `tests/plaques.js`, avec de vrais appuis ; elle échoue sur la version 73.
- **Version 73 (27 décembre) : écrans d'ouverture au hasard, et bouton « Chercher un mate »** (deux demandes d'Aki : « On va les faire passer en aléatoire. On va juste exclure le set avec le continent », et l'écran n° 5, les cartes, sert à chercher un mate).
  - **L'écran d'ouverture** (`js/ouverture.js`, chargé juste après `#splash`, avant tout le reste ; un seul nom partagé : `OUVERTURE`). Huit écrans : escouade, accent, portail, console, mondes, tunnel, largage, circuit. Un est tiré au hasard à chaque ouverture, jamais un des trois derniers vus (`coopo_ecrans`, sur l'appareil). `SPLASH` dans `js/connexion.js` lui dit où en est le site (`etape`) et quand se retirer (`sortir`). Pour en essayer un précis : `window.COOPO_ECRAN='tunnel'` avant le chargement. Si un dessin casse, si le fichier manque ou si le site ne démarre pas, le logo fixe s'affiche puis s'en va tout seul. L'écran reste au moins 1,5 s, le temps qu'on voie le dessin (0,9 s avant la version 73) ; 0,8 s si la page est rechargée dans la même visite.
  - **« Chercher un mate »** (`js/cherche.js`, `#/chercher`) : bouton sur l'accueil, les Matchs et les Messages (`chBouton()` ; un lien avec `data-cherche` lance une nouvelle recherche). De vraies cartes de joueurs se retournent, la dernière est la bonne : compatibilité, puis un peu plus si le joueur est dispo ou en ligne (`chPlus`). Seulement des joueurs du même groupe d'âge (18 ans et plus, ou 13-17 ans), sans mates ni demandes en cours. « Chercher encore » passe au suivant ; en revenant d'un profil, on retrouve la même carte. Rien de nouveau dans Firebase.
  - **Limite de 20 demandes par jour** : quand elle est atteinte (ou sans réseau), la demande ne s'affiche plus comme envoyée (`saveRequest` rend vrai ou faux, `sendRequest` l'enlève).
  - Vérifications : `tests/ouverture.js`, `tests/cherche.js`.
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
  - Styles : bloc `coopo-coque`, l'avant-dernier d'`index.html` (le dernier est `coopo-accueil`) ; ses règles commencent par `html.nv` et passent devant les anciens blocs, qui sont restés dessous. Les jetons `--n-…` sont en haut du bloc.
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
- **Pas encore fait** (lignes 80 et 81 du tableau) : salon vocal ouvert (règles Firebase et sans doute un service audio), Hype et décorations animées des communautés (serveur de paiement). La place d'une décoration est prête dans les bannières (`.cm-deco[data-deco]`).
- **Version 60** (27 novembre) : « écrit… » ne s'affiche plus à tort en entrant dans une conversation (ligne 74) ; une conversation sans message montre le jeu en commun ; ligne de la flamme lisible sur téléphone dans tous les thèmes.
- **Tarifs** (ligne 75) : en place depuis le 28 décembre, voir la version 76.
- **Version 59**. Le texte de la flamme se lit dans le thème Coopô clair (ligne 67). L'étiquette « En commun » reste sur une ligne (ligne 56). Bandeau de prudence, avec un bouton Signaler, dans les conversations privées entre un adulte et un 13-17 ans (ligne 25). La page Messages garde le menu du haut entre 861 et 999 px de large. Menu d'une conversation ou d'un groupe dans la liste (appui long, clic droit), d'après une vidéo d'Aki, sans « Archiver » : épingler, marquer comme lu, sourdine, bloquer, signaler, supprimer (ligne 72). Sourdine, épingles de groupes et conversations supprimées sont gardées sur l'appareil (`S.rowp`), sans toucher aux règles Firebase ; « Supprimer » une conversation ne supprime aucun message dans la base.
- **Plaques Koï et Nuages** (ligne 55) : en vente depuis le 28 décembre, voir la version 76. Soleil rouge est abandonnée.
- **Autres lignes ouvertes** : 59 (passer Vercel en Pro ou déplacer le serveur de paiement), 21 (envoi de vidéos : il faut un service de stockage). Les autres attendent une décision d'Aki (12, 17, 31, 32, 7).
- La liste complète et à jour est dans le carnet Obsidian.
