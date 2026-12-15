# Button

The pill button that moves a player to the next screen; every screen has exactly one, pinned 40px (`space-40`) above the bottom edge.

## Use it for
- The one main action on a screen: Let's go!, Let's play, Confirm choice, Next challenge, Respond to the threat.
- Never two side by side. A second action is a back button in the top bar.

## Variants
| Class | Use when |
| --- | --- |
| `fp-btn` | Default. Takes the mission accent from an ancestor `.fp-wood` (`crimson`) or `.fp-swift` (`sky`), with its deep ledge (`button-crimson`, `button-sky`). |
| `fp-btn--ember` | Threat screens only: `ember` with `button-ember`. White on `ember` is 3.45:1, so keep the 21px Lilita label. |
| `fp-btn--welcome` | The welcome screen: 62px, `white` with `ember` label at 24px and `button-welcome` ledge. |
| `fp-btn--sm` | Inside a mission card: 50px, 19px label, 4px ledge. |
| `aria-disabled="true"` | Nothing picked yet: `sand` ground, `bark-soft` label, no ledge, and a label that says what to do (Pick one to continue). |

## Anatomy
56px tall (`button-height`), full width of the 20px screen gutter, radius `radius-button`, label in `button-lg` (Lilita One 21px), a hard 5px ledge in the accent's deep shade.

## States
- Pressed: drops 3px and loses its ledge, as if pushed into the page (an intentional addition: the screens show only the resting state).
- Focus: 3px `bark` outline, 3px offset.
- Disabled: see above. It stays visible so the player knows a button is coming.

## Provide
An `<a href>` when it navigates, a `<button>` when it acts on the screen. Short verb-first labels in sentence case, no full stop.

## Don't
- Don't put Ember text under 19px on Ember or white.
- Don't add icons inside the label.
