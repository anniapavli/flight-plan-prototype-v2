# ChoiceCard

One answer in a challenge: a tappable card with a picture, a name and a short description. Three sit in a column, 12px apart.

## Anatomy
- `fp-choice` (a real `<button>`): `cream`, radius `radius-card`, 10px padding, a 4px border that is transparent until picked, `ledge-md`.
- Thumbnail 88px (`thumb`), radius `radius-thumb`, on `butter` (woodpecker) or `sky-pale` (swift), holding an icon from `assets/Icons/`.
- Title in `option-title`, description in `caption`.
- Check badge: 34px disc in the accent, `cream` ring, white check, pinned over the top right corner. It shows only when picked.

## States
- Unpicked: `aria-pressed="false"`.
- Picked: `aria-pressed="true"`: accent border plus the check badge. Only one card is picked at a time; picking another moves the badge. The colour never carries the state alone: the badge does too.
- Focus: 3px `bark` outline.

## Provide
Picture, title, one-line description, and whether it is picked. The confirm button below the list stays disabled (Pick one to continue) until a card is picked.

## Don't
- Don't reveal right or wrong on the card; the result screen does that.
- Don't use more than three choices.
