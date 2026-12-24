# Development

[Back to the README](../README.md)

## Run

- Open `dist/index.html` directly in a browser for the standalone version. All resources and license notices are embedded.
- Run `npm ci` and `npm run dev` for development. Run `npm run build` to regenerate the offline file.
- The score lasts until a reset or reload. Sound starts with an interaction. System reduced motion settings limit animation.

## Scene

Three.js renders the characters, eggs, snow, shadows and confetti above a separate plaza backdrop. `src/toys.js` bakes contact shading and batches the parts of each joint. `src/santa.js` and `src/citizens.js` contain the rigs. `src/world.js` sets the camera and runs the physics. `src/main.js` handles input and the five events. `src/audio.js` synthesizes each sound locally.

Without WebGL 2, the Canvas 2D fallback uses an atlas of still poses rendered from the models in `art/toys.webp`. It shares the physics and controls. Changes to character shapes require refreshing the atlas. The interface font is a subset of Huninn. Add any new characters to the subset when editing the copy.

The artwork brief, original Image Gen prompts and concept are in `design/`. The plaza, title and icons are in `art/`. Three.js is MIT licensed and Huninn uses the SIL Open Font License.

## Publishing

Play it at [davidyen1124.github.io/santa-egg-city](https://davidyen1124.github.io/santa-egg-city/). Every push to `main` runs `.github/workflows/deploy.yml`, which builds `dist-pages` with `npm run build:pages` and puts it on GitHub Pages.

This build serves the favicon, touch icon and 1200 × 630 preview from `public/`. Keep the canonical and sharing URLs in `index.html` in sync with the address. The share image is a frame of the Three.js scene with the controls hidden.
