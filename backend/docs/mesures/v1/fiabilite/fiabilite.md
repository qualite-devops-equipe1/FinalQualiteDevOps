# Mesure v1 : fiabilité (responsable : Jihen)

Code mesuré : tag `v1-final`, dossier `backend/`. Mêmes critères qu'en v0 (`../../v0/fiabilite.md`).

## Outils et commandes
- Tests : `npm ci`, puis `npm test -- --coverage` (Jest, 13 suites). Les tests d'intégration utilisent une base MongoDB locale sans mot de passe (`tests/setup-env.ts`).
- Seed : `npm run seed:check` (le seed exécuté deux fois de suite), sur un MongoDB 8.0 dans Docker (port 27018, base `gestion_pfe_v1` vide).
- Bugs : export SonarQube de Maali, même version et même profil qu'en v0 (`../maintenabilite/sonarqube/`).
- Disponibilité : test d'intégration `GET /health` et smoke test du déploiement staging (`scripts/deploy.sh`).
- Indicateurs DORA : historique GitHub Actions et Git, calcul détaillé dans `../dora.md`.

## Résultats


| Métrique | Outil | v0 | v1 | Seuil | Atteint |
|---|---|---|---|---|---|
| Seed idempotent | `npm run seed:check` | Non : erreur E11000 à la 2e exécution, code 0 | Oui : 2 exécutions sans erreur, code 0, 3 utilisateurs et 1 projet | Oui | Oui |
| Smoke test `/health` | Test d'intégration et déploiement staging | Endpoint absent, réponse 401 | Test d'intégration : 200 `{"status":"ok","database":"connected"}`. Staging : « Smoke test réussi : /health répond 200. » sur les 3 déploiements réussis de « Deploy staging » ; échec provoqué bien détecté (voir Lecture) | 100 % réussi | Oui |
| Bugs SonarQube | SonarQube | 1 (Major, S9383) | 0 | 0 | Oui |
| Tests | Jest | 0 | 166 (162 unitaires, 4 d'intégration) | ≥ 5 unitaires, ≥ 2 intégration | Oui |
| Couverture des services | SonarQube / Jest | 0 % | 62,0 % (SonarQube) ; 66,3 % des lignes (Jest) | ≥ 60 % | Oui |

## Lecture

### Seed
Deux exécutions successives sur une base vide : « Database seeded successfully » les deux fois, code de sortie 0. La base contient ensuite 3 utilisateurs et 1 projet, les mêmes valeurs qu'à v0 après une seule exécution : **aucun doublon**. Une erreur provoque désormais un code de sortie non nul (vérifié lors d'Improve avec une base inaccessible : code 1). Preuve : `seed-v1.txt`.

### Disponibilité de l'API
La route `/health` répond 200 sans jeton quand MongoDB est connecté (503 sinon), et le test d'intégration le vérifie à chaque exécution du pipeline. Le smoke test du déploiement staging appelle cette route après chaque déploiement. Sur l'exécution de « Deploy staging » observée (image `sha-3fc0c8f…`), le journal affiche « Smoke test réussi : /health répond 200. » Preuve : `capture-smoke-vert.png`.

Démonstration d'échec provoqué : une branche de démonstration (`demo/jihen/smoke-test-rouge`, PR fermée sans fusion) remplace `API_BASE_URL` par une valeur invalide dans le fichier d'environnement de staging. L'API plante au démarrage (`API_BASE_URL … Invalid URL`), le conteneur redémarre en boucle, et le smoke test échoue après 10 essais : « Smoke test échoué : /health ne répond pas 200 après 10 essais. » Le workflow est rouge et le journal affiche les logs de l'API. Un déploiement depuis `main` rétablit ensuite le staging. Preuve : `capture-smoke-rouge.png`.

### Bugs SonarQube
0 bug en v1 contre 1 en v0 : le bug S9383 de `seed.ts` a disparu avec le seed idempotent. Valeur lue dans `../maintenabilite/sonarqube/sonar-mesures.json` (`bugs` : 0) et condition « bugs » de la Quality Gate au statut OK (`sonar-quality-gate.json`).

### Tests et couverture
166 tests réussis (162 unitaires, 4 d'intégration). La couverture du contrat (62,0 %) est celle de SonarQube, limitée aux services. Jest annonce 68,05 % des instructions et 66,27 % des lignes : les deux outils ne comptent pas de la même façon. Détail dans `maintenabilite.md`. Preuve : `tests-couverture.txt`.


### Tests d'intégration
Quatre tests Supertest (cible du contrat : au moins 2) appellent l'application complète sur une base MongoDB de test : `/health` répond 200, une route protégée sans jeton répond 401, un mauvais mot de passe répond 401, et un parcours inscription → connexion → création d'un projet → lecture de sa liste réussit. Ils sont exécutés avec les tests unitaires à chaque passage du pipeline et sont inclus dans la couverture mesurée (`tests-couverture.txt`, suite `tests/integration/api.test.ts`). Ils vérifient le parcours principal (démarrage de l'application, authentification, création et lecture d'un projet), pas toutes les routes.

## Indicateurs DORA (v1)
 
Source : historique Git et GitHub Actions (workflows CI, Publish Docker image et Deploy staging). Calcul, preuves et commandes de reproduction : `../dora.md`. Mêmes définitions qu'en v0 pour la comparaison : une livraison est une fusion de PR, un déploiement est une exécution réussie de « Deploy staging ». Mesure arrêtée le 26/12/2026 à 12:33 UTC.
 
| Indicateur | v0 (estimation) | v1 | Méthode |
|---|---|---|---|
| Fréquence de déploiement | 0 mise en service | 3 déploiements réussis sur le staging en 5 jours (0,6 par jour) | Exécutions réussies de « Deploy staging » avec smoke test `/health` 200 |
| Délai de mise en production | 27,5 h (médiane) | 4,3 h jusqu'à la fusion dans `develop` (comparable à v0) ; environ 66 h jusqu'au staging | Médiane de l'écart entre le premier commit et la fusion, par PR ; puis jusqu'au déploiement du 26/12 à 12:33 UTC pour les 41 PR qu'il contient |
| Taux de livraisons problématiques | 11 % | 13,6 % (6 PR correctives sur 44) : objectif non atteint | Part des PR fusionnées dont la branche commence par `fix/` |
| Temps de rétablissement | environ 6 jours | environ 9 min (médiane de 3 cas) | De l'échec d'une exécution de « Deploy staging » à la suivante réussie |

## Limites
- Les indicateurs DORA sont indicatifs, car la période observée est courte (5 jours) et aucun environnement de production n'existe. Les échecs de déploiement observés étaient liés à la configuration initiale du staging.
- Le délai de 4,3 h s'arrête à la fusion dans `develop` (environ 66 h jusqu'au staging). Le temps de rétablissement repose sur seulement 3 cas.
- Les tests d'intégration vérifient le parcours principal (démarrage, authentification, création de projet) mais pas toutes les routes.
- Avertissement de dépréciation Mongoose 9 (`new: true` dans `seed.ts`), sans effet sur le résultat.
- À v0, le seed avait été mesuré sur MongoDB Atlas ; en v1, sur un MongoDB Docker vide. La conclusion (rejouable sans doublon) ne dépend pas de la base.

## Commandes utilisées pour produire les preuves
- Tests : `cmd /c "npm test -- --coverage > tests-couverture.txt 2>&1"` (depuis `backend/`, sur le tag `v1-final`).
- Seed : MongoDB 8.0 dans Docker (port 27018, base `gestion_pfe_v1` vide), puis `npm run seed:check` ; comptage final : 3 utilisateurs, 1 projet.
- Bugs : lecture de `bugs` dans `../maintenabilite/sonarqube/sonar-mesures.json`.
- Smoke test : captures du journal « Deploy staging » (étape « Déployer l'image sur le staging »).
- DORA : voir `../dora.md`.

Preuves : `seed-v1.txt`, `tests-couverture.txt`, captures du déploiement staging.