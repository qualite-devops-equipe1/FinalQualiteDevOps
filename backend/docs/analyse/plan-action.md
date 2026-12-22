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
| Seed non rejouable et gestion incorrecte des erreurs | 2e exécution : erreur E11000, code de sortie 0 ; 1 bug SonarQube Major (S9383, ligne 136) | Création systématique des données sans vérification préalable ; erreurs interceptées sans propagation et promesse de seedDatabase() non suivie | Seed idempotent (création seulement si absent), gestion correcte des erreurs et code de sortie non nul en cas d'échec ; vérification de deux exécutions dans la CI | 4.2 |2 exécutions sans erreur ni doublon ; 0 bug SonarQube | Jihen |
| `/health` absent | Smoke test : endpoint absent, réponse 401 | Aucun point de contrôle d'état ; authentification sur toutes les routes | Route `/health` sans authentification qui vérifie la connexion MongoDB, appelée après chaque déploiement sur staging | 4.5 | 100 % de smoke tests réussis | Jihen (route), Fourat (appel dans le pipeline) |
| Aucun test d'intégration | 0 test d'intégration, 0 % de couverture | Aucun framework de test, aucune CI | Tests Jest qui appellent l'API sur une base de test : au moins `/health` et un parcours métier | 4.2 | Au moins 2 tests d'intégration | Jihen |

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
| Image de production absente | Aucun Dockerfile ni image ; taille non mesurable — [flexibilite.md](../mesures/v0/flexibilite.md) | Aucun packaging séparant compilation et exécution (**constat**) | Dockerfile multi-stage : compilation `tsc`, dépendances de production uniquement dans le runtime et exécution non-root | 4.4 Conteneurisation | Image exécutable ; taille réduite de 236,1 Mo à 89,3 Mo | Fourat |
| Démarrage non reproductible | `docker compose up` impossible : aucun Compose applicatif — [flexibilite.md](../mesures/v0/flexibilite.md) | Aucun environnement applicatif décrit pour un poste vierge (**constat**) | Compose pour l'API, MongoDB, volumes persistants et `.env.example` pour les variables requises | 4.4 Conteneurisation | Démarrage complet par `docker compose up --build` en une commande | Fourat |
| Configuration liée à l'environnement | 7 occurrences de `localhost` dans 5 fichiers — [flexibilite.md](../mesures/v0/flexibilite.md) | Absence de convention de configuration externalisée (**hypothèse**) | Externaliser CORS, URL des fichiers de rapport et URL Swagger dans des variables d'environnement | 4.4 Conteneurisation | 0 URL d'exécution codée en dur dans `src/` | Fourat |
| Publication et déploiement non industrialisés | 0 mise en service ; aucun pipeline de publication — [dora.md](../mesures/v0/dora.md) | Aucune chaîne de livraison automatisée (**constat**) | Publier l'image taguée SHA dans GHCR sur `main`, puis appeler `scripts/deploy.sh` depuis le workflow de staging | 4.3 Intégration continue, 4.5 Déploiement continu | Image publiée et déploiement staging automatisé | Fourat |
| Réussite autonome du scénario sous le seuil | 2/5 (40 %) ; SUS 75/100 ; SEQ 5,8/7 — [qualite-utilisation.md](../mesures/v0/qualite-utilisation.md) | Les difficultés d'usage ne sont pas encore vérifiées après correction (**hypothèse**) | Documenter la connexion, le bearer token et le dépôt d'un PDF dans Swagger ; rejouer ensuite le scénario et le questionnaire sur staging | 4.5 Déploiement continu | Au moins 5 réponses ; réussite ≥ 80 %, SUS ≥ 68/100, SEQ ≥ 5,5/7 | Fourat |

## Couverture des 7 chantiers d'Improve (vérifiée par Ikram)

| Chantier                          | Ligne(s) du plan qui le portent |
| --------------------------------- | ------------------------------- |
| 4.1 Workflow Git et collaboration |                                 |
| 4.2 Tests automatisés             |                                 |
| 4.3 Intégration continue          | Publication de l'image GHCR |
| 4.4 Conteneurisation              | Dockerfile multi-stage, Compose, volumes et configuration externalisée |
| 4.5 Déploiement continu           | Déploiement staging, Swagger et remesure du scénario |
| 4.6 Infrastructure as Code        |                                 |
| 4.7 DevSecOps                     |                                 |

## Laissé en l'état

| Défaut | Pourquoi on ne le corrige pas |
| ------ | ----------------------------- |
