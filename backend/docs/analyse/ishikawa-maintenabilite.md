# Ishikawa : code dupliqué et complexe (Maali)

**Effet :** duplication de 16,9 % (seuil ≤ 3 %) et 3 fonctions de complexité cognitive > 15 (seuil 0) à v0 (SonarQube, tag `v0-baseline`).

![Ishikawa maintenabilité](ishikawa-maintenabilite.png)

| Branche      | Cause                                                       | Preuve                                                                                                  |
| ------------ | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Méthode      | Copier-coller entre modules pour tenir le délai             | `dashboard.service.ts` : 124 lignes dupliquées, `task.service.ts` : 77 (SonarQube) ; témoignage de l'équipe |
| Méthode      | Fonctions qui grandissent par ajouts successifs             | `scheduleMeeting` 26, `updateSprint` 22, `updateProject` 17 (complexité cognitive) ; témoignage de l'équipe |
| Méthode      | Revue limitée : on approuve s'il n'y a pas de conflit        | Aucune règle de relecture dans le projet d'origine (audit Git, 112 commits) ; témoignage de l'équipe       |
| Matière      | Documentation Swagger répétée module par module              | 1 243 lignes dupliquées dans les 11 fichiers Swagger, soit environ 77 % du total                        |
| Mesure       | Aucun seuil de duplication ni de complexité avant Define     | Contrat de qualité créé en phase Define ; premier scan en Measure                                       |
| Moyens       | Aucun test : refactorer est risqué                           | 0 test, 0 % de couverture                                                                               |
| Moyens       | Aucune CI ni analyse statique                                | Seul `tsc` vérifiait le code (audit DevOps)                                                             |
| Main-d'œuvre | Développeurs successifs sur la même fonction, sans règle commune | Témoignage de l'équipe : chacun poursuit la partie laissée par le précédent                         |
| Milieu       | Échéance du projet : livrer d'abord                          | Témoignage de l'équipe (deadline du projet 2ING)                                                        |

**Cause racine : aucun garde-fou automatique (tests, analyse, revue de fond) face à la pression du délai.** Sans test, personne n'ose refactorer ; sans outil ni revue de fond, la duplication et la complexité ne sont vues par personne et s'accumulent à chaque ajout.

**Réponse DevOps :** chantier 4.1 (relecture sur le fond avant fusion), 4.2 (tests unitaires sur les points chauds avant tout refactoring) et 4.3 (CI avec Quality Gate SonarQube bloquant, aux seuils du contrat).
