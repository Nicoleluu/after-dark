# AFTER DARK — Final experiments

Verified 29 November 2026. All results use the current finite simulator, 30 minutes, timestep 0.5 s, 180 initial visitors, 42 delivery tasks and no events. The animated live street recycles visitors; it is not the finite forecast. These are outcomes of a designed model, not measured Raohe traffic. Main demonstration seed: 42. Robustness seeds: 7, 42, 123 (three checks, not a statistical population study).

## 1. Space between stalls: 2 m → 3 m

Question: does more central space improve goal completion within a fixed street boundary?

Keep Balanced interests, service 1×, all venue positions along the street and capacities unchanged. Move only the two rows across the 12 m road.

| Outcome | 2 m | 3 m |
|---|---:|---:|
| Visitors finishing both goals | 140 / 180 (77.8%) | 164 / 180 (91.1%) |
| Average completed delivery task | 1.62 min | 1.32 min |
| Deliveries completed | 42 / 42 | 42 / 42 |
| Mean admitted queue wait | 1.83 min | 2.07 min |

Interpretation: 24 more visitors finish, but admitted queue wait increases. More people reaching activities can increase queue exposure. Do not claim every metric improves or that wider is always better: the exploratory 5 m case finished 163 visitors and 41 deliveries. Changing row positions also changes discovery and routes, so this is not proof of a single crowd-density mechanism.

Demo: open case 1A from Project guide, choose Overhead, Pin baseline, then move Space between stalls from 2 to 3 m. Watch the row motion and dimension guide. Wait for the forecast to finish; inspect visitor completion and delivery duration. Save both layouts if desired.

## 2. Service throughput: 1× → 2×

Question: with identical demand and geometry, does faster service reduce queueing?

Balanced interests, 3 m spacing, default capacities. Only the global Service speed changes (not Simulation speed, which only changes playback).

| Outcome | 1× | 2× |
|---|---:|---:|
| Visitors finishing both goals | 164 / 180 (91.1%) | 180 / 180 (100%) |
| Mean admitted queue wait | 2.07 min | 1.36 min |
| Deliveries completed | 42 / 42 | 42 / 42 |

Interpretation: queue wait falls 34.1%; 16 more visitors finish. This model changes venue visit durations across categories, not just food preparation, and does not model staffing cost. Ongoing live activities keep their remaining duration; newly admitted visits use the new pace.

Demo: open case 2A, Pin baseline, select Service speed 2×, wait for results, then inspect the measured queue-pressure diagnosis. Use Follow a visitor to show a real queue-to-activity-to-completion sequence. Do not equate an instantaneous forecast with instantly removing an existing live queue.

## 3. Game night capacity: one station → full capacity

Question: can venue capacity address demand for games without changing the crowd?

Both cases use Game night interests (food 2, play 8, shopping 1, services 1), 3 m spacing and service 1×. Only capacities at the eight game venues change. Each of the two basketball and two balloon venues: 1 → 2 stations. Each of the two goldfish and two pinball venues: 1 → 3 spots. Seats, footprints, arrivals and other venues remain unchanged.

| Outcome | One station per game venue | Full game capacity |
|---|---:|---:|
| Play goals completed | 134 / 165 (81.2%) | 154 / 165 (93.3%) |
| Play queue wait, completed visits | 7.32 min | 1.61 min |
| Play time to finish | 9.90 min | 4.37 min |
| Visitors finishing both goals | 145 / 180 | 166 / 180 |

Interpretation: completed play-visit queue wait falls 78.0%, and 20 more play goals finish. Pair the wait metric with completion: incomplete visits are absent from that mean. This is a capacity policy applied to eight venues, not one stall's effect. The model has no equipment cost or revenue objective.

Demo: open case 3A, Pin baseline. Select Basketball toss, Balloon shooting, Goldfish scooping and Pinball arcade (and each second venue); raise each to its shown maximum. Observe actual extra equipment and simultaneous activity slots. Open Activity results for Play completion and queue wait. Alternatively save case 3B first, reopen 3A, pin it, then restore 3B through Saved (the baseline stays in the current page).

## Robustness checks

| Seed | Completion: 2 m → 3 m | Wait: service 1× → 2× | Play wait: one → full capacity |
|---|---|---|---|
| 7 | 145 → 162 / 180 | 2.11 → 1.46 min | 7.37 → 1.89 min |
| 42 | 140 → 164 / 180 | 2.07 → 1.36 min | 7.32 → 1.61 min |
| 123 | 150 → 171 / 180 | 2.07 → 1.09 min | 7.82 → 3.07 min |

All three primary directions hold for all three seeds. No causal claim is made about individual route choices without a controlled follow-up. Event demonstrations are separate: rain, tours and viral attention change the scenario and should not be mixed into these layout comparisons.

## Reproduction and artifacts

- `experiments.json`: six ready-to-open seed-42 configurations with current metrics.
- `final-experiment-results.json`: full metrics and configurations for all 15 runs.
- Run `node scripts/final-experiments.mjs` from the project root to recompute the 15 runs.
- In Project guide, each numbered A/B configuration opens the existing simulator preset route.
- Forecasts recalculate asynchronously. Wait until Save layout and Pin baseline are enabled before recording a result.

Suggested presentation order: overview → spacing experiment → service experiment → capacity experiment → follow visitor/supplier with spatial evidence → brief event/POV demonstration. Slides and videos are intentionally deferred.
