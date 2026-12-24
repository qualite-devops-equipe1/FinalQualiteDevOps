# Points chauds

## Méthode
Un **point chaud** est un fichier que l'équipe a souvent modifié et qui porte déjà un défaut mesuré : c'est là qu'un test protège le plus.

| Donnée | Source | Fichier |
|---|---|---|
| Modifications par fichier : nombre de commits de `main` qui touchent le fichier (dossier `src`) | `git -C $ORIG log main --format=format: --name-only -- src`, compté par fichier (78 fichiers) | `modifications-par-fichier.csv` |
| Problèmes SonarQube par fichier | `../../mesures/v0/sonarqube/sonar-issues.json` : 60 problèmes sur 19 fichiers | `problemes-par-fichier.csv` |
| Complexité cognitive > 15, vulnérabilité, bug | Même rapport SonarQube (règles S3776, S5689, S9383) | `croisement-points-chauds.csv` |
| URL en `localhost` | `git grep -n localhost v0-baseline -- backend/src` : 7 occurrences dans 5 fichiers, dont `app.ts` et `report.controller.ts` | tableau ci-dessous |

Les trois CSV sont produits par `points-chauds.js`. Commande, depuis la racine du dépôt :

    node backend/docs/analyse/points-chauds/points-chauds.js <dossier-de-l-historique-d-origine>

Un chiffre a été recontrôlé à la main : `git -C $ORIG log main --oneline -- src/controllers/report.controller.ts` donne 9 commits, comme dans le CSV.

**Règle de décision.** *Point chaud* : au moins 5 modifications et au moins un défaut du contrat (complexité > 15, vulnérabilité, URL codée en dur). *À discuter* : beaucoup de problèmes SonarQube (8 ou plus) mais aucun défaut du contrat. *Peut attendre* : peu modifié et sans défaut du contrat.

## Croisement

| Fichier | Modifications | Problèmes SonarQube | Autre défaut | Décision |
|---|---|---|---|---|
| `services/meeting.service.ts` | 8 | 8 | Complexité cognitive 26 (`scheduleMeeting`) | Point chaud |
| `app.ts` | 23 | 2 | Vulnérabilité S5689, CORS en `localhost` | Point chaud |
| `controllers/report.controller.ts` | 9 | 2 | URL en `localhost` | Point chaud |
| `controllers/project.controller.ts` | 5 | 9 | Complexité cognitive 17 (`updateProject`) | Point chaud |
| `services/htmlReport.service.ts` | 6 | 8 | Aucun | À discuter |
| `controllers/dashboard.controller.ts` | 4 | 8 | Aucun | Peut attendre |

## Décision par fichier

- **`services/meeting.service.ts` : corriger maintenant.** Huit modifications, huit problèmes et la fonction la plus complexe du projet (26, pour un seuil de 15). Le fichier est dans `services/`, périmètre de la couverture exigée : premiers tests unitaires, puis refactoring avec le filet de ces tests.
- **`app.ts` : corriger maintenant.** C'est le fichier le plus modifié (23). D'après les messages de commit, chaque nouveau module y ajoute ses routes et sa documentation Swagger : chaque ajout risque une régression. Il porte aussi l'origine CORS en `localhost` (à externaliser en 4.4) et la vulnérabilité S5689. Un test d'intégration qui démarre l'application le protège.
- **`controllers/report.controller.ts` : corriger maintenant.** Neuf modifications et une URL `http://localhost:3000/...` écrite dans le code (commentaire `TODO: hard coded url`, ligne 19) : elle casse dès qu'on change d'environnement.
- **`controllers/project.controller.ts` : corriger maintenant.** Neuf problèmes SonarQube (le plus grand nombre du projet) et `updateProject` à 17, juste au-dessus du seuil : un refactoring léger suffit.
- **`services/htmlReport.service.ts` : à discuter.** Six modifications et huit problèmes, mais rien qui dépasse le contrat. Il est dans `services/` : à tester si le temps le permet.
- **`controllers/dashboard.controller.ts` : peut attendre.** Quatre modifications et aucun défaut du contrat ; la couverture porte sur les services, pas sur les contrôleurs.

## Fichiers importants hors critères de points chauds
Ces fichiers ne sont pas dans le tableau, mais ils ressortent des CSV :

| Fichier | Ce que disent les chiffres | Décision |
|---|---|---|
| `controllers/sprint.controller.ts` | 3 modifications, mais `updateSprint` a une complexité de 22 (seuil 15) | Le contrat impose de le traiter (0 fonction > 15) : refactoring à répartir avec Maali |
| `services/task.service.ts` | 7 modifications, 1 problème SonarQube, 77 lignes dupliquées (`maintenabilite.md`) | Dans `services/` : à tester, et la duplication relève du refactoring |
| `util/errorsContants.ts` | 17 modifications, aucun problème SonarQube | Fichier de constantes complété à chaque nouvelle erreur : pas un risque de logique |
| `controllers/meeting.controller.ts`, `routers/report.routes.ts`, `services/report.service.ts` | 8, 8 et 6 modifications, 1 à 2 problèmes, aucun défaut du contrat | Peuvent attendre ; couverts par les tests d'intégration des routes |
| `util/seed.ts` | 3 modifications, 2 problèmes SonarQube dont le bug S9383 (ligne 136) | Le seul bug du projet : corrigé avec le seed idempotent |

## Lien avec les tests d'Improve
Les tests unitaires cibleront d'abord les services chauds (`meeting.service.ts`, puis `htmlReport.service.ts` et `task.service.ts`). Les contrôleurs et `app.ts` sont couverts par des tests d'intégration qui appellent l'API.

## Limite
- Les seuils de 5 modifications et de 8 problèmes SonarQube sont des critères définis par l'équipe pour cette analyse, et non des seuils de référence universels.