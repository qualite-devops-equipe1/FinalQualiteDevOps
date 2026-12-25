# Mesure reproductible

Toutes les commandes se lancent depuis `backend/infra/measure/`.

## Préparer le code mesuré

Depuis la racine du dépôt : `git worktree add ../v0 v0-baseline`

## Analyse complète en une commande

Depuis `backend/infra/measure/` :

    docker compose run --rm analyse

- Lance Gitleaks, npm audit, Trivy fs, Lizard et la recherche de `localhost` sur le code du tag `v0-baseline` (worktree `../v0`).
- Rapports dans `backend/docs/mesures/v0/` et résumé `resume-analyse.md` (valeur et seuil du contrat pour chaque métrique).
- Seul prérequis : Docker. Les versions des outils sont figées dans `Dockerfile.analyse`.
- Mesure finale : `$env:MESURE = "v1"; $env:SOURCE_DIR = "../.."`, puis la même commande.
- Pour ajouter l'export SonarQube : lancer d'abord le scan (ci-dessous), puis définir `SONAR_TOKEN` avant la commande.

## 1. Démarrer le serveur

    docker compose up -d sonarqube

Attendre 2 à 3 minutes, puis ouvrir http://localhost:9002 (changer le mot de passe initial).

## 2. Configurer (une seule fois)

1. Créer le projet local avec la clé `api-gestion-pfe`.
2. Dans les réglages du projet, choisir le profil TypeScript **Sonar way comprehensive**.
   Le profil par défaut ne vérifie pas la complexité cognitive (règle S3776).
3. My Account > Security : créer un token (Global Analysis Token).

## 3. Lancer l'analyse (PowerShell)

    $env:SONAR_TOKEN = (Read-Host "Collez le token").Trim()
    docker compose run --rm scanner

## 4. Arrêter

    docker compose stop

Résultats v0 : `backend/docs/mesures/v0/sonarqube/`.

## Limite connue

Sur un poste local, la configuration initiale de SonarQube (projet, profil, token) reste manuelle ; dans la CI,
`backend/scripts/qualite-sonar.sh` la fait automatiquement. Tout le reste est rejoué à l'identique par `docker compose run --rm analyse`.

## Métriques objet (LCOM4, DIT, NOC, WMC)

Lizard ne les calcule pas en TypeScript. Depuis `backend/`, après `npm ci` :

    node infra/measure/metriques-objet.js src docs/mesures/v1/maintenabilite/objet/metriques-objet-v1.csv

Les définitions sont en tête du script.

## Contrôle automatique dans la CI

Le job « Qualité (SonarQube) » de `.github/workflows/ci.yml` rejoue la mesure à chaque pull request :
`backend/scripts/qualite-sonar.sh` démarre un SonarQube jetable avec **la même image figée** que ci-dessus,
active le profil **Sonar way comprehensive**, analyse `src/` avec le rapport de couverture de Jest, puis
applique le contrat de qualité (`docs/contrat-qualite.md`, section 3, niveau 1). Le job est bloquant : il
échoue si un seuil est franchi.

| Indicateur | Seuil appliqué en CI | Origine |
|---|---|---|
| Lignes dupliquées | ≤ 3 % | Contrat |
| Couverture de lignes des services | ≥ 60 % | Contrat |
| Fonctions de complexité cognitive > 15 | 0 | Contrat |
| Bugs | 0 | Contrat |
| Ratio de dette technique | ≤ 5 % (note de maintenabilité A) | Contrat |
| Vulnérabilités | 0 | Guide de la phase Control |
| Hotspots de sécurité revus | 100 % | Guide de la phase Control |

Le seuil de duplication a été provisoirement réglé sur 17 % (la valeur de v0) pendant Improve. Il est revenu
à 3 % au début de Control, une fois Swagger et les contrôleurs factorisés. Aucun fichier de `src/` n'est
exclu du calcul de duplication.

La couverture est contrôlée une première fois par Jest dans le job « Tests » (`coverageThreshold` dans
`jest.config.js`, ≥ 60 % des lignes des services), puis par SonarQube. Les deux pourcentages diffèrent un peu,
car les deux outils n'utilisent pas le même décompte de lignes ; chacun doit respecter le seuil.

Les seuils se règlent dans la section `env` du job (`SEUIL_DUPLICATION`, `SEUIL_COUVERTURE`,
`SEUIL_COMPLEXITE`, `SEUIL_BUGS`, `SEUIL_DETTE`, `SEUIL_VULNERABILITES`, `SEUIL_HOTSPOTS_REVUS`). Les mesures sont publiées dans l'artefact `sonar-mesures`,
au même format que `sonar-mesures.json` et `sonar-issues.json` de `docs/mesures/v0/sonarqube/`.
La couverture ne compte que les services : les autres dossiers de `src/` sont exclus du calcul de couverture.
