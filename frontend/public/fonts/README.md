# Quantix Font Family

**Quantix** (by Arterfak Project) is a commercial/indie typeface not hosted on Google Fonts or public CDNs.

The app already declares `@font-face` for `'Quantix'` in `frontend/src/styles/index.css` with a matching geometric tech fallback (`'Quantico'`, `'Space Grotesk'`).

To activate the exact **Quantix** font files locally or in production:

1. Place your legally obtained font files in this directory:
   - `frontend/public/fonts/Quantix.woff2` (preferred)
   - `frontend/public/fonts/Quantix.ttf` (optional fallback)
2. Refresh the app - the browser will automatically switch to `Quantix`.
