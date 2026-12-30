# L'appli Coopô pour Windows

Un seul petit fichier (1,3 Mo) installe Coopô sur un PC, l'ouvre, le met à jour et le désinstalle. Dedans, c'est **le site en ligne** : mêmes comptes, mêmes achats, et une mise à jour du site arrive toute seule dans l'appli. En plus du site, elle a un onglet « Jeux », les notifications de Windows et sa propre fenêtre.

## Ce qu'Aki a choisi (29 décembre 2026)

- Un **installateur**, comme Discord et Root (pas un « launcher ») : une page, un fichier, une petite fenêtre, et l'appli s'ouvre.
- La petite fenêtre « Le clin d'œil » : fond noir, le logo ouvre les yeux, sourit et fait un clin d'œil pendant que la barre avance.
- L'onglet « Jeux » reste, et l'appli s'ouvre au même endroit que le site : l'accueil au début, mes contacts depuis la version 97.
- La page de téléchargement « Vert vif ».
- Pas d'entreprise déclarée, donc pas de signature : Windows affiche « Windows a protégé votre ordinateur ». La page de téléchargement explique quoi faire.

## Où est quoi

| Où | Quoi |
| --- | --- |
| `source/` | l'appli (C#). Chaque fichier dit son rôle dans ses premières lignes |
| `../../pc/appli.js` et `appli.css` | ce que le site montre en plus dans l'appli. Jamais demandés par un navigateur |
| `../../pc/jeux/` | les décors des jeux, dessinés par `decors/faire.js` (les scènes sont dans `decors/scenes.js`) |
| `../../pc/index.html` et `page.js` | la page de téléchargement, fabriquée par `page/faire.js`. **On change `page/page.html`, jamais `pc/index.html`** |
| `../../pc/im/` | ses images : `page/images.js`, et `page/carte.js` pour l'image de partage |
| `../../pc/version.json` | la version à télécharger, son adresse et son empreinte. L'appli la lit pour se mettre à jour |
| `mots/`, `icone/` | les phrases de la petite fenêtre et l'icône, en images |

La page et l'appli se parlent par `window.COOPO_PC` (`source/Pont.cs` d'un côté, `pc/appli.js` de l'autre). La page ne peut donner ni chemin, ni commande : seulement le numéro d'un jeu que l'appli a trouvé elle-même.

## Fabriquer

Il faut Visual Studio et le SDK de Windows (déjà sur le PC d'Aki). Rien n'est téléchargé.

```
node construire.js                    # sortie/Coopo.exe, celui des joueurs
node construire.js essai <dossier>    # l'essai privé (voir plus bas)
node construire.js publie             # prêt à mettre en ligne : l'installateur, version.json et la page
```

Fermer l'appli d'essai avant de la refabriquer. Les mêmes fichiers donnent toujours exactement le même `.exe`.

## Mettre en ligne une nouvelle version

**Une mise à jour du site n'a pas besoin d'un nouveau fichier.** Il n'en faut un que si `source/`, `mots/` ou `icone/` changent.

1. Augmenter `VERSION` dans `construire.js`, puis `node construire.js publie`.
2. Essayer ce fichier pour de vrai : installer, ouvrir, fermer, rouvrir, désinstaller.
3. Créer la publication GitHub `pc-<version>` avec le fichier `sortie/Installer-Coopo.exe`. **Avant** de fusionner : `version.json` et la page donnent cette adresse.
4. Fusionner, puis télécharger le fichier depuis la vraie page et comparer son empreinte avec `version.json`.

Les applis déjà installées regardent `version.json` peu après l'ouverture, puis toutes les six heures. Elles vérifient l'empreinte, proposent « Mettre à jour » et gardent la connexion et les réglages. Ne jamais effacer la publication dont `version.json` donne l'adresse.

## L'essai privé

`Coopo.exe` lit un fichier `essai.json` posé à côté de lui :

| Clé | Effet |
| --- | --- |
| `site` | un dossier qui contient `overmate/` (une **vraie copie** du site) : la nouvelle version, sans rien mettre en ligne |
| `installe` | il s'installe pour de vrai, sous le nom « Coopô (essai) », à côté du vrai |
| `donnees` | un autre dossier pour la connexion et les réglages |
| `port` | ouvre la page aux outils de vérification (Playwright, `connectOverCDP`) |
| `loin`, `sansnavigateur`, `fauxmicro` | fenêtre hors de l'écran, liens notés au lieu d'être ouverts, faux micro |
| `maj` | un dossier qui contient `version.json` et `Coopo.exe` : pour essayer la mise à jour |

Le joueur d'essai a son vrai compte : ce qu'il écrit est vraiment enregistré.

## Vérifier

- `tests/appli.js` : tout ce que l'appli ajoute au site, avec une fausse appli. Et que rien ne change sur le site ni sur le téléphone.
- `tests/page-pc.js` : la page de téléchargement, sur onze tailles d'écran.
- `tests/coherence.js` : les fichiers se suivent (même version, un décor par jeu).
- Les outils qui essaient la vraie fenêtre (installation complète, mise à jour, notifications, micro) sont sur le PC d'Aki, dans « Coopo/Launcher PC (essais)/outils ».

## À savoir

- **Google** refuse les connexions faites dans une appli : la connexion se passe dans le navigateur du joueur, sur une petite page que l'appli sert elle-même (`Google.cs`). Google n'accepte que les adresses inscrites pour Coopô : `http://localhost:5000` et `http://localhost` (la porte 80) le sont depuis la création du projet Firebase. Ne jamais les enlever de la console Google Cloud (client « Web », « Origines JavaScript autorisées »). **Sur une autre porte, le bouton s'affiche, mais Google refuse ensuite le compte** (`origin_mismatch`, trouvé par Aki pendant son essai). `node google.js` redemande à Google s'il les accepte ; `construire.js publie` le fait tout seul.
- **« Joue à … »** : l'appli écrit `dispo` dans le profil avec `pc:true`, pour 30 minutes renouvelées. Aucune règle Firebase n'a changé. Seuls les mates le voient, et le joueur peut le couper.
- Un jeu ne compte comme ouvert que s'il a une vraie fenêtre.
- L'autorisation du micro ne donne que l'adresse du site, sans `/overmate/` : ne pas la vérifier autrement (les appels seraient muets).
- **Désinstaller** enlève le programme, les réglages et les raccourcis. Un programme ne peut pas s'effacer pendant qu'il tourne : il se range dans le dossier temporaire de Windows (`Coopo-….vieux`, 1,3 Mo). Ce reste part si Coopô est réinstallé un jour (`Menage`, `Installe.cs`).
- **Un jeu connu en plus** : une scène dans `decors/scenes.js`, ses couleurs dans `PC_TONS` (`pc/appli.js`), puis `node decors/faire.js`. Sans scène à lui, un jeu a le décor commun.
- **Refaire les photos de la page** : les originaux sont sur le PC d'Aki, dans « Coopo/Launcher PC (essais)/page ». `node page/images.js <ce dossier>`, puis `node page/carte.js` et `node page/faire.js`.
