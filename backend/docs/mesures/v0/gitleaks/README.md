# Rapports Gitleaks v0

- `gitleaks-v0-baseline.json` : commit du tag `v0-baseline` uniquement. `[]` = aucun secret (valeur v0 du contrat : 0).
- `gitleaks-v0.json` : historique complet (10 commits). 54 faux positifs : identifiants de problèmes dans `sonarqube/sonar-issues.json`. Détails dans `../securite.md`.
