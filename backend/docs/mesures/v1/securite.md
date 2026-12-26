# Mesure v1 : sécurité (Ikram)

Code mesuré : tag `v1-final` (commit `6e01f2e`), dossier `backend/`, clone neuf.

Dates des mesures : 25/12/2026 (service d'analyse) et 26/12/2026 (image Docker). Les bases de vulnérabilités changent chaque jour : la date fait partie du résultat.

## Outils et commandes

| Outil                         | Version                                   | Commande                                                                           |
| ----------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------- |
| Gitleaks, npm audit, Trivy fs | Gitleaks 8.24.2, npm 10.9.9, Trivy 0.70.0 | `docker compose run --rm analyse` depuis `backend/infra/measure`, avec `MESURE=v1` |
| Trivy image                   | 0.70.0                                    | `trivy image --severity HIGH,CRITICAL --ignore-unfixed api-pfe:v1`                 |
| SonarQube                     | Community Build 26.11.0.134175            | export de `maintenabilite/sonarqube/`                                              |

npm était en version 10.1.0 à v0 : c'est le seul écart d'outil.

## Résultats

| Métrique                           | v0               | v1  | Seuil      | Atteint |
| ---------------------------------- | ---------------- | --- | ---------- | ------- |
| Secrets sur l'historique complet   | 54 faux positifs | 0   | 0          | Oui     |
| Dépendances hautes et critiques    | 11 paquets       | 0   | 0          | Oui     |
| Vulnérabilités du dépôt (Trivy fs) | 27               | 0   | 0          | Oui     |
| Vulnérabilités de l'image          | non mesurable    | 0   | 0          | Oui     |
| Vulnérabilités du code (SonarQube) | 1                | 0   | indicateur | -       |
| Security Hotspots (SonarQube)      | 0                | 0   | indicateur | -       |

## Comparaison des paquets

Les 9 paquets signalés par Trivy à v0 (multer, mongoose, brace-expansion, minimatch, js-yaml, proxy-addr, path-to-regexp, jws, body-parser) n'ont plus de vulnérabilité haute ou critique.

## Actions réalisées

- Configuration `.gitleaks.toml` pour exclure les faux positifs des rapports de mesure.
- Mise à jour des dépendances vulnérables, dont mongoose, multer et zod.
- En-tête `X-Powered-By` désactivé, mot de passe du seed lu dans une variable d'environnement.
- npm retiré de l'image d'exécution.
- Jobs Gitleaks, npm audit et Trivy dans le pipeline.

## Limites

- 18 alertes npm audit modérées restent.
- Le scan de l'image ignore les vulnérabilités sans correctif disponible.
- Ces outils détectent des vulnérabilités connues et ne remplacent pas des tests de sécurité applicative.
