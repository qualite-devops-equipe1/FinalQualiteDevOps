# Improve — flexibilité et qualité à l'utilisation

La phase Improve traite les défauts mesurés en v0 sans ajouter de fonctionnalité métier. Les cibles sont celles du contrat qualité : démarrage par `docker compose up` en une commande, zéro URL d'exécution codée en dur et au moins 80 % de réussite autonome au questionnaire.

## Actions implémentées

| Action | Résultat attendu | Vérification |
| --- | --- | --- |
| Dockerfile multi-stage | Séparer la compilation et l'exécution avec une image non-root | Build Docker réussi ; image de référence 236,1 Mo, image runtime 89,3 Mo |
| Compose API + MongoDB | Reproduire l'environnement sur un poste vierge avec volumes persistants | Test local réussi avec `.env.example` ; `docker compose up --build` démarre les deux services |
| Configuration externalisée | Supprimer les 7 occurrences de `localhost` dans `src/` | `grep -rn localhost src/` ne renvoie aucune URL d'exécution |
| Publication GHCR | Produire une image taguée à chaque fusion sur `main` | Workflow `publish-image.yml`, tags SHA long et `latest` ; exécution à vérifier après fusion sur `main` |
| Déploiement staging | Déployer l'image publiée avec les secrets du dépôt | Workflow `deploy-staging.yml` appelle `scripts/deploy.sh` ; exécution dépendante du serveur staging et des secrets |
| Parcours Swagger | Permettre de se connecter, renseigner le bearer token et déposer un PDF | Exemples et étapes ajoutés aux modules Authentication et Reports |

## Limites et mesure v1

Le déploiement staging nécessite un hôte SSH fourni par l'équipe et les secrets GitHub correspondants. La mesure v1 devra ensuite reprendre le questionnaire v0 sur ce staging, avec les mêmes questions et les seuils du contrat ; elle n'est pas exécutée par cette branche.

Tant qu'aucun serveur staging n'est fourni, le job `deploy` de
`deploy-staging.yml` est ignoré proprement : il ne peut s'exécuter que si la
**Variable de dépôt** `STAGING_ENABLED` vaut exactement `true` (en plus du
déclenchement `workflow_dispatch` ou du succès de `Publish Docker image`).
Cette variable ne doit être activée qu'après la mise à disposition de l'hôte
SSH et la configuration des secrets ci-dessous ; elle évite un échec de
déploiement sans simuler un succès.

Secrets de dépôt requis (Settings → Secrets and variables → Actions →
Repository secrets) :

| Secret | Rôle |
| --- | --- |
| `STAGING_HOST` | Hôte SSH du serveur staging |
| `STAGING_USER` | Utilisateur SSH |
| `STAGING_PATH` | Répertoire de déploiement sur l'hôte |
| `STAGING_SSH_KEY` | Clé privée SSH (PEM) autorisée sur l'hôte |
| `STAGING_KNOWN_HOSTS` | Ligne `known_hosts` de `STAGING_HOST` |
| `STAGING_ENV` | Contenu complet du `.env` de l'API (dont `JWT_SECRET`, `CORS_ORIGIN`, `API_BASE_URL`, `SWAGGER_SERVER_URL` et les identifiants MongoDB) |

Secrets optionnels pour `ghcr.io` : `GHCR_USERNAME` et `GHCR_TOKEN` (PAT avec
portée `read:packages`). S'ils ne sont pas définis, le workflow utilise en
repli `github.actor` et le `GITHUB_TOKEN` du job (permission `packages: read`),
ce qui évite de gérer un PAT de longue durée.

« Valider la configuration de déploiement » liste tous les secrets manquants
avant toute tentative SSH. Le script `scripts/deploy.sh` vérifie aussi les
fichiers d'environnement et de clé, puis teste `/health` après le démarrage.
Aucun de ces secrets ni aucune valeur de clé n'est versionné.