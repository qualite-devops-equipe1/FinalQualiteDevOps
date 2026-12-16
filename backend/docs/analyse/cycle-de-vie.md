# Analyse du cycle de vie — de la modification à l'utilisateur

Les étapes ci-dessous décrivent ce que les mesures v0 permettent d'établir. La
consigne de ce travail cite un délai médian de `27,5 h` et environ `6 jours` de
rétablissement, mais ces chiffres ne figurent pas dans les fichiers Measure
disponibles ni dans l'historique Git consulté : ils sont donc signalés comme
valeurs fournies par la consigne, à sourcer avant de les présenter comme des
résultats mesurés. Les quatre indicateurs DORA sont eux-mêmes déclarés non
mesurables à v0, le projet n'ayant jamais été déployé
([fiabilite.md, DORA](../mesures/v0/fiabilite.md)).

| Étape | Comment ça se passe à v0 | Où le temps se perd | Preuve |
|---|---|---|---|
| Écrire | Le processus et le temps de rédaction ne sont pas décrits dans les mesures v0. | Le délai médian global de `27,5 h` cité dans la consigne ne peut pas être ventilé par étape avec les éléments disponibles. | Consigne du travail ; source de mesure non retrouvée dans le dépôt. |
| Relire | Les mesures ne documentent ni fréquence ni durée des relectures. | **Non mesurable** : pas de mesure du temps de relecture ni de délai de revue dans les sources v0 disponibles. | Valeur non retrouvée dans les Measure v0 consultées. |
| Intégrer | Les mesures v0 ne donnent pas de délai d'intégration ni de métrique de flux par changement ; les indicateurs DORA sont non mesurables faute de déploiement. | **Non mesurable** par étape ; le délai médian de `27,5 h` n'est pas confirmé dans les sources disponibles. | [fiabilite.md, DORA](../mesures/v0/fiabilite.md). |
| Construire et tester | Il n'y a aucun test unitaire ni d'intégration ; les modifications sont vérifiées à la main. | Vérifications manuelles au lieu de tests automatisés ; durée correspondante **non mesurable**. | `0` test unitaire et `0` test d'intégration — [maintenabilite.md, résultats et tests](../mesures/v0/maintenabilite.md). |
| Installer | Le démarrage de l'application par `docker compose up` est impossible faute de Compose applicatif. Le questionnaire rapporte `3/5` réalisations seulement partielles ; ses `12 min` mesurent le scénario complet, pas l'installation. | `3 répondants sur 5` n'ont pas terminé toutes les étapes sans aide. La durée médiane d'installation, distincte de celle du scénario, est **non mesurée**. | [flexibilite.md, vérification de Docker Compose](../mesures/v0/flexibilite.md) ; [qualite-utilisation.md, résultats](../mesures/v0/qualite-utilisation.md) : réussite complète `2/5 (40 %)`, temps médian du scénario `12 min`. |
| Déployer | Aucun déploiement v0 n'a eu lieu ; les indicateurs DORA ne sont pas mesurables. | Pas de déploiement à observer ; durée ou fréquence de déploiement **non mesurable**. | [fiabilite.md, DORA](../mesures/v0/fiabilite.md) : le projet n'a jamais été déployé. |
| Corriger | Le temps de correction et de rétablissement n'est pas mesuré dans les sources v0 disponibles. | Environ `6 jours` de rétablissement sont cités dans la consigne, mais ne sont pas corroborés par une mesure retrouvée dans le dépôt. | Consigne du travail ; source de mesure non retrouvée dans le dépôt. |

La médiane de `12 min` est celle du **scénario du questionnaire** et ne doit pas
être interprétée comme un temps d'installation. Le rapport indique que trois
répondants sur cinq ont répondu « partiellement » et progressé avec de l'aide
([qualite-utilisation.md, résultats](../mesures/v0/qualite-utilisation.md)).

## Pourquoi un déploiement échouerait aujourd'hui

Les adresses `localhost` codées en dur (7 occurrences dans 5 fichiers) et
l'absence de Compose applicatif empêcheraient de reproduire le démarrage dans un
environnement de déploiement ([flexibilite.md](../mesures/v0/flexibilite.md)).
Le seed échoue à sa deuxième exécution sur une clé dupliquée, mais affiche
l'erreur avec un code de sortie `0`, ce qui peut faire croire au pipeline que
l'étape a réussi ([fiabilite.md, seed](../mesures/v0/fiabilite.md)).
Enfin, `/health` est absent et la requête documentée est interceptée par
l'authentification : le pipeline ne pourrait pas confirmer que l'API est prête
([fiabilite.md, endpoint de santé](../mesures/v0/fiabilite.md)).
