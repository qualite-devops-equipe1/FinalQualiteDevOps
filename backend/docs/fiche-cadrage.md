# Fiche de cadrage — API Gestion PFE

| Rubrique                                         | Contenu                                                                                                                        |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| **Application**                                  | API Gestion PFE : suivi des projets de fin d'études (projets, sprints, user stories, tâches, réunions, rapports, validations). |
| **Origine**                                      | Projet de 2ING réalisé par l'équipe (`2ING-PROJECT/backend`, 112 commits, novembre 2025 – mars 2026).                          |
| **Auteurs initiaux**                             | Equipe8 de 2ING                                                                                                                |
| **Stack**                                        | Node.js, TypeScript, Express 5, MongoDB (Mongoose 8), Zod, JWT, Swagger ; build avec npm.                                      |
| **Taille**                                       | 78 fichiers TypeScript, 20 classes, environ 8 500 lignes de code.                                                              |
| **Périmètre de l'itération**                     | Backend (`backend/`) ; frontend conservé dans le dépôt, hors mesures.                                                          |
| **Gestion de versions**                          | Git ; dépôt neuf avec un commit d'import tagué `v0-baseline`, sans convention ni protection à l'origine.                       |
| **Tests**                                        | Aucun test, aucun framework de test.                                                                                           |
| **Conteneurisation**                             | Aucune : ni Dockerfile, ni Compose.                                                                                            |
| **CI/CD**                                        | Aucun pipeline ; build et mise en ligne manuels.                                                                               |
| **Documentation**                                | README et CONTRIBUTING d'origine ; Swagger corrigé avant `v0-baseline` pour le questionnaire.                                  |
| **Maintenabilité**                               | Code non testé à faire évoluer sans risque.                                                                                    |
| **Fiabilité**                                    | Aucun test ni supervision, seed non rejouable.                                                                                 |
| **Sécurité**                                     | Comptes, JWT et fichiers sans contrôle de sécurité.                                                                            |
| **Flexibilité**                                  | Installation manuelle, URLs codées en dur.                                                                                     |
| **Qualité à l'utilisation (ISO/IEC 25019:2023)** | Efficacité (taux de réussite du scénario) et satisfaction (SUS, SEQ).                                                          |
| **Équipe**                                       | Ikram (cheffe de projet), Maali, Jihen, Fourat.                                                                                |
| **Dépôt**                                        | `qualite-devops-equipe1/FinalQualiteDevOps`                                                                                    |

## Référentiel qualité

Les caractéristiques étudiées sont celles de l'ISO/IEC 25010:2023 :

- Maintenabilité
- Fiabilité
- Sécurité
- Flexibilité

La qualité à l'utilisation est étudiée selon l'ISO/IEC 25019:2023, à travers l'efficacité et la satisfaction.
