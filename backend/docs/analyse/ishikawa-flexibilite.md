# Ishikawa — installation et configuration manuelles

## Effet analysé

À v0, l'installation et la configuration sont manuelles : **7 occurrences de
`localhost` dans 5 fichiers**, `docker compose up` ne peut pas démarrer
l'application, et **2 réponses sur 5 (40 %) seulement** terminent complètement
le scénario, malgré un **SUS moyen de 75/100**. Les mesures sont celles du tag
`v0-baseline` et ne justifient aucune modification de `backend/src/`.

![Diagramme Ishikawa des causes de l'installation et de la configuration manuelles](./ishikawa-flexibilite.png)

Le diagramme classe les constats et hypothèses selon les 6M. La cause racine
entourée est une **hypothèse de processus**, pas une causalité démontrée par les
mesures : l'absence de standard commun de configuration et de livraison
vérifiable peut expliquer la combinaison des défauts. Les chaînes détaillées
ci-dessous relient chaque constat à un processus puis à une pratique
d'Improve.

| Branche 6M | Cause technique ou constat et preuve v0 | Cause de processus (statut) | Pratique d'Improve reliée |
|---|---|---|---|
| **Méthode** | 7 occurrences de `localhost` dans 5 fichiers — [flexibilite.md, résultats et recherche](../mesures/v0/flexibilite.md). | Aucune convention de configuration externalisée ni vérification systématique n'est démontrée par les mesures (**hypothèse**). | Externaliser la configuration et ajouter au Quality Gate le contrôle de **0 localhost**. |
| **Méthode** | Aucun Compose applicatif ; `docker compose up` échoue faute de fichier de configuration — [flexibilite.md, vérification de Docker Compose](../mesures/v0/flexibilite.md). | Pas de format de livraison reproductible intégré au workflow (**hypothèse**). | Conteneuriser l'application et vérifier son démarrage en **1 commande**. |
| **Machine** | L'endpoint `/health` est absent ; le smoke test reçoit `401 Unauthorized` — [fiabilite.md, endpoint de santé](../mesures/v0/fiabilite.md). | La disponibilité après déploiement n'est pas vérifiée par un contrôle de readiness v0 (**hypothèse**). | Déploiement continu vers staging, suivi d'un smoke test `/health` dans le Quality Gate. |
| **Main-d'œuvre** | 3 répondants sur 5 n'ont terminé le scénario que partiellement, avec de l'aide ; le token dans Swagger est un thème de réponse libre — [qualite-utilisation.md, résultats et thèmes](../mesures/v0/qualite-utilisation.md). | Les retours d'usage ne semblent pas alimenter une revue régulière des consignes et du parcours (**hypothèse**). | Rejouer le questionnaire v1 sur staging et réviser le parcours selon ses résultats. |
| **Matière** | Les réponses libres citent la manipulation ou le téléchargement du rapport/document comme difficulté — [qualite-utilisation.md, thèmes des réponses libres](../mesures/v0/qualite-utilisation.md). Le dépôt n'est pas quantifié séparément dans Measure. | Le parcours de dépôt ou de manipulation du rapport n'est pas validé de façon assez représentative (**hypothèse**). | Mesure v1 du questionnaire ; ajouter une vérification automatisée du parcours au Quality Gate si le scénario le permet. |
| **Milieu** | Aucun déploiement v0 n'a eu lieu ; la mesure DORA est déclarée non mesurable — [fiabilite.md, DORA](../mesures/v0/fiabilite.md). Le démarrage applicatif Compose est également impossible — [flexibilite.md](../mesures/v0/flexibilite.md). | Absence de cible staging et de parcours de livraison vers un environnement vérifiable (**hypothèse**). | Déploiement continu vers staging et validation du smoke test `/health`. |
| **Mesure** | 0 test unitaire et 0 test d'intégration ; les modifications sont vérifiées à la main — [maintenabilite.md, tests](../mesures/v0/maintenabilite.md). Le questionnaire donne 40 % de réussite complète et 75/100 au SUS — [qualite-utilisation.md, résultats](../mesures/v0/qualite-utilisation.md). | La validation dépend de contrôles manuels et le score de satisfaction peut masquer les difficultés d'exécution (**constat et interprétation**). | Quality Gate avec tests automatisés ; conserver séparément réussite, SUS et SEQ dans le questionnaire v1. |

### Boucle de retour utilisateur

Les réponses libres pointent le repérage du token dans Swagger, le dépôt ou la
gestion du rapport (Measure restitue ce thème comme téléchargement ou gestion,
sans mesure spécifique du dépôt) et l'absence de tests automatisés. Les deux premiers thèmes signalent
des frictions dans la documentation et le parcours ; le troisième indique une
réserve sur la confiance dans les changements. Ils doivent revenir dans le
cycle Improve par une mesure v1 sur staging et par des contrôles automatisés,
plutôt que rester des commentaires sans suite. Le rapport Measure décrit des
thèmes agrégés, sans reproduire les réponses individuelles.

Le questionnaire comporte 5 réponses humaines : le résultat est indicatif et ne
permet pas de généraliser à une population d'utilisateurs.

## Génération du diagramme

Depuis ce dossier, exécuter `python3 ishikawa-flexibilite.py` dans un
environnement où `matplotlib` est installé. Le script génère
`ishikawa-flexibilite.png` à côté de lui.
