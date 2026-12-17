# Mesure v0 : indicateurs DORA (responsable : Jihen)

Source : historique Git du projet d'origine (`2ING-PROJECT/backend`, branche `main`, 112 commits, du 12/09/2025 au 27/03/2026), extrait du `.git` de l'archive d'origine. Preuves dans `../../origine/`.

**Définition retenue.** Le projet n'a jamais été mis en service. Une **livraison** est donc une **fusion de pull request dans `main`** : c'est le moment où le code arrive en état livrable. Les valeurs ci-dessous sont des **estimations** reconstituées depuis Git.

## Résultats

| Indicateur | v0 (estimation) | Méthode |
|---|---|---|
| Fréquence de déploiement | **0 mise en service** en 6,5 mois. À titre indicatif : 18 fusions dans `main` entre le 16/11/2025 et le 26/03/2026 | Aucun environnement de déploiement n'a jamais existé ; fusions comptées avec `git log main --first-parent --merges` |
| Délai de mise en production | **27,5 heures** (médiane sur 18 PR, de 0 à 210 heures) | Pour chaque PR fusionnée dans `main`, écart entre le premier commit de la branche et la fusion (script `dora/dora-delai.js`, détail dans `dora/delai-par-pr.md`) |
| Taux de livraisons problématiques | **11 %** (2 sur 18) | Part des PR fusionnées qui sont des correctifs (branches `fix-report` et `fix/create-task`) |
| Temps de rétablissement | **environ 6 jours** (5,1 et 6,6 jours) | Écart entre la fusion de la PR défectueuse et la fusion de son correctif : #8 `report` (29/11) puis #12 `fix-report` (04/12) ; #7 `tasks` (28/11) puis #16 `fix/create-task` (05/12) |

## Lecture

- **Aucun déploiement.** Le code n'a jamais tourné ailleurs que sur les postes des développeurs : aucun utilisateur ne pouvait s'en servir, et aucun défaut n'a pu être observé en conditions réelles. C'est le point de départ que la chaîne DevOps doit changer (déploiement sur staging à chaque fusion).
- **Le délai médian est court (environ un jour), mais très variable** (de 0 à 210 heures). Les petites branches sont fusionnées vite. La branche `sprint` est restée ouverte près de 9 jours. Sans pipeline, rien ne vérifie automatiquement une fusion rapide.
- **Le taux de 11 % est sous-estimé.** Il ne compte que les PR de correction. L'historique de `main` contient 22 commits de correction, dont 4 poussés directement sur `main`, sans PR ni relecture (par exemple « fix bug in authorization of task, sprint, userStory »). Les défauts étaient corrigés au fil de l'eau, sans test.
- **Le rétablissement prend environ 6 jours** : un défaut fusionné reste dans `main` près d'une semaine avant sa correction. Sans tests automatisés, il est découvert à la main.

## Limites

- Ce sont des estimations : sans déploiement, les définitions DORA sont adaptées (livraison = fusion dans `main`).
- Le lien entre un correctif et la PR qu'il répare est déduit du nom des branches (`fix-report` → `report`, `fix/create-task` → `tasks`).
- Les commits de correction directs sur `main` ne disent pas quelle livraison ils réparent : ils ne sont pas comptés dans le taux.


