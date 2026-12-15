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

## Sécurité (Ikram)

| Défaut                            | Métrique témoin (v0)                         | Cause racine                               | Action                                                                                                                | Chantier d'Improve | Cible                        | Responsable |
| --------------------------------- | -------------------------------------------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- | ------------------ | ---------------------------- | ----------- |
| Dépendances vulnérables           | 11 paquets, 27 CVE hautes et critiques       | Aucun contrôle automatique des dépendances | Mettre à jour mongoose, multer et zod en premier, puis les indirectes ; npm audit et Trivy bloquants dans le pipeline | 4.7                | 0 haute ou critique          | Ikram       |
| Détection de secrets inutilisable | 54 faux positifs sur l'historique            | Outil non configuré                        | Gitleaks dans le pipeline avec un `.gitleaks.toml` qui exclut `docs/mesures/`                                         | 4.7                | 0 secret, 0 faux positif     | Ikram       |
| Image Docker non contrôlée        | Non mesurable (aucune image)                 | Aucune conteneurisation                    | Scan Trivy de l'image après chaque build                                                                              | 4.7                | 0 haute ou critique          | Ikram       |
| Informations sensibles exposées   | 1 vulnérabilité S5689 ; `password123` en dur | Pas de revue de code                       | Désactiver `X-Powered-By` ; mot de passe du seed en variable d'environnement                                          | 4.7                | 0 vulnérabilité SonarQube    | Ikram       |
| Code fusionné sans relecture      | 4 corrections directes sur `main`            | Aucune règle de relecture                  | `main` et `develop` protégées, PR relue, pipeline vert obligatoire                                                    | 4.1                | 0 push direct                | Ikram       |
| Environnements non reproductibles | Installation et mesures manuelles            | Aucune infrastructure décrite en code      | Compose paramétré par environnement ; service d'analyse appelé par le pipeline                                        | 4.6                | Reconstruction sans question | Ikram       |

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
