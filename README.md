# 0d4y.dev

Hub for open-source projects, security tooling and mirror status. Next.js (App Router, TypeScript, Tailwind CSS), exported as static files.

```
npm install
npm run dev          # http://localhost:3000
npm run typecheck && npm run lint && npm run build    # static site in out/
```

## Editing content

| What | Where |
| --- | --- |
| Tools and planned slots | `src/data/tools.ts` |
| Mirror entries, URLs, statuses, checksums | `src/data/mirror.json` (typed by `src/data/mirror.ts`) |
| Navigation, footer, contacts | `src/data/site.ts` |

`npm run mirror:sync` refreshes `mirror.json` from the `0d4y-mirror` registry, the snapshot manifests and the status check. It only reads.

The `mirror:` badge is not a fixed label. The browser loads `statusUrl` and shows `online` when every mirror host answers, `degraded` when
only some hosts or stored copies work, and `offline` when nothing does. Set `"live": false` in `mirror.json` to use the statuses in the file instead.

## Hero model

`art/0d4y-rig.blend` is the Blender scene. `npm run model:build` rebuilds it from `art/glyphs.py` (outlines) and `art/build_rig.py` (geometry),
and writes the compressed `public/models/0d4y-rig.glb` plus the paths for the SVG version. Devices without WebGL2, with little memory, with data saver
or with reduced motion get the SVG.

## Publishing

`0d4y.dev` is the GitHub Pages site of `0x5t4l1n/0d4y-mirror`. Its `site.yml` workflow runs every 6 hours, builds this repository, refreshes
`src/data/mirror.json` for that build, and copies `out/` over the mirror's landing page. To publish a push at once, run that workflow by hand:

```sh
gh workflow run site.yml -R 0x5t4l1n/0d4y-mirror
```

This site only claims `/`, `/tools/`, `/mirror/`, `/policies/`, `/removal/`, `/fonts/`, `/404/`, `/_not-found/`, `/_next/`, `/models/`, `/hira/` (logo images used in Hira emails), `404.html`, `robots.txt`, `sitemap.xml`,
`icon.svg` and `og.png`. Never add a route named `_snapshots`, `status`, `copies`, `docs`, `assets` or `.well-known`: the mirror
publishes those, and its Worker reads its files from `https://0d4y.dev/_snapshots`.

## Look and motion

`DESIGN.md` explains the design. Colours live at the top of `src/app/globals.css`, shared motion in `src/lib/motion.ts`, the homepage scroll
story in `src/components/home.tsx`, and its four steps in `src/data/steps.ts`.
