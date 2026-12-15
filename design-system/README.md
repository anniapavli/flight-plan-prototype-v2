Flight Plan is a bright, chunky, friendly system for a children's bird-conservation experience: a physical exhibit and a phone game with two missions, the Red-headed Woodpecker and the Chimney Swift. Everything sits on cream cards with big rounded corners and hard ledge shadows, over flat full-colour illustrations, and each bird owns one colour.

## Content fundamentals

- **Talk to the player as "you", in short sentences a 7–11-year-old can read aloud.** "Two birds need your help." "Pick a bird to help. Each mission has three challenges."
- **Sentence case everywhere**, including buttons and titles: "Choose your mission", "Next challenge". Capitals only through CSS in `fp-chip` and `fp-eyebrow`.
- **Buttons start with a verb or a cheer:** Let's go!, Let's play, Confirm choice, Start challenge 1, Respond to the threat. No full stops.
- **Celebrate, then teach.** Results open with two or three words and an exclamation mark (Great home!, Great catch!), repeat what the player did, then give one true fact under "Did you know?".
- **Be kind when a pick is wrong.** "Not quite", then the reason, then "Try another plan." Never "Wrong".
- **Threats are real but never scary.** Name them plainly (Urban development, Insecticide spraying) and end on what the player can do: "Choose how to respond."
- **Name birds in full** (Red-headed Woodpecker, Chimney Swift) at least once per screen they appear on.
- **No emoji, ever.** Pictures come from the illustration set; icons are simple stroke drawings.

## Colour

- **Each mission owns an accent.** Woodpecker screens use `crimson` with `crimson-deep` ledges and `blush` tints; swift screens use `sky` with `sky-deep` ledges and `sky-tint` / `sky-pale` tints. Set `.fp-wood` or `.fp-swift` on the screen and every component follows. Never mix the two accents on one screen; the mission picker is the only place both appear.
- **`ember` is the brand's own orange**: threats (chip, icon tiles, the Respond button), the welcome screen and the exhibit arch. White on `ember` is 3.45:1, so only large bold text (Lilita 19px or more) goes on it.
- **`leaf` means success**: the result badge and headline only.
- **`cream` is the surface** of every card, bar, sheet and dialog. Text is `bark` (12.7:1 on `cream`) or `bark-soft` (7.5:1). Never pure black.
- **`sunshine`** is the exhibit wall and the illustration ground. It is never text.
- **Disabled** is `sand` with `bark-soft` text; the empty progress track is `track`.
- Every pair above passes WCAG AA for the size it is used at. One known failure: the welcome subtitle ("Two birds need your help.", `cream` at 18px on the orange cover sky) measures about 2.6:1. Put it on a `cream` pill or darken the art behind it before shipping.

## Type

- **Two Google Fonts.** Lilita One (`--font-display`) for every title, button, label and number; Nunito 600–800 (`--font-body`) for reading text. Load: `https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@600;700;800&display=swap` (`components/bundle.css` imports it).
- Lilita One has one weight; never fake bold. Nunito is never lighter than 700 on screen; 800 for short emphasis lines (`body-strong`, `lead`, `meta`, `step-label`).
- Use the named styles: `hero-title` 88 / `result-title` 34 / `alert-title` 32 / `intro-title` 27 / `page-title` 26 / `card-title` 24 / `question` 23 / `button-lg` 21 / `option-title` 19 / `fact-title` 17 / `bar-label` 15 for display; `lead` 18 / `body-strong` 16 / `body` 15 / `body-intro` 14.5 / `body-sm` 14 / `caption` 13.5 / `meta` 13.5 / `chip` 13 / `eyebrow` 12 for body.
- Display line height stays tight (0.92–1.1); body text breathes at 1.35–1.45.

## Layout and spacing

- Phone screens are designed at 393 × 852 (`screen-width`, `screen-height`, iPhone 15).
- **20px gutter** (`space-20`) on both sides for every card and button.
- The top bar starts 54px down (`space-54`) and is 110px tall in all (`topbar-height`). Content cards start at 124–128px.
- **One pinned primary button** per screen, 40px (`space-40`) above the bottom edge.
- Inside cards: 22px padding for dialogs and sheets (`space-22`), 14×18 for the question card, 10px for choice cards. Stack cards 12px apart (`space-12`).
- Touch targets are at least 44px (`tap-min`).

## Shape, depth and states

- **Big radii, scaled to the object**: `radius-chip` 12 → `radius-thumb` 18 → `radius-card` 26 → `radius-panel` 32 → `radius-dialog` 34 → `radius-sheet` 36. Buttons and discs are full pills.
- **Hard ledges, never blur.** Cards sit on a 3–8px `ledge-*` shadow in `rgba(74,37,17,…)`; buttons sit on a 4–6px ledge in their accent's deep shade (`button-crimson`, `button-sky`, `button-ember`). No gradients.
- **Rings**: discs and badges get an 8px `cream` ring (3px on the small check badge) so they read over any illustration.
- **Selected** = a 4px accent border plus a check badge (never colour alone). **Pressed** buttons drop 3px and lose their ledge. **Focus** is a 3px solid `bark` outline at 3px offset, which holds 3:1 on every surface in the system. **Disabled** stays visible and says what to do (Pick one to continue).
- Result dialogs sit on `scrim` over the scene.
- No motion is defined in the screens yet. Keep any you add short and bouncy, and honour reduced motion.

## Imagery

- **Flat, full-colour vector illustrations**: bold simple shapes, no outlines, one darker tone per shape for shading, no gradients or textures. The palette matches the colour tokens.
- Scenes fill the phone behind the UI (`assets/Backgrounds/`); keep the top 110px and the bottom third quiet, because UI sits there.
- Birds are drawn accurately, so children can recognise them outside: the Red-headed Woodpecker's whole head and neck are crimson down to a clean line, with big white wing patches; the Chimney Swift is a sooty cigar with long swept-back crescent wings and a short stubby tail.
- Pictures are decorative (`alt=""`) when the text beside them says the same thing.
- The images in `assets/` are first-draft AI renders: use them for layout and replace them with final illustration. The swift in `hero-swift`, `pt-swift` and `m2-swift` has a forked, swallow-like tail and must be redrawn.

## Iconography

- No icon library: a handful of inline SVG stroke icons on a 24-unit grid, round caps and joins, `fill: none`, stroke width 2.4 (chips and alert tiles), 3 (back chevron, success check) or 3.5 (small check badge).
- The set: back chevron `M15 5l-7 7 7 7`; check `M5 12.5l4.5 4.5L19 7.5`; success check `M6 12.5l4 4 8-9`; alert triangle `M12 3l10 18H2L12 3z` + `M12 10v5M12 18v.5`; map pin `M12 21s-7-5-7-11a7 7 0 0 1 14 0c0 6-7 11-7 11z` with a 2.5 circle at 12,10.
- Icons are `bark` on light grounds and `white` on accent grounds, always `aria-hidden="true"` beside text or inside a labelled button.

## Building with it

- Load `tokens.css`, then `components/bundle.css` (which pulls in the two fonts). Every component is a set of `fp-` classes on plain HTML, documented under Components with a live preview; copy the markup from a preview.
- Put `.fp-wood` or `.fp-swift` on each mission screen's root.
- Use real elements: `<a href>` to move between screens, `<button>` for picks (`aria-pressed`), `<ol>` with `aria-current="step"` for step lists, `role="dialog"` on the result card.
- These rules come from the phone screens M1, M2, W6, W7, W8, S1, S3 and S7. The exhibit (the website-sized installation) shares the colours, type, ledges and rings; give its own components a page here when it is built.
