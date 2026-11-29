# AFTER DARK — Current requirement evidence

This audit describes implemented simulator evidence. It is not a claim that all submission deliverables are complete.

| Course requirement | Current implementation | Where to inspect |
|---|---|---|
| Web spatial simulation and baseline semantic model | Automatic default street and documented behavior | App; semantic-model.md |
| Two notions of location for occupants | World metres and nine 20 m district-local frames | Venue / agent Spatial evidence; guide coordinate diagram |
| Two distance metrics | Euclidean and shortest known-map grid distance, same endpoints | Follow a walking agent; expand Spatial evidence |
| Two types of agents | Visitors and suppliers | Follow a visitor / Follow a supplier |
| Partial observability and scanning | Occluded 6 m scans, initially empty maps | Visible tiles and known-cell count in Spatial evidence |
| Spatial memory used in decisions | Remembered venues filter candidate choices; timestamped queue memory affects cost | Discovered / Selected / Decision evidence; sim.js |
| Goals and performance | Two visitor goals; 14 deliveries per supplier; completion and durations | Journey card, Activity results, delivery diagnostics |
| Planning with limited knowledge | Known-cell BFS and frontier exploration | Solid green route while Spatial evidence is open |
| Physical environment | Metric road and venue footprints | 180 × 12 m model; diagram |
| Dynamic environment | Moving agents, queues, capacity and events | Live scene |
| Deterministic choice | Repeatable fixed-seed evaluation and serialized event schedule | Replay; baseline context |
| Multi-agent space consumption | Local slowing/yielding, unique queue spots, finite activity slots | Live activity; model tests |
| Obstacles | Venue footprint grid cells block traversal | Route diagram and known-map path |
| Hindrances and affordances | Local density penalty and z=6…7 m supplier speed bonus | Semantic model and constraints diagram |
| Multiple environments, manual option | Edit, New layout, baseline, save/restore/export | Manual design cycle in guide |
| Secondary function | Official vendor/product sample and historical width reference | Sources in semantic model; data.js |

## Choice boundaries
The project uses physical, dynamic, fixed-input deterministic simulation and manual environment design. Automatically evaluating an edit is not automated environment evolution. The secondary approach is real-world data, not a surveyed 3D-plus-time reconstruction. The 180 m extent, venue dimensions, added businesses, demand, behavior and shelter assignments include assumptions.

## Evidence limits
District names are descriptive labels; the venue memory, known map and observed queues drive decisions. Discovery/selection records show actual use, not proof of optimality. Distance comparisons use the same 1 m grid-centre endpoints; both obstacles and four-neighbor discretization can produce a detour. Simulation time and live elapsed journey time are labelled separately. Knowledge resets after layout changes are exposed.

## Remaining submission work
- Assemble the final slide deck with the URL, semantic model and requirement diagrams.
- Record an instruction video showing actual UI operation and environment generation.
- Record a demo showing sequential experiments and a resulting design choice.
- Reevaluate selected reference configurations with the current model; include behavior visualizations and short interpretations.
- Ensure the instructor can access the site; owner-private publication alone is not submission access.

The guide contains current conceptual diagrams; videos and slides are intentionally deferred. Reference configurations are offered for reevaluation and archived numeric results are not presented as current evidence.
