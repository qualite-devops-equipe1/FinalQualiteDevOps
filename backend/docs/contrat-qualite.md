# Contrat de qualité – API Gestion PFE

Normes :

- **Qualité du produit** : ISO/IEC 25010:2023 (modèle de qualité du produit, 9 caractéristiques).
- **Qualité à l'utilisation** : ISO/IEC 25019:2023, qui remplace le modèle de qualité à l'utilisation de l'ISO/IEC 25010:2011.
- **Qualité du code source** : ISO/IEC 5055:2021.

Périmètre : le **backend** (`backend/`). Le frontend est présent dans le dépôt mais hors périmètre de cette itération.

Référence des mesures : tag `v0-baseline`.

## Règles de modification

- Un seuil issu d'une référence publiée, d'une exigence de l'énoncé ou d'un constat d'audit ne change pas.
- Un seuil défini après Measure est fixé une seule fois, juste après la phase Measure, par un commit
  "docs: fixe le seuil X (méthode ci-dessous, valeur mesurée Y)". Il ne bouge plus ensuite.
- Le Quality Gate SonarQube est un gate personnalisé qui reprend ces seuils sur l'ensemble
  du code (pas seulement le nouveau code) ; ce n'est pas le gate par défaut "Sonar way".

Origine des seuils : référence publiée, exigence de l'énoncé, constat d'audit ou seuil défini après Measure.

## 1. Qualité du produit (ISO/IEC 25010:2023)

| Caractéristique | Sous-caractéristique | Métrique                                                             | Outil                   | Seuil                              | Origine du seuil     | Référence ou méthode                                                                                                                                                                         |
| --------------- | -------------------- | -------------------------------------------------------------------- | ----------------------- | ---------------------------------- | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Maintenabilité  | Testabilité          | Couverture de lignes des services (`backend/src/services/`)          | Jest + SonarQube        | ≥ 60 %                             | Référence publiée    | Google Testing Blog, « Code Coverage Best Practices » (2020) : 60 % « acceptable », 75 % « louable », 90 % « exemplaire ». Périmètre limité aux services, code métier critique (énoncé, 4.2) |
| Maintenabilité  | Testabilité          | Nombre de tests                                                      | Jest                    | ≥ 5 unitaires et ≥ 2 d'intégration | Exigence de l'énoncé | Énoncé, section 4.2                                                                                                                                                                          |
| Maintenabilité  | Analysabilité        | Fonctions dont la complexité cognitive dépasse 15                    | SonarQube (règle S3776) | 0                                  | Référence publiée    | Seuil par défaut de la règle SonarQube S3776 (Cognitive Complexity)                                                                                                                          |
| Maintenabilité  | Modifiabilité        | Lignes dupliquées                                                    | SonarQube               | ≤ 3 %                              | Référence publiée    | Condition du gate « Sonar way » (appliquée par Sonar au nouveau code ; appliquée ici à l'ensemble du code, donc plus exigeante)                                                              |
| Maintenabilité  | Modifiabilité        | Ratio de dette technique                                             | SonarQube               | ≤ 5 %                              | Référence publiée    | Note de maintenabilité A de SonarQube : ratio de dette ≤ 5 % (modèle SQALE)                                                                                                                  |
| Fiabilité       | Absence de défaut    | Bugs détectés                                                        | SonarQube               | 0 (note de fiabilité A)            | Référence publiée    | Grille SonarQube : note de fiabilité A = 0 bug ; cohérent avec l'ISO/IEC 5055 (fiabilité)                                                                                                    |
| Fiabilité       | Absence de défaut    | Seed idempotent (deux exécutions successives sans erreur ni doublon) | Script de test          | Oui                                | Constat d'audit      | Défaut relevé à l'audit : le seed insère sans vider la base                                                                                                                                  |
| Fiabilité       | Disponibilité        | Smoke test `/health` après déploiement                               | CI                      | 100 % réussi                       | Exigence de l'énoncé | Énoncé, section 5.3 (le pipeline échoue si l'application ne répond pas)                                                                                                                      |
| Sécurité        | Confidentialité      | Secrets détectés dans le dépôt et son historique                     | Gitleaks                | 0                                  | Exigence de l'énoncé | Énoncé, section VIII : « aucun secret en clair dans l'historique Git, à aucun moment »                                                                                                       |
| Sécurité        | Résistance           | Vulnérabilités hautes et critiques des dépendances                   | npm audit               | 0                                  | Référence publiée    | OWASP Top 10:2021, A06 « Vulnerable and Outdated Components » : inventorier et corriger les dépendances vulnérables                                                                          |
| Sécurité        | Résistance           | Vulnérabilités hautes et critiques de l'image Docker                 | Trivy                   | 0                                  | Référence publiée    | Même règle (OWASP A06), sévérités HIGH et CRITICAL. Non mesurable à v0 (aucune image) : `trivy fs` sur le dépôt à la place                                                                   |
| Flexibilité     | Installabilité       | Démarrage complet sur poste vierge                                   | docker compose up       | 1 commande                         | Exigence de l'énoncé | Énoncé, section 4.4 (N.B.)                                                                                                                                                                   |
| Flexibilité     | Adaptabilité         | URLs et hôtes codés en dur dans `backend/src/`                       | grep ou Semgrep         | 0                                  | Constat d'audit      | Défaut relevé à l'audit (CORS et URLs en `localhost`) ; énoncé 4.4 (configuration externalisée)                                                                                              |

## 2. Qualité à l'utilisation (ISO/IEC 25019:2023, mesurée sur le staging)

| Caractéristique              | Métrique                              | Outil             | Seuil      | Origine du seuil     | Référence ou méthode                                                                                             |
| ---------------------------- | ------------------------------------- | ----------------- | ---------- | -------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Bénéfice (efficacité)        | Taux de réussite complète du scénario | Questionnaire     | ≥ 80 %     | Référence publiée    | MeasuringU (J. Sauro) : taux de réussite moyen de 78 % sur près de 1 200 tâches ; 80 % = au-dessus de la moyenne |
| Acceptabilité (satisfaction) | Score SUS moyen (0 à 100)             | Questionnaire SUS | ≥ 68 / 100 | Exigence de l'énoncé | MeasuringU (J. Sauro) : score SUS moyen de 68 sur 500 jeux de données ; calcul selon la méthode standard         |
| Acceptabilité (satisfaction) | Score SEQ moyen (1 à 7)               | Questionnaire SEQ | ≥ 5,5 / 7  | Référence publiée    | MeasuringU (J. Sauro) : moyenne historique du SEQ ≈ 5,5                                                          |

Note : la mesure v0 se fait sur l'application lancée en local avec npm (aucun fichier Compose n'existe à v0, voir `mesures/v0/flexibilite.md`) ; la mesure v1 se fait sur le staging. Le scénario et les questions restent identiques entre les deux.

## 3. Quality Gate (bloquant)

Le contrôle qualité est organisé en deux niveaux complémentaires.

**Niveau 1 – SonarQube Quality Gate**

Le Quality Gate SonarQube personnalisé contrôle les indicateurs suivants sur l'ensemble du code :

- Couverture des lignes des services ≥ 60 % (couverture limitée aux services par `sonar.coverage.exclusions`).
- Bugs : 0 (note de fiabilité A).
- Duplication de code ≤ 3 %.
- Ratio de dette technique ≤ 5 %.
- Aucune fonction ne dépasse une complexité cognitive de 15.
- Vulnérabilités du code : 0.
- Security Hotspots revus : 100 %.

**Niveau 2 – CI Quality Gate**

Le pipeline CI constitue le contrôle qualité global. Il regroupe les résultats de l'ensemble des outils :

- Tests unitaires et tests d'intégration.
- SonarQube Quality Gate.
- Gitleaks : aucun secret détecté.
- npm audit : aucune vulnérabilité haute ou critique.
- Trivy : aucune vulnérabilité haute ou critique corrigeable dans l'image Docker (`--ignore-unfixed`) ; le total sans ce filtre est noté dans la mesure.
- Vérification de l'idempotence du seed.
- Smoke test `/health` réussi après déploiement sur l'environnement de test.

Le pipeline échoue dès qu'une condition obligatoire n'est pas respectée. Le déploiement ne peut être considéré comme réussi que si l'ensemble des contrôles bloquants est validé.

**Reproductibilité des mesures :** toutes les mesures de référence sont réalisées sur le commit identifié par le tag `v0-baseline`, avec des versions d'outils, configurations et périmètres documentés (`docs/mesures/outils.md`). Les mesures finales utilisent les mêmes paramètres afin de garantir une comparaison fiable.

Les seuils issus des constats d'audit sont définis pendant la phase Define à partir des défauts identifiés lors de l'audit initial. Ils ne peuvent pas être modifiés après le début de la phase Measure.

## Sources

- Google Testing Blog, C. Arguelles, M. Ivanković, A. Bender, « Code Coverage Best Practices », 2020 — https://testing.googleblog.com/2020/08/code-coverage-best-practices.html
- SonarSource, règle S3776 « Cognitive Complexity » — https://rules.sonarsource.com/typescript/type/Code%20Smell/RSPEC-3776
- SonarSource, introduction aux quality gates (gate « Sonar way ») — https://docs.sonarsource.com/sonarqube-community-build/quality-standards-administration/managing-quality-gates/introduction-to-quality-gates
- SonarSource, définitions des métriques : note de maintenabilité A = ratio de dette ≤ 5 % — https://docs.sonarsource.com/sonarqube-server/9.8/user-guide/metric-definitions ; note de fiabilité A = 0 bug — https://docs.sonarsource.com/sonarqube-server/8.9/user-guide/metric-definitions
- OWASP Top 10:2021, A06 « Vulnerable and Outdated Components » — https://owasp.org/Top10/2021/A06_2021-Vulnerable_and_Outdated_Components/
- ISO/IEC 25010:2023, Product quality model — https://www.iso.org/standard/78176.html
- ISO/IEC 25019:2023, Quality-in-use model — https://www.iso.org/standard/78177.html
- MeasuringU (J. Sauro), « 10 Benchmarks for User Experience Metrics » (réussite 78 %, SUS 68) — https://measuringu.com/?p=138
- MeasuringU (J. Sauro), « Get Comfortable with Four UX Metrics » (réussite 78 %, SEQ 5,5) — https://measuringu.com/get-comfortable-with-four-ux-metrics/
- Énoncé du projet de fin de module DevOps & Qualité du Logiciel, ISAMM 3INLOG, 2026-2027
