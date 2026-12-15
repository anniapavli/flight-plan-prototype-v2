# MissionCard

The card a player taps to pick a bird's mission on the mission picker; one per bird, stacked with a 16px gap.

## Anatomy
- `fp-mission` in the bird's tint (`blush` or `sky-tint`), radius `radius-panel`, 12px padding and gap.
- Art panel 136px tall, radius `radius-art`, filled with an illustration (`assets/Birds/m2-wood.jpg`, `m2-swift.jpg`) cropped with `object-fit: cover`.
- Bird name in `card-title` (Lilita 24px) in the mission accent; the three challenges in `meta`, joined with middle dots.
- `fp-btn fp-btn--sm` labelled Let's play.

## Provide
The mission class, art image (decorative, `alt=""`), bird name, the three challenge names and the link to the mission intro.

## Don't
Don't show a score or progress here; the card is only a door into the mission.
