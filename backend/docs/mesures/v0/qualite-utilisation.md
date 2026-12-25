# Mesure v0 : qualité à l'utilisation (responsable : F)

Source : export CSV du questionnaire Define, 5 réponses complètes. Les réponses
anonymisées sans horodatages sont archivées avec les [questions](../questionnaire.md).
Les réponses libres ne sont pas reproduites dans ce rapport.

Questionnaire utilisé : [questions](../questionnaire.md). Les résultats agrégés
du dépouillement sont dans
[l'analyse CSV](questionnaire/analyse-questionnaire.csv).

## Résultats

| Métrique | v0 | Seuil | Atteint |
|---|---:|---:|---|
| Réussite complète du scénario | 2/5 (40 %) | ≥ 80 % | Non |
| SEQ moyen (facilité, échelle 1–7) | 5,8/7 | ≥ 5,5/7 | Oui |
| SUS moyen (échelle 0–100) | 75/100 | ≥ 68/100 | Oui |
| Temps médian du scénario | 12 min | Indicatif | — |

Les seuils sont repris du [contrat qualité](../../contrat-qualite.md). Le nombre de
réponses atteint l'objectif de 5.

Les 40 % correspondent aux deux répondants qui ont terminé toutes les étapes
sans assistance. Les trois autres (60 %) ont répondu « partiellement » : ils ont
progressé dans le scénario avec de l'aide, et aucun répondant n'a déclaré avoir
échoué complètement. Les difficultés rapportées concernent notamment la
compréhension des consignes, le téléchargement ou la gestion du rapport et
l'emplacement du token dans Swagger. Le SUS moyen de 75 reflète l'utilisabilité
perçue et n'est donc pas contradictoire avec un taux plus faible de réalisation
autonome.

## Méthodes de calcul

- **Réussite complète** : nombre de réponses « oui, complètement » divisé par
  les 5 réponses, soit 2/5.
- **SEQ** : moyenne des 5 notes de facilité : 6, 7, 6, 5 et 5.
- **SUS** : pour chacun des 10 items, items impairs = réponse − 1 et items pairs
  = 5 − réponse ; somme des contributions × 2,5. Les scores recalculés sont
  cohérents avec la colonne de score de l'export ; leur moyenne est 75.
- **Temps** : médiane des durées renseignées, soit 12 minutes.
- **Rang moyen** : moyenne des rangs attribués, 1 étant le critère jugé le plus
  important.

| Critère | Rang moyen |
|---|---:|
| Sécurité des données | 1,2 |
| Fiabilité | 2,4 |
| Rapidité de réponse | 3,0 |
| Facilité d'installation et de maintenance | 3,4 |

## Thèmes des réponses libres

- **Pertes de temps** : compréhension du scénario et de la documentation,
  manipulation du rapport/document, conservation des identifiants nécessaires,
  repérage de l'emplacement du token dans Swagger.
- **Améliorations pour l'intégration frontend** : exemples et pagination
  (3 réponses chacun), versionnement (2), filtres/tri et format d'erreur uniforme.
- **Réserves avant un déploiement en production** : absence de tests automatisés
  (5 réponses) ; absence de conteneurisation, de pipeline CI/CD, ou d'endpoint de
  santé (3 chacun) ; secrets ou URLs codés en dur (3).
