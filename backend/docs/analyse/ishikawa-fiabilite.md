# Ishikawa : fiabilité, aucun filet de sécurité (Jihen)

**Effet :** les défauts ne sont vus qu'après la fusion dans `main` : 1 bug SonarQube, seed non rejouable, `/health` absent, 0 test (v0).

![Ishikawa fiabilité](ishikawa-fiabilite.png)

| Branche | Cause | Preuve | Chantier |
| --- | --- | --- | --- |
| Méthode | Correctifs poussés directement sur `main` | 4 commits de correction sans PR (historique d'origine) | 4.1 |
| Méthode | Défauts corrigés au fil de l'eau, sans test | 22 commits de correction dans `main`, 0 test | 4.2 |
| Méthode | Un défaut reste longtemps dans `main` | Rétablissement environ 6 jours : 5,1 j (#8 puis #12) et 6,6 j (#7 puis #16), `dora.md` | 4.3 |
| Moyens | **Aucun test, aucune CI** | 0 test, 0 % de couverture (`maintenabilite.md`) ; pas de dossier `.github` (audit Define 1.3) | 4.2, 4.3 |
| Mesure | L'analyse statique voit peu de défauts de fiabilité | SonarQube : 1 seul bug sur 60 problèmes (`seed.ts` ligne 136, S9383) | 4.3 |
| Mesure | Aucun indicateur de fiabilité suivi | Mesurés pour la première fois en Measure | 4.3 |
| Main-d'œuvre | Aucune règle de relecture ni de convention | Audit Define 1.3, ligne « Workflow Git » | 4.1 |
| Matière | Seed non rejouable | 2e exécution : E11000 sur l'index `email_1`, erreur avalée, code de sortie 0 (`fiabilite.md`) | 4.2 |
| Matière | Aucun moyen de savoir si l'API est prête | `/health` absent, réponse 401 (`fiabilite.md`) | 4.5 |
| Milieu | Projet jamais déployé | 0 mise en service (`dora.md`) ; aucun Dockerfile ni pipeline (audit Define 1.3) | 4.5 |

**Chantiers :** 4.1 workflow Git (branches protégées, relecture obligatoire) ; 4.2 tests unitaires et d'intégration, seed idempotent ; 4.3 intégration continue et Quality Gate ; 4.5 déploiement sur staging et test `/health`.

**Cause racine : aucun contrôle automatique (tests, CI) entre l'écriture du code et sa fusion dans `main`.** Sans lui, un correctif direct n'est vérifié par personne, le seed qui plante en silence passe inaperçu et un défaut fusionné reste dans `main` environ une semaine.

**Réponse DevOps :** chantiers 4.2 et 4.3 (tests et CI bloquante avant fusion, y compris une vérification « seed exécuté deux fois »), 4.1 (relecture obligatoire) et 4.5 (staging et `/health`). SonarQube seul ne suffit pas : il ne détecte pas qu'un seed n'est pas rejouable.

**Limites :** les causes « Main-d'œuvre » et « Milieu » reposent sur l'audit de Define. Les indicateurs DORA sont des estimations (livraison = fusion dans `main`, projet jamais déployé).