
# Tableau de bord avant / après

**Référence :** v0 = tag `v0-baseline` (commit `3e8fb94`) ; v1 = tag `v1-final`.

| Caractéristique | Métrique | v0 | v1 | Cible | Résultat | Explication | Responsable |
|---|---|---|---|---|---|---|---|
| Maintenabilité | Lignes dupliquées | 16,9 % | 2,7 % | ≤ 3 % | Atteint | Factorisation de Swagger, des services et des contrôleurs. | Maali |
| Maintenabilité | Ratio de dette technique | 0,2 % | 0,2 % | ≤ 5 % | Atteint | Dette réduite de 620 à 569 min. Le ratio reste stable car le code est également plus court. | Maali |
| Maintenabilité | Fonctions de complexité cognitive > 15 | 3 | 0 | 0 | Atteint | Trois fonctions ont été découpées et protégées par des tests écrits au préalable. | Maali |
| Maintenabilité | Cohésion des classes (LCOM4 moyen) | 3,9 | 3,9 | Indicatif | Stable | 16 classes sur 20 ont une valeur LCOM4 ≥ 2. Le découpage en classes n'a pas été modifié pendant Improve. | Maali |
| Maintenabilité | Couverture de lignes des services | 0 % | 62 % | ≥ 60 % | Atteint | Marge faible : `htmlReport.service.ts` reste presque sans test. | Maali |
| Maintenabilité | Tests unitaires / d'intégration | 0 / 0 | 162 / 4 | ≥ 5 / ≥ 2 | Atteint | Les tests sont exécutés à chaque Pull Request. | Maali |
| Fiabilité | Bugs SonarQube | 1 (Major, S9383) | 0 | 0 | Atteint | Le bug dans `seed.ts` a disparu avec l'implémentation d'un seed idempotent. | Jihen |
| Fiabilité | Seed rejouable deux fois | Non (E11000) | Oui | Oui | Atteint | `npm run seed:check` : deux exécutions réussies, code 0, 3 utilisateurs et 1 projet. | Jihen |
| Fiabilité | Smoke test `/health` | Échec (401) | HTTP 200 sur les 3 déploiements staging réussis | 100 % | Atteint | Le test d'intégration `/health` vérifie la disponibilité de l'API. Un échec provoqué a également été détecté. | Jihen |
| Sécurité | Secrets au commit de référence | 0 | 0 | 0 | Atteint | Aucun secret détecté. Le job Gitleaks est bloquant dans le pipeline. | Ikram |
| Sécurité | Secrets sur l'historique complet | 54 faux positifs | 0 | 0 | Atteint | Les faux positifs ont été exclus à l'aide du fichier `.gitleaks.toml`. | Ikram |
| Sécurité | Dépendances HIGH et CRITICAL (`npm audit`) | 11 | 0 | 0 | Atteint | Dépendances mises à jour et contrôle `npm audit` rendu bloquant. | Ikram |
| Sécurité | Vulnérabilités du dépôt (`Trivy fs`) | 27 | 0 | 0 | Atteint | Mise à jour des dépendances vulnérables. | Ikram |
| Sécurité | Vulnérabilités de l'image Docker (`Trivy`) | Non mesurable | 0 | 0 | Atteint | npm a été retiré de l'image et le scan est bloquant pour les vulnérabilités corrigeables. | Ikram |
| Sécurité | Vulnérabilités du code (SonarQube) | 1 | 0 | Indicateur | Améliorée | Désactivation de l'en-tête `X-Powered-By`. | Ikram |
| Sécurité | Erreurs de configuration HIGH (`Trivy fs`) | 0 | 1* | Indicateur | À surveiller | Le service d'analyse s'exécutait en root. Le problème a été corrigé après le tag `v1-final`. | Ikram |
| Flexibilité | Occurrences de `localhost` dans `backend/src/` | 7 | 0 | 0 | Atteint | Les 7 occurrences (CORS, URL du rapport, Swagger, logs serveur) ont été supprimées et externalisées via des variables d'environnement. | Fourat |
| Flexibilité | Démarrage Docker Compose sur poste vierge | Impossible | Réussi après préparation du `.env` | 1 commande | Atteint avec prérequis | Test sur un clone neuf de `v1-final` : création du `.env` depuis `.env.example`, renseignement de `JWT_SECRET` et `MONGO_ROOT_PASSWORD`, puis démarrage de l'API et MongoDB. `/health` retourne HTTP 200. | Fourat |
| Flexibilité | Taille de l'image Docker | Non mesurable | 386 MB | Indicatif | Mesurable | Taille non compressée de l'image locale construite depuis `v1-final`. Non comparable aux 89,3 Mo de l'image runtime de référence Improve : les méthodes et contextes diffèrent. Aucune réduction chiffrée avant/après n'est revendiquée. | Fourat |
| Qualité à l'utilisation | Réussite complète du scénario | 40 % | 40 % (2/5, valeur v0 reconduite) | ≥ 80 % | Non atteint | Aucune nouvelle collecte : l'interface et les scénarios S1–S5 n'ont pas changé. Les résultats initiaux sont donc reconduits sans simulation. | Fourat |
| Qualité à l'utilisation | SUS moyen | 75 | 75 (valeur v0 reconduite) | ≥ 68 | Atteint en v0 | Score reconduit en raison de l'absence de changement d'interface. Calcul initial effectué sur 5 réponses complètes. | Fourat |
| Qualité à l'utilisation | SEQ moyen | 5,8 | 5,8 (valeur v0 reconduite) | ≥ 5,5 | Atteint en v0 | Score reconduit en raison de l'absence de changement d'interface. Moyenne des 5 notes : 6, 7, 6, 5 et 5. | Fourat |
| Processus (DORA) | Fréquence de déploiement | 0 | 3 déploiements réussis en ~5 jours (0,6/jour) | ≥ 1/semaine | Atteint | Déploiements réels sur Azure staging via `Publish Docker image` puis `Deploy staging`, avec smoke test `/health` HTTP 200. 4 images publiées et 6 tentatives de déploiement. | Jihen / Fourat |
| Processus (DORA) | Délai de mise en production | 27,5 h (estimation) | 4,3 h (médiane sur 44 PR) | ≤ 27,5 h | Atteint | Même méthode de calcul que v0 : premier commit de branche jusqu'à la fusion. Les PR sont plus petites et les contrôles automatisés. | Jihen / Fourat |
| Processus (DORA) | Taux de livraisons problématiques | 11 % (estimation) | 13,6 % (6 PR correctives sur 44) | ≤ 11 % | Non atteint | Les correctifs volontaires d'Improve (sécurité, seed et configuration staging) sont comptabilisés. Des contrôles en amont auraient permis de limiter les PR correctives. | Jihen / Fourat |
| Processus (DORA) | Temps de rétablissement (MTTR) | ~6 jours (estimation) | ~9 min (médiane de 3 rétablissements) | ≤ 6 jours | Atteint | Mesure entre un déploiement staging échoué et le premier déploiement réussi. Les problèmes de `GHCR_TOKEN` et de publication d'image ont été corrigés le même jour. | Jihen / Fourat |
| Processus | Corrections poussées directement sur `main` | 4 | N (à vérifier) | 0 | À confirmer | Les branches sont protégées et les modifications passent par des Pull Requests. Le nombre exact de pushes directs en v1 reste à vérifier. | Ikram |
| Flexibilité (IaC) | Reconstruction des environnements | Manuelle | Partiellement automatisée | Sans intervention manuelle | Partiellement atteint | Docker Compose et le service d'analyse automatisent une partie de la reconstruction. La configuration de la VM staging et de SonarQube reste manuelle. | Ikram |

\* L'erreur de configuration HIGH liée à l'exécution du service d'analyse en root a été corrigée après le tag `v1-final`.
