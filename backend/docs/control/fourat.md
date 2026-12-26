# Chapitre Control — partie Fourat

Responsable : Fourat Khelifi. Ce chapitre couvre le dispositif de contrôle continu mis en place après Improve, les mesures v1 dont Fourat est responsable (flexibilité, qualité à l'utilisation, indicateurs DORA calculés sur faits réels, staging et livraison) et les écarts restants avec leurs actions correctives. Les preuves sont les fichiers du dépôt, les commits/PR et les exécutions GitHub Actions cités ci-dessous. Aucune valeur de mesure n'a été inventée.

## 1. Dispositif de contrôle continu

Le contrôle ne repose pas sur une vérification manuelle de fin de projet : chaque modification passe par une PR sur `develop` et déclenche deux workflows bloquants.

| Contrôle | Workflow / job | Ce qui est vérifié |
|---|---|---|
| Compilation | `CI` → `Build` | Build TypeScript et artefact |
| Tests | `CI` → `Tests` | 162 tests unitaires + 4 tests d'intégration (seuils du contrat qualité) |
| Qualité du code | `CI` → `Qualité (SonarQube)` | Qualité Gate : duplication ≤ 3 %, complexité cognitive ≤ 15, couverture ≥ 60 %, 0 bug |
| Secrets | `Sécurité` → `Détection de secrets (Gitleaks)` | 0 secret dans le dépôt et les ajouts, faux positifs documentés exclus |
| Dépendances | `Sécurité` → `Dépendances (npm audit)` | 0 vulnérabilité haute ou critique |
| Image | `Sécurité` → `Image Docker (Trivy)` | 0 vulnérabilité haute ou critique corrigeable dans l'image construite |
| Mise en service | `Publish Docker image` → `Deploy staging` | Image taguée SHA dans GHCR, déploiement via `backend/scripts/deploy.sh`, smoke test `/health` = 200 |

**Preuve que les gates bloquent réellement (démonstrations rouges) :**
- PR #61 (`demo/maali/gate-rouge`) : `CI` **51830135378** ❌ — seul le job « Qualité (SonarQube) » échoue, Build et Tests verts.
- PR #50 (`ci/ikram/demo-blocage`) : `Sécurité` **51469806874** ❌ — `Dépendances (npm audit)` et `Image Docker (Trivy)` échouent, Gitleaks vert.

**Preuve que la chaîne est verte sur l'état final :** `CI` **51956866866** ✅ et `Sécurité` **51956866851** ✅ sur `develop` @ `a8b585b` ; `CI` **51948138957** ✅ et `Sécurité` **51948138880** ✅ sur `main` @ `3fc0c8f`.

**Staging et accès externe :** `Deploy staging` **51948205862** ✅ a déployé `ghcr.io/qualite-devops-equipe1/finalqualitedevops:sha-3fc0c8f…` et vérifié « Smoke test réussi : /health répond 200. » à l'intérieur de la VM (`68.221.168.37`). La règle entrante TCP 3000 ayant été ouverte dans le NSG Azure (`rg-staging`, VM `staging-api`), le contrôle externe confirme `curl http://68.221.168.37:3000/health` → `{"status":"ok","database":"connected"}` **HTTP 200**. Le serveur de staging reste décrit comme une limite dans `backend/docs/infra/README.md` (VM non reprovisionnée automatiquement).

**Écart de contrôle identifié :** `GET /branches/{develop,main}/protection` renvoie 404 « Branch not protected » alors que `README.md` annonce `main` et `develop` protégées. Action corrective : configurer dans GitHub une revue de PR obligatoire et les checks verts obligatoires (chantier 4.1 du `plan-action.md`, sous la responsabilité d'Ikram / accord admin). Tant que ce n'est pas fait, la protection Effective repose sur la discipline de PR et sur les gates CI.

## 2. Résultats v0 → v1 des indicateurs suivis

Sources : [`../tableau-de-bord.md`](../tableau-de-bord.md), [`../mesures/v1/flexibilite/flexibilite.md`](../mesures/v1/flexibilite/flexibilite.md), [`../mesures/v1/qualite-utilisation/qualite-utilisation.md`](../mesures/v1/qualite-utilisation/qualite-utilisation.md), [`../mesures/v1/dora.md`](../mesures/v1/dora.md). Références : `v0-baseline` (`3e8fb94`) et `v1-final` (`6e01f2e`), mêmes outils et paramètres.

### Flexibilité et installation (Fourat)

| Métrique | v0 | v1 | Cible | Atteinte | Preuve |
|---|---|---|---|---|---|
| `localhost` dans `backend/src/` | 7 occurrences | **0** | 0 | Oui | `mesures/v1/flexibilite/grep-localhost.txt`, re-mesure grep identique sur `v1-final` |
| `docker compose up` sur poste vierge | impossible (aucun Compose applicatif) | **Réussi** (54 s build+up, 6 s up seul ; `/health` 200) | 1 commande après `.env` | Oui | Test sur clone neuf de `v1-final`, projet Compose distinct, `build --no-cache` |
| Taille de l'image | non mesurable | **386 MB** (`docker image ls`, non compressée) | Indicatif | Mesurable | Écart avec 89,3 Mo (image runtime de référence Improve) explicité dans le tableau de bord : méthodes différentes, aucune baisse chiffrée revendiquée |
| Configuration documentée | aucune | **13 variables** | documentées | Oui | `README.md`, `.env.example` |

### Qualité à l'utilisation (Fourat)

Le questionnaire de Define est un **diagnostic unique** destiné aux développeurs intégrant l'API : il a servi à identifier les freins (compréhension du scénario, emplacement du token dans Swagger, gestion du rapport, demandes d'exemples et de pagination). Aucune modification de l'interface exposée ni du scénario S1–S5 n'a été faite en Improve (seul l'endpoint `/health` a été ajouté et `CORS_ORIGIN` externalisé ; les actions Improve portent sur la conteneurisation, la sécurité, les tests et la factorisation interne). Les valeurs v0 sont donc **reconduues à l'identique en v1**, sans nouvelle collecte ni valeur simulée ; la mesure initiale ayant été faite en local (`npm`), le staging n'a pas été sondé par questionnaire.

| Métrique | v0 | v1 | Cible | Atteinte |
|---|---|---|---|---|
| Réussite complète du scénario | 2/5 (40 %) | **40 %** (reconduction v0) | ≥ 80 % | **Non** |
| SEQ moyen (facilité, 1–7) | 5,8/7 | **5,8/7** | ≥ 5,5/7 | Oui |
| SUS moyen (0–100) | 75/100 | **75/100** | ≥ 68/100 | Oui |
| Temps médian | 12 min | **12 min** | Indicatif | — |

### Indicateurs DORA (mesure définie par Jihen ; calcul v1 sur faits réels)

| Indicateur | v0 (estimation) | v1 (calculé) | Cible Improve | Atteinte |
|---|---|---|---|---|
| Fréquence de déploiement | 0 mise en service | **3 déploiements réussis** en ~5 j ; 4 images publiées | ≥ 1 / semaine | Oui |
| Délai de mise en production | 27,5 h | **4,3 h** (médiane sur 44 PR) ; ~1,4 min de `main` au `/health` 200 | ≤ 27,5 h | Oui |
| Taux de livraisons problématiques | 11 % | **13,6 %** (6 PR correctives / 44) | ≤ 11 % | **Non** |
| Temps de rétablissement | ~6 jours | **~9 min** (médiane de 3 rétablissements) | ≤ 6 j | Oui |

Détail par PR et par run dans [`../mesures/v1/dora.md`](../mesures/v1/dora.md) et `../mesures/v1/dora/delai-par-pr-v1.csv`.

## 3. Suivi des écarts et réactions

| Écart détecté | Preuve | Réaction | État |
|---|---|---|---|
| 3 échecs de `Deploy staging` | `51853389661`, `51945188009` (image `sha-4f6a3ebf…` absente), `51945944556` (`GHCR_TOKEN` manquant) | PR #72 (`9db4e4d`) validation de configuration + skip sans hôte, Node 24 ; PR #73 (`97adddf`) repli sur `GITHUB_TOKEN` avec `packages: read` | Corrigé : 3 runs verts dont `51948205862`, rétablissement médian ~9 min |
| Port 3000 inaccessible depuis l'extérieur | `curl http://68.221.168.37:3000/health` → HTTP 000 ; `ufw` inactif et `0.0.0.0:3000` en écoute dans la VM | Ouverture de la règle entrante TCP 3000 dans le NSG Azure (`rg-staging`) | Corrigé : HTTP 200 depuis l'extérieur |
| README final seulement sur `develop` | `git diff origin/main..origin/develop` : 7 commits dont README, IA, mesures v1, tableau de bord | Fusion `develop → main` à réaliser par un collègue après relecture | À faire par l'équipe |
| `main`/`develop` non protégées | API GitHub 404 « Branch not protected » | Configurer revue + checks obligatoires | À faire (Ikram / admin) |
| Taux de PR correctives > cible DORA | 6/44 = 13,6 % (dont #32, #34, #37, #38, #72, #73) | Renforcer les contrôles en amont pour éviter les correctifs après fusion | Cible non atteinte, action documentée |
| Réussite autonome < cible | 40 % < 80 % (diagnostic v0 ; interface inchangée en v1) | Points d'amélioration identifiés : exemples Swagger, pagination, guidage du token et du dépôt de rapport ; nouveau questionnaire seulement si l'interface évolue | Cible non atteinte, non réévaluée en v1 |

## 4. Reproductibilité et bilan du contrôle

- **Reproductibilité** : chaque mesure dispose de sa commande, de son fichier de preuve et de son commit ; le DORA v1 est reproductible via `gh api`, `git log --first-parent --merges` et `gh run list` (commandes dans `mesures/v1/dora.md`). Les mesures v1 de flexibilité utilisent exactement le protocole `grep` de v0 sur `v1-final`.
- **Contrôle de l'usage de l'IA** : l'IA a guidé l'exécution des tâches (protocoles, vérifications, rédaction), mais elle a ralenti en augmentant et en sophistiquant les tâches simples ; chaque sortie a été relue, exécutée et confrontée aux preuves avant publication (`backend/docs/IA.md`, section Bilan). Aucune réponse de questionnaire n'a été inventée.
- **Rituels d'équipe** : PR séparées par livrable, relecture par un autre membre, checks CI verts obligatoires avant fusion, démonstrations de gates rouges conservées sans fusion, références `v0-baseline` / `v1-final` pour la comparaison avant/après.
