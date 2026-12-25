# Tableau de bord avant / après

Référence : v0 = tag `v0-baseline` (commit `3e8fb94`) ; v1 = tag `v1-final`. Mêmes outils, mêmes versions et mêmes paramètres aux deux dates. Une cible non atteinte est expliquée : pourquoi, et ce qu'il aurait fallu.

| Caractéristique         | Métrique                                    | v0                           | v1  | Cible      | Atteinte | Explication | Responsable |
| ----------------------- | ------------------------------------------- | ---------------------------- | --- | ---------- | -------- | ----------- | ----------- |
| Maintenabilité          | Lignes dupliquées                           | 16,9 %                       | 2,7 % | ≤ 3 %      | Oui | Swagger, services et contrôleurs factorisés | Maali       |
| Maintenabilité          | Ratio de dette technique                    | 0,2 %                        | 0,2 % | ≤ 5 %      | Oui | Dette de 620 à 569 min ; ratio stable car le code est aussi plus court | Maali       |
| Maintenabilité          | Fonctions de complexité cognitive > 15      | 3                            | 0 | 0          | Oui | Trois fonctions découpées, protégées par des tests écrits avant | Maali       |
| Maintenabilité          | Couverture de lignes des services           | 0 %                          | 62,0 % | ≥ 60 %     | Oui | Marge faible : `htmlReport.service.ts` reste presque sans test | Maali       |
| Maintenabilité          | Tests unitaires / d'intégration             | 0 / 0                        | 162 / 4 | ≥ 5 / ≥ 2  | Oui | Lancés à chaque PR | Maali       |
| Fiabilité               | Bugs SonarQube                              | 1                            |     | 0          |          |             | Jihen       |
| Fiabilité               | Seed rejouable deux fois                    | Non (E11000)                 |     | Oui        |          |             | Jihen       |
| Fiabilité               | Smoke test `/health`                        | endpoint absent              |     | 100 %      |          |             | Jihen       |
| Sécurité                | Secrets au commit de référence              | 0                            |     | 0          |          |             | Ikram       |
| Sécurité                | Secrets sur l'historique complet            | 54 faux positifs             |     | 0          |          |             | Ikram       |
| Sécurité                | Dépendances hautes et critiques (npm audit) | 11                           |     | 0          |          |             | Ikram       |
| Sécurité                | Vulnérabilités du dépôt (Trivy fs)          | 27                           |     | 0          |          |             | Ikram       |
| Sécurité                | Vulnérabilités de l'image (Trivy)           | non mesurable                |     | 0          |          |             | Ikram       |
| Sécurité                | Vulnérabilités du code (SonarQube)          | 1                            |     | indicateur |          |             | Ikram       |
| Flexibilité             | `localhost` dans `backend/src/`             | 7                            | 0 | 0          | Oui | 7 occurrences v0 supprimées (CORS, URL rapport, Swagger, logs serveur) et externalisées via variables d'environnement ; re-mesure grep (même protocole) sur `v1-final` = 0 occurrence dans `src/` | Fourat      |
| Flexibilité             | `docker compose up` sur poste vierge        | impossible                   | Réussi (1 commande, `docker compose up --build`) | 1 commande | Oui | Compose applicatif + Dockerfile multi-stage + `.env.example` ; test poste vierge refait sur clone neuf du tag `v1-final` (projet Compose distinct, `build --no-cache`) : API+Mongo démarrés, `/health` HTTP 200 `{"status":"ok","database":"connected"}` (54 s build+up, 6 s up seul) | Fourat      |
| Qualité à l'utilisation | Réussite complète du scénario               | 40 %                         | À COMPLÉTER | ≥ 80 %     | À COMPLÉTER | Collecte questionnaire v1 à réaliser par Fourat sur staging (protocole identique v0, ≥ 5 réponses) ; aucune réponse inventée | Fourat      |
| Qualité à l'utilisation | SUS moyen                                   | 75                           | À COMPLÉTER | ≥ 68       | À COMPLÉTER | Calcul SUS identique à v0 après collecte (items impairs = réponse−1, pairs = 5−réponse, somme×2,5) ; en attente des réponses | Fourat      |
| Qualité à l'utilisation | SEQ moyen                                   | 5,8                          | À COMPLÉTER | ≥ 5,5      | À COMPLÉTER | Calcul SEQ identique à v0 (moyenne notes 1–7) après collecte ; en attente des réponses | Fourat      |
| Processus (DORA)        | Fréquence de déploiement                    | 0                            |     | à mesurer  |          |             | Jihen       |
| Processus (DORA)        | Délai de mise en production                 | 27,5 h (estimation)          |     | à mesurer  |          |             | Jihen       |
| Processus (DORA)        | Taux de livraisons problématiques           | 11 % (estimation)            |     | à mesurer  |          |             | Jihen       |
| Processus (DORA)        | Temps de rétablissement                     | environ 6 jours (estimation) |     | à mesurer  |          |             | Jihen       |
