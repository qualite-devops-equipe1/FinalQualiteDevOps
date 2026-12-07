# Mesure v0 : sécurité (Ikram)

Code mesuré : tag `v0-baseline` (commit `3e8fb94`), dossier `backend/`. Aucune modification du code.

Date des mesures : 05/12/2026. Les bases de vulnérabilités de npm audit et de Trivy changent chaque jour : la date fait partie du résultat.

## Outils et commandes

Toutes les commandes sont lancées depuis PowerShell. `$REPO` est le dépôt et `$V0` le dossier `backend` du worktree du tag (`git worktree add ../v0 v0-baseline`).

| Outil                         | Version                        | Commande exacte                                                                                                                                                                                                                      |
| ----------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Gitleaks (commit du tag)      | 8.24.2                         | `docker run --rm -v "${REPO}:/repo" ghcr.io/gitleaks/gitleaks:v8.24.2 git /repo --log-opts="v0-baseline" --redact --exit-code 0 --report-format json --report-path /repo/backend/docs/mesures/v0/gitleaks/gitleaks-v0-baseline.json` |
| Gitleaks (historique complet) | 8.24.2                         | même commande sans `--log-opts`, rapport `gitleaks-v0.json`                                                                                                                                                                          |
| npm audit                     | npm 10.1.0                     | `npm audit --package-lock-only --json` (depuis `$V0`), rapport `npm-audit/npm-audit-v0.json`                                                                                                                                         |
| Trivy                         | 0.70.0                         | `docker run --rm -v "${V0}:/src:ro" -v "<sortie>:/out" aquasec/trivy:0.70.0 fs --scanners vuln,secret,misconfig --severity HIGH,CRITICAL --format json --output /out/trivy-fs-v0.json /src`                                          |
| SonarQube                     | Community Build 26.11.0.134175 | Scan de l'équipe (Maali) ; exports `sonarqube/sonar-securite-v0.json` (`api/issues/search?impactSoftwareQualities=SECURITY`) et `sonarqube/sonar-hotspots-v0.json` (`api/hotspots/search`)                                           |

## Résultats

| Métrique                                                 | Famille                                   | Outil     | v0                                                                                         | Seuil      | Atteint |
| -------------------------------------------------------- | ----------------------------------------- | --------- | ------------------------------------------------------------------------------------------ | ---------- | ------- |
| Secrets dans le commit `v0-baseline`                     | Sécurité (ISO/IEC 25010, confidentialité) | Gitleaks  | 0                                                                                          | 0          | Oui     |
| Secrets dans tout l'historique (10 commits)              | Sécurité (ISO/IEC 25010, confidentialité) | Gitleaks  | 54, tous des faux positifs                                                                 | 0          | Non     |
| Vulnérabilités hautes et critiques des dépendances       | ISO 5055 (sécurité)                       | npm audit | 11 paquets (9 hautes, 2 critiques), sur 15 au total                                        | 0          | Non     |
| Vulnérabilités hautes et critiques de l'image Docker     | ISO 5055 (sécurité)                       | Trivy     | Non mesurable : aucune image à v0                                                          | 0          | —       |
| Vulnérabilités hautes et critiques du dépôt (`trivy fs`) | ISO 5055 (sécurité)                       | Trivy     | 27 failles (25 hautes, 2 critiques) dans 9 paquets ; 0 secret ; 0 fichier de configuration | 0          | Non     |
| Vulnérabilités du code                                   | ISO 5055 (sécurité)                       | SonarQube | 1 (gravité mineure)                                                                        | indicateur | —       |
| Security Hotspots (points de code à revoir)              | ISO 5055 (sécurité)                       | SonarQube | 0                                                                                          | indicateur | —       |

## Lecture

### Secrets (Gitleaks)

Le code importé au tag `v0-baseline` ne contient aucun secret. Sur l'historique complet, Gitleaks signale 54 éléments. Ils viennent tous du même fichier, l'export des problèmes SonarQube (`sonar-issues.json`), ajouté pendant Measure (commit `9c1b03f`) : ce sont les identifiants des problèmes, que la règle générique `generic-api-key` confond avec des clés d'API. Ce sont des faux positifs, mais ils montrent deux choses. Un outil de sécurité mal configuré produit du bruit qui peut cacher un vrai secret. Et Gitleaks ne détecte pas le mot de passe de démonstration `password123`, présent dans `src/util/seed.ts` et dans la documentation Swagger : l'outil ne remplace pas la revue de code.

### Dépendances (npm audit)

npm audit relève 11 paquets avec une vulnérabilité haute ou critique, sur 15 paquets vulnérables. Trois sont des dépendances directes, justement celles qui reçoivent les données des utilisateurs :

| Paquet   | Gravité  | Rôle dans l'API                                           |
| -------- | -------- | --------------------------------------------------------- |
| mongoose | critique | accès à MongoDB (injection NoSQL, pollution de prototype) |
| multer   | haute    | dépôt de fichiers (déni de service)                       |
| zod      | haute    | validation des entrées (épuisement mémoire)               |

Les huit autres sont indirectes, apportées par Express et les outils : proxy-addr (critique), body-parser, path-to-regexp, jws, js-yaml, minimatch, brace-expansion et picomatch (hautes).

Pour 14 des 15 vulnérabilités, un correctif existe déjà (`npm audit fix`). Le défaut ne vient donc pas d'un manque de solution, mais de l'absence de contrôle régulier des dépendances (OWASP Top 10:2021, A06). La seule exception est `glob` (moyenne) : sa correction impose une version incompatible de `swagger-jsdoc`. Le résultat dépend de la date : le même fichier donnait 13 vulnérabilités la veille.

### Dépôt (Trivy fs)

L'application n'a pas de Dockerfile à v0 : la vulnérabilité de l'image n'est donc pas mesurable. Trivy a été lancé en mode `fs` sur le dossier du backend. Il relève 27 failles hautes ou critiques réparties dans 9 paquets, toutes dans `package-lock.json` : multer (7), mongoose (5), brace-expansion (5), minimatch (3), js-yaml (3), proxy-addr, path-to-regexp, jws et body-parser (1 chacun). Trivy compte les failles (CVE), alors que npm audit compte les paquets : les deux résultats décrivent le même problème. Les 9 paquets de Trivy figurent tous parmi les 11 de npm audit. Les deux de plus, `zod` et `picomatch`, s'expliquent par des bases d'alertes différentes et parce que Trivy ignore les dépendances de développement. Utiliser deux outils permet de recouper les résultats. Aucun secret ni fichier de configuration n'a été détecté.

### Code (SonarQube)

SonarQube relève une seule vulnérabilité dans le code (règle S5689, gravité mineure) : l'API annonce qu'elle utilise Express dans l'en-tête HTTP `X-Powered-By` (`src/app.ts`, ligne 34). Le risque est faible, mais l'information aide un attaquant à cibler les failles connues du framework. Elle se corrige en une ligne (`app.disable("x-powered-by")` ou le middleware `helmet`). Le risque principal de sécurité ne vient donc pas du code écrit par l'équipe, mais des dépendances.

SonarQube ne relève aucun Security Hotspot. La vulnérabilité S5689 porte l'étiquette `former-hotspot` : dans cette version, la règle est classée comme vulnérabilité confirmée et non plus comme point à revoir. En revanche, le mot de passe de démonstration `password123` (`src/util/seed.ts`, documentation Swagger) n'est détecté ni par SonarQube, ni par Gitleaks : seule la relecture humaine de l'audit Define l'a trouvé. Les outils automatiques ne remplacent pas la revue de code.

## Limites

- L'image Docker n'est pas mesurable à v0 : il n'y a pas de Dockerfile.
- npm audit et Trivy dépendent de la date de la mesure : en v1, on compare aussi la liste des paquets concernés, pas seulement les nombres.
- L'historique Git du dépôt commence au commit d'import : les 112 commits du projet d'origine ne sont pas couverts par Gitleaks.

## Actions proposées pour Analyze et Improve

- Ajouter une configuration Gitleaks (`.gitleaks.toml`) qui exclut les rapports d'outils de `docs/mesures/` : sans elle, le pipeline serait bloqué à tort par les 54 faux positifs.
- Mettre à jour les dépendances vulnérables (`npm audit fix`), en commençant par mongoose, multer et zod, puis relancer les tests.
- Désactiver l'en-tête `X-Powered-By`.
- Retirer le mot de passe `password123` du seed et de Swagger, et le remplacer par une variable d'environnement.

## Lien avec le DevOps

Ces contrôles deviendront des étapes bloquantes du pipeline (Quality Gate, niveau 2) : Gitleaks à chaque push, npm audit et Trivy à chaque build. Une dépendance vulnérable ou un secret empêchera alors la fusion. Le service `docker compose run analyse` rejoue ces mesures à l'identique.
