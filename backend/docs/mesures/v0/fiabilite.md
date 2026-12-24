# Mesure v0 : fiabilité (responsable : Jihen)

Code mesuré : tag `v0-baseline` (commit 3e8fb94), dossier `backend/`. Aucune modification du code.

## Outils et commandes
- Environnement : MongoDB Atlas, base `gestion_pfe`.
- Seed : `npm ci`, puis `npm run seed` deux fois de suite.
- Disponibilité : `npm start`, puis `curl.exe -i http://localhost:3000/health` ; `git grep -n -i health v0-baseline -- backend/src`.
- Bugs : rapport SonarQube de Maali (`sonarqube/sonar-issues.json`), SonarQube Community Build 26.11.0.134175.

## Résultats

| Métrique | Outil | v0 | Seuil | Atteint |
|---|---|---|---|---|
| Seed idempotent | `npm run seed` x2 | Non : erreur E11000 à la 2e exécution | Oui | Non |
| Smoke test `/health` | git grep, curl | Endpoint absent | 100 % réussi | Non |
| Bugs | SonarQube | 1 (Major) | 0  | Non |
| Bugs bloquants et critiques | SonarQube | 0 | 0 | Oui |



## Lecture

### Seed
| Exécution | Résultat | Code de sortie |
|---|---|---|
| 1 | `Database seeded successfully` | 0 |
| 2 | `E11000 duplicate key error` sur `gestion_pfe.users`, index `email_1` (`john@example.com`) | 0 |

Documents après les deux exécutions : [nombre d'utilisateurs] = 3, [nombre de projets] = 1.

Le seed n'est pas rejouable : à la 2e exécution, il s'arrête à la première insertion, car l'e-mail doit être unique. Le script intercepte l'erreur dans un `catch` et l'affiche sans signaler d'échec : un pipeline qui ne contrôle que le code de sortie risque de ne pas la voir. Le contrôle d'idempotence devra en tenir compte.

Preuves : `seed/`.

### Endpoint de santé `/health`
**1. Inspection du code** (`v0-baseline`) :

    git grep -n -i health v0-baseline -- backend/src
    (aucun résultat)

**2. Test de l'application lancée** (réponse abrégée) :

    curl.exe -i http://localhost:3000/health
    HTTP/1.1 401 Unauthorized
    {"error":{"code":4006,"message":"Token required"}}

Aucun endpoint `/health` n'existe dans le code source. Le code 401 vient du middleware d'authentification, qui intercepte la requête. Le smoke test de disponibilité ne peut pas réussir : résultat non conforme.

Preuve : `health/health.txt`.

### Bugs SonarQube
Commandes (PowerShell, depuis la racine du dépôt) :

    $r = Get-Content backend\docs\mesures\v0\sonarqube\sonar-issues.json -Raw -Encoding UTF8 | ConvertFrom-Json
    $r.issues | Where-Object type -eq "BUG" | Format-List severity, component, line, rule, message

| Sévérité | Nombre |
|---|---|
| Blocker | 0 |
| Critical | 0 |
| Major | 1 |
| **Total** | **1** |

Sortie obtenue :

    severity  : MAJOR
    component : api-gestion-pfe:src/util/seed.ts
    line      : 136
    rule      : typescript:S9383
    message   : Promises must be awaited, end with a call to .catch, end with a call to .then with a rejection
                handler or be explicitly marked as ignored with the `void` operator.

Bug détecté : `src/util/seed.ts`, ligne 136, règle `typescript:S9383` : la promesse `seedDatabase()` n'est ni attendue ni suivie d'un `.catch`.

Aucun bug bloquant ou critique, mais le contrat exige 0 bug : il n'est pas atteint. Le seul bug détecté se trouve dans le script de seed, pas dans le code métier. Sonar n'a pas signalé le défaut d'idempotence, trouvé par exécution : l'analyse statique ne suffit pas à elle seule.

Preuve : `sonarqube/sonar-issues.json`.

## DORA
Les 4 indicateurs sont estimés depuis l'historique Git d'origine : voir [dora.md](dora.md). Résumé : 0 mise en service, délai médian de 27,5 heures, 11 % de livraisons problématiques, environ 6 jours de rétablissement.

## Limites
- L'absence de bug détecté dans le code métier ne prouve pas l'absence de défaut : il n'existe aucun test.

## Lien avec le DevOps
En phase Improve : rendre le seed rejouable, ajouter un endpoint `/health` accessible sans authentification et corriger le bug Sonar. Le pipeline vérifiera ensuite ces trois points.