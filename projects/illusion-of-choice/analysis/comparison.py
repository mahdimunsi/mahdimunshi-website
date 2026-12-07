"""Counts, intervals and robustness checks for the two purposive decision samples."""

from collections import Counter
from itertools import combinations
from math import comb
from statistics import median

from .metrics import DIMENSIONS, HORIZONS, SCHEMES, TIME_SCHEMES, THRESHOLDS
from .metrics import evaluate, jaccard_distance, route_convergence, threshold_counts, weighted_mean


def describe(items, scores_by_id):
    scores = [scores_by_id[i["id"]] for i in items]
    return {
        "decisions": len(items), "alternatives": sum(len(i["alternatives"]) for i in items),
        "alternativePairs": sum(comb(len(i["alternatives"]), 2) for i in items),
        "registeredCells": sum(len(i["observations"]) for i in items),
        "possibleCells": len(items) * len(DIMENSIONS) * len(HORIZONS),
        "validation": dict(Counter(i["validation"] for i in items)),
        "visibility": dict(Counter(i["visibility"] for i in items)),
        "mean": weighted_mean(scores),
    }


def documented_patterns(items):
    """Audit the local contrasts that remain identifiable despite wide composite bounds."""
    cell_counts = {d: {h: Counter() for h in HORIZONS} for d in DIMENSIONS}
    coexisting = []
    for item in items:
        cells = {(o["dimension"], o["horizon"]): o["values"] for o in item["observations"]}
        for i, j in combinations(range(len(item["alternatives"])), 2):
            distances = {}
            for d in DIMENSIONS:
                for h in HORIZONS:
                    values = cells.get((d, h))
                    distance = None
                    if values is not None and values[i] is not None and values[j] is not None:
                        distance = jaccard_distance(values[i], values[j])
                    distances[d, h] = distance
                    category = "missing" if distance is None else "equal" if distance == 0 else "different"
                    cell_counts[d][h][category] += 1
            if distances["route", "later"] == 0:
                differs = [f"{d}/{h}" for d in DIMENSIONS for h in ("later", "end")
                           if d != "route" and (distances[d, h] or 0) > 0]
                if differs:
                    coexisting.append({"id": item["id"], "a": item["alternatives"][i]["id"],
                                       "b": item["alternatives"][j]["id"], "differences": differs})
    return {
        "knownContrasts": {d: {h: {key: cell_counts[d][h][key] for key in ("equal", "different", "missing")}
                               for h in HORIZONS} for d in DIMENSIONS},
        "sharedLaterRouteWithOtherDivergence": coexisting,
    }


def summarize_game(items, scores_by_id):
    scores = [scores_by_id[i["id"]] for i in items]
    summary = describe(items, scores_by_id)
    summary.update({
        "byDimension": {d: weighted_mean(s["byDimension"][d] for s in scores) for d in DIMENSIONS},
        "byHorizon": {h: weighted_mean(s["byHorizon"][h] for s in scores) for h in HORIZONS},
        "byPhase": {p: describe([i for i in items if i["phase"] == p], scores_by_id) for p in ("early", "middle", "late")},
        "byVisibility": {v: describe([i for i in items if i["visibility"] == v], scores_by_id)
                         for v in ("explicit", "implicit", "hidden")},
        "thresholds": [threshold_counts(scores, t) for t in THRESHOLDS],
        "convergence": route_convergence(items),
        **documented_patterns(items),
    })
    return summary


def contrast(cp, fo):
    if cp is None or fo is None:
        return None
    lo, hi = cp["lower"] - fo["upper"], cp["upper"] - fo["lower"]
    return {
        "lower": lo, "upper": hi, "direction": "cp" if lo > 1e-12 else "fo" if hi < -1e-12 else "unresolved",
        "floorDifference": cp["lower"] - fo["lower"],
    }


def summarize_sensitivity(items_by_game, scores_by_id):
    presets = []
    for scheme, dimension_weights in SCHEMES.items():
        for timing, horizon_weights in TIME_SCHEMES.items():
            games = {}
            for game, items in items_by_game.items():
                values = [evaluate(scores_by_id[i["id"]]["cells"], dimension_weights, horizon_weights) for i in items]
                games[game] = {"decisions": len(values), **weighted_mean(values),
                               "thresholds": [threshold_counts(values, t) for t in THRESHOLDS]}
            presets.append({"scheme": scheme, "timing": timing, "games": games,
                            "difference": contrast(games["cp"], games["fo"])})
    aggregation = {}
    leave_one_out = []
    for method in ("equalDecisions", "pairWeighted", "median", "crossCheckedOnly"):
        games = {}
        for game, all_items in items_by_game.items():
            items = [i for i in all_items if i["validation"] == "cross-checked"] if method == "crossCheckedOnly" else all_items
            scores = [scores_by_id[i["id"]] for i in items]
            if not scores:
                games[game] = None
                continue
            if method == "median":
                # Monotonicity of the median gives valid endpoints. Width does
                # not equal mean missing coverage for this nonlinear summary.
                result = {"lower": median(s["lower"] for s in scores), "upper": median(s["upper"] for s in scores)}
            else:
                weights = [s["pairs"] for s in scores] if method == "pairWeighted" else None
                result = weighted_mean(scores, weights)
            games[game] = {"decisions": len(scores), **result}
        aggregation[method] = {"games": games, "difference": contrast(games["cp"], games["fo"])}
    for removed_game, items in items_by_game.items():
        for item in items:
            means = {g: weighted_mean(scores_by_id[j["id"]] for j in group if j["id"] != item["id"])
                     for g, group in items_by_game.items()}
            leave_one_out.append({"omitted": item["id"], "game": removed_game, "games": means,
                                  "difference": contrast(means["cp"], means["fo"])})
    return {
        "dimensionWeights": SCHEMES, "horizonWeights": TIME_SCHEMES, "presets": presets,
        "aggregations": aggregation, "leaveOneDecisionOut": leave_one_out,
    }
