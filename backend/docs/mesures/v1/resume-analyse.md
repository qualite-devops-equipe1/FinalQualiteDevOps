# Résumé de l'analyse v1

Généré par `docker compose run --rm analyse` le 2026-12-25T21:54:56.896Z.

Versions : Gitleaks 8.24.2 · Version: 0.70.0 · Lizard 1.26.1 · npm 10.9.9

| Métrique | Outil | Valeur | Seuil du contrat |
|---|---|---|---|
| Secrets sur tout l'historique | Gitleaks | 0 | 0 |
| Vulnérabilités hautes et critiques des dépendances | npm audit | 0 (0 hautes, 0 critiques ; 18 au total) | 0 |
| Vulnérabilités HIGH et CRITICAL du dépôt | Trivy fs | 0 | 0 |
| Secrets HIGH et CRITICAL du dépôt | Trivy fs | 0 | 0 |
| Lignes contenant localhost dans src/ | grep | 0 | 0 |
| Lignes dupliquées | SonarQube | non exporté (SONAR_TOKEN absent) | ≤ 3 % |
| Ratio de dette technique | SonarQube | non exporté (SONAR_TOKEN absent) | ≤ 5 % |
| Bugs | SonarQube | non exporté (SONAR_TOKEN absent) | 0 |
| Couverture de lignes | SonarQube | non exporté (SONAR_TOKEN absent) | ≥ 60 % (services) |

Rapports détaillés : sous-dossiers de ce dossier. La complexité cognitive (S3776) se lit dans SonarQube.
