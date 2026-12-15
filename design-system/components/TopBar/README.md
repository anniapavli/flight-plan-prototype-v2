# TopBar

The bar across the top of every mission screen: a back button and a cream pill showing where the player is in the mission's three challenges.

## Anatomy
- 110px tall (`topbar-height`), starting 54px down (`space-54`) to clear the status bar, 20px side gutters, 12px gap.
- Back button: `fp-icon-btn`.
- Progress pill: `cream`, radius `radius-box`, `ledge-sm`. Label in `bar-label` (Lilita 15px) in the mission accent, then three 10px segments: filled with the accent up to the current challenge, `track` after it.

## Provide
- The mission class on the bar (`fp-wood` or `fp-swift`).
- The label: Mission intro, Challenge 1 of 3, Challenge 2 of 3, Challenge 3 of 3.
- How many segments are done (0–3), and an `aria-label` that says it in words.
- The back link.

## Don't
Don't add a title or a menu to the bar: the screen's own card carries the title.
