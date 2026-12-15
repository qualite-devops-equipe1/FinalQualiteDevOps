# Ishikawa : dépendances vulnérables (Ikram)

**Effet :** 11 paquets vulnérables, 27 CVE hautes et critiques (npm audit, Trivy, v0).

![Ishikawa sécurité](ishikawa-securite.png)

| Branche      | Cause                                     | Preuve                                                                                                     |
| ------------ | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Méthode      | Dépendances jamais mises à jour           | Correctif disponible pour 14 vulnérabilités sur 15 (npm audit)                                             |
| Méthode      | Alerte de sécurité ignorée                | PR Dependabot « Bump jws from 3.2.2 to 3.2.3 » (commit `f8edc7b`, 05/12/2025) jamais fusionnée dans `main` |
| Moyens       | Aucun audit automatique, aucune CI        | npm audit et Trivy lancés pour la première fois en Measure                                                 |
| Moyens       | Détection de secrets non configurée       | 54 faux positifs Gitleaks                                                                                  |
| Mesure       | Aucun seuil de sécurité                   | Aucun contrôle avant le contrat de Define                                                                  |
| Main-d'œuvre | Personne n'est responsable de la sécurité | Aucun rôle défini dans le projet d'origine                                                                 |
| Main-d'œuvre | Corrections sans relecture                | 4 commits de correction poussés directement sur `main`                                                     |
| Matière      | Secrets et informations exposés           | `password123` en dur (seed, Swagger) ; en-tête `X-Powered-By` (S5689)                                      |
| Matière      | Dépendances directes exposées             | mongoose (critique), multer et zod reçoivent les données des utilisateurs                                  |
| Milieu       | Pression de la soutenance                 | 14 PR fusionnées en 3 semaines (16/11 – 06/12/2025)                                                        |
| Milieu       | Aucune maintenance après le projet        | Dernier commit le 27/03/2026                                                                               |

**Cause racine : aucun contrôle automatique et régulier des dépendances.** Sans pipeline, personne ne voit les alertes, et même un correctif proposé automatiquement (Dependabot) n'est jamais intégré.

**Réponse DevOps :** chantier 4.7 DevSecOps (npm audit, Trivy et Gitleaks bloquants dans le pipeline, mise à jour des dépendances) et 4.1 (relecture obligatoire, pour ce que les outils ne voient pas, comme `password123`).
