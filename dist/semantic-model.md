# AFTER DARK — Semantic model

## Spatial idea
A compact, editable market lets a designer observe how stall placement, walking space and service capacity change eating, play, shopping, services and deliveries. The visual language is an illuminated geometric miniature; the behavioral model is deliberately simple and reproducible.

## Environment and scale
- Physical street model: 180 × 12 m; rectangular modeled area 2,160 m².
- The 180 m segment is a chosen representative subset, NOT a surveyed section or the entire market.
- The 12 m width references the Songshan official chronology's 1975 road-widening record, NOT present-day pedestrian clear width.
- The reported approximately 600 m market length provides context only.
- Grid resolution: 1 m. Timestep: 0.5 simulated seconds.
- 36 movable stalls use variable rectangular obstacle footprints (2.8–6.8 m wide, 2.5–3.4 m deep), plus 6 fixed storefront destinations outside the road boundary. Sizes are design assumptions. Dining areas are included in stall footprints.
- Dynamic: agent positions, queues and local crowd density change over time.
- Seeded stochastic initial preferences; deterministic evolution for a fixed seed and configuration.
- Multi-agent and partially observable. Visitors and suppliers have no initial global route map.

## Entities and relations
World contains nine 20 m coordinate districts within three navigable 60 m neighborhoods, stall occupants and moving agents. A stall sells one category. A visitor requests two different categories. A supplier is assigned 14 destination deliveries. Agents observe cells, discover stalls, create remembered landmarks, plan on their observed map, and consume spatial capacity.

## Two location frames
1. World frame: (x,z), metres from the west/south study boundary.
2. District frame: district index floor(x/20), local coordinate (x mod 20,z).
A stall or agent occupies a position in both frames. The inspector exposes both. Display coordinates in the Three.js scene use the same metric scale with a translation of (-90,-6).

## Two distance metrics
- Euclidean metric: sqrt((x1-x2)^2+(z1-z2)^2).
- Graph metric: number of 1 m edges on a shortest walkable four-neighbor path. Disconnected locations have no finite route. BFS is a shortest-path planner for uniform edge lengths.
Agent paths use only observed cells. The graph changes when the designer edits stall placement.

## Agents
### Visitors
- Goals: complete two distinct category goals (savory, sweet, drink, play, shopping or services), then leave.
- Knowledge: initially empty; 6 m line-of-sight scan with stall occlusion.
- Aroma: within the local aroma radius, unknown stalls bias exploration toward promising visible frontiers; aroma does not reveal the whole map.
- Memory: discovered stall IDs and named district/stall landmarks persist within a run.
- Plan: choose a known needed stall by straight-line distance plus last-observed queue penalty; find an observed-cell path; otherwise explore a frontier. Replan every four simulated seconds or when a route ends.
- Action: walk, locally yield, queue, occupy an activity slot or dining seat, complete a timed visit, update remaining goals.
- Performance: completed visitors / full assigned visitor cohort. Overall queue wait measures entry-to-admission, excluding activity time, over admitted visits. Activity results separately report goal completion, average queue wait and current-pursuit-to-finish duration over completed visits for food, play, shopping and services.
### Suppliers
- Goals: complete 14 assigned deliveries per supplier, 42 total tasks across three suppliers.
- Same limited map and landmark memory as visitors.
- Action: explore, route, unload for eight seconds, move to next task.
- Performance: completed deliveries / 42 assigned tasks; average completed delivery time from task assignment to completed unloading.

## Obstacles, hindrances, affordances
- Stalls are impassable grid obstacles. Fixed street boundaries limit placement.
- Local density within 1.3 m slows movement by factor 1/(1+0.28 × neighbors).
- Agents use local occupancy checks and yielding. This is soft crowd avoidance, not a calibrated collision or evacuation model.
- A central 1 m delivery band (z=6…7 m) boosts supplier movement by 20%; it is a modelled affordance, not a claim about actual Raohe operations.
- Queues occupy visible space outside stall service faces. Queue layout is simplified and not a capacity certification.

## Two simulation contexts
- The animated street is an ongoing demonstration, warmed up for 35 s. Finished agents are replaced to keep the market alive.
- The Market pulse evaluates one finite cohort over 30 simulated minutes. It does not recycle agents. Fixed seed 42 makes before/after comparisons reproducible.
- Every committed edit resets knowledge and reruns the evaluation. Undo restores the previous configuration, not historical agent trajectories.
- Speed changes playback pace only. It does not change simulated-time performance units.
- No completion observations means “—”, not zero. Incomplete tasks stay in completion-rate denominators but are excluded from completed-task averages.

## Designer workflow
Edit a slider or stall → validate spatial bounds → rebuild the animated scene → evaluate in a background worker → show metrics. New layout permutes stall positions, preserving identities. Save layout stores configuration, image and metrics locally. Saved layouts can be restored, compared and exported. Pin baseline keeps a session-local reference for metric differences. Old v4 layouts are offered for restoration, with old results excluded from comparisons until re-saved under the new model. No account or server storage is required.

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

## Assumptions and limits
Visit durations (24–150 s at 1×), speed, sensing range, aroma radius, preferences, footprints and crowd response are hypotheses. Fruit is grouped with refreshing food/drink goals for this small model. Building heights and lighting are artistic. The real-data secondary requirement is targeted; exact real-place 3D+time reconstruction is not claimed. A 1 m grid produces discretization effects, so small geometry changes may not change routes. This is an educational design experiment, not a prediction of real market safety or revenue.

## Mixed-use street edition
The 12 documented food samples remain in the first 12 stalls. Other instances include designed tofu/tea stands and seven additional types: basketball, balloon shooting, goldfish scooping, bird fortune, clothing, pinball and ear piercing. Six fixed shops are active destinations; the other open ground-floor shops are visual scenery. All added venue identities, capacity, durations, dimensions and positions are design assumptions, not verified Raohe businesses.

Three food stands have four modeled dining seats each, included in a 6.8 × 3.3 m footprint. A dine-in visit occupies a seat for the whole 120 s visit; ordering and eating are not separate stages. Games use two or three simultaneous slots; bird fortune and piercing use one. Completed activities return the visitor to the walkable service face. Transitions into and out of activity slots are simplified; agents do not pathfind within furniture layouts. Fixed-shop interaction occurs at the street threshold, not a simulated interior floor plan. Games measure session completion, not winning probability, dexterity or medical outcomes.

Each experience's completion denominator includes all assigned goals, including unfinished goals. The category denominators sum to twice the visitor cohort. Each stall inspector reports live queue and occupancy plus its completed visits and mean wait from the 30-minute evaluation. Camera and outfit variation do not change performance.

Existing v2 browser saves are retained under their original storage key; mixed-use layouts use a new v4 key because footprints and goal semantics changed. Exported experiments in this version use the updated model.

## Game attendance fix
Visitors with a play goal have one seeded preference: basketball, balloon shooting, goldfish scooping or pinball. A different game no longer satisfies that goal. Preferences do not grant knowledge of stall positions: visitors still discover venues and route through their observed map. Game activity slots stand in front of equipment. Net-scooping and aiming poses appear only while a real admitted visit is active. The goal remains grouped under play in performance totals.

## Research and play update
Queue observations count visible waiting people, are timestamped, and refresh only when the service face is within 6 m unobstructed sight. Long queues can be underestimated when their tail is out of view. A remembered venue does not expose its current queue remotely. Visible obstacle cells become known; exploration searches the reachable known component and penalizes previously chosen frontiers. Suppliers choose among discovered outstanding destinations rather than blocking on an undiscovered fixed first stop. They still begin without a map. Delivery diagnostics account for completed, undiscovered, no known route, pending, travelling and unloading tasks at the evaluation horizon.

Visitor interests use positive relative weights for food, play, shopping and services. Food weight is divided across savory/sweet/drink; two distinct categories are sampled without replacement from the weighted distribution. These are relative interests, not promised demographic percentages. Changing a weight reruns the seeded cohort.

Queue layout supports eastward, westward and folded rows. Desired spots are assigned to unique walkable 1 m grid cells, reserving service faces and other queues. Queues may spill beyond the chosen pattern when space is unavailable. Walking agents yield briefly to queued agents but avoidance remains soft, not collision-free pedestrian physics. Queue repositioning is an instantaneous design preview, not simulated joining-path motion.

Dining capacity can be adjusted from 1 to 4 seats at existing dining venues. Play capacity ranges from 1 to the venue's designed maximum (2 basketball lanes/balloon stations, 3 goldfish spots/pinball machines). Geometry, occupancy and admission capacity change together; the footprint remains fixed and does not offer unlimited equipment. No seating is added to takeaway stands. Global service speed and local visit pace scale the whole activity duration, including dining/play; they are design assumptions, not measured labor productivity.

Layout performance is a finite 30-minute evaluation. Queue now / In use now are explicitly live. Category completion is visible in the main dock, with time and delivery diagnostics in Activity results. Current-pursuit time starts at arrival for the first activity and after the previous completion for the second. Incomplete tasks remain in denominators and are excluded from completed-time means.

## Fixed street / movable rows
Space between stalls sets the geometric gap between the two street-stall fronts (2–5 m). The 180 × 12 m road and fixed shops remain unchanged. Each movable row translates by half the gap change; no venue is scaled. The UI eases positions over 420 ms, displays a temporary gap dimension plus a fixed 12 m street reference, and respects reduced-motion preferences. Evaluation continues to use the target configuration, with queue occupancy separate from geometric clearance.

## Continuous spacing preview
Spacing-only edits preserve the live cohort, queues, remaining activity duration and simulation clock. Routes and spatial observations are invalidated for the changed geometry; queued and active visitors are reassigned to the same venue in the new geometry, with smoothly interpolated rendered positions. Walkers caught in a new obstacle are relocated to the nearest walkable cell and rendered with smoothing. This is a design transition, not a physical evacuation model. The separate finite 30-minute evaluation still restarts from the standard seeded cohort. Other setting changes continue to rebuild the live demonstration. Stall focus now includes neighboring and opposite venues, with a gold footprint outline identifying the selection.


## Live layout continuity and visitor scenarios

Position-only edits (drag, arrow move, exchange, spacing and their Undo) preserve the live agent cohort, queue order, active slots, remaining visit duration, delivery progress and simulation clock. Two movable venues exchange their opposite positions atomically after footprint validation; fixed shops never move. Multiple opposite overlaps or footprints that do not fit are rejected without changing the layout. The renderer interpolates both stall axes and associated visitors; navigation is replanned with locally rediscovered knowledge after the geometry changes.

The header and selected venue show **Live now** counts. The **30-min forecast** dock runs a separate fixed-seed evaluation of the current configuration, not a projection from the exact state of the animated crowd. Visitor mix presets set food/play/shopping/services weights: Balanced 3/1/1/1; Food lovers 8/1/1/1; Game night 2/8/1/1; Shopping crowd 2/1/8/2. Weights are relative, not percentages. Changing interests generates a new cohort and recalculates the forecast. Fine-tuning and Undo remain available.


### Visible aroma field
Selecting a food venue displays a persistent translucent amber field with a dashed boundary and radius label. Its center matches `servicePoint`, the center used by the scent-distance check. Adjusting Aroma reach updates the field immediately. This is a simplified radial exploration cue, not a physical airflow or scent-diffusion model. It does not automatically reveal map cells, grant a route, or complete a goal.


### Following an autonomous agent
Follow a visitor / Follow a supplier selects an active, spawned agent near the camera. The camera eases into a neighborhood view and tracks the rendered position; manual camera movement unlocks follow without pausing the simulation. Resume following re-centers smoothly. Closing details restores the pre-inspection camera.

The live journey card reports initial-goal completion, current state and destination, simulated elapsed time from spawn, current-task elapsed time, and per-task completion durations. A visitor task completes after the activity ends, and a delivery completes after unloading. A selected completed agent is retained with a frozen duration until deselected, so recycling does not erase the result. Position-only edits preserve the tracked journey; configuration edits that rebuild the cohort end tracking. Agent knowledge is collapsed by default and can reveal remembered landmarks, observed cells and route-distance diagnostics.


### Repeatable night events
Relaxed has no automatic events. Eventful creates a seeded, serialized four-event schedule across a 30-minute night, with recovery gaps. Re-entering Eventful generates a new seed; Replay this night preserves its exact schedule. Manual events start at the next simulation second and postpone upcoming events to avoid overlap. The same timestamps, venue IDs, group sizes and seeds are replayed by the finite evaluator and included in saved/exported configurations. After the 30-minute schedule ends, replay starts a fresh cohort; manual triggers near the horizon are limited to events that can finish within it.

Going viral lowers the target venue's distance-plus-observed-queue decision cost by a factor of 1.8 for visitors with compatible goals, only after local discovery. It grants no map cells, memories or paths, does not redirect suppliers, and expires after 180 simulated seconds. The multiplier is a preference weighting, not a claim that visits grow by 80%.

A tour event adds 24–36 visitors, spawned 1.5 simulated seconds apart at one street entrance. Their weighted goals are sampled using the event seed. They use the same limited sensing, routing, queues and activity system. Tour visitors are included in finite-evaluation goal and visitor denominators and do not recycle in the ongoing scene. Visitors and residual queues remain after the arrival notification ends. Layout, service and venue edits preserve the live event clock and active visits; reducing capacity waits for existing visits to finish. Changing crowd, interests or event scenario starts a new cohort. Event notifications do not pause simulation or take over camera tracking.

### Follow perspectives
The journey card switches between Overview (automatically 4×) and First person POV (automatically 1×). Both follow the same autonomous visitor or supplier; switching the camera never grants agent knowledge or changes task decisions. First person uses a perspective camera at eye height, smoothed position, a three-metre route lookahead, shortest-arc capped yaw and smoothed pitch. It has no walking bob or camera roll. Queuing, activities, seating and unloading face the target venue. The followed character is hidden only from its own POV; task progress and simulation elapsed time remain visible. Returning to Overview restores the existing overhead follow camera; closing the journey returns to the saved inspection view.

### Summer showers and shelter
Rain is the third event type, available manually in Relaxed and in newly generated Eventful schedules. It lasts 180 simulated seconds. Fixed storefront entries and every third street venue have designed extended entry awnings, visibly marked SHELTER. This is an explicit experimental shelter assignment, not surveyed weather protection. Ordinary short rear canopies do not cover the entry apron. Rain divides the distance-plus-observed-queue cost of these venues by 1.6 for visitors only, subject to the existing compatible-goal, local-discovery and known-route constraints. It changes subsequent destination choices; queued visitors and active visits are not teleported or cancelled. Suppliers retain their existing decision cost. The 1.6 weighting is an assumption, not a measured preference or claimed percentage increase in attendance. Rain particles are presentation only; there is no hydrology, slippery-ground or umbrella model. A saved event schedule replays identically in the finite evaluator.

### Evidence-based layout insights and comparisons
Per venue, the evaluator integrates queue occupancy into person-minutes, records maximum queue size, full-capacity seconds and the queue still waiting at the horizon. The insight highlights the greatest accumulated queue exposure, including unfinished waits, and labels suggested changes as experiments rather than proven causes. If no queues were recorded, unresolved supplier discovery/routing states are reported when present. Detail is opened on demand from the existing footer; first-person mode retains its compact strip.
Baseline deltas show the pinned value and use percentage points for completion rates, minutes for duration. A comparison checks starting seed, visitor count, visitor-interest weights and the entire event schedule. If those differ, it is labelled as a changed scenario rather than a layout-only experiment. Lower times and higher completion receive positive styling only for matched scenarios.

### First-person visibility
Nearby people directly in front of the camera fade locally; their simulation positions, queue order, activity state and all metrics remain unchanged. Activity camera positions are kept outside front counters, with smooth movement. Game gaze targets vary by activity (pool, pinball board, balloon wall or hoop), and seated gaze points toward the table. This remains an automatic follow camera, not player-controlled walking.

### Rain atmosphere
Rain gradually reveals a subtle wet pavement sheen, broken warm light reflections and small ripple rings. Reflections are stylized ground effects, not physically traced mirrors. Outdoor visitors open compact umbrellas in varied colours, including translucent canopies; they fold them under the modeled entry shelters and during activities. Nearby umbrellas fade in first person, and the followed person's own umbrella stays hidden with their body. Wetness fades more slowly after rain stops. These presentation effects do not alter collision footprints, queues, routing, task progress or forecast metrics; the existing rain preference rule remains the only behavioral weather effect. Scene exposure stays unchanged so venue details remain readable.
