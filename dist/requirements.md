# AFTER DARK — Course requirement audit, first version

| Requirement | Implementation | Evidence |
|---|---|---|
| Web app and baseline simulation | Automatic default street, no start gate | index.html + app.js |
| Semantic spatial model | Entities, relations, assumptions and source provenance | semantic-model.md |
| Two location notions | World metres and district-local metres | Stall / agent inspector |
| Two distance metrics | Euclidean and traversable shortest graph path | sim.js, agent inspector |
| Two agent types | Visitors and suppliers | Different appearance, goals and pace |
| Limited knowledge and scanning | Occluded 6 m scans, known-cell array | Simulation.scan; agent inspector |
| Spatial memory / created landmarks | Persistent discovered stalls and named districts | Agent Remembers field |
| Goals and measurable performance | Two activity goals; 14 deliveries per supplier | Layout performance, activity categories and delivery diagnostics |
| Planning ahead | Known-map BFS, four-second replanning, frontier exploration | Visible path when selecting an agent |
| Physical vs abstract choice | Physical metric street | 180 × 12 m study model |
| Multi-agent occupancy | Local density response and soft yielding | Animated visitors / carts |
| Dynamic/static choice | Dynamic agents and queues | Continuous simulation |
| Deterministic/stochastic choice | Seeded preferences, reproducible dynamics | Model tests |
| Obstacles | Impassable stall grid cells | Placement validation + BFS |
| Hindrances and affordances | Crowding penalty; delivery band bonus | sim.js movement rules |
| Multiple environment options | Direct layout edits and permutation generator | New layout, Undo, saved layouts |
| Observe different arrangements | Instant updates, equal-horizon metrics, saved comparison | Market pulse + saved comparison |
| Secondary: real data | Historical road width and official vendor sample affect model | data.js + sources |

## Submission artifacts
- Simulation URL: https://after-dark-raohe.lunicole0801.chatgpt.site (requires successful publication; new Site is private).
- Semantic model: supplied.
- Requirement diagrams and example experiment table: supplied in Project guide.
- Instruction/manual and demo videos: recording tools in Menu generate WebM drafts. Review recordings before submission.
- Interesting environments: reference experiment configurations/results supplied in experiments.json; user-created configurations can also be saved and exported.
- Final slide deck: still to assemble from the project guide, reviewed screenshots, experiments and videos. The project guide is not a final slide deck.
- Submission access: owner-private hosting is not an instructor-shareable submission until the user chooses appropriate sharing.

## Verification
Meaningful automated tests cover bounds, obstacle routes, unknown-cell restrictions, reproducibility, completed goals, service sensitivity, memory acquisition and denominator correctness. Browser checks cover the scene, parameter edits, Undo, stall customization, save/restore and menus.

## Mixed-use update
The modeled destinations now include 36 street stalls and 6 fixed shops. Visitors pursue two goals from six categories; Activity results groups them into food, play, shopping and services, each with assigned/completed counts, completion rate, wait and finish duration. Variable footprints and finite seat/activity capacity are tested. These additions are scenario assumptions, not new real-world data claims.

## Current verification
Regression tests cover local-only queue observations, reachable frontier exploration, complete baseline deliveries across seeds 42/7/123, queue placement on walkable cells, capacity-limited admission and reproducible visitor-interest changes. Old result snapshots are not treated as current-model evidence.
