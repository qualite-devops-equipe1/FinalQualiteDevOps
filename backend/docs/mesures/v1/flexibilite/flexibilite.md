# Mesure v1 : flexibilité (responsable : Fourat)

Code mesuré : tag `v1-final` (commit `6e01f2ed2923357478b22025fd2b8daeeb6df4b2`), périmètre `backend/src/`.
Mesure réalisée dans un worktree séparé pointant sur `v1-final` (sans modification du worktree de travail).

## Résultats

| Métrique | Outil | v0 | v1 | Seuil | Atteint |
|---|---|---:|---:|---:|---|
| Lignes contenant `localhost` dans `backend/src/` | GNU grep (même protocole que v0) | 7 occurrences dans 5 fichiers | 0 occurrence dans 0 fichier | 0 | Oui |
| Démarrage complet par `docker compose up` depuis `backend/` (poste vierge) | Docker Compose (CLI Docker) | Impossible : aucun fichier Compose d'application | Réussi (API + MongoDB démarrés, `/health` = 200 `{"status":"ok","database":"connected"}`) | 1 commande (après création du `.env`) | Oui |
| Taille de l'image API (mesure locale) | `docker image ls` (Docker) | Non mesurable (aucune image) | 386 MB (image locale `ghcr.io/qualite-devops-equipe1/finalqualitedevops:latest`, taille non compressée rapportée par Docker ; image construite depuis `v1-final`) | Indicatif (amélioration attendue) | Oui (mesurable) |
| Temps de démarrage (poste vierge, mesuré) | `date` + `docker compose` | Impossible | 54 s (total `build --no-cache` + `up -d`) ; 6 s (`up -d` seul, image déjà construite) | Indicatif | Oui (mesurable) |
| Variables documentées | Inspection `.env.example` | Non mesuré / non formalisé (constat audit) | 13 variables documentées dans `backend/.env.example` | Variables requises documentées | Oui |

La sortie complète des recherches est conservée dans
[`grep-localhost.txt`](grep-localhost.txt).

## Recherche des URLs et hôtes (même protocole que v0)

Commandes exécutées (depuis `backend/`, sur le code du tag `v1-final`) :

```bash
grep -rn "localhost" src/
grep -rln "localhost" src/ | wc -l
grep -rn "localhost" src/ | wc -l
grep -rnE "127\.0\.0\.1|https?://" src/
```

Résultat : **0 occurrence** de `localhost` dans `backend/src/`.

La recherche élargie (`http/https/127.0.0.1`) trouve 3 URLs non-`localhost` :
- `src/controllers/auth.controller.ts` : lien documentaire Wikipedia en commentaire (non exécution).
- `src/swagger/modules/report.swagger.ts` : URL d'exemple `api.example.test` dans la documentation Swagger (non exécution).
- `src/util/seed.ts` : `https://example.com/report.pdf` (donnée de seed/exemple).

Comme en v0, ces occurrences ne sont pas des hôtes `localhost` d'exécution de l'API ; elles sont conservées en preuve et **non comptées** dans le décompte `localhost`.

## Vérification du démarrage (`docker compose up`) — T1 refait sur `v1-final`

Test réalisé sur un clone neuf du dépôt, checkout explicite du tag `v1-final` (`6e01f2e`), dans un dossier temporaire.

- Préalable obligatoire : `docker compose up` exige un fichier `.env` présent dans `backend/`. Copie de configuration : `cp .env.example .env` (valeurs locales de test renseignées pour `JWT_SECRET` et `MONGO_ROOT_PASSWORD` ; aucun secret commité), puis une seule commande `docker compose up` pour démarrer la stack.
- Commandes (projet Compose distinct pour ne pas réutiliser des volumes existants) :
  - `docker compose -p pfe-t1-fourat-v1final-nocache build --no-cache`
  - `docker compose -p pfe-t1-fourat-v1final-nocache up -d`
- Chronométrage (total build sans cache + up -d) : **54 s** (2026-12-26T00:30:14+01:00 → 2026-12-26T00:31:08+01:00).
- Mesure complémentaire (image déjà construite, nouveau projet Compose distinct) : `docker compose -p pfe-t1-fourat-v1final-up-only up -d` = **6 s**.
- Vérification : `docker compose ... ps` → `api` Up (0.0.0.0:3000->3000), `mongo` Up (healthy). `curl http://localhost:3000/health` → HTTP 200 `{"status":"ok","database":"connected"}`.
- Arrêt de la stack après vérification : `docker compose ... down` (sans `-v`, **aucun volume/image supprimé**).

**Note cache** : un premier essai T1 avait été effectué sur la branche par défaut avec couches Docker en cache (25 s, couches `CACHED`) ; il a été refait sur `v1-final` avec `build --no-cache` (résultat ci-dessus). Les deux stacks de test ont été arrêtées sans suppression de volumes/images.

## Taille de l'image

- Commande : `docker image ls ghcr.io/qualite-devops-equipe1/finalqualitedevops --format '{{.Repository}}:{{.Tag}}\t{{.Size}}\t{{.ID}}'`
- Résultat observé (image locale construite depuis `v1-final`) : `ghcr.io/qualite-devops-equipe1/finalqualitedevops:latest` — **386 MB** (taille non compressée rapportée par Docker, ID `ace38a17c88a`).
- Référence Improve (documentée dans `backend/docs/improve/flexibilite.md`) : image de référence 236,1 Mo → image runtime 89,3 Mo. L'écart avec les 386 MB ci-dessus s'explique par un contexte et une méthode de mesure différents : 386 MB est la taille non compressée rapportée localement par Docker pour l'image construite pendant cette re-mesure, tandis que 89,3 Mo est la taille de l'image runtime de référence Improve. Il ne s'agit pas de deux mesures de la même image par la même méthode : aucune baisse chiffrée avant/après n'est revendiquée.

## Variables documentées

`backend/.env.example` documente 13 variables : `NODE_ENV`, `PORT`, `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGIN`, `API_BASE_URL`, `SWAGGER_SERVER_URL`, `SEED_PASSWORD`, `MONGO_DATABASE`, `MONGO_ROOT_USERNAME`, `MONGO_ROOT_PASSWORD`, `IMAGE_NAME`, `IMAGE_TAG`.

## Lecture

Les seuils de flexibilité ciblés sont atteints sur `v1-final` : 0 `localhost` dans `backend/src/` (contre 7 en v0) et démarrage complet reproductible par `docker compose up` depuis `backend/` après création du `.env` (contre impossible en v0). La taille d'image et le temps de démarrage sont désormais mesurables et documentés (v0 non mesurable/impossible).
