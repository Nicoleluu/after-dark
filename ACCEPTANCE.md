# Final demo acceptance — 2026-11-29

Scope: regression fixes and three controlled final experiments; no new simulator features, video or slides.

Verified in the local browser at desktop 1440 × 1000 and compact viewport, using the actual UI. Original saved Night 01 was retained; the temporary Night 02 acceptance record was restored, compared and removed using recoverable Delete.

- Initial load and asynchronous 30-minute forecast.
- Pin baseline, change spacing, see completed results and matched-scenario differences.
- Select goldfish venue, change queue direction and capacity; swap with opposite venue and Undo; close details and resume browsing.
- Follow visitor through completed goals; Overview 4× and POV 1×; compact forecast; follow supplier with task progress, coordinates, route distances and actual memory evidence.
- Rain effects and event state; manual viral event; Eventful scheduled tour notification and increased visitor denominator.
- Save, compare, restore, reset and New layout. Camera presets, neighborhood travel, zoom and home.
- Visitor interest preset and category results/queue-pressure diagnosis.
- Final experiment presets verified against model results; main results use a finite cohort, not live counts.

Fixes:
- Prevent cached experiment JSON from loading obsolete preset configurations.
- Clear old diagnosis, delivery evidence and event description while a fresh evaluation is pending.
- Saved comparison table labels whether its scenario matches the first saved layout.
- Disable rain trigger while another event is active or the horizon is too close, consistent with other event controls.
- Keep Menu expanded accessibility state consistent when it closes.
- Replace ambiguous three-district scene label with study-segment wording (nine coordinate districts, three camera neighborhoods).
- Replace 'Still exploring' for missing choice records: a post-layout-edit ongoing/completed activity can have no new choice.
- Render sign backs with correctly oriented text rather than mirrored DoubleSide textures.

Automated checks: 51 / 51 model, event, camera, insight and spatial-evidence tests passed. Three seeds × five unique configurations = 15 controlled finite runs; all three chosen primary effects retain direction across the seeds. See dist/final-experiments.md and final-experiment-results.json.

Limits: sampled UI regression, not exhaustive hardware/performance certification. The representative geometry and behavior parameters are designed assumptions. Submission videos/slides and instructor sharing access are separate remaining work. No access policy changed.
