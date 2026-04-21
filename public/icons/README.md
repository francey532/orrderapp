# App Icons

For production deployment, replace the placeholder icons with proper PNG files:

- `icon-32.png` — 32×32 browser favicon
- `icon-180.png` — 180×180 Apple Touch Icon (home screen)
- `icon-192.png` — 192×192 Android/PWA icon
- `icon-512.png` — 512×512 large PWA icon

You can generate these from `icon.svg` using:
```
npx sharp-cli resize 32 --input icon.svg --output icon-32.png
npx sharp-cli resize 180 --input icon.svg --output icon-180.png
npx sharp-cli resize 192 --input icon.svg --output icon-192.png
npx sharp-cli resize 512 --input icon.svg --output icon-512.png
```

Or use any SVG-to-PNG converter. The background colour is `#4c7044` (sage green).
