# L'atelier d'Horizon

**Horizon** est l'abonnement des joueurs (`#/horizon`, `js/horizon.js`). Sa page montre un soleil qui se lève et des éclats orange qui flottent :
des pierres à facettes plates, sans dégradé ni lueur, de la même famille que les cristaux de Hype.

| Fichier | À quoi il sert |
| --- | --- |
| `pierres.py` | Taille le soleil et les cinq éclats, et les écrit dans `../../horizon/cristaux.svg` (3 Ko). |

## Changer un dessin

Il faut Python 3, rien d'autre.

1. Dans `pierres.py`, `PIERRES` dit comment chaque éclat est tourné, en degrés, et combien de côtés il a.
2. `python3 pierres.py` refait `horizon/cristaux.svg`.
3. Changer le `?v=` de `horizon/cristaux.svg` dans `js/horizon.js` (`viewHorizon`) : `sw.js` garde ce fichier d'une version à l'autre.
4. Lancer `tests/horizon.js`, puis regarder la page sur téléphone (360 px) et sur ordinateur (1 280 px), dans Coopô et Sombre.

Les couleurs, les tailles et les mouvements sont dans le bloc `coopo-horizon` d'`index.html`. Les motifs des conversations (étincelles, rayures)
sont dessinés par `hzDessin`, dans `js/horizon.js`, avec les couleurs du thème du joueur : rien à refaire ici.

## Ce qu'Aki a choisi

- La page sans les dunes, un fond uni, peu de couleurs, des formes nettes.
- 1 000 F le mois, 2 700 F les trois mois, 9 000 F l'année. 7 jours d'essai gratuits, une seule fois par joueur.
- Quatre avantages : le soleil à côté du pseudo, le fond des conversations, la bannière de profil animée, un Hype offert par mois. Ni plaque ni thème.
- On prend l'idée de la page de Discord, jamais son nom, son logo, ses couleurs ni ses images.

## Pour l'ouvrir, dans cet ordre

1. Le serveur de paiement sait vendre Horizon (ci-dessous).
2. Le oui d'Aki, puis la règle Firebase. Un joueur ne peut changer ni `purchases/{uid}`, ni `hz` dans son profil ; il peut écrire `ban.a` dans son profil, et sa bannière animée dans `banners/{uid}/anim/gif`.
3. Vérifier qu'aucun profil n'a déjà un champ `hz`.
4. L'interrupteur d'Horizon dans `lib/catalogue.js` du serveur.
5. `HZ.ouvert` à `true` dans `js/horizon.js`, avec un nouveau numéro de version.

## Ce que le serveur doit faire

Les jours se comptent depuis 1970, à l'heure UTC : `Math.floor(Date.now() / 864e5)`.

- **`/api/config`** : `horizon: { essai: 7 }` quand c'est en vente (sinon `false`), et les prix `hz1`, `hz3`, `hz12` dans chaque monnaie.
- **`createPayment`** : les articles `horizon:1`, `horizon:3`, `horizon:12`, et `horizon:<mois>:<joueur>` pour un cadeau. Pour un cadeau, vérifier que le joueur existe, que c'est un mate de l'acheteur, et qu'ils sont du même groupe d'âge (18 ans et plus, ou 13-17 ans).
- **Un achat payé** ajoute 30, 90 ou 365 jours : `fin = max(aujourd'hui, fin) + jours`. Écrire en même temps, d'un seul coup, `purchases/{uid}.horizon.fin` et `profiles/{uid}.hz` (la même valeur). Si `horizon.hype` n'existe pas encore, le mettre à aujourd'hui.
- **`/api/horizon` avec `{ essai: true }`** : refuser si l'adresse e-mail n'est pas vérifiée, ou si `purchases/{uid}.horizon` existe déjà. Sinon `{ fin: aujourd'hui + 7, essai: aujourd'hui }`, sans `hype`. Répondre `{ horizon }`.
- **`/api/horizon` avec `{ hype: <groupe> }`** : refuser si Horizon est fini, si `horizon.hype` manque ou n'est pas encore arrivé, ou si le joueur n'est pas membre de ce groupe public. Sinon donner un Hype comme pour un achat, puis `horizon.hype = max(aujourd'hui, horizon.hype) + 30`. Répondre `{ horizon, fin }` (`fin` : le dernier jour du Hype).
- Tout se fait dans une transaction : deux appuis ne donnent ni deux essais, ni deux Hype. Les refus sont des phrases en français : le site les montre telles quelles.
- **Un remboursement** enlève les jours, aux deux endroits.
