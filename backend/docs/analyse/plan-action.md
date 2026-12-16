# Plan d'action (feuille de route d'Improve)

Chaque ligne relie un défaut mesuré en v0 à sa cause racine (Ishikawa) et à une action. La cible reprend le seuil du contrat de qualité. Chacun ajoute ses lignes dans la section de sa caractéristique.

| Défaut | Métrique témoin (v0) | Cause racine | Action | Chantier d'Improve | Cible | Responsable |
| ------ | -------------------- | ------------ | ------ | ------------------ | ----- | ----------- |

## Maintenabilité (Maali)

| Défaut                                        | Métrique témoin (v0)                                                           | Cause racine                                                | Action                                                                                                                    | Chantier d'Improve                  | Cible                                                             | Responsable                    |
| --------------------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | ----------------------------------------------------------------- | ------------------------------ |
| Aucun filet de sécurité sur la logique métier | 0 test, 0 % de couverture (SonarQube)                                          | Aucun garde-fou automatique face au délai                   | Écrire au moins 5 tests unitaires sur les services des points chauds (dont `meeting.service.ts`), avant tout refactoring  | 4.2 Tests automatisés               | ≥ 60 % de couverture des services, ≥ 5 unitaires                  | Maali                          |
| Fonctions trop complexes                      | 3 fonctions > 15 : `scheduleMeeting` 26, `updateSprint` 22, `updateProject` 17 | Ajouts successifs sans revue de fond ni test                | Découper chaque fonction en étapes plus petites (validations, contrôle des dates, accès base), tests verts avant et après | Refactoring guidé par les métriques | 0 fonction > 15                                                   | Maali (partageable avec Jihen) |
| Code dupliqué                                 | 16,9 % (100 blocs, 18 fichiers), dont 77 % dans Swagger                        | Copier-coller sous échéance ; Swagger sans schémas partagés | Factoriser le code commun des services ; Swagger : schémas partagés ou laissé en l'état, décision en réunion              | Refactoring guidé par les métriques | ≤ 3 % (sinon justifier, voir « Laissé en l'état »)                | Maali                          |
| Aucun contrôle automatique de la qualité      | Seul tsc ; aucune CI ; aucun seuil appliqué                                    | Aucun garde-fou automatique face au délai                   | Pipeline GitHub Actions (build, tests, analyse) et Quality Gate SonarQube bloquant aux seuils du contrat                  | 4.3 Intégration continue            | Pipeline vert sur le code conforme, rouge si un seuil est franchi | Maali                          |

## Fiabilité (Jihen)

| Défaut | Métrique témoin (v0) | Cause racine | Action | Chantier d'Improve | Cible | Responsable |
| ------ | -------------------- | ------------ | ------ | ------------------ | ----- | ----------- |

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
