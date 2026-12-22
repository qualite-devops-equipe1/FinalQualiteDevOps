# Analyse — flexibilité et qualité à l'utilisation

À v0, l'installation et la configuration de l'API ne sont pas reproductibles :
**7 occurrences de `localhost` dans 5 fichiers** et aucun Compose applicatif,
rendant `docker compose up` impossible ([flexibilite.md](../mesures/v0/flexibilite.md)).
Le problème se reflète dans l'usage : seuls **2 répondants sur 5 (40 %)**
terminent toutes les étapes sans aide. Le SUS atteint **75/100** et le SEQ
**5,8/7**, mais ces scores de perception n'effacent pas la difficulté
d'exécution autonome ([qualite-utilisation.md](../mesures/v0/qualite-utilisation.md)).

Les réponses libres alimentent la boucle de retour : un répondant ne sait pas
où placer le token dans Swagger ; des réponses signalent le téléchargement ou
la partie document ; l'absence de tests automatisés est citée par les 5
personnes. Ces retours suggèrent des améliorations de documentation, du parcours
rapport et de la validation des changements. Le questionnaire ne mesure pas
séparément un « dépôt » de rapport : ce thème est donc décrit d'après les mots
et étapes réellement rapportés, sans leur attribuer une fréquence non établie.

Le cycle de vie complète ce diagnostic. L'historique d'origine donne un délai
médian premier commit–fusion estimé à **27,5 h** ; aucun déploiement n'a eu
lieu. Le rétablissement est estimé à environ **6 jours** à partir de deux paires
de défauts et de correctifs ([dora.md](../mesures/v0/dora.md)). Il n'y a aucun
test unitaire ou d'intégration ; le seed échoue à sa deuxième exécution sans
retourner un code d'échec et `/health` est absent
([maintenabilite.md](../mesures/v0/maintenabilite.md),
[fiabilite.md](../mesures/v0/fiabilite.md)).

Il faut distinguer ces délais de l'expérience utilisateur : **12 min** est la
médiane du scénario questionnaire, pas une durée d'installation. Les 3 autres
répondants sur 5 ont décrit une réussite partielle avec aide ; les sources
disponibles ne les qualifient pas de bloqués. L'échantillon de cinq réponses
limite la portée des conclusions.

Les actions proposées dans [plan-action.md](./plan-action.md) relient les
constats à Improve : externaliser la configuration, conteneuriser le démarrage,
déployer sur staging avec un smoke test `/health`, puis rejouer le même
questionnaire. La mesure v1 conserve séparément réussite complète, SUS, SEQ et
commentaires libres pour vérifier si les frictions ont réellement diminué.
