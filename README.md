# gaiastaratlas.com (Gaia 2.0)

Plain static site: no build step. Vercel publishes the `main` branch of JPSmith3/Gaia-Star-Atlas-Website to gaiastaratlas.com, with these files at the top level of the repo.

- `index.html`: landing page
- `privacy/index.html`: privacy policy for 2.0 (served at `/privacy`)
- `terms/index.html`, `support/index.html`: carried over from the previous site
- `assets/`: styles, script, screenshots and app icon

Preview locally:

```sh
python3 -m http.server 4321
```

Run it from the folder that holds `index.html`.

Notes:

- When you change `assets/site.css`, raise the `?v=` number on its link in every page so browsers fetch the new styles.
- Screenshots come from `SkyGuider/docs/app-store-screenshots-2026-12-20/raw`, exported at 660 px and full 1320 px (`@2x`); the page picks one per screen with `srcset`.
- Point the App Store listing's privacy link at `https://gaiastaratlas.com/privacy` (it currently points at `jaivensmith.com/gaia-support/#privacy`).
- Hero photo: NASA image NHQ202108110003 (Perseid meteor, Spruce Knob, WV, Aug 11 2021), credited on the page as "Photo: NASA/Bill Ingalls". NASA asks for credit and no implied endorsement. Resized from the 5567 px original to 1400, 2400 and 3200 px versions (`hero-perseid-*.jpg`).
