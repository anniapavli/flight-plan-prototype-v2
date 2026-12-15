# StepList

The mission's three challenges as a numbered list, with the next one filled in the accent.

## Anatomy
An `<ol>` with 8px gap. Each row: mission tint, radius `radius-row`, padding 9px by 12px, a 34px number tile (radius `radius-chip`, accent, white `step-number`) and a `step-label`. The current row inverts: accent ground, white number tile with accent numeral, white label (6.63:1 on `sky`, 5.88:1 on `crimson`).

## Provide
The mission class, three labels, and which one is current (`aria-current="step"`).

## Don't
Don't make rows tappable; the button under the list starts the challenge.
