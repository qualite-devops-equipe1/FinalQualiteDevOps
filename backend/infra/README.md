# Reconstruction des environnements

## Prerequis

Git et Docker (avec Docker Compose).

## Application et base de donnees

```
git clone https://github.com/qualite-devops-equipe1/FinalQualiteDevOps.git
cd FinalQualiteDevOps/backend
copy .env.example .env
```

Sous Linux ou macOS : `cp .env.example .env`.

Dans `.env`, remplacer `JWT_SECRET` et `MONGO_ROOT_PASSWORD`
(lettres et chiffres uniquement pour le mot de passe, car il est place dans une URL).

```
docker compose up --build -d
```

Verification : http://localhost:3000/health doit repondre
`{"status":"ok","database":"connected"}`.

Arret : `docker compose down`.

## Staging

Le workflow `.github/workflows/deploy-staging.yml` deploie l'image par SSH avec
`backend/scripts/deploy.sh`, puis verifie `/health`.

Il demande un serveur avec Docker et les secrets GitHub suivants :
`STAGING_HOST`, `STAGING_USER`, `STAGING_PATH`, `STAGING_SSH_KEY`,
`STAGING_KNOWN_HOSTS`, `STAGING_ENV`, `GHCR_USERNAME`, `GHCR_TOKEN`.

## Environnement de mesure

Depuis la racine du depot :

```
git worktree add ../v0 v0-baseline
cd backend/infra/measure
docker compose run --rm analyse
```

Details : `backend/infra/measure/README.md`.

## Limites

- Sur un poste local, la configuration initiale de SonarQube (projet, profil, jeton) reste manuelle.
  Dans la CI, `backend/scripts/qualite-sonar.sh` la fait automatiquement.
- MongoDB n'est pas expose hors de Docker et l'image ne permet pas de lancer le seed.
- Le serveur de staging lui-meme n'est pas decrit en code.
