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

```bash
git clone https://github.com/qualite-devops-equipe1/FinalQualiteDevOps.git
cd FinalQualiteDevOps/backend
cp .env.example .env
```

Sous Windows : `copy .env.example .env`.

Dans `.env`, remplacer `JWT_SECRET` et `MONGO_ROOT_PASSWORD` (lettres et chiffres uniquement pour le mot de passe).

```bash
docker compose up --build -d
```

- État de l'API : http://localhost:3000/health
- Documentation Swagger : http://localhost:3000/api-docs
- Arrêt : `docker compose down`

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

## Documentation

- [Reconstruction des environnements](backend/infra/README.md)
- [Plan d'action](backend/docs/analyse/plan-action.md)
- [Tableau de bord avant / après](backend/docs/tableau-de-bord.md)
- [Déclaration d'usage de l'IA](backend/docs/IA.md)

## Contribuer

- Une branche par sujet : `type/prénom/sujet`
- Pull request vers `develop` avec au moins 1 relecture
- Pull request de `develop` vers `main` avec 3 approbations
- Conventions du code : [CONTRIBUTING.md](backend/CONTRIBUTING.md)
