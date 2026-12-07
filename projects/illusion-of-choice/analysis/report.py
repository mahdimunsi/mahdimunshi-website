"""Rebuild the tabulated comparative interpretation for the current corpus."""

import sys
from pathlib import Path

if __package__ in (None, ""):
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from analysis.metrics import DIMENSIONS, HORIZONS
from analysis.run import build
from analysis.validation import GAMES, ROOT, load_game


def bounds(x):
    return f"{100*x['lower']:.1f}–{100*x['upper']:.1f}%"


def table(headers, rows):
    def line(items):
        return "| " + " | ".join(str(x).replace("|", "\\|") for x in items) + " |"
    return "\n".join([line(headers), line(["---"] * len(headers)), *(line(row) for row in rows)])


def render(results, corpus):
    sums, sens, graphs = results["summary"], results["sensitivity"], results["graph-analysis"]
    scores = {s["id"]: s for s in results["scores"]}
    cp, fo = sums["cp"], sums["fo"]
    source_urls = {s["id"]: s["url"] for game in corpus.values() for s in game["sources"]}

    def evidence(ids):
        return " · ".join(f"[{i}]({source_urls[i]})" for i in ids)

    def arithmetic(item_id):
        score = scores[item_id]
        cells = [v for time in score["cells"].values() for v in time.values()]
        total = len(cells)
        floor = sum(v["lower"] for v in cells)
        ceiling = sum(v["upper"] for v in cells)
        observed = sum(v["coverage"] == 1 for v in cells)
        return (f"{observed} of the {total} equally weighted cells have fully observed pair distances. "
                f"The lower endpoint is {floor:.4g}/{total} and the upper is {ceiling:.4g}/{total} "
                f"(**{bounds(score)}**).")

    lines = ["# What the decision samples show",
             "**Contains story and ending spoilers for both games.**",
             ("Three people can start *Cyberpunk 2077* in three different lives, arrive at *The Rescue*, "
              "and still have different lines open to them later. In *Fallout 4*, two ways of getting to Mass Fusion "
              "take the player to the same building and close different faction campaigns. A map that only records "
              "the next destination loses a documented consequence in both games."),
             ("At equal weights the mean structural consequentiality of the selected decisions is bounded at "
              f"**{bounds(cp['mean'])}** for *Cyberpunk 2077* and **{bounds(fo['mean'])}** for *Fallout 4*. "
              "Most of the range comes from unobserved dimension–horizon comparisons. The strongest conclusions "
              "concern specific outcomes for particular alternatives."),
             "## Coverage and sample composition",
             table(["Game", "Indexed quests", "Coded quest entries", "Decisions", "Alternatives", "Pairs",
                    "Registered cells / possible", "Weighted coverage"],
                   [(GAMES[g], s["indexedQuests"], s["codedQuestRows"], s["decisions"], s["alternatives"],
                     s["alternativePairs"], f"{s['registeredCells']} / {s['possibleCells']}", f"{s['mean']['coverage']:.1%}")
                    for g, s in sums.items()]),
             ("A quest is an inventory entry, a decision is the unit of the sample mean, and a pair compares "
              "two feasible alternatives at that decision. These different denominators cannot be interchanged. "
              "Weighted coverage is the fraction of the scoring weight with comparable outcome sets. "
              "Both selections favor decisions for which documentary sources describe a visible consequence."),
             "## Worked comparisons",
             "### CP01 · Choose V’s background",
             ("Three feasible lifepaths create three unordered pairs. All three pairs differ in the opening job, "
              "social background and class of later dialogue that becomes available. All three share the next "
              "main contract. Three cells therefore contribute one apiece and the shared route contributes zero. "
              f"{arithmetic('CP01')} There is enough evidence to answer the immediate mission and "
              "dialogue questions separately. A conclusion about every impact of a lifepath would require many "
              f"more observations. {evidence(['CP-S01','CP-S02','CP-S03','CP-S04'])}"),
             "### FO09 · The Mass Fusion crossing",
             ("Fix a state in which the player can use either faction's transport. The two operations differ, "
              "as do the faction made hostile, the surviving option among the two named faction campaigns, "
              "the faction resolution and the state of the Institute under continued loyalty. The shared recovery "
              "site supplies one observed match. These five differing cells and one matching cell have known "
              f"distances. {arithmetic('FO09')} The later ending assumes that the player successfully "
              "completes the campaign whose transport they choose. Informing a faction and committing to its "
              f"transport are separate events. {evidence(['FO-S18','FO-S19','FO-S20','FO-S31','FO-S32'])}"),
             "## Route convergence and surviving differences",
             table(["Game", "All alternative pairs", "Both route checkpoints known", "Different now, later known",
                    "Of these, equal later", "Different now, later unknown"],
                   [(GAMES[g], s["convergence"]["allPairs"], s["convergence"]["knownBoth"],
                     s["convergence"]["divergentWithFollowup"], s["convergence"]["merged"],
                     s["convergence"]["divergentMissingFollowup"]) for g, s in sums.items()]),
             ("Selection matters for the apparent reconvergence frequency. A guide that explicitly identifies "
              "two routes reaching the same scene makes both checkpoints particularly easy to code. Omitting "
              "the pairs without documented follow-up would hide that asymmetry."),
             table(["Game", "Pairs with a known shared later route", "Also differ in another later/end dimension",
                    "Decision IDs carrying that second finding"],
                   [(GAMES[g], s["knownContrasts"]["route"]["later"]["equal"], len(s["sharedLaterRouteWithOtherDivergence"]),
                     ", ".join(sorted({r["id"] for r in s["sharedLaterRouteWithOtherDivergence"]})) or "None")
                    for g, s in sums.items()]),
             ("The second count is affirmative evidence of a separate surviving difference. For remaining pairs, "
              "missing observations in other dimensions can conceal additional consequences. Three lifepath "
              "pairings represent one decision, so these pair counts are dependent."),
             "## Consequence profiles",
             table(["Dimension", *GAMES.values()], [(d.capitalize(), *(bounds(sums[g]["byDimension"][d]) for g in GAMES))
                                                    for d in DIMENSIONS]),
             ("Each dimension averages its three checkpoints and all sampled decisions. "
              "Label choice affects magnitude. For example, two different named quests are disjoint singleton sets "
              "even if some of their scenes resemble one another. [Download the dimension figure](../outputs/dimension-profile.svg)"),
             table(["Checkpoint", *GAMES.values()], [(h.capitalize(), *(bounds(sums[g]["byHorizon"][h]) for g in GAMES))
                                                     for h in HORIZONS]),
             table(["Phase or visibility group", "Cyberpunk 2077 (n)", "Fallout 4 (n)"],
                   [(key.capitalize(), *(f"{bounds(sums[g][group][key]['mean'])} ({sums[g][group][key]['decisions']})"
                                         if sums[g][group][key]["mean"] else "No cases (0)" for g in GAMES))
                    for group, keys in (("byPhase", ("early", "middle", "late")),
                                        ("byVisibility", ("explicit", "implicit", "hidden"))) for key in keys]),
             ("Phase describes where an opportunity appears in the sampled narrative. Horizon describes when a "
              "consequence of that opportunity is observed. A hidden late decision may have an immediate effect. "
              "These data record neither the probability of discovery nor the amount of time players spend in a phase."),
             "## How many choices meet a criterion?",
             table(["Game", "Threshold", "At or above", "Below", "Unresolved", "Bounded share at or above"],
                   [(GAMES[g], f"{r['threshold']:.0%}", r["atLeast"], r["below"], r["unresolved"],
                     f"{r['shareLower']:.1%}–{r['shareUpper']:.1%}") for g, s in sums.items() for r in s["thresholds"]]),
             ("At or above requires a lower endpoint meeting the inclusive cutoff. A decision needs an upper endpoint "
              "below the cutoff to be classified below. A reader who cares only about a specific outcome can ask "
              "a narrower question, such as whether the two documented lifepaths reach different next missions. "
              "Its matched comparison can be fully identified even when the composite remains unresolved."),
             "## Sensitivity to weights, sampling and granularity",
             table(["Dimension profile (balanced time)", *GAMES.values(), "CP minus FO, percentage points"],
                   [(r["scheme"].capitalize(), *(bounds(r["games"][g]) for g in GAMES),
                     f"{100*r['difference']['lower']:.1f} to {100*r['difference']['upper']:.1f}")
                    for r in sens["presets"] if r["timing"] == "balanced"])]
    unresolved = sum(r["difference"]["direction"] == "unresolved" for r in sens["presets"])
    lines.append(f"The signed interval includes zero in **{unresolved} of {len(sens['presets'])}** combinations of dimension and "
                 "horizon weights. [Download the four-profile figure](../outputs/sensitivity-profile.svg)")
    method_names = {"equalDecisions": "Equal decision weights", "pairWeighted": "Equal alternative-pair weights",
                    "median": "Median bounds", "crossCheckedOnly": "Cross-checked decisions"}
    lines.append(table(["Aggregation at equal weights", *GAMES.values(), "Difference between lower endpoints, points"],
                       [(method_names[name], *(bounds(r["games"][g]) if r["games"][g] else "No eligible decisions" for g in GAMES),
                         f"{100*r['difference']['floorDifference']:+.2f}" if r["difference"] else "—")
                        for name, r in sens["aggregations"].items()]))
    signs = [sens["aggregations"][m]["difference"]["floorDifference"] for m in ("equalDecisions", "pairWeighted")]
    if signs[0] * signs[1] < 0:
        lines.append("Giving each alternative pair equal influence reverses the order of the two documented lower "
                     "endpoints. A decision with more alternatives then carries more weight. Neither ordering identifies "
                     "a difference between the complete games.")
    if all(s["validation"].get("cross-checked", 0) == s["decisions"] for s in sums.values()):
        lines.append("The cross-checked-only restriction retains every row in this release. It supplies no independent "
                     "sensitivity contrast. Cross-checking at decision level also does not imply that every observation "
                     "has two independent sources.")
    for g in GAMES:
        values = [r for r in sens["leaveOneDecisionOut"] if r["game"] == g and r["games"][g]]
        if values:
            low, high = min(values, key=lambda x: x["games"][g]["lower"]), max(values, key=lambda x: x["games"][g]["lower"])
            lines.append(f"Leaving out one {GAMES[g]} decision at a time gives sample lower endpoints from "
                         f"{low['games'][g]['lower']:.1%} (omit {low['omitted']}) to {high['games'][g]['lower']:.1%} "
                         f"(omit {high['omitted']}). This measures the influence of a row in the selected sample.")
    lines.extend(["## What the playable atlases permit",
                  table(["Atlas", "Locations", "Edges", "Guarded edges", "Reachable location–flag states",
                         "Declared reachable endpoints", "Common intermediate bottlenecks"],
                        [(GAMES[g], a["authoredNodes"], a["authoredEdges"], a["guardedEdges"], a["reachableConfigurations"],
                          a["reachableTerminalCount"], sum(b["all"] for b in a["bottlenecks"])) for g, a in graphs.items()]),
                  ("The expanded state count includes different remembered backgrounds, alliances and other flags at the "
                   "same location. The atlas counts reachable terminal *locations*: for instance, two contract variants "
                   "can be separate terminals in the same Cyberpunk ending family. Fallout's atlas uses faction endpoints. "
                   "Those two endpoint definitions do not provide comparable full-game ending counts.")])
    for g, a in graphs.items():
        nodes = {n["id"]: n["label"] for n in corpus[g]["atlas"]["nodes"]}
        mandatory_ids = {b["id"] for b in a["bottlenecks"] if b["all"]}
        mandatory = ", ".join(label for key, label in nodes.items() if key in mandatory_ids) or "none"
        lines.append(f"**{GAMES[g]}.** Every completed path in the authored subgraph passes through {mandatory}. "
                     "These bottlenecks include the editorial sequence used to connect selected episodes.")
        lines.append(table(["Reachable terminal", "Distinct stored flag states", "Shortest steps from atlas start"],
                           [(t["label"], t["flagConfigurations"], t["shortestAtlasSteps"]) for t in a["terminals"]]))
    lines.extend(["## What remains open",
                  ("The release provides evidence that convergence and consequence can coexist in a single pair. "
                   "It cannot recover players' expectations or how often players encounter these options. "
                   "The most direct next test is a versioned replay from matched saves at one documented junction. "
                   "That would tighten specific unknown cells and expose where guide terminology differs from actual "
                   "quest state. A subsequent player study could ask who expected that particular change and why."),
                  ("[Decision scores](../outputs/decision-scores.csv) · [Cell scores](../outputs/cell-scores.csv) · "
                   "[Full sensitivity results](../outputs/sensitivity.json) · [Guarded graph results](../outputs/graph-analysis.json) · "
                   "[Formal definitions](metric.md) · [Study design](methodology.md)")])
    return "\n\n".join(lines) + "\n"


if __name__ == "__main__":
    report = render(build(), {g: load_game(ROOT, g) for g in GAMES})
    (ROOT / "research/analysis.md").write_text(report, encoding="utf-8")
    print("Wrote research/analysis.md")
