# Flight Plan V2

A browser exhibition prototype with phone missions for the Red-headed Woodpecker and the Chimney Swift. Plain HTML, CSS and ES modules: no dependencies and no bundler.

- Live (GitHub Pages): https://anniapavli.github.io/flight-plan-prototype-v2/
- Develop: `npm run dev`. Test: `npm test`. Build: `npm run build` (writes `dist/`), then preview with `npm run serve:dist`.
- Hosting: `dist/` uses relative asset paths, so the same build works at a domain root (Netlify) and under a repository subpath (GitHub Pages). Pushing to `main` deploys to Pages through `.github/workflows/pages.yml`.
- Docs: `README_START_HERE.md` and `v2-spec/` (the current state is in `v2-spec/BUILD_STATUS.md`).
