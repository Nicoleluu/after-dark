# AFTER DARK — Semantic model

## Spatial idea and design question
How do venue arrangement, pedestrian space, activity capacity and visitor interests change goal completion and delivery performance in a night market? AFTER DARK is an English-language, browser-based spatial-agent sandbox inspired by Raohe Night Market, Taipei. Its geometric night scene is a representation of the model, not evidence of a surveyed reconstruction.

## Course choices
- **Physical**, not abstract: metric street, rectangular venue footprints, agents and traversable space.
- **Dynamic**: agents, queues, occupied activity slots and events evolve over simulated time.
- **Deterministic for a fixed configuration, seed and event schedule**: seeded sampling generates preferences and events; replay uses the same inputs. User interventions change inputs.
- **Manual environment design**: users edit, evaluate, compare, save and revise. New layout permutes venues; it is not performance-driven automatic optimization and has no epochs.
- **Secondary function: real-world data**. Official vendor names/products inform a food sample; a historical road-width reference constrains the study width. True measured 3D-plus-time reconstruction is not claimed. No live crowd, weather or queue feed is used.

## Environment, entities and scale
The road is 180 × 12 m (2,160 m²), with nine 20 m coordinate districts. Three 60 m camera neighborhoods group these districts; neighborhoods are not the coordinate frames. The selected 180 m extent is a representative design choice. The 12 m width references a 1975 road-widening record, not current clear pedestrian space.

The environment contains 36 movable street venues and six fixed storefront destinations outside the z=0 road edge. Other storefront interiors are scenery. Street footprints vary with venue type; furniture and dining areas are included in the modeled obstacle footprint. Footprint sizes, heights, capacities and durations are assumptions. Discrete navigation uses 1 m cells and four-neighbor adjacency; simulation steps are 0.5 simulated seconds.

## Two location frames
1. **World**: (x,z) in metres. x increases from the west end; z=0 is the road edge beside the fixed shops, and the road extends to z=12. Shops may have negative z.
2. **District local**: district index floor(x/20)+1, with local (x−20×(district−1), z). District 9 includes the endpoint x=180.

For example, world (25.5,6.5) equals District 2 local (5.5,6.5). The same conversion applies to visitors, suppliers and venue footprint origins. The stall's Spatial evidence disclosure labels its anchor as the footprint origin, not the serving point. Render coordinates translate world coordinates by (−90,−6); this translation is not an additional location notion.

## Two distance metrics
- **Euclidean**: straight-line distance between two positions, in metres.
- **Graph distance**: shortest traversable four-neighbor grid path; every edge is 1 m. An unavailable route is unknown/unreachable, not zero.

The live Spatial evidence disclosure compares the **same grid-centre endpoints**: the agent's current cell and its planned endpoint. It reports both distances and their difference. The endpoint may be a known venue approach or an exploration frontier. The difference can come from obstacles and the grid's permitted directions; it is not attributed solely to congestion. Once a visit begins, the comparison reads At the venue rather than inventing a walking route through furniture.

While this disclosure is open in Overview, dashed gold is the direct segment and solid green is the shortest route in the known map. Currently visible cells are green tiles and remembered service points are gold rings. Collapsing the disclosure removes these guides. First person suppresses map overlays; the evidence remains readable in the card.

## Agent types, goals and performance
| Agent | Assigned goals | Action that completes a goal | Measurable performance |
|---|---|---|---|
| Visitor | Two distinct goals sampled from savory, sweet, drink, play, shopping and services | Finish the timed visit or activity | Individual goal duration and task completion; cohort completion rate, admitted queue wait; food/play/shopping/services completion and finish duration |
| Supplier | 14 assigned destinations each; three suppliers, 42 deliveries | Finish eight simulated seconds of unloading | Delivery completion / 42; mean completed delivery duration; individual task progress and duration |

A play visitor has a seeded preference for basketball, balloons, goldfish or pinball. Other games do not satisfy that goal. Games measure session completion, not wins. Dining occupies a seat for the whole visit; ordering and eating are not separate stages. Service speed and local visit pace scale the entire timed activity. Incomplete tasks remain in completion denominators but are excluded from completed-duration averages. No completed observations is displayed as —.

## Limited sensing, memory and planning
Agents start without a route map. A scan reveals cells within 6 m and unobstructed line of sight; stall footprints occlude sight. A discovered venue enters a persistent memory list. Queue observations count locally visible waiting people and are timestamped. A remembered venue does not reveal its current queue remotely.

The planner filters candidates to **remembered venues compatible with remaining goals**, ranks them by straight-line distance plus twice the last-observed queue size, applies any active event weighting, and tries a known-cell BFS route. Suppliers filter by outstanding delivery IDs. If no eligible route is available, agents explore reachable observed frontiers, favoring new information and penalizing repeated frontier visits. Food scent can locally bias frontier selection but does not grant a global map or a known route. Replanning occurs every four simulated seconds or when a route ends.

### Evidence of memory use
Instrumentation records a venue's first discovery timestamp and the latest six destination-selection events. Each decision stores its selection time, remembered discovery time, last queue observation timestamp/value, number of known matching candidates and selected cost. A destination-selection event is recorded when the target changes, not for every replan to the same target.

The card shows the latest actual decision: **discovered**, **selected**, and **decision evidence**. If discovery preceded selection, it says the previously discovered location was reused; same-scan selections are labelled accordingly. These records describe algorithm execution, not generated narration or proof of optimality. Recorded district names are explanatory landmarks; the remembered venue IDs, observed map and queue observations are the memory used by planning. The visual 6 m display does not mean the accumulated memory is limited to the current view.

Layout edits invalidate observed geometry and clear discovery/decision history for the new configuration. The card exposes when this knowledge period began. The timeline uses simulation-clock timestamps; the journey's elapsed time is separately measured from agent spawn.

## Obstacles, hindrances and affordances
Venue footprints block grid traversal. Queues are placed on distinct walkable cells outside service faces, reserving service access and other queues. East, west and folded patterns can spill beyond their desired shape when necessary.

Nearby crowd density within 1.3 m reduces walking speed by 1/(1+0.28×neighbors). Agents yield locally before proceeding; this is soft avoidance, not collision-free pedestrian physics. The central z=6…7 m delivery band gives suppliers a 20% speed bonus. This is a designed spatial affordance, not a measured Raohe operating rule. Seats and game stations admit only their capacity; lowering capacity allows existing activities to finish.

## Designer interaction and two simulation contexts
Opening the app starts a default baseline. Users move or exchange venues, change the gap between rows within the fixed street, choose queue patterns, adjust capacity/service/aroma, and set visitor interests. New layout permutes movable venues subject to validation; fixed shops stay put. Undo restores configuration. Save/restore and export keep alternative designs; Pin baseline compares against a session reference.

The **live scene** is continuous: baseline agents recycle after completion unless currently selected; tour visitors do not recycle. A selected finished journey remains visible with its final duration. Layout, service and capacity changes preserve the live cohort, clock, queues and remaining activities where the scenario remains compatible, while invalidating route knowledge. Rendered positions interpolate to show design changes; this transition is not a physical evacuation simulation. Changes to crowd, seed, interests or replayed scenario start a new cohort.

The **30-minute forecast** is a separate finite evaluation from the same starting seed, not an extrapolation from the live crowd. It never recycles agents. Baseline comparisons flag changed seed, crowd, interest mix or event schedule. Completion differences use percentage points, duration differences minutes. Lower durations and higher completion get positive styling only for matched scenarios. The diagnostic integrates queue person-minutes, peak queue, full-capacity time and remaining queues; suggested remedies are experiments, not proven causal explanations.

## Events and visitor preferences
Relaxed has manual events only. Newly generated Eventful nights contain four seeded events with recovery gaps, covering viral attention, tour arrivals and rain. Saved schedules retain exact times and parameters; replay starts a fresh cohort. Manual events start on the next simulation second and postpone future events to avoid overlap within the 30-minute horizon.

- **Going viral**: for 180 simulated seconds, divide the targeted venue's visitor choice cost by 1.8. Discovery, goal compatibility, routes and queues still constrain selection.
- **Tour arrival**: add 24–36 visitors at one gate, spaced 1.5 simulated seconds apart. Their goals follow the same weighted rules. They enter evaluation denominators and continue after the notification ends.
- **Summer shower**: for 180 simulated seconds, divide the visitor choice cost of sheltered-entry venues by 1.6. Fixed shops and every third street venue have modeled extended entry awnings. This assignment is designed, not surveyed. Existing queues and activities continue; supplier decision costs are unchanged.

These weights are assumptions, not measured attendance increases. There is no hydrology or slippery-ground simulation.

## Presentation and camera
Follow a visitor / supplier selects a nearby active agent. Overview automatically uses 4× playback; First person POV uses 1×. Playback speed does not change simulated-time performance units. The journey card retains progress, current action, elapsed time and completion durations. Closing it restores the pre-inspection view.

First person uses smoothed eye position and bounded turns, without walking bob or roll. Activity gaze points at the pool, game wall, hoop, pinball board or table; front-counter camera positions stay outside the counter. Nearby people and umbrellas fade locally. Rain adds stylized wet sheen, warm broken reflections, ripples and opening umbrellas; umbrellas fold under modeled shelter or during activities. Wetness fades after rain. These visual effects do not change agent footprints, queue order or metrics. The compact first-person forecast preserves scene visibility.

## Real-world data used in the model
1. Official Taipei Department of Health Raohe vendor directory: vendor identities and products determine modeled food categories and possible visitor goals. This is a sample, not an exhaustive census. English names/categories are our translations.
https://foodtracer.health.gov.taipei/UniPages/CustPageView?fid=8cd4e2c6-ee6a-486b-b827-27dad0f85b3e&market_id=TPD1&mid=ae7e0dd6-468a-4acd-83eb-9e708c9e6073
2. Official Songshan chronology: historical road width of 12 m in 1975 informs the width parameter.
https://www-ws.gov.taipei/Download.ashx?icon=.pdf&n=MTA3MDgwN%2BWkp%2BS6i%2BiomC5wZGY%3D&u=LzAwMS9VcGxvYWQvMzI0L3JlbGZpbGUvMC8xMDc5Ny82MTExMDE3NTEzMjcxLnBkZg%3D%3D
3. Taiwan Tourism Administration: approximately 600 m market length provides context.
https://www.taiwan.net.tw/m1.aspx?id=r177&sno=0001090
4. Taipei Travel: 17:00–00:00 published operating period supplies evening context.
https://www.travel.taipei/en/attraction/details/1691/
Sources checked 2026-11-29. No live crowd or queue data is claimed.

## Limits and submission evidence
The real-data secondary approach is used; exact measured 3D reconstruction is not claimed. Visitor demand, behavior, dimensions, rain protection, service durations and crowd response are experimental assumptions. This is an educational design sandbox, not a safety, evacuation, revenue or real-market forecasting tool.

The project guide contains current diagrams for coordinates, distance, memory, agents, spatial constraints and the manual design workflow. Saved reference configurations are starting points; reopen them to calculate results with the current model. Final instruction/demo videos and the slide deck remain separate future work. Hosting access must allow the intended instructor audience before submission.
