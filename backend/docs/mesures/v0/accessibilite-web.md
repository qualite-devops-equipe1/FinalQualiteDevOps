# Mesure v0 : accessibilité et qualité web (responsable : F)

Code mesuré : tag `v0-baseline` (commit `3e8fb94`), page `/api-docs` (Swagger UI) servie par le backend.

## Outil et commande

- Lighthouse 12.8.2 (CLI) avec Chromium headless, exécuté dans un conteneur `node:22-bookworm-slim` (Chromium installé via apt).
- Catégories mesurées : performance, accessibilité, bonnes pratiques, SEO.

```bash
npx -y lighthouse@12.8.2 http://localhost:3000/api-docs \
  --chrome-flags='--headless --no-sandbox --disable-gpu' \
  --output=json --output=html \
  --output-path=backend/docs/mesures/v0/lighthouse/lighthouse-api-docs \
  --only-categories=accessibility,best-practices,seo,performance \
  --quiet
```

## Résultats

| Catégorie | Score v0 |
|---|---:|
| Accessibilité | 82 / 100 |
| Bonnes pratiques | 93 / 100 |
| SEO | 80 / 100 |
| Performance | 34 / 100 |

Rapports bruts : [`lighthouse/lighthouse-api-docs.report.json`](lighthouse/lighthouse-api-docs.report.json) et [`lighthouse/lighthouse-api-docs.report.html`](lighthouse/lighthouse-api-docs.report.html).

## Lecture

La page mesurée (`/api-docs`) est l'interface Swagger UI fournie par le backend comme page de test/documentation de l'API. Ce n'est pas un frontend produit de l'application ; il n'y a donc pas d'amélioration prévue sur cette page dans le cadre du projet.
