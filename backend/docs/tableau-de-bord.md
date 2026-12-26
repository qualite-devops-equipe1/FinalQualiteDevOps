
# Tableau de bord avant / après

**Référence :** v0 = tag `v0-baseline` (commit `3e8fb94`) ; v1 = tag `v1-final`.

| Caractéristique | Métrique | v0 | v1 | Cible | Atteinte | Responsable |
|---|---|---|---|---|---|---|
| Maintenabilité | Lignes dupliquées | 16,9 % | 2,7 % | ≤ 3 % | Oui | Maali |
| Maintenabilité | Ratio de dette technique | 0,2 % | 0,2 % | ≤ 5 % | Oui | Maali |
| Maintenabilité | Fonctions de complexité cognitive > 15 | 3 | 0 | 0 | Oui | Maali |
| Maintenabilité | LCOM4 moyen | 3,9 | 3,9 | Indicatif | Stable | Maali |
| Maintenabilité | Couverture de lignes des services | 0 % | 62 % | ≥ 60 % | Oui | Maali |
| Maintenabilité | Tests unitaires / intégration | 0 / 0 | 162 / 4 | ≥ 5 / ≥ 2 | Oui | Maali |
| Fiabilité | Bugs SonarQube | 1 (Major, S9383) | 0 | 0 | Oui | Jihen |
| Fiabilité | Seed rejouable deux fois | Non (E11000) | Oui | Oui | Oui | Jihen |
| Fiabilité | Smoke test `/health` | Échec (401) | HTTP 200 sur les 3 déploiements réussis | 100 % | Oui | Jihen |
| Sécurité | Secrets au commit de référence | 0 | 0 | 0 | Oui | Ikram |
| Sécurité | Secrets sur l'historique complet | 54 faux positifs | 0 | 0 | Oui | Ikram |
| Sécurité | Dépendances HIGH et CRITICAL (`npm audit`) | 11 | 0 | 0 | Oui | Ikram |
| Sécurité | Vulnérabilités du dépôt (`Trivy fs`) | 27 | 0 | 0 | Oui | Ikram |
| Sécurité | Vulnérabilités de l'image (`Trivy`) | Non mesurable | 0 | 0 | Oui | Ikram |
| Sécurité | Vulnérabilités du code (SonarQube) | 1 | 0 | Indicateur | Améliorée | Ikram |
| Sécurité | Erreurs de configuration HIGH (Trivy fs) | 0 | 1* | Indicateur | À surveiller | Ikram |
| Flexibilité | `localhost` dans `backend/src/` | 7 | 0 | 0 | Oui | Fourat |
| Flexibilité | Démarrage Docker Compose sur poste vierge | Impossible | Réussi avec `.env` préparé | 1 commande | Oui, avec prérequis | Fourat |
| Flexibilité | Taille de l'image Docker | Non mesurable | 386 MB | Indicatif | Mesurable | Fourat |
| Qualité à l'utilisation | Réussite complète du scénario | 40 % | 40 % (valeur v0 reconduite) | ≥ 80 % | Non | Fourat |
| Qualité à l'utilisation | SUS moyen | 75 | 75 (valeur v0 reconduite) | ≥ 68 | Oui (v0) | Fourat |
| Qualité à l'utilisation | SEQ moyen | 5,8 | 5,8 (valeur v0 reconduite) | ≥ 5,5 | Oui (v0) | Fourat |
| Processus (DORA) | Fréquence de déploiement | 0 | 3 déploiements réussis en ~5 jours | ≥ 1/semaine | Oui | Jihen / Fourat |
| Processus (DORA) | Délai de mise en production | 27,5 h (estimation) | 4,3 h (médiane sur 44 PR) | ≤ 27,5 h | Oui | Jihen / Fourat |
| Processus (DORA) | Taux de livraisons problématiques | 11 % (estimation) | 13,6 % (6 PR correctives sur 44) | ≤ 11 % | Non | Jihen / Fourat |
| Processus (DORA) | Temps de rétablissement | ~6 jours (estimation) | ~9 min (médiane de 3 rétablissements) | ≤ 6 jours | Oui | Jihen / Fourat |
| Processus | Corrections poussées directement sur `main` | 4 | N (à vérifier) | 0 | À confirmer | Ikram |
| Flexibilité (IaC) | Reconstruction des environnements | Manuelle | Partiellement automatisée | Sans intervention manuelle | Partiellement | Ikram |

\* L'erreur de configuration HIGH liée à l'exécution du service d'analyse en root a été corrigée après le tag `v1-final`.
