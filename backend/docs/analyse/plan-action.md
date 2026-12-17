# Plan d'action (feuille de route d'Improve)

Chaque ligne relie un défaut mesuré en v0 à sa cause racine (Ishikawa) et à une action. La cible reprend le seuil du contrat de qualité. Chacun ajoute ses lignes dans la section de sa caractéristique.

| Défaut | Métrique témoin (v0) | Cause racine | Action | Chantier d'Improve | Cible | Responsable |
| ------ | -------------------- | ------------ | ------ | ------------------ | ----- | ----------- |

## Maintenabilité (Maali)

| Défaut | Métrique témoin (v0) | Cause racine | Action | Chantier d'Improve | Cible | Responsable |
| ------ | -------------------- | ------------ | ------ | ------------------ | ----- | ----------- |

## Fiabilité (Jihen)

| Défaut | Métrique témoin (v0) | Cause racine | Action | Chantier d'Improve | Cible | Responsable |
| ------ | -------------------- | ------------ | ------ | ------------------ | ----- | ----------- |
| Seed non rejouable et gestion incorrecte des erreurs | 2e exécution : erreur E11000, code de sortie 0 ; 1 bug SonarQube Major (S9383, ligne 136) | Création systématique des données sans vérification préalable ; erreurs interceptées sans propagation et promesse de seedDatabase() non suivie | Seed idempotent (création seulement si absent), gestion correcte des erreurs et code de sortie non nul en cas d'échec ; vérification de deux exécutions dans la CI | 4.2 |2 exécutions sans erreur ni doublon ; 0 bug SonarQube | Jihen |
| `/health` absent | Smoke test : endpoint absent, réponse 401 | Aucun point de contrôle d'état ; authentification sur toutes les routes | Route `/health` sans authentification qui vérifie la connexion MongoDB, appelée après chaque déploiement sur staging | 4.5 | 100 % de smoke tests réussis | Jihen (route), Fourat (appel dans le pipeline) |
| Aucun test d'intégration | 0 test d'intégration, 0 % de couverture | Aucun framework de test, aucune CI | Tests Jest qui appellent l'API sur une base de test : au moins `/health` et un parcours métier | 4.2 | Au moins 2 tests d'intégration | Jihen |

## Sécurité (Ikram)

| Défaut | Métrique témoin (v0) | Cause racine | Action | Chantier d'Improve | Cible | Responsable |
| ------ | -------------------- | ------------ | ------ | ------------------ | ----- | ----------- |

## Flexibilité et qualité à l'utilisation (Fourat)

| Défaut | Métrique témoin (v0) | Cause racine | Action | Chantier d'Improve | Cible | Responsable |
| ------ | -------------------- | ------------ | ------ | ------------------ | ----- | ----------- |

## Couverture des 7 chantiers d'Improve (vérifiée par Ikram)

| Chantier                          | Ligne(s) du plan qui le portent |
| --------------------------------- | ------------------------------- |
| 4.1 Workflow Git et collaboration |                                 |
| 4.2 Tests automatisés             |                                 |
| 4.3 Intégration continue          |                                 |
| 4.4 Conteneurisation              |                                 |
| 4.5 Déploiement continu           |                                 |
| 4.6 Infrastructure as Code        |                                 |
| 4.7 DevSecOps                     |                                 |

## Laissé en l'état

| Défaut | Pourquoi on ne le corrige pas |
| ------ | ----------------------------- |
