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

Secrets requis pour le workflow de staging : `STAGING_HOST`, `STAGING_USER`,
`STAGING_PATH`, `STAGING_SSH_KEY`, `STAGING_KNOWN_HOSTS`, `STAGING_ENV`,
`GHCR_USERNAME` et `GHCR_TOKEN`. Le fichier `STAGING_ENV` contient les
variables d'exécution de l'API ; aucun de ces secrets n'est versionné.