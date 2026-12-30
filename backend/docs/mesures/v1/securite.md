# Mesure v1 : sécurité (Ikram)

Code mesuré : tag `v1-final` (commit `6e01f2e`), dossier `backend/`, clone neuf.

Dates des mesures : 25/12/2026 (service d'analyse) et 26/12/2026 (image Docker). Les bases de vulnérabilités changent chaque jour : la date fait partie du résultat.

## Outils et commandes

| Outil                         | Version                                   | Commande                                                                           |
| ----------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------- |
| Gitleaks, npm audit, Trivy fs | Gitleaks 8.24.2, npm 10.9.9, Trivy 0.70.0 | `docker compose run --rm analyse` depuis `backend/infra/measure`, avec `MESURE=v1` |
| Trivy image                   | 0.70.0                                    | `trivy image --severity HIGH,CRITICAL --ignore-unfixed api-pfe:v1`                 |
| SonarQube                     | Community Build 26.11.0.134175            | export de `maintenabilite/sonarqube/`                                              |

## Précisions sur la comparaison (mesures complémentaires du 26/12/2026)

- Gitleaks : 0 avec `.gitleaks.toml` ; 54 avec la configuration par défaut sur l'historique de `v1-final`, toutes dans `docs/mesures/v0/sonarqube/sonar-issues.json` (faux positifs). La baisse vient de l'exclusion des rapports de mesure.
- npm audit avec npm 10.1.0, comme en v0 : 0 haute, 0 critique, 18 modérées. Le service d'analyse utilise npm 10.9.9.
- Image sans `--ignore-unfixed` : 12 vulnérabilités (11 HIGH, 1 CRITICAL), soit 8 CVE distinctes, toutes dans des paquets Debian de l'image de base, sans version corrigée. Aucune dans les paquets Node.
- Trivy fs : 0 CVE haute ou critique, 1 erreur de configuration HIGH (DS-0002, service d'analyse en root), corrigée après `v1-final`.

## Résultats

| Métrique                           | v0               | v1                                | Seuil      | Atteint       |
| ---------------------------------- | ---------------- | --------------------------------- | ---------- | ------------- |
| Secrets sur l'historique complet   | 54 faux positifs | 0                                 | 0          | Oui           |
| Dépendances hautes et critiques    | 11 paquets       | 0                                 | 0          | Oui           |
| Vulnérabilités du dépôt (Trivy fs) | 27               | 0                                 | 0          | Oui           |
| Vulnérabilités de l'image          | non mesurable    | 0 corrigeable ; 12 sans correctif | 0          | Partiellement |
| Vulnérabilités du code (SonarQube) | 1                | 0                                 | indicateur | -             |
| Security Hotspots (SonarQube)      | 0                | 0                                 | indicateur | -             |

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
- Le scan bloquant de l'image ignore les vulnérabilités sans correctif disponible : 12 restent au 26/12/2026.
- Après `v1-final`, deux défauts de contrôle d'accès trouvés par relecture ont été corrigés (réunions, historique des tâches).
- Restent à traiter : filtrage des données reçues, accès aux fichiers de rapport par projet, limite de tentatives de connexion, attribut `secure` du cookie.
- Ces outils détectent des vulnérabilités connues et ne remplacent pas des tests de sécurité applicative.
