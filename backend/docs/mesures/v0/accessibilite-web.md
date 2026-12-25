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

## Constats principaux (accessibilité)

Les audits Lighthouse en échec sur l'accessibilité concernent notamment :

- contraste insuffisant entre le texte et le fond (`color-contrast`) ;
- éléments de formulaire sans libellé associé (`select-name`, sur le sélecteur Swagger) ;
- ordre des titres non séquentiel (`heading-order`) ;
- cibles tactiles trop petites/rapprochées (`target-size`) ;
- absence de balise `<meta name="viewport">` adaptée (`viewport`).

Ces constats portent sur la page Swagger UI exposée par l'API (périmètre `/api-docs`).
