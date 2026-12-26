# Questionnaire Define — API Gestion PFE

Questions du formulaire utilisé pour recueillir les réponses sur l'API Gestion
PFE (diagnostic unique des freins à l'intégration, non rejoué en v1 car
l'interface exposée est inchangée). L'analyse agrégée v0 est conservée dans
[`v0/questionnaire/analyse-questionnaire.csv`](v0/questionnaire/analyse-questionnaire.csv)
et sa reconduction v1 dans
[`v1/qualite-utilisation/analyse-questionnaire-v1.csv`](v1/qualite-utilisation/analyse-questionnaire-v1.csv).

## Profil et expérience

1. Ton niveau avec les API
2. Tu as déjà intégré une API avec authentification JWT?
3. As-tu déjà utilisé Swagger / OpenAPI pour explorer ou tester une API REST ?

## Scénario

Le scénario demandé aux participants était :

1. **S1 :** s'inscrire et se connecter.
2. **S2 :** créer un projet PFE avec ses trois acteurs.
3. **S3 :** créer un sprint, une user story et une tâche, puis changer l'état de
   la tâche.
4. **S4 :** téléverser une version de rapport et la retrouver.
5. **S5 :** consulter le tableau de bord.

4. As-tu réussi à réaliser toutes les étapes du scénario sans assistance ?
5. As-tu réussi à identifier les endpoints nécessaires à la réalisation du
   scénario sans aide ?
6. Temps total consacré à la réalisation du scénario (en minutes). Le chronomètre
   commence au lancement du scénario et s'arrête lorsque toutes les étapes sont
   terminées.
7. Qu'est-ce qui t'a fait perdre du temps ?
8. Globalement, à quel point as-tu trouvé le scénario facile à réaliser ?

## Évaluation de l'API

Affirmations évaluées dans le formulaire :

9. Je comprends le rôle de chaque ressource rien qu'avec Swagger.
10. Les noms des routes et des champs sont cohérents et prévisibles.
11. Les exemples de requêtes et de réponses sont suffisants.
12. Le flux d'authentification (login, token) est clair.
13. Je sais quel rôle a le droit de faire quoi.
14. Les codes HTTP et les messages d'erreur me permettraient de corriger mon appel.
15. Les champs obligatoires et les formats attendus sont bien documentés.
16. Les réponses ont une structure uniforme d'une route à l'autre.

17. Quelles améliorations faciliteraient l'intégration de cette API dans un
    frontend ?
18. Quels éléments te feraient hésiter à déployer cette API en production ?

## Importance des critères

Classer les quatre critères du plus important (1) au moins important (4) :

19. Classe ces quatre critères du plus important (1) au moins important (4)
    [sécurité des données]
20. Classe ces quatre critères du plus important (1) au moins important (4)
    [fiabilité]
21. Classe ces quatre critères du plus important (1) au moins important (4)
    [rapidité de réponse]
22. Classe ces quatre critères du plus important (1) au moins important (4)
    [facilité d'installation et de maintenance]

## Maintenabilité perçue

23. Accepterais-tu de reprendre cette API pour la maintenir dans un contexte
    professionnel ?
24. Pourquoi?

## System Usability Scale (SUS)

Les dix affirmations suivantes sont notées sur l'échelle SUS du formulaire :

25. Je pense que j'aimerais utiliser ce système fréquemment.
26. Je trouve ce système inutilement complexe.
27. Je trouve ce système facile à utiliser.
28. Je pense qu'il me faudrait l'aide d'une personne technique pour utiliser ce
    système.
29. Je trouve que les différentes fonctions du système sont bien intégrées.
30. Je trouve qu'il y a trop d'incohérences dans ce système.
31. J'imagine que la plupart des gens apprendraient très vite à utiliser ce
    système.
32. Je trouve ce système très lourd à utiliser.
33. Je me sentais très en confiance en utilisant ce système.
34. J'ai eu besoin d'apprendre beaucoup de choses avant de pouvoir utiliser ce
    système.
