# Stock Profit Converter

A small React app that estimates stock profit or loss in CAD. It uses a configurable USD-to-CAD reference rate and applies the configured FX conversion fee separately to the buy and sell conversions. The estimate assumes the trade is funded in CAD and USD sale proceeds are converted back to CAD. Keeping USD in a USD account can avoid repeated conversion fees.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To change the exchange rate or fee, edit `src/config/settings.js`.

## Deploy to GitHub Pages

The GitHub Actions workflow builds and deploys the app when changes are pushed to `main`. In the repository's **Settings → Pages**, set the source to **GitHub Actions**. The project site will be available at `https://<your-username>.github.io/stock-lens/`.
