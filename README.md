# Stock Profit Converter

A small React app that estimates stock profit or loss in CAD. It uses a configurable USD-to-CAD rate and applies a 1.5% Wealthsimple-style FX fee to the converted profit amount.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To change the exchange rate or fee, edit `src/config/settings.js`.

## Deploy to GitHub Pages

The GitHub Actions workflow builds and deploys the app when changes are pushed to `main`. In the repository's **Settings → Pages**, set the source to **GitHub Actions**. The project site will be available at `https://<your-username>.github.io/stock-lens/`.
