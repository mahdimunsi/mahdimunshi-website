# Project plan and decision record

Release 1.0, December 2026. Target location `projects/illusion-of-choice/`.

| Stage | Completion criterion | State at start |
| --- | --- | --- |
| Baseline | Read the existing markup, script, style and README and recover the author's prior design choices | Complete |
| Evidence | Trace cases and model transitions to stable source IDs; record disputed and missing information | In progress |
| Research | Verify references, specify a unit, distinguish outcome evidence from player reports | In progress |
| Computation | Implement bounds, sensitivity, convergence and conditional graph traversal; execute notebooks | In progress |
| Reader experience | Build the essay, counterfactual reader, comparative lab, atlas and research desk | In progress |
| Release | Test an extracted archive under the nested Pages path; inventory remaining limitations | Planned |

## Decisions made before comparing results

- Retain the prototype's lifepath reveal and decision-before-explanation sequence. Extend it to decisions with different kinds of consequences and to a second game. Design the opening for a reader who has played neither.
- The prior proposal combined trajectory, ending, world, character, opportunities, relationships and identity. Retain the seven concepts, declare comparison contexts and inspect different horizons. Use the proposed weights as one sensitivity setting. Equal weighting is the reference setting.
- Model a documented lack of divergence, a missing observation and an infeasible action separately. Keep immediate, later and endpoint observations separate so a shared mission can coexist with a lasting personal history.
- Purposively select documented cases, retain a broader quest index and publish each level of coverage. Record documentary verification separately from direct gameplay and human intercoder reliability.
- Treat a faction or character flag as a prerequisite only where a source supports it. A directed edge can summarize several omitted quests. Node detail and game coverage notes specify the scope.
- Offer predictions privately in memory. Watching someone click the essay is not a player study. Browsers make no analytics requests and there is no remote data store.
- Use original scene illustrations and locally bundled fonts. Keep sources and authored summaries distinct from game dialogue or footage. Package a static directory for the author's review.

## Provenance

Mahdi Munshi supplied the project question, earlier prototype, proposed dimensions and brief. AI-assisted research and development produced the source coding, analytical implementation, prose, visualization software and original scene illustrations in this edition. A separate automated documentary audit checked selected claims. Human recoding and save-based replication are open research tasks.

## Baseline reviewed

The repository's proof of concept comprises `index.html`, `style.css`, `script.js` and `README.md`. The HTML blob reviewed was `e7e72d70f6e6b628b5443c14d5e51c5b159172a5`. Its sequence was to select a lifepath, arrive at *The Rescue*, reveal a three-to-one graph and reflect on a choice. The demo already acknowledged the difference between dialogue, introductory missions and a common next mission. The existing project URL was checked; the custom domain declined direct automated retrieval. The public repository supplied the source files used for the review. [Original project](https://github.com/mahdimunsi/mahdimunshi-website/tree/main/projects/illusion-of-choice)

## Release record

| Workstream | Delivered | Check |
| --- | --- | --- |
| Literature | Focused review of 22 academic works and three additional measurement references | Stable identifiers, bibliography and source links |
| Game research | 37 coded decisions, 81 alternatives, 114 quest inventory entries and 91 game-source records | Observation references, held-fixed contexts and six-claim desk audit |
| Metric | Pairwise set distances across seven dimensions and three horizons, with conservative missing-data bounds | Hand-worked cases and agreement between independent Python and browser implementations |
| Comparison | Per-decision distributions, temporal and visibility profiles, convergence, twelve weighting combinations, alternate aggregations and leave-one-out checks | Executed notebooks, regenerated tables and report |
| Interactive essay | Seven playable cases, local predictions, counterfactuals, journal and rewind | Browser journeys cover each case |
| Visualizations | Comparative intervals, counts by score bin, interactive matrix, case outcome maps, conditional route diagrams and two vector figures | Numeric parity, text alternatives and responsive layouts |
| Atlas | 61 locations, 77 transitions, two bounded stateful threads, decision explorer and quest inventories | Exhaustive model-state reachability and guarded-transition tests |
| Site | Offline and HTTP editions, local typography/artwork, spoiler controls and HTML research readers | Nested path, direct-file and mobile checks |
| Testing and packaging | Reproducible checks and a directory-preserving ZIP | Executable checks and remaining caveats in the release report |
