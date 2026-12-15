# ResultDialog

The celebration card after a challenge: a green check badge, a headline, what the player did, one bird fact, and the button to the next challenge.

## Anatomy
- Over the scene, an `fp-scrim` (`scrim`) darkens the background.
- `fp-result`: `cream`, radius `radius-dialog`, padding 70px top (room for the badge) and 22px sides, centred text, 10px gap, `ledge-dialog`. Placed 214px from the top of the screen, inside the 20px gutter.
- Badge: 108px `leaf` disc with an 8px `cream` ring, half above the card, white check.
- Headline in `result-title` (`leaf`), line in `body-strong`, then an `fp-fact` box and an `fp-btn` 8px below.

## Provide
Headline (two or three words with an exclamation mark: Great home!, Great catch!), a line that repeats what the player did or scored (10 of 10 insects caught), a fact, and the next link.

## Variants
Retry results use the same card; the headline is Not quite and the button reads Try again. (W7b and S4b in the canvas.)

## Don't
Don't add a close button: the only way on is the button.
