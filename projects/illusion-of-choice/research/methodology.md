# Research design and replication

## Research questions

1. For a known story state, which documented consequences differ when a player chooses another feasible alternative?
2. Which differences persist to a later checkpoint, and when do different routes arrive at the same recorded mission or scene?
3. How do the two purposive samples compare under common weighting, different definitions of consequence and different evidence restrictions?
4. Which endpoints can a player still reach in the authored atlas after a flag is set or an earlier option closes?

These are questions about the authored possibility space under explicit coding assumptions. Player expectations and feelings of control require individual-level observations. The essay asks private reflection questions to teach the distinction.

## Case selection and evidence

The comparison uses two commercially released, story-driven role-playing games with differently organized campaigns. The original demonstration concerned the three lifepaths in *Cyberpunk 2077*. The second case offers a contrasting set of faction affiliations and commitments in *Fallout 4*. The two games differ in authorship, design, release history and structure. Their juxtaposition supplies analytical examples without isolating an effect of any of these differences.

The game-specific quest inventories list common, route and material side-quest entries with source IDs. Coders then select documented baseline–alternative–consequence comparisons. This is purposive sampling: it seeks instructive, sourceable cases spanning phases and different kinds of consequence. Published guides can favor spectacular endings and consequential lockouts. An indexed quest can contain many decisions and a single coded policy may involve multiple named quests. Dividing a sample size by the quest count gives neither decision coverage nor a population sampling rate.

Sources are registered by title, named author or collective, publisher, URL, locator and the claim used. Decision entries identify their references and uncertainty. Observation-level references support outcome codings. Preserve disagreement within the uncertainty field or leave a cell unobserved. Repeated accounts can derive from the same guide or from shared community knowledge. Cross-checking strengthens a factual reading without establishing source independence or inter-coder agreement. Direct mechanical verification requires save-state logs, a game build, mod settings and a repeatable comparison.

Purely mechanical and cosmetic actions are outside the sampling rule. A decision about how to express the protagonist's identity can enter when it produces a documentable narrative distinction, even if the next quest is identical. DLC and modded routes fall outside this release. The coverage notes state which parts of each base game are only indexed, compressed or unreconstructed.

## Coding and counterfactual comparison

For each opportunity, record a common initial state, the compared actions, the observed checkpoint and any continuation rule. Compare alternatives *within that state*. An antagonistic faction, a failed companion quest or an earlier promise can make an otherwise visible option unavailable. When two alternatives require contradictory baseline states, split the context or remove the comparison. A graph edge with a failed requirement has no place in that configuration's menu.

State descriptions are source-informed reconstructions of the games' rules. The unit is a set of feasible outcomes under a documented intervention and continuation, not a population causal effect estimated from logs. A policy that includes a later choice describes one path under that continuation. A set of available future outcomes describes optionality. Observation labels must retain this difference. When the evidence does not justify a claim about a dimension or timepoint, its contribution ranges between the minimum and maximum possible distance.

The codebook defines seven dimensions, three timepoints, the source-status fields and the token format. The metric gives every unordered pair of alternatives the same *analytical* weight. The default sample mean gives every decision equal weight. No player preference, discovery probability, reading time or popularity is imputed.

## Analyses and robustness checks

| Output | Reading and denominator |
|---|---|
| Decision distribution | Lower/upper score endpoints for each coded decision. Threshold counts split the sample into documented at/above, definitely below under the bounds, and unresolved. |
| Dimension and horizon | Bounds for each game sample under an equal average over the remaining axis, then equal weight across included decisions. |
| Temporal profile | Decision-level intervals averaged within early, middle and late narrative phase. Different sample counts and branch arrangements limit direct comparison. |
| Visibility profile | The number of explicit, implicit and hidden opportunities and their score bounds. Discovery rates would require observational data. |
| Reconvergence | Same alternative pairs compared at immediate and later route checkpoints. The eligible denominator requires known outcomes at both checkpoints and an immediate route difference. |
| Weight sensitivity | Four dimension profiles crossed with three horizon profiles. Report intervals for both samples and their signed difference. |
| Aggregation sensitivity | Equal-decision mean, pair-weighted mean, median bounds and cross-checked-only mean, each at default dimension/horizon weights. |
| Leave-one-out | Recompute both equal-weight means after deleting each sampled decision. The observed range measures influence in this release. |
| Graph accessibility | Enumerate reachable location–flag states, legal outgoing edges, declared terminal locations, structural bottlenecks and endpoint-set distances. |

Atlas bridges compress intervening quests. Reachability and mandatory locations depend on the modeled boundaries. Shortest step counts measure transitions in the curated diagram. Characters who remain alive or friends who remain available may differ between two routes ending at the same terminal location. If paths have different flags, the analyzer retains separate configurations. It also reports how many such configurations reach each terminal.

## Reproducibility

The analytical core and its tests use the Python standard library. The tested implementation uses Python 3.12. Derived tables use UTF-8, full precision in JSON/CSV and no randomness. Run these commands in the directory containing `index.html`.

```sh
python analysis/run.py
python analysis/report.py
python -m unittest discover -s tests -p "test_*.py" -v
```

The first command validates source IDs, coding axes, value order/length, atlas guards and reachability before regenerating numerical outputs. Use `--out /path/to/empty-directory` to create a comparison copy. The corpus test regenerates those files in a temporary directory and compares them byte for byte with the release. If inputs change, rebuild outputs and rerun the notebooks and figures before interpreting older prose.

The notebooks rerun the same calculation from the primary JSON. They display the observed corpus results, a worked example and a figure. Install their extra dependencies into a Python environment, then execute them with a real Jupyter kernel.

```sh
python -m pip install -r analysis/requirements-notebooks.txt
python analysis/execute_notebooks.py
python analysis/figures.py
```

The first notebook examines decision pairs, horizons and the threshold denominator. The second examines alternative weights and traces endpoint accessibility using the atlas. Figures can be regenerated independently with Matplotlib. The interactive site needs none of these Python dependencies.

The release notebooks used `python analysis/execute_notebooks.py --in-process` because this execution host restricted Jupyter's loopback socket transport. This runs each notebook in a fresh interpreter with an IPython kernel and Jupyter memory channels, records actual outputs and validates the notebook format. The ordinary socket transport can be used on a local machine. Where Node is installed, an additional unit test checks the browser's cell results and four weight profiles against the Python implementation.

## Validation and next evidence

Automated tests cover arithmetic, partial and empty sets, unknowns, inclusive thresholds, scaling of weights, rejoining graphs, gated options, cycles, dead ends and reference integrity. Passing those tests verifies the implementation's consistency with its source files. It does not confirm the behavior of a particular installed game version.

For a publication study, freeze the game build and platform. Stratify a sampling frame by quest progression and faction arc before inspecting results. Record baseline saves and both continuations, including negative checks of claimed shared outcomes. Preserve a save/scene manifest and time-stamped evidence within applicable distribution rights. Have two coders independently identify opportunities as well as classify consequences: agreement on existing rows alone misses disagreement over where the decisions are. Reconcile unmatched decisions, calculate agreement by field, report missingness, and compare alternative token partitioning and follow-up horizons. Shared decisions within quests or playthroughs must be handled as dependent units.

A separate consented player study could elicit expectation forecasts before each decision, record post-choice perceived agency and test forecast–outcome mismatches on matched events. Separate first-time players from replayers and record game familiarity. Only then would it be possible to investigate a perceived illusion and how it relates to the structural measures here. [Formal definitions and proposed perception measures](metric.md)
