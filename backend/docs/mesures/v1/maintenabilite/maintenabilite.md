# Mesure v1 : maintenabilité (responsable : Maali)

Code mesuré : tag `v1-final`, dossier `backend/src/`. Mêmes outils, versions et paramètres qu'en v0.

## Outils et commandes

- SonarQube Community Build 26.11.0.134175 et SonarScanner CLI 8.5.0.16571, images figées par empreinte, profil TypeScript « Sonar way comprehensive ». Les exports de `sonarqube/` viennent d'un scan lancé hors CI avec le script `backend/scripts/qualite-sonar.sh`, sur un code `backend/src/` identique à celui du tag. Le job « Qualité (SonarQube) » de la CI applique les mêmes seuils à `main` (exécution #108, commit `6e01f2e`, réussie).
- Lizard 1.26.1 : `lizard -l typescript src`.
- Métriques objet (LCOM4, DIT, NOC, WMC) : `node infra/measure/metriques-objet.js src`, depuis `backend/`. Le même script a été appliqué au code de v0 (`docs/mesures/v0/objet/`).
- Tests : `npx jest --coverage`.

Seule différence avec v0 : la couverture de SonarQube est limitée aux services, comme le prévoit le contrat. En v0 elle valait 0 % quel que soit le périmètre.

## Résultats

| Métrique | Type | Outil | v0 | v1 | Seuil | Atteint |
|---|---|---|---|---|---|---|
| Lignes dupliquées | ISO 5055 | SonarQube | 16,9 % (100 blocs, 18 fichiers) | 2,7 % (8 blocs, 4 fichiers) | ≤ 3 % | Oui |
| Ratio de dette technique | ISO 5055 | SonarQube | 0,2 % (620 min) | 0,2 % (569 min) | ≤ 5 % | Oui |
| Fonctions de complexité cognitive > 15 | ISO 5055 | SonarQube (S3776) | 3 | 0 | 0 | Oui |
| Couverture de lignes des services | Tests | SonarQube | 0 % | 62,0 % | ≥ 60 % | Oui |
| Tests unitaires / d'intégration | Tests | Jest | 0 / 0 | 162 / 4 | ≥ 5 / ≥ 2 | Oui |

Indicateurs de contexte (sans seuil) :

| Indicateur | Outil | v0 | v1 |
|---|---|---|---|
| Lignes de code | SonarQube | 8 642 | 7 686 |
| Fichiers / classes / fonctions | SonarQube | 78 / 20 / 232 | 81 / 20 / 265 |
| Code smells | SonarQube | 58 | 50 |
| Complexité cognitive totale | SonarQube | 432 | 401 |
| Complexité cyclomatique totale | SonarQube | 574 | 600 |
| Complexité cyclomatique moyenne par fonction | Lizard | 2,7 | 2,5 |
| Lignes par fonction, en moyenne | Lizard | 16,6 | 13,3 |
| Fonctions de complexité cyclomatique > 15 | Lizard | 2 | 0 |
| WMC moyen / maximum | Script objet | 18,2 / 77 | 18,0 / 77 |
| DIT maximum | Script objet | 1 | 1 |
| LCOM4 moyen (classes à 2 ou plus) | Script objet | 3,9 (16 sur 20) | 3,9 (16 sur 20) |

## Lecture

### Duplication
Les lignes dupliquées passent de 1 621 à 230. Il en reste 194 dans trois modules Swagger (`dashboard`, `htmlreports`, `validation`) et 36 dans `htmlReport.service.ts`. Aucun fichier n'a été exclu : les descriptions Swagger ont été factorisées, et un test d'empreinte vérifie que la documentation générée n'a pas changé.

### Complexité

| Fonction | Cyclomatique v0 (Lizard) | Cyclomatique v1 (Lizard) |
|---|---|---|
| `updateSprint` | 26 | 5 |
| `updateProject` | 16 | 5 |

`scheduleMeeting` (service) a une complexité cyclomatique de 4 en v1 ; sa complexité cognitive était de 26 en v0. Le nombre de fonctions et la complexité cyclomatique totale augmentent un peu, car les grandes fonctions ont été découpées. La complexité par fonction, elle, baisse.

### Couverture
Huit des neuf services qui contiennent du code sont couverts à 100 % des lignes. `htmlReport.service.ts` ne l'est qu'à 7 % selon Jest. Jest annonce 66,3 % au total et SonarQube 62,0 % : les deux outils n'utilisent pas le même décompte. La valeur du contrat est celle de SonarQube.

### Métriques objet
Le LCOM et le DIT ne changent pas, car Improve n'a pas modifié le découpage en classes.

- **DIT** : 1 au maximum (`HttpError` étend `Error`). Il n'y a pas d'héritage profond.
- **LCOM4** : élevé par construction. Les contrôleurs et les services n'ont presque pas d'état partagé ; chaque méthode est indépendante des autres, donc comptée comme un groupe à part. Cela ne prouve pas à lui seul qu'il faut découper ces classes.
- **WMC** : la classe la plus lourde reste `HtmlReportService` (77).

## Limites

- Marge faible : 0,3 point sur la duplication et 2 points sur la couverture. La Quality Gate bloquera vite une dégradation.
- `htmlReport.service.ts` cumule la plus faible couverture, le WMC le plus élevé et la dernière duplication hors Swagger. C'est la priorité pour la suite.
- Le ratio de dette reste stable alors que la dette baisse de 620 à 569 min, car le code est aussi plus court.

## Lien avec le DevOps

Ces seuils sont appliqués à chaque pull request par le job « Qualité (SonarQube) » et par le seuil de couverture de Jest. Démonstration : PR #60 acceptée (gate verte), PR #61 refusée (gate rouge, fermée sans fusion).
