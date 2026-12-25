# Mesure v0 : maintenabilité (responsable : Maali)

Code mesuré : tag `v0-baseline` (commit 3e8fb94), dossier `backend/src/`. Aucune modification du code.

## Outils et commandes
- SonarQube Community Build 26.11.0.134175 et SonarScanner CLI 8.5.0.16571, profil TypeScript « Sonar way comprehensive ». Configuration : `backend/infra/measure/` (`docker compose run --rm scanner`). Famille ISO 5055.
- Lizard 1.26.1, depuis `v0/backend` (PowerShell). Famille orientée objet et complexité :

      docker run --rm -v "${PWD}:/usr/src" python:3.12-slim sh -c "pip install -q lizard==1.26.1 && lizard -l typescript /usr/src/src"

## Résultats

| Métrique | Type | Outil | v0 | Seuil | Atteint |
|---|---|---|---|---|---|
| Lignes dupliquées | ISO 5055 | SonarQube | 16,9 % (100 blocs, 18 fichiers) | ≤ 3 % | Non |
| Ratio de dette technique | ISO 5055 | SonarQube | 0,2 % (620 min) | ≤ 5 % | Oui |
| Fonctions de complexité cognitive > 15 | ISO 5055 | SonarQube (S3776) | 3 | 0 | Non |
| Couverture de lignes | Tests | SonarQube | 0 % | ≥ 60 % (services) | Non |
| Tests unitaires / d'intégration | Tests | Constat sur le dépôt | 0 / 0 | ≥ 5 / ≥ 2 | Non |

Indicateurs de contexte (sans seuil) : 8 642 lignes, 78 fichiers, 20 classes, 232 fonctions, 58 code smells, complexité cyclomatique totale 574, complexité cognitive totale 432.

## Lecture

### Duplication
1 243 des 1 621 lignes dupliquées (environ 77 %) sont dans les 11 fichiers Swagger. Le reste est dans 5 services (310 lignes, dont 124 dans `dashboard.service.ts` et 77 dans `task.service.ts`) et 2 contrôleurs (68 lignes).
Point à signaler : la documentation Swagger a été corrigée juste avant le tag `v0-baseline`. La mesure porte sur tout `src/`, comme le prévoit le contrat ; le périmètre reste identique en v1.

### Dette technique
Le ratio est faible (environ 10 h de correction estimées). Il ne tient pas compte de la duplication, mesurée séparément : un bon ratio ne suffit pas à dire que le code est maintenable.

### Complexité
| Fonction | Fichier | Cognitive (SonarQube) | Cyclomatique (Lizard) |
|---|---|---|---|
| `scheduleMeeting` | `services/meeting.service.ts` | 26 | 15 ou moins |
| `updateSprint` | `controllers/sprint.controller.ts` | 22 | 26 |
| `updateProject` | `controllers/project.controller.ts` | 17 | 16 |

En moyenne les fonctions sont simples (16,6 lignes, complexité cyclomatique 2,7) ; la difficulté est concentrée sur ces trois fonctions. La complexité cognitive pénalise l'imbrication, ce qui explique que les deux outils ne signalent pas les mêmes.

### Tests
Aucun fichier de test ni framework de test dans `package.json` : toute modification est vérifiée à la main.

## Limites
- LCOM et DIT : non mesurables avec Lizard pour TypeScript. Ils ont été calculés pendant Control sur le code du tag `v0-baseline`, avec `infra/measure/metriques-objet.js` (résultats dans `objet/`) : DIT maximum 1, LCOM4 moyen 3,9 (16 classes sur 20 à 2 ou plus), WMC moyen 18,2 (maximum 77).
- Le profil par défaut (« Sonar way core ») n'a pas signalé la complexité cognitive : la règle S3776 n'y est pas active. Le premier scan annonçait 0 fonction à tort.
- Reproductibilité : les 15 valeurs exportées ont été retrouvées à l'identique sur un serveur neuf. La configuration du profil et du token reste manuelle.

## Lien avec le DevOps
Ces mesures seront rejouées avec la même configuration en v1, puis les seuils serviront au Quality Gate bloquant du pipeline.
