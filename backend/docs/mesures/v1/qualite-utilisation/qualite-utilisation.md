# Mesure v1 : qualité à l'utilisation (responsable : Fourat)

**Statut : À COMPLÉTER (collecte des réponses par Fourat — aucune réponse inventée).**

## Protocole (identique à v0)

- Instrument : questionnaire défini en phase Define, identique à v0 — voir [questionnaire](../../questionnaire.md).
- Scénario (identique) : S1 s'inscrire/se connecter ; S2 créer un projet PFE (3 acteurs) ; S3 créer sprint/US/tâche puis changer l'état de la tâche ; S4 téléverser une version de rapport et la retrouver ; S5 consulter le tableau de bord.
- Contexte de mesure v1 : **staging** (v0 mesuré en local npm, car aucun Compose applicatif à v0 — voir contrat/mesure v0). Scénario et questions inchangés.
  - Le staging est déployé sur la VM Azure `68.221.168.37` par le workflow `Deploy staging` (smoke test `/health` = 200). L'API y est joignable sur le port 3000 une fois la règle entrante ouverte dans le NSG Azure, ou via un tunnel SSH (`ssh -L 3000:127.0.0.1:3000 azureuser@68.221.168.37`).
  - **Si le staging ne fonctionne pas ou n'est pas joignable** : exécuter la même mesure **en local** sur un clone neuf du tag `v1-final`, après `cp .env.example .env` et `docker compose up --build` depuis `backend/` (API sur `http://localhost:3000`). Le protocole, le scénario S1–S5, les questions et les seuils restent identiques ; le contexte réellement utilisé (staging ou repli local) doit être indiqué avec les résultats, sans inventer de réponses ni de mesures.
- Cible : au moins **5 réponses complètes**.
- Seuils (contrat ISO/IEC 25019) : réussite complète ≥ 80 % ; SUS moyen ≥ 68/100 ; SEQ moyen ≥ 5,5/7.
- Méthodes de calcul (identiques à v0) :
  - **Réussite complète** : nb de réponses « oui, complètement » / nb de réponses.
  - **SEQ** : moyenne des notes de facilité (1–7).
  - **SUS** : pour chaque répondant, items impairs = réponse − 1, items pairs = 5 − réponse ; somme × 2,5 ; puis moyenne.
  - **Temps** : médiane des durées (minutes).
  - **Rang moyen** : moyenne des rangs (1 = plus important).

## Résultats v1

| Métrique | v0 | v1 | Seuil | Atteint |
|---|---:|---:|---:|---|
| Réussite complète du scénario | 2/5 (40 %) | À COMPLÉTER | ≥ 80 % | À COMPLÉTER |
| SEQ moyen (facilité, 1–7) | 5,8/7 | À COMPLÉTER | ≥ 5,5/7 | À COMPLÉTER |
| SUS moyen (0–100) | 75/100 | À COMPLÉTER | ≥ 68/100 | À COMPLÉTER |
| Temps médian du scénario | 12 min | À COMPLÉTER | Indicatif | — |

Nombre de réponses complètes : **À COMPLÉTER** (objectif ≥ 5).

## Collecte (à faire par Fourat)

- [ ] Diffuser le questionnaire (même questions que v0) aux participants, sur le **staging** (ou en repli local `docker compose up` depuis `v1-final` si le staging est indisponible, en le signalant).
- [ ] Recueillir au moins 5 réponses complètes.
- [ ] Exporter les réponses en CSV (réponses anonymisées, sans horodatages) dans ce dossier.
- [ ] Renseigner les résultats agrégés ci-dessus et l'analyse (voir modèle ci-dessous).

## Analyse (à compléter après collecte — même méthode que v0)

Fichier d'analyse à produire : `analyse-questionnaire-v1.csv` (même structure que v0 : `metrique,valeur_v1,cible_v1,atteint_v1,note`).

Points à vérifier lors de l'analyse (rappel v0) :
- confirmer le calcul SUS par répondant (cohérence avec export) ;
- distinguer réussite complète autonome vs partielle/assistée ;
- signaler toute différence avec v0 (contexte staging vs local, profil répondants, réponses simulées éventuelles — **aucune réponse simulée n'a été produite par l'agent**).

## Références

- Questionnaire (protocole identique) : [../../questionnaire.md](../../questionnaire.md)
- Mesure v0 : [../../v0/qualite-utilisation.md](../../v0/qualite-utilisation.md)
- Analyse v0 : [../../v0/questionnaire/analyse-questionnaire.csv](../../v0/questionnaire/analyse-questionnaire.csv)
- Contrat qualité : [../../../contrat-qualite.md](../../../contrat-qualite.md)
