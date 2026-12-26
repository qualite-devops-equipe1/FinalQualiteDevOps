# Mesure v1 : qualité à l'utilisation (responsable : Fourat)

**Statut : valeurs v0 reconduites à l'identique — aucune nouvelle collecte, aucune réponse inventée.**

## Décision de mesure

Le questionnaire défini en phase Define ([questionnaire](../../questionnaire.md)) est un **diagnostic unique** destiné aux développeurs qui intègrent l'API : il a permis de recenser les freins à lever (compréhension du scénario, emplacement du bearer token dans Swagger, gestion du dépôt de rapport, demande d'exemples et de pagination). Il ne s'agit pas d'une mesure avant/après de l'interface utilisateur.

Le questionnaire n'a pas été rejoué en v1 et les 5 réponses complètes ainsi que les résultats agrégés de v0 sont reconduits tels quels en v1, sans nouvelle collecte ni simulation.

Précision de contexte : la mesure v0 a été réalisée en local (`npm`) ; aucune nouvelle collecte n'a été effectuée sur le staging Azure (joignable sur le port 3000 depuis l'ouverture de la règle NSG). Aucune amélioration de SUS, SEQ ou de réussite autonome n'est donc revendiquée en v1.

## Protocole (identique à v0)

- Instrument : [questionnaire](../../questionnaire.md), mêmes 24 questions, même ordre, mêmes échelles.
- Scénario : S1 s'inscrire/se connecter ; S2 créer un projet PFE (3 acteurs) ; S3 créer un sprint, une user story et une tâche puis changer l'état de la tâche ; S4 téléverser une version de rapport et la retrouver ; S5 consulter le tableau de bord.
- Seuils ([contrat qualité](../../../contrat-qualite.md)) : réussite complète ≥ 80 % ; SUS moyen ≥ 68/100 ; SEQ moyen ≥ 5,5/7.
- Méthodes de calcul (inchangées, détaillées dans [v0/qualite-utilisation.md](../../v0/qualite-utilisation.md)) :
  - **Réussite complète** : nb de « oui, complètement » / nb de réponses (2/5).
  - **SEQ** : moyenne des notes de facilité (6, 7, 6, 5, 5) = 5,8/7.
  - **SUS** : items impairs = réponse − 1, items pairs = 5 − réponse ; somme × 2,5 ; moyenne = 75/100.
  - **Temps** : médiane des durées = 12 min.

## Résultats v1 (reconduction v0)

| Métrique | v0 | v1 | Seuil | Atteint |
|---|---:|---:|---:|---|
| Réussite complète du scénario | 2/5 (40 %) | **2/5 (40 %)** | ≥ 80 % | **Non** |
| SEQ moyen (facilité, 1–7) | 5,8/7 | **5,8/7** | ≥ 5,5/7 | Oui |
| SUS moyen (0–100) | 75/100 | **75/100** | ≥ 68/100 | Oui |
| Temps médian du scénario | 12 min | **12 min** | Indicatif | — |

Nombre de réponses complètes : **5** (celles du diagnostic v0, reconduites ; aucune réponse v1 collectée).

## Analyse et pistes d'amélioration (diagnostic v0 toujours valables)

- **Cible de réussite non atteinte (40 % < 80 %)** : 3 répondants sur 5 avaient progressé avec assistance. Les freins relevés (guidage du token et exemples d'upload dans Swagger) ont été partiellement traités en PR #36 ; le questionnaire n'a pas été rejoué en v1 et les autres pistes (pagination, format d'erreur uniforme) restent à prioriser dans une itération ultérieure.
- **Satisfaction et facilité déjà au-dessus des seuils** (SUS 75 ≥ 68 ; SEQ 5,8 ≥ 5,5), sans évolution mesurée en v1.
- **Améliorations demandées par les répondants** : exemples et pagination (3 réponses chacune), versionnement, filtres/tri, format d'erreur uniforme ; freins avant production : absence de tests (5), conteneurisation, CI/CD, endpoint de santé, secrets/URLs en dur (3 chacun). Ces derniers points ont été traités en Improve (voir `tableau-de-bord.md` et `../v1/dora.md`), sans modifier l'interface interrogée par le questionnaire.

Fichier d'analyse agrégée : [`analyse-questionnaire-v1.csv`](analyse-questionnaire-v1.csv) (même structure que v0 : `metrique,valeur_v1,cible_v1,atteint_v1,note`).

## Références

- Questionnaire (protocole unique) : [../../questionnaire.md](../../questionnaire.md)
- Mesure v0 : [../../v0/qualite-utilisation.md](../../v0/qualite-utilisation.md)
- Analyse v0 : [../../v0/questionnaire/analyse-questionnaire.csv](../../v0/questionnaire/analyse-questionnaire.csv)
- Tableau de bord : [../../../tableau-de-bord.md](../../../tableau-de-bord.md)
- Contrat qualité : [../../../contrat-qualite.md](../../../contrat-qualite.md)
