# API Gestion PFE

API de gestion des projets de fin d'études : projets, sprints, user stories, tâches, réunions, validations, rapports et tableau de bord.

Projet de fin de module DevOps & IaC et Qualité du Logiciel, 3INLOG1, ISAMM, 2026-2027.

**Périmètre :** le backend (`backend/`). Le frontend est présent dans le dépôt mais hors périmètre.

## Équipe

- Ikram Elfessi
- Maali Kachroudi
- Jihen Baccar
- Fourat Khelifi

## Technologies

Node.js, TypeScript, Express 5, MongoDB, Jest, Supertest, Docker, GitHub Actions.

## Prérequis

- Git
- Docker avec Docker Compose
- Node.js 22 ou plus et npm (pour le lancement local et les tests)

## Lancer avec Docker

Démarrage en une commande (après création du `.env`) :

```bash
git clone https://github.com/qualite-devops-equipe1/FinalQualiteDevOps.git
cd FinalQualiteDevOps/backend
cp .env.example .env
```

Sous Windows : `copy .env.example .env`.

Dans `.env`, remplacer au minimum `JWT_SECRET` et `MONGO_ROOT_PASSWORD` (lettres et chiffres uniquement pour le mot de passe MongoDB, car il est utilisé dans une URI).

```bash
docker compose up --build -d
```

- État de l'API : http://localhost:3000/health (réponse attendue : `{"status":"ok","database":"connected"}`)
- Documentation Swagger : http://localhost:3000/api-docs
- Arrêt : `docker compose down` (sans `-v` pour conserver les volumes)

## Variables d'environnement

Fichier de référence : [`backend/.env.example`](backend/.env.example) (à copier en `.env`, jamais commiter de secret).

| Variable | Rôle | Exemple / remarque |
|---|---|---|
| `NODE_ENV` | Environnement d'exécution | `development` / `production` |
| `PORT` | Port exposé par l'API | `3000` |
| `MONGODB_URI` | URI MongoDB (mode local hors Compose) | `mongodb://localhost:27017/gestion_pfe` |
| `JWT_SECRET` | Secret JWT (**obligatoire**, à remplacer) | valeur longue aléatoire |
| `CORS_ORIGIN` | Origine CORS autorisée | `http://localhost:5173` |
| `API_BASE_URL` | URL publique de l'API (liens fichiers) | `http://localhost:3000` |
| `SWAGGER_SERVER_URL` | URL serveur affichée dans Swagger | `http://localhost:3000` |
| `SEED_PASSWORD` | Mot de passe des comptes seed (optionnel) | requis pour `npm run seed:check` |
| `MONGO_DATABASE` | Nom de la base (Compose) | `gestion_pfe` |
| `MONGO_ROOT_USERNAME` | Utilisateur Mongo root (Compose) | `admin` |
| `MONGO_ROOT_PASSWORD` | Mot de passe Mongo root (**à remplacer**, lettres/chiffres) | valeur locale |
| `IMAGE_NAME` | Nom d'image Docker | `ghcr.io/qualite-devops-equipe1/finalqualitedevops` |
| `IMAGE_TAG` | Tag d'image Docker | `latest` / `sha-...` |

## Lancer en local

Un serveur MongoDB doit tourner et le fichier `.env` doit exister.

```bash
cd backend
npm ci
npm start
```

## Tests

Les tests d'intégration demandent un MongoDB local sur le port 27017.

```bash
npm test
npx jest --coverage
```

Vérification du seed (exécuté deux fois de suite, `SEED_PASSWORD` doit être rempli dans `.env`) :

```bash
npm run seed:check
```

## Pipeline CI/CD

| Étape                      | Outil                                      |
| -------------------------- | ------------------------------------------ |
| Build et tests             | TypeScript, Jest                           |
| Qualité du code            | SonarQube (Quality Gate bloquante)         |
| Secrets                    | Gitleaks                                   |
| Dépendances                | npm audit                                  |
| Image Docker               | Trivy                                      |
| Publication et déploiement | GHCR, staging par SSH (à partir de `main`) |

Seuils : [contrat de qualité](backend/docs/contrat-qualite.md).

## Déploiement

- **Image Docker** : publiée sur GHCR (`ghcr.io/qualite-devops-equipe1/finalqualitedevops`, package privé) par le workflow `publish-image.yml` (push sur `main`, tags `sha-<commit>` et `latest`).
- **Staging opérationnel** : VM Ubuntu 24.04 Azure for Students (`68.221.168.37`), Docker et Docker Compose installés. Le workflow `Deploy staging` (`.github/workflows/deploy-staging.yml`) se déclenche après un `Publish Docker image` réussi ou à la demande ; il est conditionné à la **Variable de dépôt** `STAGING_ENABLED=true` (évite un échec tant qu'aucun serveur n'est fourni, sans simuler un succès).
- **Mécanisme** : `backend/scripts/deploy.sh` valide les variables requises, copie `compose.yaml` et `.env` par SSH/SCP avec `StrictHostKeyChecking=yes`, tire l'image avec `docker compose pull api`, démarre avec `docker compose up -d --no-build --remove-orphans`, puis exécute un smoke test `/health` (réponse 200 attendue ; vérifié vert sur le staging).
- **Secrets de dépôt requis (GitHub Actions, non versionnés)** : `STAGING_HOST`, `STAGING_USER`, `STAGING_PATH`, `STAGING_SSH_KEY` (clé privée PEM), `STAGING_KNOWN_HOSTS`, `STAGING_ENV` (contenu complet du `.env` de l'API). Aucune valeur n'est commitée.
- **Secrets GHCR optionnels** : `GHCR_USERNAME` et `GHCR_TOKEN` (PAT `read:packages`). S'ils ne sont pas définis, le workflow retombe sur `github.actor` et `GITHUB_TOKEN` avec `packages: read`, ce qui évite un PAT de longue durée.
- **Accès externe** : le smoke test s'exécute à l'intérieur de la VM et passe sans ouverture de port ; pour appeler l'API depuis l'extérieur (`http://68.221.168.37:3000/health`), ouvrir le port TCP 3000 dans le NSG Azure (ou utiliser un tunnel SSH).
- Détails de reconstruction : [backend/infra/README.md](backend/infra/README.md).

## Documentation

- [Reconstruction des environnements](backend/infra/README.md)
- [Plan d'action](backend/docs/analyse/plan-action.md)
- [Tableau de bord avant / après](backend/docs/tableau-de-bord.md)
- [Déclaration d'usage de l'IA](backend/docs/IA.md)

## Sources des configurations reprises

Les configurations de conteneurisation, de pipeline et de déploiement s'appuient sur la documentation officielle suivante (les seuils et références de qualité sont, eux, cités dans [contrat-qualite.md](backend/docs/contrat-qualite.md)) :

| Élément repris | Fichier | Source officielle |
| --- | --- | --- |
| Build Docker multi-stage (`node:22-bookworm-slim`, `npm ci`, `npm prune --omit=dev`, exécution non-root) | [`backend/Dockerfile`](backend/Dockerfile) | [Docker — Multi-stage builds](https://docs.docker.com/build/building/multi-stage/) ; [Image officielle Node.js](https://hub.docker.com/_/node) |
| Services `api` + `mongo:8.0`, volumes persistants, `healthcheck`, variables `${...}` obligatoires | [`backend/compose.yaml`](backend/compose.yaml) | [Docker Compose — Compose file reference](https://docs.docker.com/compose/compose-file/) ; [Image officielle MongoDB](https://hub.docker.com/_/mongo) |
| `docker compose pull api` et `docker compose up -d --no-build --remove-orphans` | [`backend/scripts/deploy.sh`](backend/scripts/deploy.sh) | [`docker compose up`](https://docs.docker.com/reference/cli/docker/compose/up/) ; [`docker compose pull`](https://docs.docker.com/reference/cli/docker/compose/pull/) |
| Clé privée SSH, `StrictHostKeyChecking=yes` et fichier `known_hosts` | [`backend/scripts/deploy.sh`](backend/scripts/deploy.sh), [`.github/workflows/deploy-staging.yml`](.github/workflows/deploy-staging.yml) | [`ssh_config(5)` — StrictHostKeyChecking](https://man.openbsd.org/ssh_config.5) ; [`ssh-keyscan(1)`](https://man.openbsd.org/ssh-keyscan.1) |
| Syntaxe des workflows, versions d'actions sur Node 24 | [`.github/workflows/*.yml`](.github/workflows) | [GitHub Actions — Workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax) ; [Dépréciation de Node.js 20](https://github.blog/changelog/2025-09-19-deprecation-of-node-20-on-github-actions-runners/) |
| Authentification GHCR via `GITHUB_TOKEN` (`packages: read` / `packages: write`) | [`publish-image.yml`](.github/workflows/publish-image.yml), [`deploy-staging.yml`](.github/workflows/deploy-staging.yml) | [Authentification automatique `GITHUB_TOKEN`](https://docs.github.com/en/actions/security-for-github-actions/security-guides/automatic-token-authentication) ; [Working with the Container registry](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry) |
| Secrets de dépôt (`STAGING_*`) et variable `STAGING_ENABLED` | [`.github/workflows/deploy-staging.yml`](.github/workflows/deploy-staging.yml) | [Using secrets in GitHub Actions](https://docs.github.com/en/actions/security-for-github-actions/security-guides/using-secrets-in-github-actions) |

## Ce qui protège la qualité

- `main` et `develop` protégées : pull request relue et pipeline vert obligatoires.
- Quality Gate SonarQube bloquante : duplication <= 3 %, couverture des services >= 60 %, 0 fonction de complexité cognitive > 15, 0 bug, 0 vulnérabilité, hotspots revus à 100 %, dette <= 5 %.
- Gitleaks : aucun secret. npm audit et Trivy : aucune vulnérabilité haute ou critique.

## Contribuer

- Une branche par sujet : `type/prénom/sujet`
- Pull request vers `develop` avec au moins 1 relecture
- Pull request de `develop` vers `main` avec 3 approbations
- Conventions du code : [CONTRIBUTING.md](backend/CONTRIBUTING.md)
