# Flight Plan V2 · Functional handoff

The project owner manually reviewed and approved Tests 01–03 and the subsequent refinements. Proceed to Claude Code visual integration. Preserve the approved gameplay and interaction logic.

The exhibition includes four activities, illustrated bird inspections, the shared arch and an internal simulated QR handoff. Protect the Woodland and Protect the Skies each include three challenges, feedback, replay and mission switching. Balcony pots align with the floor artwork. Both endings encourage physical takeaway cards and offer the same five optional digital cards within the phone. Photos and simulated resource QR graphics appear only on card backs. No outbound visitor links.

## Final validation

- npm test passed all 37 tests with zero failures or skips.
- npm run build succeeded. No blocking fixes were needed.
- Test 04 was skipped by request. Exhaustive accessibility, responsive and cross-browser validation remains unperformed.

## Handoff notes

Run npm run dev for local review. Some supplied illustrations are development-resolution previews. Follow LIGHTWEIGHT_TRANSFER.md and PROXY_ASSET_MANIFEST.csv when restoring full-resolution originals, then recheck alignment. Verify both photo sources, licences and credits before public release. Progress lasts only for the current page session.

## Claude handoff packaging

Independently reran 37/37 tests and production build successfully on the exported baseline. Restored original artwork using the manifest; all code and tests remain byte-identical to export. See RESTORATION.md and VISUAL_HANDOFF.md. Visual implementation and browser verification after restoration are still pending.

## Part 01 · Physical visual integration (Claude, awaiting owner review)

Presentation-only changes in `index.html`, `src/exhibit.css` (one scoped section at the end), `src/exhibit.js`, `src/promises.js`. Master artwork, hotspots, ids, state and mechanics unchanged.

- Close-ups: species-coloured top edge (crimson/sky/leaf, sunshine for the arch), pill eyebrows, one shared leaf success card for all four activity summaries (static ✓ glyphs replaced by the badge).
- Housing: title and optional guess share one row; styled prediction select. Read-reveal rows tinted for narrow layouts.
- Bird panels: model + pose toggle grouped on the left; status chip with plain-language meaning; Look for / Home / Food rows; separate How to help box. Same text.
- Arch: both existing bird illustrations flank the headline; renter-friendly line as a highlight; Pick Your Promise and Continue on Mobile as two paired actions (mobile tile reuses the master's illustrated QR crop).
- Promise cards: cream card on a sunshine mat with a short turn animation; back order is action → why it matters → resource + simulated QR → small Spot one in real life. Selected choice uses leaf border + check badge. Saved PNG uses the same order, Lilita One/Nunito, cream card layout; credit unchanged; no links.
- Reduced motion respected for all new motion.

Verified: `npm test` 37/37, `npm run build` OK. Browser checks at 1440×900 / 1280×900 / 393×852: no overlay overflow, bird wings toggle, arch → promise → Escape focus return, housing completion card, saved PNG content. `tests/*_browser.py` not run (Playwright not installed). Mobile missions not restyled; the shared promise viewer inside the phone only received the card styling.

### Part 01 · targeted refinements (awaiting owner review)

- Which Habitat Is a Home?: optional prediction box and dropdown removed (markup, `housing.js` references, styles). Each opened flap shows its result (Lilita, sky; leaf for the chimney) and explanation inside the reveal art's blank cream panel, 13–17px. Where the board is under ~900px wide (container < 940px, e.g. phones) the explanation can't fit legibly in the flap, so the flap shows the result only and the existing list under the board carries the explanation.
- Pull for Insects: all three facts appear as Moth / Fly / Gnat cards under the instructions on opening (built from the existing `data-fact` text). A caught insect's card gets a leaf ring + check. Pulling, catch swoop, status bar, completion and reset unchanged.
- Main exhibition: the artwork covers the viewport edge to edge at its own ratio (no letterbox, no distortion); the overflowing axis is centred on load and stays scrollable, scrollbars hidden. Hotspots are percentages of the same box.

Verified: `npm test` 37/37, `npm run build` OK. Browser measurements: hotspot drift ≤0.001% at 1440×900, 1920×820 and 393×852; at 1440×900 the scene fills with 90% of the width visible and no hotspot fully off-screen; flap text fits in all three flaps at 1440×900 (15px) and 1024×768 (13.7px); fallback list at 393 wide; Pull fits without scrolling at 1440×900; Pull completion and reset OK. Known trade-off: very wide viewports (e.g. 1920×820) show ~76% of the height, so top/bottom hotspots are partly cut until scrolled.

### Part 01 · final corrections (awaiting owner review)

- Pull for Insects: bottom feedback bar removed visually (kept as a screen-reader-only status so catches are still announced); a failed pull shows "Pull farther" under that insect. On desktop the three fact cards (leaf ring + check when explored) and the completion card sit in a column beside a larger board (≈890px wide at 1440×900, was ≈750px); below 960px they stack above/below. Pull buttons stay centred under their insects (0px offset measured). Mechanics, swoop, completion and reset unchanged.
- Main exhibition: replaces the previous edge-to-edge cover. On landscape/desktop the whole artwork fits inside the viewport at its own ratio with no scrolling or cropping; any spare edge shows a blurred extension of the same artwork. Portrait phones keep the approved sideways pan (Part 02).
- Overlays: flap completion card moved into the header row; board and Pull stage sized from viewport height; tighter promise card on screens ≤860px tall. In-flap text threshold now follows board width (≥880px, 13–17px).

Verified: `npm test` 37/37, `npm run build` OK. Measured no scroll overflow at 1440×900, 1366×768 and 1280×800 for the scene and all overlays, including completed flaps and Pull states and the promise card back; flap text fits in all three flaps at each size.

## Part 02 · Mobile visual integration (Claude, awaiting owner review)

Presentation changes in `src/mobile.css` (one scoped section at the end), `src/mission.js`, `src/arch.js` (mission card markup), `src/swift.js` (sprite paths, view labels), `src/promises.js` (chip scroll-into-view in the phone). Mechanics, state, routing and the physical exhibition unchanged.

- V1 removed from the missions: intro/completion now use the mission's own V2 scenes (woodland base → restored future; chimney exterior → community garden) instead of DS `bg-woodland`/`bg-dusk`. Picker cards show the V2 environment with the V2 bird in front (replaces the `m2-*.jpg` drafts, incl. the forked-tail swift). Air insects use the restored B05 moth/fly/gnat.
- One control language for all six challenges: cream pills on a sand ring with a ledge; current pick = 4px accent ring (+ check badge for selected plants); locked correct answer keeps a leaf ring; Check is an accent outline so Continue stays the only primary.
- Scenes stay dominant: chimney controls gather at the bottom; tree/plan landscapes flex to the space left; balcony options in one row of five. Pot, planting-spot, cap and pan geometry untouched (pots measured at 1/6, 1/2, 5/6 across at 393 and 375 wide).
- Completion: compact hero, takeaways (legacy global `li` margin removed), single-line next-mission button, and both links on screen. Digital promise viewer in the phone: one swipeable chip row (opened card centred), tighter card back.

Verified: `npm test` 37/37, `npm run build` OK. At 393×852 both missions were played through every step incl. wrong answers: no phone scroll at any state, intro, completion, or any card back in the digital viewer. Back, next mission, replay route, card return (focus back on "Choose a digital card"), mission selection and return to exhibition checked. At 375×667 screens scroll vertically (70–146px) with no horizontal overflow. Python browser suites not run (Playwright not installed).

## Refinement pass 3 · Exhibit copy, phone frame, full-bleed scene (awaiting owner review)

- Physical activities: no completion pop-ups. Each activity's explanation is permanent copy (`.station-why`) under its title and instructions. Housing puts it beside the title and Pull shrinks its board slightly, so neither adds height. The four completion summaries stay in the DOM as screen-reader-only status (`sr-only`) and still drive the completion logic. The scroll-to-summary code in `exhibit.js` and `main.js` was removed.
- Exhibition scene, landscape windows: full-bleed cover with no blurred fill. The artwork crops evenly at the edges (about 5% a side at 16:10, more at 4:3) and hotspots scale with it.
- Phone on desktop: always laid out at 393 × 852 and scaled to fit the window (`--phone-scale`, set in `mission.js`), so it no longer reflows or scrolls in shorter windows. The short-phone compact rules now apply only on real phones (≤700px wide). Challenge feedback keeps its space from the start, so a message no longer moves the scene or the Continue button.

Verified: `npm test` 37/37 and `npm run build` OK. All four physical activities were played to completion: no overlay scroll at 1440×900 and 1280×800, and before completion at 1366×768. Both missions were played through every step, including wrong answers, at 393×852 and on desktop at 1366×700 (phone scale 0.78): no phone scroll, and the scene and Continue keep their positions. At 375×667 the woodland intro and first challenge still scroll 76–94px. `tests/physical_browser.py` still expects visible summaries and the removed prediction select, so it needs updating; it was not run (Playwright not installed).

## Final mobile layout and IA pass (awaiting owner review)

- Picker: the woodpecker card now uses the flying sprite (`B06_W02`) over the woodland, sized to match the swift card.
- Phone frame (desktop): always 393 × 852, scaled to fit, explicitly centred, and never scrollable. The frame layer (`#mobile`) is `overflow:clip`, so focus or `scrollIntoView` can no longer nudge it. Measured the same size and position on every screen and state at 1280×720, plus size and centring at 1920×1080. Real phones (≤700px wide) fill the viewport without a border.
- Shared challenge layout (all six, balcony benchmark): header → question → scene → grouped controls → reserved feedback → CTA. Each challenge screen is exactly one screen tall with 10px rhythm and Continue anchored at the bottom (top at 766 of 852). Feedback space is sized to the longest message for each screen. The scene takes the remaining space. Controls no longer change size between enabled, picked and locked states.
- No blurred copies in the phone. Woodland planting uses the balcony pattern: the clearing starts at the top, with spots re-expressed from its top edge (measured at the same 0.571/0.801 position on the artwork). Trees and plans show a clean landscape band over the sharp woodland scene. Their clue card keeps one height and decisions sit two-up.
- Save a Nesting Site: the rooftop is drawn from the inspection area, so the chimney mouth and cap always line up. The interior cutaway fills the same area. Exterior and interior controls sit directly under it, with two-up decisions, reserved feedback and Continue in the lower group. No element moves across view switches or any outcome.
- Small JS presentation changes: woodland challenges use the woodland base as background (`mission.js`), and the swift's interior no longer replaces the rooftop background (`swift.js`).

Verified: `npm test` 37/37, `npm run build` OK. Both missions played through every step and outcome at 393×852: no scroll, and scene/controls/feedback/CTA positions constant (the only change is the balcony's plant options hiding on success, as before). At 375×667, screens scroll with every element reachable and the scenes keep usable sizes.

## Mobile layout correction (supersedes the "Final mobile layout and IA pass" above; awaiting owner review)

- Backgrounds restored to the approved treatment: woodland challenges use the blurred extension of the current scene and softly masked landscapes again. The swift interior again uses its blurred backdrop. The earlier JS edits to `mission.js` and `swift.js` are reverted, and the previous layout CSS was removed.
- One shared grid for all six challenges (`src/mobile.css`, final section). Rows from the top: topbar, title and instructions, inspection note, feedback, then the scenery. Grouped controls and the CTA sit at the bottom. The scenery spans the note and feedback rows, so notes and feedback reveal downward over its top edge (`reveal-down`, honours reduced motion) and never push the artwork, controls or CTA. All persistent buttons sit in the bottom group: views, decisions, plant options, reset/check, tree arrows and the clue card with its decisions. Continue is anchored at 766 to 832 on every challenge.
- Save a Nesting Site: chimney art in place (mouth and cap aligned to the background as before). Exterior/Interior, then two-up decisions, then Continue at the bottom. The inspection note and feedback sit under the title.
- Kept from earlier passes: the flying woodpecker on the picker, the centred and scaled non-scrolling desktop frame (`#mobile` and `.phone` use `overflow:clip`), and stable button sizes.

Verified: `npm test` 37/37, `npm run build` OK. At 393×852, both missions were played through every outcome. Scenery, bottom controls and CTA never moved, there was no scroll, the pots stayed at 1/6, 1/2 and 5/6 across, and the planting spots stayed at the same place on the clearing. At 1280×720 the frame was identical across the swift mission, completion, the digital card and its return, and the switch to the woodpecker. At 375×667 the screens scroll where needed, with every control reachable.

## Final mobile polish (awaiting owner review)

- Blur softened: blur(12px)/brightness .82, with taller feathered masks on the clearing, tree landscapes and chimney cutaway.
- Feedback no longer covers key art. On Save a Nesting Site the rooftop, chimney and cap sit 110px lower (cap 332–516 at 393×852, feedback ends by about 330), and the uncovered top is the same scene blurred and feathered in. On Skip the Spray the insects sit below the feedback (topmost insect at y≈430).
- No empty placeholder boxes. The clue card and inspection note size to their content, and decision buttons wrap to fit their labels. The tree landscapes are anchored to the top of the scene area, so clue size changes never move them.
- Completion: the digital-card and replay buttons share a row when both fit; at 393 wide they stack at equal full width above the primary button.

Verified: `npm test` 37/37, `npm run build` OK. At 393×852 both missions were played to completion: no scroll, and the controls, CTA and artwork stayed in place.

## Trees and plans regression fix (awaiting owner review)

- Cause: the clue card's base vertical stack (`.m-clue`, column) had been overridden with wrap rules and fixed minimum heights. Its details and decisions flowed into extra columns off the right edge. Those overrides are removed, so the card again stacks the counter, then the details, then full-width decisions, at its natural size.
- Arriving at a tree or plan now inspects it automatically (`autoInspect` in `mission.js` dispatches the existing `inspect` action), so details and decisions show without a tap. Decision rules and completion requirements are unchanged: plans still unlock "Choose this plan" only after all three are inspected.
- Verified at 393×852: every tree and plan, arrival, navigation back and forth, each decision (retry, caution, success) and completion of both challenges. No overflow; all decision buttons visible and working; no scroll; Continue fixed. At 375×667, no horizontal overflow and all buttons are reachable. `npm test` 37/37, build OK.

## Physical exhibition corrections (awaiting owner review)

- Match the Food: the per-match fact cards are gone. The three foods (beetles, acorns and other nuts, fruits and berries) are now part of the permanent explanation under the title. The status line confirms each match by name ("1/3 joined · ✓ Beetle joined."). Matching and completion are unchanged.
- Which Habitat Is a Home?: the flap text sits inside each reveal's cream panel, clear of the hinges and border, with inner padding and slightly smaller type that scales with the board. Checked at 1440×900, 1280×800 and 1366×768: all three texts fit with at least 11px to spare on every side.
- Pull for Insects: the three fact cards are vertically centred on the board (the midpoints match at all three sizes) and stay centred after all three pulls. The board, Pull buttons and card widths are unchanged.
- `npm test` 37/37, build OK.
- Habitat follow-up: each flap's text box is now the exact cream panel of its own reveal art (measured from the artwork), with even padding, so heading and copy centre individually. Left/right and top/bottom gaps match to within 1px for all three flaps at 1440×900, 1280×800 and 1366×768. Tests 37/37, build OK.

## Mobile Pick Your Promise navigation (awaiting owner review)

- The five-option row inside the phone already scrolled natively for touch and horizontal trackpad swipes. `promises.js` now adds mouse dragging (a drag never counts as a choice) and turns a vertical wheel over the row into a sideways scroll. Both apply only inside the phone, and only the row moves. In CSS, the end cards snap fully into view, and snapping pauses during a mouse drag.
- Checked at 393×852: wheel and mouse drag in both directions reach the first and last cards fully, and both can be selected. Selection works on cards 2–4 and the card flips both ways. The phone frame did not move, and there was no page or phone overflow. Tests 37/37, build OK.

## Production build for Netlify (2026-12-15)

- `npm test` 37/37, `npm run build` OK → `dist/` (index.html, src, design-system, artwork, netlify.toml; 168 files, 133 MB).
- No site-root paths remain in `dist`; all 51 static asset references resolve. The built folder was served locally and every exhibition station plus both mobile missions were run through to completion: 0 failed requests, 0 broken images. Fonts (Lilita One, Nunito) load from Google Fonts, and both promise-card photos load.
- Not deployed: no Netlify CLI or login on this machine. Upload `dist/` manually via Netlify Drop as a new site, separate from V1.
- Open before public release: the photo credit still reads "source to be confirmed" (see CLAUDE.md: public release requires photo provenance).
