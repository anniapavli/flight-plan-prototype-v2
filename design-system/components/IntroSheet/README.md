# IntroSheet

The first screen of a mission: the bird in a big disc over its scene, and a cream sheet that introduces it and lists the challenges.

## Anatomy
- Scene background from `assets/Backgrounds/` filling the screen.
- `fp-hero-disc`: 236px (`hero-disc`) circle, 8px `cream` ring, the bird from `assets/Birds/hero-*.jpg`, centred 118px from the top.
- `fp-sheet`: `cream`, top corners `radius-sheet`, 478px tall from the bottom edge, padding 24/22/28, 12px gap. Title in `intro-title` in the accent, paragraph in `body-intro` (`bark-soft`), an `fp-steps` list, then a flexible spacer and `fp-btn` Start challenge 1.

## Provide
Mission class, scene, bird image, title (Meet the …), a two-sentence introduction with one memorable nickname or habit, and the three challenges.

## Don't
Don't scroll the sheet; keep the paragraph to two sentences so it fits.
