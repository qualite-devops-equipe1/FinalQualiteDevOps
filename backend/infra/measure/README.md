# Analyse SonarQube

Toutes les commandes se lancent depuis `backend/infra/measure/`.

## Préparer le code mesuré
Depuis la racine du dépôt : `git worktree add ../v0 v0-baseline`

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
