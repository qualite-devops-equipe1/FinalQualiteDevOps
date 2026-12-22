# Ishikawa — installation et configuration manuelles

## Effet analysé

À v0, la configuration et l'installation ne sont pas reproductibles : **7
occurrences de `localhost` dans 5 fichiers**, aucun Compose applicatif et donc
`docker compose up` impossible. Le scénario du questionnaire est entièrement
réussi sans aide par **2 répondants sur 5 (40 %)**, malgré un **SUS moyen de
75/100**. Le diagramme synthétise les constats et les hypothèses de processus ;
il ne décrit pas des causalités démontrées.

![Diagramme Ishikawa des causes de l'installation et de la configuration manuelles](./ishikawa-flexibilite.png)

## Causes, retours utilisateurs et boucle vers Improve

| Branche | Constat v0 et preuve | Cause de processus (statut) | Retour vers Improve |
| --- | --- | --- | --- |
| **Méthode** | 7 occurrences de `localhost` dans 5 fichiers ; pas de Compose applicatif — [flexibilite.md](../mesures/v0/flexibilite.md). | Absence de convention de configuration externalisée (**cause racine retenue, hypothèse**). | Externaliser les hôtes et URLs, puis faire échouer le Quality Gate si un hôte d'exécution `localhost` reste codé en dur. Conteneuriser et vérifier `docker compose up`. |
| **Machine** | `/health` est absent ; le test documenté reçoit `401 Unauthorized` — [fiabilite.md](../mesures/v0/fiabilite.md). | L'environnement de livraison ne dispose pas d'un contrôle de readiness accessible (**hypothèse**). | Déployer sur staging et lancer un smoke test `/health` après chaque livraison. |
| **Matière** | Une réponse libre mentionne la difficulté à trouver où mettre le token dans Swagger ; d'autres parlent du téléchargement ou de la partie document — [réponses anonymisées](../mesures/v0/questionnaire/reponses-anonymisees.csv). | La documentation Swagger et le parcours de manipulation du rapport ne sont pas suffisamment guidés (**hypothèse**). Le questionnaire parle de téléchargement / document, pas d'un dépôt mesuré séparément. | Rejouer le scénario sur staging, observer les mêmes étapes et clarifier les consignes, l'authentification Swagger et le parcours du rapport selon les retours. |
| **Main-d'œuvre** | 3 répondants sur 5 ont répondu « partiellement » et progressé avec de l'aide ; le thème du token dans Swagger est aussi signalé — [qualite-utilisation.md](../mesures/v0/qualite-utilisation.md). | Les difficultés des utilisateurs ne sont pas encore vérifiées dans une boucle régulière de mesure et de correction (**hypothèse**). | Mesurer à nouveau le taux de réussite et les réponses libres en v1 ; prioriser les frictions récurrentes. |
| **Milieu** | Aucun déploiement v0 n'a eu lieu ; aucun Compose applicatif n'est disponible — [dora.md](../mesures/v0/dora.md), [flexibilite.md](../mesures/v0/flexibilite.md). | Il n'existe pas de cible staging ni de parcours de livraison reproductible (**hypothèse**). | Créer le parcours de déploiement staging, puis vérifier le démarrage et `/health`. |
| **Mesure** | 0 test unitaire et 0 test d'intégration ; réussite autonome 40 %, SUS 75/100 — [maintenabilite.md](../mesures/v0/maintenabilite.md), [qualite-utilisation.md](../mesures/v0/qualite-utilisation.md). | La validation repose sur des vérifications manuelles et le SUS seul ne révèle pas les difficultés d'exécution (**constat et interprétation**). | Ajouter les tests au Quality Gate et conserver séparément réussite complète, SUS, SEQ et retours libres dans la mesure v1. |

**Cause racine : l'absence de convention de configuration externalisée a conduit à coder des hôtes d'environnement en dur, comme l'illustrent les 7 occurrences de `localhost` dans 5 fichiers. Cette cause de processus reste une hypothèse.**

### Lecture du diagramme

Le SUS de 75/100 indique une perception globalement favorable, mais ne
contredit pas les **40 % de réussite complète sans aide** : ce sont deux
mesures différentes. Les thèmes des réponses libres (token dans Swagger,
manipulation du rapport et absence de tests) sont traités comme des signaux à
vérifier, puis à réévaluer après Improve. L'échantillon ne compte que 5
réponses ; les thèmes libres ne sont pas tous quantifiés séparément dans le
rapport agrégé.

Les défauts localisés dans `app.ts` (CORS sur `localhost`, point chaud) et
`controllers/report.controller.ts` (URL sur `localhost`, point chaud)
complètent le constat de configuration ; ils sont recensés dans
[points-chauds.md](./points-chauds/points-chauds.md). Cette contribution
documente les causes et les actions, sans modifier le code source de l'API.
