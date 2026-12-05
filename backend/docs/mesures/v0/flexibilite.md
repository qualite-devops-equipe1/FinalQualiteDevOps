# Mesure v0 : flexibilité (responsable : F)

Code mesuré : tag `v0-baseline` (commit `3e8fb94`), périmètre `backend/src/`.
Le code source actuel est identique au tag (`git diff v0-baseline -- src/` ne signale aucun changement).

## Résultats

| Métrique | Outil | v0 | Seuil | Atteint |
|---|---|---:|---:|---|
| Lignes contenant `localhost` | GNU grep 3.11 | 7 occurrences dans 5 fichiers | 0 | Non |
| Démarrage complet par `docker compose up` depuis `backend/` | Docker Compose 2.40.3 | Impossible : aucun fichier Compose d'application | 1 commande | Non |

La sortie complète des recherches est conservée dans
[`grep-localhost/grep-localhost.txt`](grep-localhost/grep-localhost.txt).

## Recherche des URLs et hôtes

La recherche demandée :

```bash
grep -rn "localhost" src/
grep -rln "localhost" src/ | wc -l
grep -rn "localhost" src/ | wc -l
grep -rnE "127\.0\.0\.1|https?://" src/
```

Elle trouve 7 occurrences de `localhost` dans :

- `src/controllers/report.controller.ts`
- `src/swagger/swagger.manager.ts`
- `src/swagger/swagger.ts`
- `src/server.ts` (3 occurrences)
- `src/app.ts`

La recherche élargie trouve également une URL documentaire de `wikipedia.org` dans un commentaire et `https://example.com/report.pdf` dans le seed. Ces deux occurrences ne sont pas des hôtes d'exécution de l'API ; elles sont conservées dans la preuve et ne sont pas ajoutées au décompte `localhost`.

## Vérification de Docker Compose

Depuis `backend/`, les fichiers `Dockerfile`, `docker-compose.yml` et `compose.yaml` sont absents. `docker compose up` échoue avec :

```text
no configuration file provided: not found
```

Le code de sortie est 1. Le dépôt possède `infra/measure/compose.yaml`, qui sert à exécuter les outils de mesure SonarQube et non l'application ; il ne rend donc pas possible le démarrage de l'API par `docker compose up` depuis `backend/`.

## Lecture

Les deux seuils de flexibilité ne sont pas atteints à v0 : plusieurs valeurs `localhost` sont codées dans `src/`, et le démarrage de l'application par une commande Compose n'est pas disponible. Ce sont des constats de référence, pas des modifications apportées au code mesuré.
