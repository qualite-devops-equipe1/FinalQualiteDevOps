# Pareto SonarQube v0 (Maali)

Source : `backend/docs/mesures/v0/sonarqube/sonar-issues.json` (60 problèmes, tag `v0-baseline`, profil Sonar way comprehensive). Données : `pareto-sonar.csv`. Graphique : `pareto-sonar.png`.

![Pareto](pareto-sonar.png)

## Lecture
- Les 4 premières règles font 68 % (S1128 imports inutilisés 16, S6582 chaînage optionnel 11, S2486 exception ignorée 7, S9382 `await` dans une boucle 7) ; avec S7772 (4), 75 %.
- Les 80 % sont atteints avec 6 règles sur 15 : la loi 80/20 n'est donc que approchée (40 % des règles pour 80 % des problèmes).
- Ces motifs dominants sont mineurs et rapides à corriger (imports, écriture) : un nettoyage automatique suffit.

## Gravité
S3776 (complexité cognitive) n'a que 3 cas mais est critique : `scheduleMeeting` 26, `updateSprint` 22, `updateProject` 17 (seuil du contrat : 0 fonction > 15). Le nombre de problèmes ne mesure donc pas l'urgence.

## Ce que le Pareto ne montre pas
- Duplication : 16,9 % (seuil ≤ 3 %), comptée à part par SonarQube ; environ 77 % des lignes dupliquées sont dans les 11 fichiers Swagger.
- Tests : 0 test, 0 % de couverture (seuil ≥ 60 % sur les services).
Ces deux écarts dominent le contrat sans figurer dans les 60 problèmes.

## Défauts dominants proposés pour la réunion
1. Duplication (16,9 %), dont le sort des fichiers Swagger à décider.
2. Complexité cognitive (3 fonctions).
3. Absence de tests.
