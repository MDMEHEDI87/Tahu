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

- `github-pages/` — Complete standalone web app ready for GitHub Pages (`index.html`, `styles/`, `js/`, `assets/`, `fonts/`, `package.json`, `vite.config.js`)
- `.github/workflows/deploy.yml` — Automatic GitHub Pages deployment workflow
- `app/src/main/assets/web/` — Identical copy bundled inside the Android preview wrapper so it runs live inside the mobile emulator with native Share Sheet support

## Running Locally (Web)

```bash
cd github-pages
npm install
npm run dev
```

Or serve `github-pages/` with any static server (e.g., `npx serve github-pages` or `python3 -m http.server 8000` inside `github-pages/`). All paths are relative (`./`) and require zero external CDNs.

## Deploying to GitHub Pages

1. Push this repository to GitHub on the `main` branch.
2. Open your repository **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Push to `main` (or trigger the **Deploy Romantic Letter to GitHub Pages** workflow manually). Your site will publish at `https://<your-username>.github.io/<repo-name>/`.

If you want to host the web folder as a standalone repository, upload the contents of `github-pages/` directly to the root of a new repo and enable **GitHub Pages → Deploy from branch (`main`, `/ (root)`)**.
