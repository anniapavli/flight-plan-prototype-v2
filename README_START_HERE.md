# Start here — Flight Plan V2

This is the self-contained local Claude Code visual integration project. Extract the ZIP, open this folder in Claude Code Desktop on your Mac, and start a new chat. Do not upload this full artwork archive into the Codex remote environment. Keep the original functional ZIP as a backup. Node 18+ is required; there are no npm dependencies.

1. Run `npm run dev` in the project folder and open the printed URL (default http://localhost:4173; use `PORT=4174 npm run dev` if occupied).
2. Paste the prompt in `prompts/01_PHYSICAL_VISUAL.md`. Review locally after Claude stops.
3. Only after approval, paste `prompts/02_MOBILE_VISUAL.md` in the same project.
4. Run `npm test` and `npm run build`; review final appearance and interactions locally. Do not publish until release checks pass.

Reference: `v2-spec/VISUAL_HANDOFF.md` (latest decisions), `INTERACTIONS.md` (functional contract), `CONTENT.md`, `PHOTOS.md`, `ASSETS.md`, `RESTORATION.md`. `design-system/` is the existing brand library; V2 decisions override earlier example layouts. No need to read the full reference archive or every design-system example.
