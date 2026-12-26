# Outils utilisés – Phase Measure

| Outil               | Utilisation                | Version                                                                                                   | Membre |
| ------------------- | -------------------------- | --------------------------------------------------------------------------------------------------------- | ------ |
| SonarQube Community | Maintenabilité et sécurité | Community Build 26.11.0.134175 ; SonarScanner CLI 8.5.0.16571 ; profil TypeScript Sonar way comprehensive | M      |
| Lizard              | Complexité du code         | 1.26.1                                                                                                    | M      |
| Gitleaks            | Détection de secrets       | 8.24.2 (image ghcr.io/gitleaks/gitleaks:v8.24.2)                                                          | I      |
| npm audit           | Audit des dépendances      | npm 10.1.0                                                                                                | I      |
| Trivy               | Analyse des vulnérabilités | 0.70.0 (image aquasec/trivy:0.70.0)                                                                       | I      |
| Docker              | Exécution des outils       | 29.6.2                                                                                                    | M      |
| grep                | Recherche de localhost     | GNU grep 3.11                                                                                             | F      |
| Google Sheets, Python | Export CSV et calcul des métriques | Google Sheets (version non précisée) ; Python 3.12.3                                                 | F      |
| Lighthouse          | Accessibilité et qualité web (`/api-docs`) | Lighthouse CLI 12.8.2 (Chromium headless)                                                       | F      |
| metriques-objet.js | LCOM4, DIT, NOC et WMC des classes (v0 et v1) | Script du dépôt (`infra/measure/`), compilateur TypeScript 5.9.3 | M |
