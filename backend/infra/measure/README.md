# Mesure reproductible

Toutes les commandes se lancent depuis `backend/infra/measure/`.

## Préparer le code mesuré

Depuis la racine du dépôt : `git worktree add ../v0 v0-baseline`

## Analyse complète en une commande

Depuis `backend/infra/measure/` :

    docker compose run --rm analyse

- Lance Gitleaks, npm audit, Trivy fs, Lizard et la recherche de `localhost` sur le code du tag `v0-baseline` (worktree `../v0`).
- Rapports dans `backend/docs/mesures/v0/` et résumé `resume-analyse.md` (valeur et seuil du contrat pour chaque métrique).
- Seul prérequis : Docker. Les versions des outils sont figées dans `Dockerfile.analyse`.
- Mesure finale : `$env:MESURE = "v1"; $env:SOURCE_DIR = "../.."`, puis la même commande.
- Pour ajouter l'export SonarQube : lancer d'abord le scan (ci-dessous), puis définir `SONAR_TOKEN` avant la commande.

## 1. Démarrer le serveur

    docker compose up -d sonarqube

Attendre 2 à 3 minutes, puis ouvrir http://localhost:9002 (changer le mot de passe initial).

## 2. Configurer (une seule fois)

1. Créer le projet local avec la clé `api-gestion-pfe`.
2. Dans les réglages du projet, choisir le profil TypeScript **Sonar way comprehensive**.
   Le profil par défaut ne vérifie pas la complexité cognitive (règle S3776).
3. My Account > Security : créer un token (Global Analysis Token).

## 3. Lancer l'analyse (PowerShell)

    $env:SONAR_TOKEN = (Read-Host "Collez le token").Trim()
    docker compose run --rm scanner

## 4. Arrêter

    docker compose stop

Résultats v0 : `backend/docs/mesures/v0/sonarqube/`.

## Limite connue

La configuration initiale de SonarQube (projet, profil, token) reste manuelle. Tout le reste est rejoué à l'identique par `docker compose run --rm analyse`.

## Contrôle automatique dans la CI

Le job « Qualité (SonarQube) » de `.github/workflows/ci.yml` rejoue la mesure à chaque pull request :
`backend/scripts/qualite-sonar.sh` démarre un SonarQube jetable avec **la même image figée** que ci-dessus,
active le profil **Sonar way comprehensive**, analyse `src/` avec le rapport de couverture de Jest, puis
applique le contrat de qualité (`docs/contrat-qualite.md`, section 3, niveau 1). Le job est bloquant : il
échoue si un seuil est franchi.

| Indicateur | Seuil du contrat | Seuil appliqué en CI aujourd'hui |
|---|---|---|
| Lignes dupliquées | ≤ 3 % | ≤ 17 % (provisoire, voir ci-dessous) |
| Couverture de lignes des services | ≥ 60 % | ≥ 60 % |
| Fonctions de complexité cognitive > 15 | 0 | 0 |
| Bugs | 0 | 0 |
| Ratio de dette technique | ≤ 5 % | ≤ 5 % |

**Seuil de duplication provisoire.** En v0, la duplication est de 16,9 % dont 77 % dans les fichiers Swagger.
Le seuil est réglé sur 17 % (la valeur de v0) pour interdire toute dégradation en attendant la factorisation.
Il repasse à **3 %** dans la PR `ci: ramene le seuil de duplication a 3 %`, ouverte dès que les PR de
factorisation de Swagger (`refactor/maali/swagger`) et des contrôleurs (`refactor/maali/controleurs`) sont
fusionnées. Les fichiers Swagger ne sont pas exclus du calcul : ils sont factorisés (fonctions communes dans
`src/swagger/helpers.ts`, documentation générée strictement identique, vérifiée par un test d'empreinte).

Les seuils se règlent dans la section `env` du job (`SEUIL_DUPLICATION`, `SEUIL_COUVERTURE`,
`SEUIL_COMPLEXITE`, `SEUIL_BUGS`, `SEUIL_DETTE`). Les mesures sont publiées dans l'artefact `sonar-mesures`,
au même format que `sonar-mesures.json` et `sonar-issues.json` de `docs/mesures/v0/sonarqube/`.
La couverture ne compte que les services : les autres dossiers de `src/` sont exclus du calcul de couverture.