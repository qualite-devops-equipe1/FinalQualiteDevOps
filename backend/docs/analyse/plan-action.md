# Plan d'action (feuille de route d'Improve)

Chaque ligne relie un défaut mesuré en v0 à sa cause racine (Ishikawa) et à une action. La cible reprend le seuil du contrat de qualité. Chacun ajoute ses lignes dans la section de sa caractéristique.

| Défaut | Métrique témoin (v0) | Cause racine | Action | Chantier d'Improve | Cible | Responsable |
| ------ | -------------------- | ------------ | ------ | ------------------ | ----- | ----------- |

## Maintenabilité (Maali)

| Défaut | Métrique témoin (v0) | Cause racine | Action | Chantier d'Improve | Cible | Responsable |
| ------ | -------------------- | ------------ | ------ | ------------------ | ----- | ----------- |

## Fiabilité (Jihen)

| Défaut | Métrique témoin (v0) | Cause racine | Action | Chantier d'Improve | Cible | Responsable |
| ------ | -------------------- | ------------ | ------ | ------------------ | ----- | ----------- |

## Sécurité (Ikram)

| Défaut | Métrique témoin (v0) | Cause racine | Action | Chantier d'Improve | Cible | Responsable |
| ------ | -------------------- | ------------ | ------ | ------------------ | ----- | ----------- |

## Flexibilité et qualité à l'utilisation (Fourat)

| Défaut | Métrique témoin (v0) | Cause racine | Action | Chantier d'Improve | Cible | Responsable |
| ------ | -------------------- | ------------ | ------ | ------------------ | ----- | ----------- |
| Hôtes codés en dur | 7 occurrences de `localhost` dans 5 fichiers — [flexibilite.md](../mesures/v0/flexibilite.md) | Absence de convention de configuration externalisée et de contrôle automatisé (**hypothèse**) | Externaliser les URLs/hôtes et ajouter un contrôle au Quality Gate | Configuration externalisée / Quality Gate | 0 localhost | Fourat |
| Démarrage non reproductible | `docker compose up` impossible, aucun Compose applicatif — [flexibilite.md](../mesures/v0/flexibilite.md) | Absence de packaging applicatif reproductible (**hypothèse**) | Conteneuriser l'API et vérifier son lancement sur poste vierge | Conteneurisation | Démarrage complet en 1 commande | Fourat |
| Disponibilité après déploiement non vérifiable | `/health` absent à v0 — [fiabilite.md](../mesures/v0/fiabilite.md) | Aucun parcours de déploiement staging avec contrôle de readiness (**hypothèse**) | Déployer sur staging et bloquer la livraison si le smoke test échoue | Déploiement continu / staging | Smoke test `/health` 100 % réussi | Fourat |
| Réussite complète du scénario sous le seuil | 2/5 (40 %) — [qualite-utilisation.md](../mesures/v0/qualite-utilisation.md) | Frictions du parcours non traitées par une boucle de retour régulière (**hypothèse**) | Rejouer le questionnaire v1 sur staging et corriger les frictions prioritaires | Mesure v1 du questionnaire | Réussite ≥ 80 % | Fourat |
| Satisfaction SUS à revalider en v1 | 75/100 — [qualite-utilisation.md](../mesures/v0/qualite-utilisation.md) | Échantillon limité de 5 réponses humaines ; résultat à confirmer en v1 | Rejouer le questionnaire v1 sur staging | Mesure v1 du questionnaire | SUS ≥ 68 | Fourat |
| Facilité perçue à confirmer en v1 | SEQ 5,8/7 — [qualite-utilisation.md](../mesures/v0/qualite-utilisation.md) | Échantillon limité de 5 réponses humaines ; résultat à confirmer en v1 | Rejouer le questionnaire v1 sur staging avec la même question SEQ | Mesure v1 du questionnaire | SEQ ≥ 5,5 | Fourat |

## Couverture des 7 chantiers d'Improve (vérifiée par Ikram)

| Chantier                          | Ligne(s) du plan qui le portent |
| --------------------------------- | ------------------------------- |
| 4.1 Workflow Git et collaboration |                                 |
| 4.2 Tests automatisés             |                                 |
| 4.3 Intégration continue          |                                 |
| 4.4 Conteneurisation              |                                 |
| 4.5 Déploiement continu           |                                 |
| 4.6 Infrastructure as Code        |                                 |
| 4.7 DevSecOps                     |                                 |

## Laissé en l'état

| Défaut | Pourquoi on ne le corrige pas |
| ------ | ----------------------------- |
