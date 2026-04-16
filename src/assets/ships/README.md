# Ship placeholder art

Top-down SVG silhouettes for the three ship classes. They are stylized
placeholders - replace with pixel-perfect art or spritesheets before release.

- `destroyer.svg` - 8 000 HP, fast, low damage, high fire rate
- `cruiser.svg`    - 28 000 HP, balanced
- `battleship.svg` - 75 000 HP, slow, heavy salvos

These SVGs are not currently consumed by the Skia renderer (which draws
ships procedurally) but provide a reference silhouette and can be imported
via `react-native-svg` once desired.
