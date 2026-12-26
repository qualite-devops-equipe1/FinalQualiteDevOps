# Mesure v1 : indicateurs DORA

Définition et méthode alignées sur [`../../v0/dora.md`](../../v0/dora.md) (mesure v0 : Jihen). Calcul v1 effectué à partir des faits réels de l'historique Git et des exécutions GitHub Actions du dépôt `qualite-devops-equipe1/FinalQualiteDevOps`, sans estimation ni donnée inventée.

**Période d'observation.** Phase Improve, du 21/12/2026 (première PR fusionnée dans `develop`, #26) au 26/12/2026 (fin des mesures), soit 44 PR fusionnées dans `develop`. Le staging est opérationnel à partir du 26/12/2026 12:13 UTC (premier `Deploy staging` réussi avec smoke test `/health` 200).

**Adaptation de la définition v0.** En v0, aucun environnement n'existait : une « livraison » était une fusion de PR dans `main`, et le délai était mesuré jusqu'à cette fusion. En v1, `main` reçoit les promotions de `develop` (PR #62 `6e01f2e`, PR #74 `3fc0c8f`) et une vraie chaîne `Publish Docker image` → `Deploy staging` publie et déploie sur la VM Azure `68.221.168.37`. Les indicateurs v1 conservent la définition v0 pour la comparabilité (fusion de PR dans `develop`, premier commit de branche → fusion) et complètent avec les exécutions réelles de déploiement lorsque la définition DORA porte sur la mise en service.

## Résultats

| Indicateur | v0 (estimation) | v1 (calculé sur faits réels) | Méthode |
|---|---|---|---|
| Fréquence de déploiement | **0 mise en service** en 6,5 mois (18 fusions dans `main` à titre indicatif) | **3 déploiements réussis** sur le staging en ~5 jours d'Improve (0,6/jour) ; 4 images publiées dans GHCR, 6 tentatives de déploiement | Runs `Deploy staging` réussis avec smoke test `/health` 200 : `51945966304`, `51946839790`, `51948205862` ; runs `Publish Docker image` : `51853200604`, `51945762351`, `51946763685`, `51948138861` |
| Délai de mise en production | **27,5 h** (médiane sur 18 PR, de 0 à 210 h) | **4,3 h** (médiane sur les 44 PR fusionnées dans `develop`, de 0,1 h à 124,5 h ; moyenne 9,6 h). Du fusionnement dans `main` au `/health` 200 sur staging : **~1,4 min** pour `3fc0c8f` (12:31:46 → 12:33:08 UTC) | Même script que `v0/dora/dora-delai.js` : pour chaque fusion `--first-parent`, écart entre le premier commit non-merge de `p1..p2` et la fusion ; détail par PR dans [`dora/delai-par-pr-v1.csv`](dora/delai-par-pr-v1.csv). Délai de bout en bout vérifié sur le run `51948205862` |
| Taux de livraisons problématiques | **11 %** (2 PR correctives sur 18) | **13,6 %** (6 PR correctives sur 44) ; aucun incident applicatif sur staging (3 échecs de déploiement sur 6 tentatives, tous d'origine configuration) | Part des PR fusionnées dont la branche commence par `fix/` : #32, #34, #37, #38, #72, #73. Complément : 3 runs `Deploy staging` en échec sur 6 |
| Temps de rétablissement | **environ 6 jours** (5,1 et 6,6 jours entre fusion défectueuse et fusion du correctif) | **~9 min** (médiane de 3 rétablissements : 8,0 min, 9,0 min, 46,0 min ; min 8 min, max 46 min) | Écart entre un run `Deploy staging` en échec et le premier run réussi suivant avec smoke test `/health` 200, sur la seule chaîne déployée (staging) |

## Détail des preuves

### Déploiements et publications

| Run | Workflow | Date (UTC) | Résultat | Détail |
|---|---|---|---|---|
| `51853200604` | Publish Docker image | 25/12 21:50 | ✅ | `main` `6e01f2e`, première image GHCR |
| `51853389661` | Deploy staging | 25/12 21:52 → 26/12 11:27 | ❌ | Échec avant les correctifs de configuration #72/#73 (journal détaillé non disponible) |
| `51945188009` | Deploy staging | 26/12 12:05 | ❌ | Image `sha-4f6a3ebf…` introuvable dans GHCR (pas de publication correspondante) |
| `51945762351` | Publish Docker image | 26/12 12:10 | ✅ | Branche `fix/fourat/ghcr-token-fallback` `92eb3d0f` |
| `51945944556` | Deploy staging | 26/12 12:12 | ❌ | `Secret GitHub requis manquant : GHCR_TOKEN` |
| `51945966304` | Deploy staging | 26/12 12:12 → 12:13 | ✅ | `sha-92eb3d0f…`, « Smoke test réussi : /health répond 200. » |
| `51946763685` | Publish Docker image | 26/12 12:19 | ✅ | `main` `6e01f2e` |
| `51946839790` | Deploy staging | 26/12 12:20 → 12:21 | ✅ | « Smoke test réussi : /health répond 200. » |
| `51948138861` | Publish Docker image | 26/12 12:31 | ✅ | `main` `3fc0c8f` |
| `51948205862` | Deploy staging | 26/12 12:32 → 12:33 | ✅ | `sha-3fc0c8f…`, « Smoke test réussi : /health répond 200. » |

### Rétablissements

| Échec | Heure (UTC) | Rétablissement | Heure smoke test (UTC) | Durée |
|---|---|---|---|---|
| `51853389661` | 26/12 11:27:53 | `51945966304` | 26/12 12:13:50 | 46,0 min |
| `51945188009` | 26/12 12:05:51 | `51945966304` | 26/12 12:13:50 | 8,0 min |
| `51945944556` | 26/12 12:12:32 | `51946839790` | 26/12 12:21:30 | 9,0 min |

### PR correctives comptées dans le taux

`#32 fix/ikram/x-powered-by`, `#34 fix/jihen/seed-idempotent`, `#37 fix/ikram/seed-password`, `#38 fix/ikram/dependances`, `#72 fix/fourat/deploy-staging-config`, `#73 fix/fourat/ghcr-token-fallback`.

## Lecture

- **Le passage de 0 à 3 déploiements réussis** est le changement majeur : le code tourne désormais sur un environnement distinct des postes de développement, avec un smoke test `/health` bloquant après chaque déploiement.
- **Le délai médian passe de 27,5 h à 4,3 h** à définition comparable (premier commit → fusion) : les PR sont plus petites et fusionnées plus vite, avec des gates automatisées (Build, Tests, SonarQube, Gitleaks, npm audit, Trivy). La valeur maximale de 124,5 h correspond à #25 (`docs/fourat/ishikawa-flexibilite`), branche de documentation restée ouverte plusieurs jours.
- **Le taux de PR correctives (13,6 %) est légèrement supérieur à v0 (11 %)** : les correctifs de sécurité et de fiabilité délibérément engagés pendant Improve (en-tête `X-Powered-By`, seed idempotent, mot de passe du seed, dépendances vulnérables, configuration staging) sont comptés comme en v0, sans distinction entre défaut découvert en production et amélioration planifiée. Aucun incident applicatif n'a été observé sur le staging ; les 3 échecs de déploiement étaient des erreurs de configuration du pipeline, corrigées en quelques minutes.
- **Le rétablissement passe d'environ 6 jours à ~9 minutes** pour les incidents de déploiement : la cause en est documentée dans les logs GitHub (`GHCR_TOKEN` manquant, image non publiée) et les correctifs #72/#73 ont été fusionnés puis redéployés le même jour.

## Limites et reproductibilité

- Aucun environnement de production n'existe : la fréquence, le taux d'incidents et le temps de rétablissement portent sur le staging et sur les fusions dans `develop`, pas sur une mise en service réelle d'utilisateurs.
- Les 44 PR de la fenêtre Improve sont fusionnées dans `develop` ; `main` n'a reçu que 2 promotions (`6e01f2e`, `3fc0c8f`) au moment de la mesure.
- Le détail des délais par PR est fourni dans [`dora/delai-par-pr-v1.csv`](dora/delai-par-pr-v1.csv) ; le calcul utilise les dates de commit et de fusion renvoyées par l'API GitHub et `git log --first-parent --merges`, sans approximation manuelle.

Commandes de reproduction :

```bash
gh api --paginate "repos/qualite-devops-equipe1/FinalQualiteDevOps/pulls?state=closed&base=develop&per_page=100"
git log origin/develop --first-parent --merges --reverse --format=%H|%P|%cI|%s
git log --no-merges --format=%aI <parent1>..<parent2>
gh run list --workflow="Deploy staging" --limit 100 --json databaseId,status,conclusion,createdAt,updatedAt,headBranch,event,headSha
gh run list --workflow="Publish Docker image" --limit 100 --json databaseId,status,conclusion,createdAt,updatedAt,headBranch,event,headSha
```
