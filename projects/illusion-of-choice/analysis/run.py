"""Run from any directory: python path/to/analysis/run.py"""

import argparse
import csv
import json
import sys
from pathlib import Path

if __package__ in (None, ""):
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from analysis.atlas import analyze_atlas
from analysis.comparison import summarize_game, summarize_sensitivity
from analysis.metrics import DIMENSIONS, HORIZONS, score_decision
from analysis.validation import GAMES, ROOT, load_game, validate_game


def build(root=ROOT):
    data = {g: load_game(root, g) for g in GAMES}
    problems = [problem for g, data_g in data.items() for problem in validate_game(g, data_g)]
    if problems:
        raise ValueError("\n".join(problems))
    items = {g: data_g["decisions"] for g, data_g in data.items()}
    all_items = [i for group in items.values() for i in group]
    scores = [score_decision(i) for i in all_items]
    by_id = {s["id"]: s for s in scores}
    if len(by_id) != len(scores):
        raise ValueError("Decision identifiers must be unique across games")
    summary = {g: summarize_game(group, by_id) for g, group in items.items()}
    for g, d in data.items():
        summary[g]["indexedQuests"] = len(d["quests"])
        summary[g]["codedQuestRows"] = sum(q["coverage"] == "coded" for q in d["quests"])
        summary[g]["gameSources"] = len(d["sources"])
    return {
        "scores": scores, "summary": summary, "sensitivity": summarize_sensitivity(items, by_id),
        "graph-analysis": {g: analyze_atlas(d["atlas"]) for g, d in data.items()},
    }


def export(result, destination):
    destination.mkdir(parents=True, exist_ok=True)
    for name, value in result.items():
        (destination / f"{name}.json").write_text(json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False)
                                                  + "\n", encoding="utf-8")
    with (destination / "decision-scores.csv").open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=("id", "game", "pairs", "lower", "upper", "coverage"),
                                extrasaction="ignore", lineterminator="\n")
        writer.writeheader()
        writer.writerows(result["scores"])
    with (destination / "cell-scores.csv").open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=("id", "game", "dimension", "horizon", "lower", "upper",
                                                    "coverage", "knownPairs", "pairs"), lineterminator="\n")
        writer.writeheader()
        for item in result["scores"]:
            for d in DIMENSIONS:
                for h in HORIZONS:
                    writer.writerow({"id": item["id"], "game": item["game"], "dimension": d, "horizon": h,
                                     **item["cells"][d][h]})


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, default=ROOT / "outputs", help="Output directory (default: project outputs/)")
    args = parser.parse_args()
    result = build()
    export(result, args.out)
    for game, summary in result["summary"].items():
        print(f"{GAMES[game]}: {summary['decisions']} decisions, {summary['alternativePairs']} alternative pairs")
    print(f"Wrote analysis tables to {args.out}")


if __name__ == "__main__":
    main()
