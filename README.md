# Midway of Madness Collection

A fan-made checklist for the Dota 2 Midway of Madness mode (Dark Carnival). It tracks every antique and all 184 souvenirs, hero by hero, and saves progress in the browser.

It extends the idea of [potatogalaxy's antique checklist](https://potatogalaxy.com/antique-checklist) with souvenirs. Not affiliated with Valve.

## Files

- `index.html`: the page markup
- `src/main.js`: the page code
- `src/data.js`: heroes, souvenirs, antiques and who can be offered what
- `src/style.css`: the styles
- `public/icons/`: every image the page shows, in WebP
    - `heroes/`: hero portraits
    - `attributes/`: primary attribute icons
    - `antiques/`: antiques and antique parts
    - `items/`: Dota items and the recipe scroll used in antique recipes
    - `souvenirs/shared/`: souvenirs that any hero can be offered
    - `souvenirs/hero/<hero>/`: each hero's own souvenirs
    - `ui/`: the cast range, area of effect, cooldown, mana cost and gold icons in antique tooltips
- `public/favicon.svg` and `public/apple-touch-icon.png`: the site icon
- The copy and paste icons in the progress dialog are inline SVG in `index.html`, from [Lucide](https://lucide.dev) under the ISC licence

## Build

[Vite](https://vite.dev) builds a minified copy of the site into `dist/`. It needs Node.js 24.

1. Run `npm install` to install Vite
2. Run `npm run dev` to serve the page with live reload at http://localhost:5173
3. Run `npm run build` to build the site into `dist/`
4. Run `npm run preview` to serve the built site at http://localhost:4173

Each push to `main` runs `.github/workflows/pages.yml`, which builds the site and deploys `dist/` to GitHub Pages.
