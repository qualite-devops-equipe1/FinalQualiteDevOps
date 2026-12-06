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

La configuration initiale de SonarQube (projet, profil, token) reste manuelle. Tout le reste est rejoué à l'identique par `docker compose run --rm analyse`.
