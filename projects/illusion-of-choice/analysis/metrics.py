"""Bounded distances between the outcomes documented for feasible alternatives.

All calculations use the Python standard library. The functions consume the same
JSON files that power the essay. Fractions are in [0, 1]; round only for display.
"""

from itertools import combinations
from math import comb, fsum, isfinite


DIMENSIONS = ("route", "ending", "world", "character", "opportunity", "relationship", "identity")
HORIZONS = ("now", "later", "end")
SCHEMES = {
    "equal": dict.fromkeys(DIMENSIONS, 1 / 7),
    "prior": dict(zip(DIMENSIONS, (.20, .20, .15, .15, .10, .10, .10))),
    "endings": dict(zip(DIMENSIONS, (.10, .50, .10, .12, .08, .05, .05))),
    "expression": dict(zip(DIMENSIONS, (.07, .04, .05, .14, .10, .25, .35))),
}
TIME_SCHEMES = {
    "balanced": dict.fromkeys(HORIZONS, 1 / 3),
    "immediate": {"now": .70, "later": .20, "end": .10},
    "lasting": {"now": .10, "later": .30, "end": .60},
}
THRESHOLDS = (.10, .25, .50, .75)


def jaccard_distance(a, b):
    """Set distance. Two observed empty sets are an observed match."""
    if a is None or b is None:
        raise ValueError("An unobserved alternative is not an empty set")
    a, b = set(a), set(b)
    union = a | b
    return len(a ^ b) / len(union) if union else 0.0


def interval(lower, upper):
    """Clamp only floating-point roundoff at the natural boundaries."""
    lo, hi = max(0.0, min(1.0, lower)), max(0.0, min(1.0, upper))
    if hi < lo - 1e-12:
        raise ValueError("Upper endpoint is below lower endpoint")
    hi = max(lo, hi)
    return {"lower": lo, "upper": hi, "coverage": 1.0 - (hi - lo)}


def cell_bounds(values):
    pairs = comb(len(values), 2)
    if not pairs:
        raise ValueError("A decision needs at least two feasible alternatives")
    known = [
        jaccard_distance(a, b)
        for a, b in combinations(values, 2)
        if a is not None and b is not None
    ]
    lower = fsum(known) / pairs
    upper = lower + (pairs - len(known)) / pairs
    return {**interval(lower, upper), "knownPairs": len(known), "pairs": pairs}


def weighted_mean(items, weights=None):
    """Average endpoints using nonnegative weights. Empty subgroups have no score."""
    items = list(items)
    if not items:
        return None
    weights = [1.0] * len(items) if weights is None else list(weights)
    if len(weights) != len(items) or any(w < 0 or not isfinite(w) for w in weights):
        raise ValueError("Supply a finite, nonnegative weight for each item")
    total = fsum(weights)
    if not total:
        raise ValueError("At least one weight must be positive")
    lower = fsum(x["lower"] * w for x, w in zip(items, weights)) / total
    upper = fsum(x["upper"] * w for x, w in zip(items, weights)) / total
    return interval(lower, upper)


def evaluate(cells, dimension_weights=None, horizon_weights=None):
    """Project a seven-by-three grid at chosen weights."""
    dw = SCHEMES["equal"] if dimension_weights is None else dimension_weights
    hw = TIME_SCHEMES["balanced"] if horizon_weights is None else horizon_weights
    if set(dw) != set(DIMENSIONS) or set(hw) != set(HORIZONS):
        raise ValueError("Weights must identify every dimension and horizon")
    by_dimension = {
        d: weighted_mean([cells[d][h] for h in HORIZONS], [hw[h] for h in HORIZONS])
        for d in DIMENSIONS
    }
    return weighted_mean([by_dimension[d] for d in DIMENSIONS], [dw[d] for d in DIMENSIONS])


def score_decision(decision):
    n = len(decision["alternatives"])
    cells = {d: {h: cell_bounds([None] * n) for h in HORIZONS} for d in DIMENSIONS}
    seen = set()
    for obs in decision["observations"]:
        dim, horizon = obs["dimension"], obs["horizon"]
        if (dim, horizon) in seen or dim not in DIMENSIONS or horizon not in HORIZONS:
            raise ValueError(f"{decision['id']} has a duplicate or invalid cell: {dim}/{horizon}")
        if len(obs["values"]) != n:
            raise ValueError(f"{decision['id']} has a value/alternative count mismatch")
        seen.add((dim, horizon))
        cells[dim][horizon] = cell_bounds(obs["values"])
    return {
        "id": decision["id"], "game": decision["game"], **evaluate(cells),
        "pairs": comb(n, 2), "cells": cells,
        "byDimension": {d: weighted_mean(cells[d].values()) for d in DIMENSIONS},
        "byHorizon": {h: weighted_mean(cells[d][h] for d in DIMENSIONS) for h in HORIZONS},
    }


def threshold_counts(scores, threshold):
    """Outer bounds for the fraction of coded decisions at or above the threshold."""
    n = len(scores)
    if not 0 <= threshold <= 1:
        raise ValueError("Threshold must be between zero and one")
    # Tolerance protects inclusive endpoints against arithmetic roundoff.
    above = sum(x["lower"] >= threshold - 1e-12 for x in scores)
    below = sum(x["upper"] < threshold - 1e-12 for x in scores)
    return {
        "threshold": threshold, "decisions": n, "atLeast": above, "below": below,
        "unresolved": n - above - below,
        "shareLower": above / n if n else None, "shareUpper": (n - below) / n if n else None,
    }


def route_convergence(decisions):
    """Compare the same pair at two documented route horizons.

    The denominator is pairs with an observed immediate route difference and a
    known later route. A different token vocabulary at the second horizon is fine:
    we compare the two alternatives within each horizon, never across horizons.
    """
    records = []
    for item in decisions:
        routes = {o["horizon"]: o["values"] for o in item["observations"] if o["dimension"] == "route"}
        n = len(item["alternatives"])
        now = routes.get("now", [None] * n)
        later = routes.get("later", [None] * n)
        for i, j in combinations(range(n), 2):
            first = None if now[i] is None or now[j] is None else jaccard_distance(now[i], now[j])
            second = None if later[i] is None or later[j] is None else jaccard_distance(later[i], later[j])
            records.append({
                "id": item["id"], "a": item["alternatives"][i]["id"], "b": item["alternatives"][j]["id"],
                "now": first, "later": second,
            })
    comparable = [r for r in records if r["now"] is not None and r["later"] is not None]
    divergent = [r for r in comparable if r["now"] > 0]
    merged = [r for r in divergent if r["later"] == 0]
    return {
        "allPairs": len(records), "knownBoth": len(comparable), "divergentWithFollowup": len(divergent),
        "divergentMissingFollowup": sum(r["now"] is not None and r["now"] > 0 and r["later"] is None for r in records),
        "merged": len(merged), "rate": len(merged) / len(divergent) if divergent else None,
        "mergedDecisionIDs": sorted({r["id"] for r in merged}), "pairs": records,
    }
