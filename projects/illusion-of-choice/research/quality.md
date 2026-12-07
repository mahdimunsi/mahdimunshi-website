# Release verification

Release 1.0, 7 December 2026. Tests use synthetic edge cases for the mathematics and the shipped documentary data for integration. Browser tests use an unpacked directory with the same nested URL as the intended GitHub Pages deployment.

## Results

| Check | Result | What was exercised |
| --- | --- | --- |
| Python and release suite | 24 tests passed | Numerical identities, known versus missing sets, inclusive thresholds, code alignment, citations, graph guards, link targets, image checksums, notebook outputs, offline JSON, research ZIP and deterministic numeric regeneration |
| Browser/Python parity | Passed | All 777 dimension–horizon cells and all 37 decision scores under 12 dimension/time profiles. Browser reachability agrees with Python for both graphs. |
| Notebooks | Both executed with real IPython kernels | Sequential execution counts and saved tables and figures; zero error outputs. Memory channels were used because of this host’s kernel-socket restrictions. |
| Route exhaustiveness within each authored diagram | Passed | 550 reachable Cyberpunk location–flag configurations and 193 Fallout configurations. All 61 displayed locations and 77 authored transitions are reachable. |
| Browser workflows | 12 runs passed | Chromium 158, Firefox 153 and WebKit 26.5, each at desktop and touch-emulated mobile widths, over nested HTTP and direct-file loading |
| Responsive layout | Passed | Extra Chromium checks at 320, 375, 768, 1024 and 1440 CSS pixels for the essay, analysis, both atlas explorers, research/downloads and mathematical reader. Data diagrams and wide tables can scroll within their containers. |
| Accessibility | No violations returned by the specified scans | axe-core 4.10.3, WCAG 2.0/2.1 A/AA tags, in Chromium on the essay, lab, atlas and research desk; desktop and mobile atlas. Separate tests used keyboard activation, focus, Escape and touch controls. |
| Internal assets and links | Passed | Research readers, document fragments, local images, fonts, charts, data files, ES modules and research-kit members. Browser runs recorded no uncaught application errors, HTTP errors or requests to third parties in tested workflows. |
| Archive | Checked after extraction | ZIP integrity, entry paths, numerical and release suite, reader download, and both online and offline application entry points |

The browser journey switches cover images, plays all seven authored cases, compares alternatives, clears the private journal, opens and cancels spoiler disclosure, changes weight and time presets, checks an all-zero weighting, filters the results and reads named cells. The atlas checks cover keyboard node selection, zoom/fit, conditional overlays, endpoint highlighting, undo, a complete modeled Fallout traversal, quest inventory and source navigation. Independent traversal checks examine all legal model states, including more than one route to a named location.

## External references

A separate HTTP check covered 91 game-source records, 22 core literature records and three supplementary methodological records. Publisher access controls and redirects can differ between a web index, a normal browser and batch link checks. Blocked requests do not validate or invalidate the source text. The research files preserve publication names, stable IDs, URLs and passage locators so readers can find a source by another route.

During checking, a Bunker Hill walkthrough returned a 404 to direct requests. The released register links FO-S37 to Paul’s *SuperCheats* walkthrough, whose rooftop section supports the ambush explanation and continued membership. Other records for the decision document reporting and expulsion. The final external-response counts and affected IDs appear below.


| Direct HTTP response | Records | Affected records when access was unconfirmed |
| --- | ---: | --- |
| 200 | 93 | Page responded successfully. |
| 202 | 1 | L04 |
| 403 | 21 | L01, L10, L11, L16, L19, L20, L22, M02, M03, CP-S44, CP-S46, FO-S03, FO-S14, FO-S25, FO-S29, FO-S33, FO-S36, FO-S38, FO-S39, FO-S41, FO-S42 |
| 405 | 1 | M01 |

The Brier reference (M01) was additionally checked against Crossref metadata. Some other academic links require publisher or institutional access.

## Limits of testing

The deployment check covers the archive at the nested HTTP path and directly from disk. A live Pages build, the repository’s hosting configuration, Safari on an Apple device, real mobile hardware, screen-reader use with participants, and older browser versions were outside this test run. WebKit under Linux provides engine coverage and touch emulation exercises the mobile controls. An automated accessibility scan does not establish full WCAG conformance.

All evidence review took place at the level of documents and publicly accessible narrative records. The project includes no firsthand game replay, paired human annotation or participant experiment. The graph tests validate the state transitions in the selected model. They cannot establish that the model contains every possible route or that a quest behaves identically on every patch.

## Rerun

Run the following commands from the extracted project directory.

```sh
python -m unittest discover -s tests -p "test_*.py" -v
python -m pip install playwright
python -m playwright install chromium firefox webkit
python tests/browser_smoke.py
```

The browser runner starts its own loopback server and also opens the static file. Pass `--engines firefox` to select an engine, `--chromium-path` to supply a Chromium binary, `--axe /path/to/axe.min.js` for the optional accessibility scan, or `--screenshots /path/to/output` for local screenshots. The numerical and data tests use the Python standard library. The parity tests run when Node.js is available.
