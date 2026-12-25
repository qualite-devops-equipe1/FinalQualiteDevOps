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

- **Image Docker** : publiée sur GHCR (`ghcr.io/qualite-devops-equipe1/finalqualitedevops`) par le workflow `publish-image.yml` (push sur `main`, tags `sha-<commit>` et `latest`).
- **Staging** : déploiement par SSH via `.github/workflows/deploy-staging.yml` + `backend/scripts/deploy.sh` (copie `compose.yaml`/`Dockerfile`/`.env`, `docker compose pull/up`, puis smoke test `/health`).
- **Secrets requis (GitHub Actions, non versionnés)** : `STAGING_HOST`, `STAGING_USER`, `STAGING_PATH`, `STAGING_SSH_KEY`, `STAGING_KNOWN_HOSTS`, `STAGING_ENV`, `GHCR_USERNAME`, `GHCR_TOKEN`.
- Détails de reconstruction : [backend/infra/README.md](backend/infra/README.md).

## Documentation

- [Reconstruction des environnements](backend/infra/README.md)
- [Plan d'action](backend/docs/analyse/plan-action.md)
- [Tableau de bord avant / après](backend/docs/tableau-de-bord.md)
- [Déclaration d'usage de l'IA](backend/docs/IA.md)
- Rapport final : À COMPLÉTER (lien à ajouter par l'équipe)

## Contribuer

- Une branche par sujet : `type/prénom/sujet`
- Pull request vers `develop` avec au moins 1 relecture
- Pull request de `develop` vers `main` avec 3 approbations
- Conventions du code : [CONTRIBUTING.md](backend/CONTRIBUTING.md)
