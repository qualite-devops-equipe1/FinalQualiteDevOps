# Analyse du cycle de vie — du commit à l'utilisateur

Le tableau décrit le flux v0 de l'écriture à la correction. Les délais DORA
sont des estimations reconstruites depuis l'historique Git du projet d'origine :
faute de mise en service, une livraison est assimilée à une fusion dans `main`
([dora.md](../mesures/v0/dora.md)).

| Étape | Comment ça se passe à v0 | Où le temps se perd / risque | Preuve |
| --- | --- | --- | --- |
| Écrire | Les changements sont développés sur des branches, mais aucun temps d'écriture isolé n'est mesuré. | La durée varie fortement d'une PR à l'autre ; le délai total médian ne peut pas être imputé à l'écriture seule. | Délai de mise en production estimé à **27,5 h** entre premier commit et fusion, sur 18 PR ; plage de 0 à 210 h — [dora.md](../mesures/v0/dora.md). |
| Relire | L'historique d'origine comporte des corrections poussées directement sur `main` sans PR ; la relecture n'est pas systématique. | Un changement sans relecture peut laisser passer un défaut ; le temps de revue n'est pas mesuré séparément. | **4 commits de correction directs** sur `main` — [ishikawa-fiabilite.md](./ishikawa-fiabilite.md) et [ishikawa-securite.md](./ishikawa-securite.md). |
| Intégrer | Les PR sont fusionnées dans `main`, utilisé comme approximation d'une livraison ; aucun déploiement réel ne suit la fusion. | Le délai entre premier commit et fusion a une médiane de **27,5 h** ; la branche `sprint` est restée ouverte près de 9 jours. | **18 fusions**, délai médian **27,5 h**, de 0 à 210 h — [dora.md](../mesures/v0/dora.md). |
| Construire et tester | Il n'y a pas de tests unitaires ou d'intégration ni de pipeline CI ; les vérifications sont manuelles. | Les régressions doivent être trouvées manuellement et peuvent parvenir jusqu'à `main` ; durée de vérification non mesurée. | **0 test**, **0 % de couverture** — [maintenabilite.md](../mesures/v0/maintenabilite.md) ; aucun pipeline documenté dans l'analyse v0. |
| Installer | Aucun Compose applicatif ne permet de démarrer l'API avec `docker compose up`. Le questionnaire mesure un scénario fonctionnel, pas une installation. | La médiane de **12 min** concerne le scénario ; **3 répondants sur 5** l'ont réalisé partiellement et avec de l'aide. La durée d'installation n'est pas mesurée. | `docker compose up` impossible — [flexibilite.md](../mesures/v0/flexibilite.md) ; questionnaire : réussite complète 2/5, médiane du scénario 12 min — [qualite-utilisation.md](../mesures/v0/qualite-utilisation.md). |
| Déployer | Le projet n'a jamais été mis en service et n'a pas d'environnement de déploiement. | Il n'y a aucun déploiement à observer ; les défauts en production et leur fréquence ne peuvent pas être mesurés. | **0 mise en service en 6,5 mois** — [dora.md](../mesures/v0/dora.md). |
| Corriger | Les correctifs sont livrés après la découverte manuelle des défauts ; le temps est estimé depuis les fusions dans Git. | Le rétablissement prend environ **6 jours**, donc un défaut identifié reste plusieurs jours avant la fusion de son correctif. | Environ **6 jours** (5,1 et 6,6 jours) pour deux paires défaut/correctif ; taux de livraisons problématiques estimé à 11 % (2/18) — [dora.md](../mesures/v0/dora.md). |

Les données de **12 min** et de **3/5** décrivent l'expérience du scénario
questionnaire ; elles ne sont pas une mesure d'installation et les répondants
ont indiqué « partiellement », pas un blocage complet. Le délai médian de
27,5 h est un délai global premier commit–fusion, et ne peut pas être réparti
précisément entre écriture, relecture et intégration avec les données
disponibles. De même, les 6 jours sont une estimation de rétablissement
reconstituée à partir de deux paires de PR, pas une mesure de tous les incidents.

## Pourquoi un déploiement échouerait aujourd'hui

Les hôtes `localhost` codés en dur et l'absence de Compose applicatif empêcheraient de reproduire le démarrage dans un environnement de déploiement.

Le seed échoue à sa deuxième exécution sur une clé en double, mais termine avec un code de sortie `0`, ce qui peut masquer l'échec au pipeline.

Enfin, `/health` est absent et la requête documentée est interceptée par l'authentification : le pipeline ne pourrait pas vérifier que l'API est prête.
