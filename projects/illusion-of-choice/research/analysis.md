# What the decision samples show

**Contains story and ending spoilers for both games.**

Three people can start *Cyberpunk 2077* in three different lives, arrive at *The Rescue*, and still have different lines open to them later. In *Fallout 4*, two ways of getting to Mass Fusion take the player to the same building and close different faction campaigns. A map that only records the next destination loses a documented consequence in both games.

At equal weights the mean structural consequentiality of the selected decisions is bounded at **10.3–94.5%** for *Cyberpunk 2077* and **11.2–94.2%** for *Fallout 4*. Most of the range comes from unobserved dimension–horizon comparisons. The strongest conclusions concern specific outcomes for particular alternatives.

## Coverage and sample composition

| Game | Indexed quests | Coded quest entries | Decisions | Alternatives | Pairs | Registered cells / possible | Weighted coverage |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Cyberpunk 2077 | 56 | 17 | 21 | 47 | 34 | 70 / 441 | 15.9% |
| Fallout 4 | 58 | 13 | 16 | 34 | 20 | 57 / 336 | 17.0% |

A quest is an inventory entry, a decision is the unit of the sample mean, and a pair compares two feasible alternatives at that decision. These different denominators cannot be interchanged. Weighted coverage is the fraction of the scoring weight with comparable outcome sets. Both selections favor decisions for which documentary sources describe a visible consequence.

## Worked comparisons

### CP01 · Choose V’s background

Three feasible lifepaths create three unordered pairs. All three pairs differ in the opening job, social background and class of later dialogue that becomes available. All three share the next main contract. Three cells therefore contribute one apiece and the shared route contributes zero. 4 of the 21 equally weighted cells have fully observed pair distances. The lower endpoint is 3/21 and the upper is 20/21 (**14.3–95.2%**). There is enough evidence to answer the immediate mission and dialogue questions separately. A conclusion about every impact of a lifepath would require many more observations. [CP-S01](https://cdn-s-cyberpunk.cdprojektred.com/CP2077-UE-Booklet-EN-1.pdf#page=8) · [CP-S02](https://www.gamesradar.com/which-cyberpunk-2077-lifepath-should-you-pick/) · [CP-S03](https://www.gamesatlas.com/cyberpunk-2077/main-quests-jobs-mission-walkthrough/the-rescue) · [CP-S04](https://www.powerpyx.com/cyberpunk-2077-walkthrough-all-missions/)

### FO09 · The Mass Fusion crossing

Fix a state in which the player can use either faction's transport. The two operations differ, as do the faction made hostile, the surviving option among the two named faction campaigns, the faction resolution and the state of the Institute under continued loyalty. The shared recovery site supplies one observed match. These five differing cells and one matching cell have known distances. 6 of the 21 equally weighted cells have fully observed pair distances. The lower endpoint is 5/21 and the upper is 20/21 (**23.8–95.2%**). The later ending assumes that the player successfully completes the campaign whose transport they choose. Informing a faction and committing to its transport are separate events. [FO-S18](https://fallout.fandom.com/wiki/Mass_Fusion_(quest)) · [FO-S19](https://primagames.com/eguides/fallout-4-eguide/data/brotherhood-of-steel-quests/spoils-of-war) · [FO-S20](https://www.supercheats.com/fallout-4/walkthrough/mass-fusion) · [FO-S31](https://www.gamepressure.com/fallout4/endings-and-branching-of-main-quests/z57fb6) · [FO-S32](https://fallout.fandom.com/wiki/Fallout_4_endings)

## Route convergence and surviving differences

| Game | All alternative pairs | Both route checkpoints known | Different now, later known | Of these, equal later | Different now, later unknown |
| --- | --- | --- | --- | --- | --- |
| Cyberpunk 2077 | 34 | 8 | 8 | 8 | 15 |
| Fallout 4 | 20 | 7 | 7 | 7 | 3 |

Selection matters for the apparent reconvergence frequency. A guide that explicitly identifies two routes reaching the same scene makes both checkpoints particularly easy to code. Omitting the pairs without documented follow-up would hide that asymmetry.

| Game | Pairs with a known shared later route | Also differ in another later/end dimension | Decision IDs carrying that second finding |
| --- | --- | --- | --- |
| Cyberpunk 2077 | 12 | 6 | CP01, CP02, CP06, CP07 |
| Fallout 4 | 12 | 3 | FO06, FO09 |

The second count is affirmative evidence of a separate surviving difference. For remaining pairs, missing observations in other dimensions can conceal additional consequences. Three lifepath pairings represent one decision, so these pair counts are dependent.

## Consequence profiles

| Dimension | Cyberpunk 2077 | Fallout 4 |
| --- | --- | --- |
| Route | 15.9–81.0% | 20.8–83.3% |
| Ending | 2.9–93.4% | 4.2–93.8% |
| World | 3.2–98.4% | 6.2–91.7% |
| Character | 17.0–97.9% | 12.5–97.9% |
| Opportunity | 15.9–90.5% | 18.8–95.8% |
| Relationship | 12.7–100.0% | 9.7–99.3% |
| Identity | 4.8–100.0% | 6.2–97.9% |

Each dimension averages its three checkpoints and all sampled decisions. Label choice affects magnitude. For example, two different named quests are disjoint singleton sets even if some of their scenes resemble one another. [Download the dimension figure](../outputs/dimension-profile.svg)

| Checkpoint | Cyberpunk 2077 | Fallout 4 |
| --- | --- | --- |
| Now | 15.6–97.3% | 18.8–100.0% |
| Later | 8.5–90.9% | 8.6–87.2% |
| End | 6.8–95.2% | 6.2–95.5% |

| Phase or visibility group | Cyberpunk 2077 (n) | Fallout 4 (n) |
| --- | --- | --- |
| Early | 10.6–93.9% (6) | 6.3–90.5% (3) |
| Middle | 11.2–95.0% (10) | 9.5–95.2% (4) |
| Late | 8.3–94.0% (5) | 13.6–95.1% (9) |
| Explicit | 9.9–94.6% (15) | 12.0–94.7% (13) |
| Implicit | 13.1–96.4% (4) | 7.1–90.5% (2) |
| Hidden | 8.3–89.3% (2) | 9.5–95.2% (1) |

Phase describes where an opportunity appears in the sampled narrative. Horizon describes when a consequence of that opportunity is observed. A hidden late decision may have an immediate effect. These data record neither the probability of discovery nor the amount of time players spend in a phase.

## How many choices meet a criterion?

| Game | Threshold | At or above | Below | Unresolved | Bounded share at or above |
| --- | --- | --- | --- | --- | --- |
| Cyberpunk 2077 | 10% | 9 | 0 | 12 | 42.9%–100.0% |
| Cyberpunk 2077 | 25% | 0 | 0 | 21 | 0.0%–100.0% |
| Cyberpunk 2077 | 50% | 0 | 0 | 21 | 0.0%–100.0% |
| Cyberpunk 2077 | 75% | 0 | 0 | 21 | 0.0%–100.0% |
| Fallout 4 | 10% | 6 | 0 | 10 | 37.5%–100.0% |
| Fallout 4 | 25% | 0 | 0 | 16 | 0.0%–100.0% |
| Fallout 4 | 50% | 0 | 0 | 16 | 0.0%–100.0% |
| Fallout 4 | 75% | 0 | 0 | 16 | 0.0%–100.0% |

At or above requires a lower endpoint meeting the inclusive cutoff. A decision needs an upper endpoint below the cutoff to be classified below. A reader who cares only about a specific outcome can ask a narrower question, such as whether the two documented lifepaths reach different next missions. Its matched comparison can be fully identified even when the composite remains unresolved.

## Sensitivity to weights, sampling and granularity

| Dimension profile (balanced time) | Cyberpunk 2077 | Fallout 4 | CP minus FO, percentage points |
| --- | --- | --- | --- |
| Equal | 10.3–94.5% | 11.2–94.2% | -83.9 to 83.2 |
| Prior | 10.1–93.4% | 11.3–93.2% | -83.0 to 82.1 |
| Endings | 7.5–93.6% | 8.6–93.7% | -86.1 to 85.0 |
| Expression | 10.2–97.1% | 10.2–96.6% | -86.4 to 86.9 |

The signed interval includes zero in **12 of 12** combinations of dimension and horizon weights. [Download the four-profile figure](../outputs/sensitivity-profile.svg)

| Aggregation at equal weights | Cyberpunk 2077 | Fallout 4 | Difference between lower endpoints, points |
| --- | --- | --- | --- |
| Equal decision weights | 10.3–94.5% | 11.2–94.2% | -0.88 |
| Equal alternative-pair weights | 12.0–95.1% | 10.2–93.8% | +1.71 |
| Median bounds | 9.5–95.2% | 9.5–95.2% | +0.00 |
| Cross-checked decisions | 10.3–94.5% | 11.2–94.2% | -0.88 |

Giving each alternative pair equal influence reverses the order of the two documented lower endpoints. A decision with more alternatives then carries more weight. Neither ordering identifies a difference between the complete games.

The cross-checked-only restriction retains every row in this release. It supplies no independent sensitivity contrast. Cross-checking at decision level also does not imply that every observation has two independent sources.

Leaving out one Cyberpunk 2077 decision at a time gives sample lower endpoints from 9.9% (omit CP11) to 10.6% (omit CP03). This measures the influence of a row in the selected sample.

Leaving out one Fallout 4 decision at a time gives sample lower endpoints from 10.4% (omit FO09) to 11.6% (omit FO01). This measures the influence of a row in the selected sample.

## What the playable atlases permit

| Atlas | Locations | Edges | Guarded edges | Reachable location–flag states | Declared reachable endpoints | Common intermediate bottlenecks |
| --- | --- | --- | --- | --- | --- | --- |
| Cyberpunk 2077 | 30 | 38 | 5 | 550 | 6 | 5 |
| Fallout 4 | 31 | 39 | 13 | 193 | 4 | 2 |

The expanded state count includes different remembered backgrounds, alliances and other flags at the same location. The atlas counts reachable terminal *locations*: for instance, two contract variants can be separate terminals in the same Cyberpunk ending family. Fallout's atlas uses faction endpoints. Those two endpoint definitions do not provide comparable full-game ending counts.

**Cyberpunk 2077.** Every completed path in the authored subgraph passes through The Rescue, Panam’s plan, Search and Destroy, Before meeting Hanako, Nocturne Op55N1. These bottlenecks include the editorial sequence used to connect selected episodes.

| Reachable terminal | Distinct stored flag states | Shortest steps from atlas start |
| --- | --- | --- |
| The Devil · return | 36 | 12 |
| The Devil · sign | 36 | 12 |
| Path of Least Resistance | 36 | 9 |
| The Star | 18 | 11 |
| The Sun | 36 | 13 |
| Temperance | 54 | 11 |

**Fallout 4.** Every completed path in the authored subgraph passes through Inside the Institute, Four fugitives at Bunker Hill. These bottlenecks include the editorial sequence used to connect selected episodes.

| Reachable terminal | Distinct stored flag states | Shortest steps from atlas start |
| --- | --- | --- |
| Brotherhood ending | 9 | 9 |
| Institute ending | 9 | 8 |
| Minutemen ending | 12 | 12 |
| Railroad ending | 9 | 8 |

## What remains open

The release provides evidence that convergence and consequence can coexist in a single pair. It cannot recover players' expectations or how often players encounter these options. The most direct next test is a versioned replay from matched saves at one documented junction. That would tighten specific unknown cells and expose where guide terminology differs from actual quest state. A subsequent player study could ask who expected that particular change and why.

[Decision scores](../outputs/decision-scores.csv) · [Cell scores](../outputs/cell-scores.csv) · [Full sensitivity results](../outputs/sensitivity.json) · [Guarded graph results](../outputs/graph-analysis.json) · [Formal definitions](metric.md) · [Study design](methodology.md)
