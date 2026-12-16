# Analyse — flexibilité et qualité à l'utilisation

À v0, le défaut dominant retenu pour cette partie est la difficulté à installer
et configurer l'API de façon reproductible. Les preuves sont : **7 occurrences
de `localhost` dans 5 fichiers** et démarrage applicatif `docker compose up`
impossible faute de Compose applicatif ([flexibilite.md](../mesures/v0/flexibilite.md)).
Le défaut touche aussi l'usage : la réussite complète du scénario est de
**2/5 (40 %)**, tandis que le SUS moyen est **75/100**
([qualite-utilisation.md](../mesures/v0/qualite-utilisation.md)). Le SUS est au
seuil, mais ne compense pas le faible taux de réalisation autonome.

L'Ishikawa relie ces constats à des hypothèses de processus. Les hôtes codés en
dur suggèrent l'absence de convention de configuration externalisée et de
contrôle automatique ; l'absence de Compose suggère qu'aucun packaging
reproductible n'est intégré au flux de livraison. Les réponses libres signalent
également le token difficile à repérer dans Swagger, le dépôt ou la gestion du
rapport (Measure décrit le thème comme téléchargement ou gestion, sans mesure
spécifique du dépôt) ; les mesures rapportent **0 test unitaire et 0 test d'intégration**
([maintenabilite.md](../mesures/v0/maintenabilite.md)). Ces liens causaux sont
des hypothèses à valider, et non des causes prouvées par une mesure.

Le cycle de vie confirme que la validation repose sur des vérifications
manuelles, que le démarrage applicatif par Compose est impossible et qu'aucun
déploiement v0 n'a eu lieu. Le délai de `27,5 h` et les quelque `6 jours` de
rétablissement ne sont pas retrouvés dans les fichiers Measure disponibles :
ils sont **non mesurables** ici. La médiane de `12 min` concerne le scénario du
questionnaire, pas l'installation ; trois répondants sur cinq ne l'ont terminé
que partiellement avec de l'aide. **Le questionnaire comporte 5 réponses
humaines** ; cet effectif limité restreint la portée des conclusions.

Improve doit traiter ensemble la configuration et la livraison : externaliser
la configuration avec une cible de **0 localhost**, conteneuriser pour démarrer
en **1 commande**, puis déployer sur staging avec un smoke test `/health` réussi
à **100 %**. Un Quality Gate doit automatiser les tests et les contrôles
bloquants. Enfin, rejouer le même questionnaire sur staging et viser une
réussite d'au moins **80 %**, un SUS d'au moins **68/100** et un SEQ d'au moins
**5,5/7**. Les lignes détaillées du plan sont dans
[plan-action.md](./plan-action.md).
