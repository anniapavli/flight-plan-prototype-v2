# IconButton

The round 44px back button that sits at the top left of every screen after the welcome.

## Variants
- `fp-icon-btn`: `cream` with a `ledge-sm` ledge, for screens with an illustrated scene behind (the top bar).
- `fp-icon-btn--flat`: `butter`, no ledge, for screens on a plain `cream` page (the mission picker).

## Anatomy
44px circle (`tap-min`), a 20px chevron drawn as a 24-unit stroke icon: `bark`, stroke width 3, round caps.

## Provide
An `<a href>` to the previous screen and `aria-label="Back"`. The icon is decorative (`aria-hidden`).

## Don't
Don't use it for anything but back; Flight Plan has no menus or close buttons.
