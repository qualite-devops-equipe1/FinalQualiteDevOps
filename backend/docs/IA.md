# Déclaration d'usage de l'IA

Chaque membre ajoute une ligne par usage, dans la phase concernée : ce qui a été demandé, ce qui a été gardé, modifié ou rejeté, et pourquoi.

Outil utilisé par l'équipe : Claude (Anthropic).

## Define

| Membre | Usage                                                       | Gardé / modifié / rejeté, et pourquoi                                                                       |
| ------ | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Ikram  | Modèle de pull request (`.github/pull_request_template.md`) | Gardé ; cases adaptées à notre Definition of Done                                                           |
| Fourat | Préparation du questionnaire                                | Modifié ; questionnaire destiné aux développeurs interrogés sur l'API plutôt qu'aux utilisateurs ordinaires |

## Measure

| Membre | Usage                                                                                           | Gardé / modifié / rejeté, et pourquoi                                                                                                                               |
| ------ | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Maali  | Guide pas à pas pour SonarQube et Lizard                                                        | Gardé ; commandes exécutées par moi                                                                                                                                 |
| Maali  | compose.yaml et son README                                                                      | Gardé après test sur un serveur neuf (15 mesures identiques)                                                                                                        |
| Maali  | Brouillon de ma partie du chapitre Measure                                                      | Gardé ; chiffres issus de mes exécutions                                                                                                                            |
| Fourat | Aide sur les formules Excel pour l'analyse du questionnaire                                     | Gardé ; les formules générées par l'IA sont correctes                                                                                                               |
| Ikram  | Aide à l'écriture des fichiers du service d'analyse (Dockerfile.analyse, analyse.sh, resume.js) | Intégré, vérifié et testé par moi sur un clone vierge le 06/12/2026 : résultats identiques aux mesures manuelles. Limite relevée au test : version de npm non figée |
| Jihen | Script dora-delai.js et méthode d'estimation DORA | Gardé après vérification : relancé sur l'historique d'origine (18 PR, 27,5 h) et dates des PR #7, #8, #12 et #16 relues dans fusions-main.txt |

## Analyze

| Membre | Usage                                                   | Gardé / modifié / rejeté, et pourquoi                             |
| ------ | ------------------------------------------------------- | ----------------------------------------------------------------- |
| Ikram  | Guide de la phase Analyze et squelette du plan d'action | Gardé après relecture ; répartition à valider en réunion d'équipe |
| Maali  | Aide au calcul et à la lecture du Pareto SonarQube | Gardé ; calcul vérifié à partir de sonar-issues.json (60 problèmes), chiffres conformes au guide |
| Maali  | Proposition de causes pour l'Ishikawa maintenabilité | Modifié ; causes confirmées ou complétées par mes réponses sur le projet d'origine (délai, revue sans fond, ajouts successifs) |
| Maali  | Rédaction de mes 4 lignes du plan d'action | Gardé après relecture ; cibles reprises du contrat de qualité |
| Fourat | Vérification des preuves et rédaction | Modifié après comparaison avec les mesures v0 et les analyses ajoutées sur `develop` ; les thèmes libres sont reliés à des causes de processus présentées comme hypothèses |
| Jihen | Aide à l'écriture du script points-chauds.js (modifications Git croisées avec SonarQube) et à la rédaction de points-chauds.md | Modifié et validé par moi : j'ai relancé le script sur l'historique d'origine et regénéré les CSV (78 fichiers modifiés, 19 avec des problèmes SonarQube) ; j'ai recontrôlé à la main un chiffre (report.controller.ts : 9 commits) |
| Jihen | Proposition de causes pour l'Ishikawa fiabilité | Modifié : causes retirées ou reformulées ; preuves relues dans fiabilite.md, dora.md et sonar-issues.json |
| Jihen | Rédaction de mes 4 lignes du plan d'action | Gardé après relecture : colonnes et chantiers alignés sur le squelette d'Ikram, cibles reprises du contrat de qualité |

## Improve

| Membre | Usage | Gardé / modifié / rejeté, et pourquoi |
| ------ | ----- | ------------------------------------- |
| Fourat | Proposition du Dockerfile multi-stage, de Compose, des workflows GHCR/staging, de l'externalisation des URLs et des exemples Swagger | Conservés puis adaptés au build TypeScript, aux dépendances natives de `bcrypt`, au stockage `uploads`, à l'exécution non-root et aux secrets de déploiement ; build Docker et configuration Compose vérifiés |
| Jihen | Proposition de tests d'intégration Supertest (/health, route protégée, parcours inscription → connexion → création de projet) et d'un contrôle du seed dans le pipeline | Modifié et validé par moi : j'ai lancé les tests, constaté l'échec du pipeline sur la compatibilité Mongoose 9 / Jest, puis corrigé le test avec `runtimeAdapters: { os }` |
| Maali | Squelette du workflow CI (jobs Build et Tests, artefact de couverture) | Gardé après deux corrections : l'IA avait écrit un `run` YAML invalide puis oublié `actions/checkout` dans le job Tests ; GitHub Actions les a refusés, j'ai corrigé (voir le tableau des erreurs) |
| Maali | Liste des cas à tester et rédaction des tests unitaires de `meeting.service`, `task.service`, des contrôleurs sprint et projet, des cinq services restants et de `dashboard.service` | Gardé ; chaque cas relu, tests exécutés par moi, couverture lue dans Jest (28,8 % puis 67,5 % pour les services) |
| Maali | Découpage de `scheduleMeeting`, `updateSprint` et `updateProject`, précédé de tests de caractérisation | Gardé ; tests verts avant et après le refactoring ; Lizard : `updateSprint` 26 → 9, `updateProject` 16 → 5 |
| Maali | Factorisation des requêtes d'autorisation par projet (`projectAccess.ts`) et des requêtes d'agrégation du tableau de bord | Gardé ; tests de caractérisation et snapshots écrits sur l'ancien code avant de factoriser ; la relecture d'Ikram a montré que les snapshots ne distinguaient pas un `ObjectId` d'une chaîne, j'ai ajouté des assertions explicites |
| Maali | Factorisation des descriptions Swagger (fonctions communes, script de transformation du code) et de la vérification du propriétaire dans deux contrôleurs | Gardé ; documentation Swagger générée comparée avant et après, protégée par un test d'empreinte ; tests de caractérisation des contrôleurs inchangés |
| Maali | Job SonarQube dans la CI (script, Quality Gate du contrat, image figée identique à la mesure v0) | Gardé après la relecture d'Ikram : conditions bugs et dette technique ajoutées au gate, nettoyage du serveur jetable, seuil de duplication provisoire tracé |
| Maali | Choix de méthode proposés : ordre des refactorings, SonarQube dans le workflow avec l'image de v0 plutôt que SonarCloud, Swagger factorisé plutôt qu'exclu | Gardé ; justification : conserver les mêmes outils et paramètres entre v0 et v1 pour que l'avant/après soit comparable |
## Control

| Membre | Usage | Gardé / modifié / rejeté, et pourquoi |
| ------ | ----- | ------------------------------------- |
| Maali  | Quality Gate bloquante : seuil de duplication ramené à 3 %, conditions vulnérabilités et hotspots ajoutées, seuil de couverture Jest, fichier de la démonstration du pipeline rouge | Gardé après relecture ; seuils repris du contrat de qualité et du guide Control ; gate essayée par l'IA sur la même version de SonarQube qu'en v0 : code actuel accepté, code de v0 refusé |


## Erreur de l'IA rattrapée par l'outillage

| Membre | Ce que l'IA a proposé                                       | Ce qui l'a détecté                                                                         | Correction                                                 |
| ------ | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------- |
| Maali  | Seuil de complexité cognitive annoncé respecté (0 fonction) | Lizard signalait 2 fonctions complexes ; la règle S3776 était absente du profil par défaut | Profil Sonar way comprehensive, nouveau scan : 3 fonctions |
| Maali  | Workflow CI avec `echo "...: ..."` non guillemeté dans un `run` | GitHub Actions : « workflow file invalid », aucun check lancé | Commande entière entre guillemets simples |
| Maali  | Job Tests sans `actions/checkout` | Échec du job Tests dans la CI | Étape `actions/checkout` ajoutée |
| Maali  | Configuration Jest ne mesurant que `tests/` : couverture annoncée 40 % | Le tableau de couverture ne listait que 1 service sur 9 ; avec `src` ajouté, la vraie valeur était 6,2 % | `roots` étendu à `src` |
| Maali  | Script SonarQube avec `curl -u admin:admin` | Gitleaks (règle `curl-auth-user`) a fait échouer la PR | Identifiants initiaux publics mis dans des variables commentées, commit réécrit |
| Maali  | Snapshots du dashboard jugés suffisants | Relecture d'Ikram : retirer les `new Types.ObjectId` du service laissait les 19 tests verts | Assertions `toContainEqual` sur les `ObjectId` ; le même retrait fait désormais échouer le test |

## Bilan (à remplir en fin de projet)

- Situations où l'IA nous a réellement aidés :
- Situations où elle nous a fait perdre du temps :
- Dispositif qui nous a permis de garder le contrôle de la qualité :