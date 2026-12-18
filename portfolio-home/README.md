# KT portfolio homepage (V6.1)

React, TypeScript, Tailwind CSS 4, Motion and Lucide. The UI component is in `src/components/ui/elias-author-hero.tsx`; its styles are in `src/index.css`. The existing static pages remain at the repository root.

From this directory, run:

```sh
mkdir -p public/assets public/css
cp ../assets/{krish-avatar.webp,logo-kt-light.svg,krish-trivedi-logo-canvas.svg,hpad-preview.webp,kisanmitra-preview.svg,smartfin-preview.svg,whiteswan-preview.webp,kt-opening-theme.wav} public/assets/
cp ../css/kt-navigation.css public/css/
npm ci
npm run dev
```

Use `npm run build` for a production build. Copy `dist/index.html` and `dist/assets/index-*` to the repository root and root assets directory respectively; preserve the existing static pages and assets. The shared inner-page CSS and JavaScript live in the root `css/` and `js/` directories.
