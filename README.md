# AFTER DARK

English, buildless Three.js spatial-agent sandbox. Source lives in `dist/` (no compilation required).

## Run
`python3 -m http.server 4186 --directory dist`
Open http://localhost:4186. Requires a modern WebGL browser. No API keys, backend or accounts. Fonts have local system fallbacks. Three.js is vendored with its license.

## Test
`node --test tests/*.test.mjs`

## Files
- `dist/index.html`, `style.css`: accessible controls and responsive game UI.
- `dist/view.js`: geometry, lighting, selection and drag interaction.
- `dist/sim.js`: seeded agent simulation, visibility, memory, paths and measured outcomes.
- `dist/evaluator.js`: isolated evaluation worker, canceled when a new evaluation starts.
- `dist/data.js`: source provenance, official vendor sample and configuration validation.
- `dist/app.js`: Undo, live edits, snapshots, comparison, video recording.
- `dist/semantic-model.md`, `requirements.md`, `guide.html`: model, audit, illustrated project guide.
- `dist/experiments.json`: reproducible example configurations and computed results.

Saved layouts remain in this browser's local storage. Export for a portable copy. New Site publication is private; change audience intentionally before an instructor-facing submission.

## Visual direction
A geometric night-market miniature inspired by the user's Tokyo 42 / Cloudpunk references, with original code-generated geometry and signs. Dark navy structures, saturated stall awnings, colored light pools, lantern gates and a restrained dark control interface. The 180 m segment is designed; 12 m width has historical provenance. No claim of photogrammetric reconstruction.

## First-version limitations
Soft personal-space/yielding, coarse one-metre grid and simplified queues. Street stalls are individually movable within two bands, while six storefront destinations remain fixed; the road perimeter is fixed. No calibrated pedestrian physics or real-time crowd feeds. Exact heights are artistic. Final reviewed slide deck and videos are separate submission preparation; recording tools and a project guide are provided.

Detailed-stall edition: 14 food-specific visual recipes in `dist/stalls.js`, including two explicitly designed (not sourced business) tofu/tea stands. Shared materials are batched per stall; steam animates separately. Models are stylized, not surveyed vendor equipment.

Mixed-use edition: seven non-food types, variable obstacle footprints, finite activity slots and dine-in seating, 42 total destinations, and category-level performance. Browser saves use v4; older saves remain untouched under their earlier key. See the semantic model for simplified transitions and assumed durations.

Research/play edition: timestamped locally visible queue memory, reachable frontier exploration, flexible delivery order, walkable queue layouts, bounded seat/game capacity with matching geometry, weighted visitor interests, category performance and pinned-baseline differences. Run `node scripts/refresh-experiments.mjs` to refresh current-model example results. v4 saves are retained and offered as configurations with stale metrics removed; restore and save to recalculate.

## GitHub automatic deployment

The public GitHub Pages site is https://nicoleluu.github.io/after-dark/.
Every push to `main` runs the simulator tests, packages only `dist/`, and deploys it via `.github/workflows/pages.yml`. A failing test prevents deployment and leaves the last successful site online. No build or API-key secret is required. You can also run the workflow manually from the repository's Actions tab.

Use `git push origin main` after committing updates. Monitor the **Test and deploy AFTER DARK** workflow in GitHub Actions. The original ChatGPT Sites address is a separate deployment and is not updated by this workflow. Browser-local saved layouts do not transfer between these two website origins; export them from the old address if needed.
