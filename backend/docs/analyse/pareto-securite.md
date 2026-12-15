# Pareto des failles de sécurité (Ikram)

Source : `../mesures/v0/trivy/trivy-fs-v0.json` (Trivy 0.70.0, 27 CVE hautes et critiques). Données : `pareto-securite.csv`. Graphique fait dans Google Sheets.

![Pareto sécurité](pareto-securite.png)

| Paquet                                       | CVE      | Cumul  | Dépendance                  |
| -------------------------------------------- | -------- | ------ | --------------------------- |
| multer                                       | 7        | 25,9 % | directe (dépôt de fichiers) |
| mongoose                                     | 5        | 44,4 % | directe (accès MongoDB)     |
| brace-expansion                              | 5        | 63,0 % | indirecte                   |
| minimatch                                    | 3        | 74,1 % | indirecte                   |
| js-yaml                                      | 3        | 85,2 % | indirecte                   |
| proxy-addr, path-to-regexp, jws, body-parser | 1 chacun | 100 %  | indirectes                  |

## Lecture

- 5 paquets sur 9 concentrent 85 % des failles. Les deux premiers, multer et mongoose, sont des dépendances **directes** et font 44 % à eux seuls : ce sont les deux premières mises à jour à faire.
- Par gravité, mongoose et proxy-addr portent les 2 failles **critiques**.
- Un correctif existe pour 14 des 15 paquets signalés par npm audit : le défaut dominant n'est pas technique, c'est l'absence de mise à jour (voir `ishikawa-securite.md`).
