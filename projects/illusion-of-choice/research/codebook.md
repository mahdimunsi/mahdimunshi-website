# Data codebook

## Scope and inclusion

Each decision row describes a situated opportunity in an unmodified base game's main narrative or a side quest with a documented material connection. A choice can consist of a dialogue response, an action, a meaningful omission, an alliance, a timed opportunity or a decision to pursue a quest. Include an expressive choice when the sourced reaction, identity framing or role-play survives as something that can be described. Purely cosmetic configuration and combat technique without a documentable narrative effect are outside scope.

Count one opportunity when alternatives can be compared from a common feasible baseline. State the relevant chapter, mission, affiliation, prior flags and feasible subset. A conditional row can fix an earlier choice so all alternatives are available to the same player at that moment. Decisions that occur successively must remain distinct. If several actions are treated as one policy, name it in the context or option text. Do not equate every branch in the atlas with an additional scored decision. Read each game's coverage notes for route-specific selection and omissions.

## Source tables

The two filename prefixes are `cp` for *Cyberpunk 2077* and `fo` for *Fallout 4*. IDs are stable keys for joining data within this release. Alternatives have IDs local to a decision. A fully qualified alternative uses the decision and alternative ID together. Outcome tokens are local to **one observation in one decision**. Equal labels in different cells do not establish entity identity across quests.

| File / field | Unit and coding rule |
|---|---|
| `data/*-decisions.json` | One row per situated decision. The sample is purposive and can include different opportunities from the same quest. |
| `id`, `game`, `title`, `quest` | Stable decision ID, game code, editorial short title and quest or quest sequence. `quest` is a display label. Use the coverage notes for multi-quest cases. |
| `context`, `prompt` | Baseline and conditions held fixed, followed by the decision in the player's terms. Check the context before comparing alternatives. |
| `phase` | Early, middle or late in the coded narrative. These are editorial phase bins. Quests and faction arcs can be approached in different orders. |
| `visibility` | `explicit` for a presented alternative or signposted decision, `implicit` for an option inferred through play and `hidden` for a substantially unprompted route or dependency. Read any row-specific qualification in `uncertainty`. These categories describe the opportunity, not each individual player's knowledge. |
| `tags` | Human-readable names or topics for search and filtering. |
| `sources`, `validation` | IDs in the game's source register. `cross-checked` means the decision was compared across sources. `single-source` means it rests on one account. `direct-play` is reserved for an actual recorded direct observation substantiated in the evidence record. Two guides can derive from the same underlying source. |
| `uncertainty` | Notes on omitted options, versions, interpretation, continuation, evidence conflicts or scope. |
| `alternatives[]` | Ordered feasible alternatives. `id` is local, `label` is the action, `immediate` and `later` are paraphrased consequences. Option position determines which entry in an observation's values array applies. |
| `observations[]` | At most one observation per dimension–horizon cell. `label` states what is measured. `sources` links its evidence. |
| `values` | One list of distinct labels per alternative, in the alternative order. `[]` means the documented set within scope is empty. `null` means unavailable evidence. A missing cell leaves all its comparisons unknown. |
| `data/*-quests.json` | Curated quest inventory. One row has `id`, `name`, `group`, `sources` and `coverage`. `indexed` records an entry in the frame and `coded` marks a quest represented in the coding. A coded quest can contain uncoded decisions. Grouping and alias rules appear in each game's coverage notes. |
| `data/*-sources.json` | One source per row with ID, title, named author or collective, site, URL, source kind, within-page locator, and the supported claim. Web pages can change. |
| `data/*-atlas.json` | One directed playable subgraph for a game. `start` selects a node. `initial`, if supplied, provides starting flag values. |
| Atlas nodes | `id`, `label`, `detail`, `kind`, `tags` and optional linked `decision`. `ending` means a declared terminal in the displayed thread. Some terminals can be analysis boundaries or scene variants. |
| Atlas edges | `from`, `to`, `label`, `kind`, `requires`, `sets` and source IDs. All listed guards must match. A missing flag fails an explicit guard, including a guard for false. Traversal copies earlier state and applies the edge's assignments. A `bridge` can compress unmodeled scenes or a stated sequence of actions. |

## What the seven dimensions describe

| Dimension | Include | Coding boundary |
|---|---|---|
| Route | Named mission, scene, location or progression segment encountered | Compares the actual route under the row's stated continuation |
| Ending | Accessible or realized terminal story outcome, as named in the observation | Specify terminal definition and continuation. A route name by itself does not establish a different ending. |
| World | Persistent faction, settlement, institutional or other external state | Separate external changes from the fate of a single person |
| Character | Survival, death, location or fate of an identified character | Keep facts about a person's condition distinct from their relationship to the player |
| Opportunity | Future available or locked quest, action, visit or option set | Distinguish availability from a later action actually taken |
| Relationship | Alliance, trust, hostility, companion access or other sourced relation | Name both parties, and describe whether the fact is interpersonal or factional |
| Identity | Authored backstory, expressive stance or role that the choice permits | Do not infer the player's personality or enjoyment from an option |

A label can be contestable between dimensions. A companion dismissal may describe an interpersonal relation, a future option, or both. Code the separately evidenced implications, document the distinction and retain dimension-level results. Avoid duplicating one sentence across dimensions solely to increase a score.

## Horizons and evidence

`now` covers the choice and its proximate scene or quest consequence. `later` names a particular subsequent quest, encounter or narrative checkpoint. `end` concerns the documented endgame, epilogue or terminal campaign state specified in the row. These are narrative checkpoints without a common elapsed duration. A documented same outcome is a positive factual claim: it needs evidence just as a differing outcome does. A guide's silence about a hypothetical consequence is insufficient.

## Adding a row

1. Establish a common saved-world baseline and choose a unit of decision. Write down any later player policy needed to compare outcomes.
2. List feasible alternatives and document each with source locators or repeatable save/replay notes. If the set is a subset, name the omitted options and the reason.
3. For each dimension and checkpoint, select one narrowly defined outcome set using the same token vocabulary and granularity across alternatives. Retain absent or uncertain observations explicitly.
4. Link evidence at both decision and observation level. Check the indexed quest, update graph flags only when the relevant transition is inside its published scope, and record release changes.
5. From the project directory run `python analysis/run.py` and `python -m unittest discover -s tests -p "test_*.py"`. Inspect the affected scores, output tables and atlas paths. Have a second coder review comparison baselines, label granularity, non-effects and exclusions before expanding inference.

The derived `coverage` in `outputs` is weighted observation coverage. The per-quest `coverage` in the raw inventory is an editorial status. They use different units.
