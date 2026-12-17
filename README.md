# LoomGuard: overtake squeeze predictor

**Theme:** Safer Speeds on Rural Roads and Highways
**Road users protected:** car, truck and two-wheeler occupants on two-lane rural highways, including the people in the oncoming vehicle.

Head-on and run-off crashes on two-lane highways often start with an overtake that could not finish before an oncoming vehicle arrived. LoomGuard asks one question: *given the speeds involved and the sight distance the road allows, can the overtake finish?* It answers it for one situation (Simulator) and for every 10 m of a real road (Road audit).

## Run it
Open `index.html` in any browser. No install, no server, no network needed (the page uses Google Fonts if online and falls back to system fonts offline).
Engine tests: `node test.js`.

## What it does
1. **Simulator.** Sliders for your speed, the vehicle ahead, the oncoming vehicle, sight distance, vehicle length and gaps. It shows time to finish, distance needed, margin, a verdict (Clear, Marginal, Squeeze) and an animation of the worst case.
2. **Road audit.** Load a GPS trace (CSV `lat,lon` per line, or GPX), or the built-in sample. It resamples the road every 10 m, estimates curve radius, converts radius to the sight distance a curve allows, and runs 800 simulated overtakes with varied speeds, gaps and vehicle types against that sight distance. The share that end in a squeeze is the **squeeze chance** for that 10 m.
3. **Ranked stretches and fixes.** Contiguous stretches above 25% squeeze chance are ranked by (average chance x length) with a suggested low-cost fix (no-overtaking line and signs, reflective studs, speed advisory, passing lane).
4. **Report.** Printable one-page report for a road authority.

## The model
- Time to finish: `t = 1 s + (gap behind + lead length + gap ahead + own length) / (own speed - lead speed)`
- Distance consumed: own vehicle `v_o * t`, oncoming vehicle `v_c * t`, plus 30 m clearance.
- The overtake is a **squeeze** when that total exceeds the sight distance at the moment the oncoming vehicle first becomes visible.
- Sight distance on a curve: chord tangent to the inner edge of the clear zone, `S = 2 * sqrt(2 R m - m^2)`, where `R` is the curve radius and `m` the clear distance to roadside obstructions (default 4 m, editable), capped at the best straight-road sight distance (default 400 m).

Worked example (reproduced by `node test.js`): own 90 km/h, ahead 50, oncoming 80, gaps 20 m before and 15 m after: 4.96 s, 264 m needed. With 300 m of sight the margin is 36 m (Marginal); with 150 m it is a squeeze.

## Honest limits
- It is a **model**, not a crash rate. It was not validated against crash data.
- Squeeze chance depends strongly on the assumed speeds and the clear view to the roadside. Change those sliders and report the sensitivity.
- Hills and crests are not modelled (no elevation data). GPS noise can exaggerate curves; use traces from a good receiver or smooth them first.
- Real sight distance depends on trees, walls and crops that GPS cannot see. Check stretches on site before changing markings, and compare with IRC:66 (Recommended Practice for Sight Distance on Rural Roads), which this tool does not reproduce.
- The sample road is synthetic. For evidence, audit a real stretch from a recorded trace (for example as a passenger) and verify two or three flagged curves on site.
