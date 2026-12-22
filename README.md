# A Letter for You — Israt Jahan Tanha

A mobile-first, candlelit vintage romantic proposal experience created by **Mehedi Hasan** for **Israt Jahan Tanha**.

It features:
- Antique wooden writing desk opening scene with a wax-sealed envelope, breaking seal, lifting flap, sliding letter, and unfolding paper transition
- Five separate book-style chapter pages navigated strictly with visible **Back** and **Next** arrow buttons (no swipe gestures)
- Complete bilingual toggle (**English** default / **বাংলা**) that preserves your current chapter and music playback
- Continuous soft synthesized felt-piano and warm string pad background music via Web Audio API (play/pause & mute/unmute, zero broken external MP3 links)
- Context-aware touch & click romantic particle effects (golden sparkles on paper, blooming petals on roses, drifting rose petals on background, glowing hearts)
- Respectful final question with exactly two options (**YES ❤️** and **I NEED MORE TIME**), featuring a celebratory rose shower or calm reassuring screen with a **Share Your Reply** button
- Local bundled fonts (`Playfair Display`, `Cormorant Garamond`, `Lora`, `Great Vibes`, `Noto Serif Bengali`) and locally stored artwork

## Project Structure

- `index.html`, `styles/`, `js/`, `assets/`, `fonts/`, `.nojekyll` — Root static site ready for immediate GitHub Pages hosting (`Deploy from a branch → main → / (root)`)
- `github-pages/` — Identical standalone copy (`package.json`, `vite.config.js`, `.nojekyll`, and all web files)
- `.github/workflows/deploy.yml` — Automatic GitHub Pages deployment workflow
- `app/src/main/assets/web/` — Identical copy bundled inside the Android preview wrapper so it runs live inside the mobile emulator with native Share Sheet support

## Running Locally (Web)

```bash
cd github-pages
npm install
npm run dev
```

Or serve the root folder with any static server (e.g., `npx serve .` or `python3 -m http.server 8000`). All paths are relative (`./`) and require zero external CDNs.

## Deploying to GitHub Pages

Both GitHub Pages methods work automatically (root `index.html` and `.nojekyll` prevent GitHub from showing `README.md`):

- **Option 1 (GitHub Actions — recommended):** Open repository **Settings → Pages → Source**, select **GitHub Actions**, and push to `main`.
- **Option 2 (Deploy from branch):** Open repository **Settings → Pages → Source**, select **Deploy from a branch**, pick **`main`** and **`/ (root)`**, and click **Save**.

Wait 1–2 minutes and hard-refresh `https://<your-username>.github.io/<repo-name>/`.
