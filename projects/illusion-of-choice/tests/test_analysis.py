import unittest

from analysis.atlas import analyze_atlas, enabled
from analysis.comparison import contrast
from analysis.metrics import DIMENSIONS, HORIZONS, cell_bounds, evaluate, jaccard_distance
from analysis.metrics import route_convergence, score_decision, threshold_counts, weighted_mean


def fixture(observations):
    return {
        "id": "T", "game": "test", "alternatives": [{"id": a} for a in ("a", "b", "c")],
        "observations": observations,
    }


def observation(d, h, values):
    return {"dimension": d, "horizon": h, "values": values}


class DistanceTests(unittest.TestCase):
    def test_jaccard_partial_overlap_and_order(self):
        self.assertAlmostEqual(jaccard_distance(["a", "b"], ["b", "c"]), 2 / 3)
        self.assertEqual(jaccard_distance(["a", "b"], ["b", "a"]), 0)

    def test_empty_is_known_and_null_is_unobserved(self):
        self.assertEqual(jaccard_distance([], []), 0)
        self.assertEqual(jaccard_distance([], ["a"]), 1)
        with self.assertRaises(ValueError):
            jaccard_distance(None, [])
        self.assertEqual(cell_bounds([None, []])["coverage"], 0)

    def test_one_missing_alternative_creates_two_unknown_pairs(self):
        result = cell_bounds([["a"], ["b"], None])
        self.assertEqual((result["knownPairs"], result["pairs"]), (1, 3))
        self.assertAlmostEqual(result["lower"], 1 / 3)
        self.assertAlmostEqual(result["upper"], 1)

    def test_one_cell_is_one_twenty_first_at_baseline(self):
        one = score_decision(fixture([observation("route", "now", [["a"], ["b"], ["c"]])]))
        self.assertAlmostEqual(one["lower"], 1 / 21)
        self.assertAlmostEqual(one["upper"], 1)
        self.assertAlmostEqual(one["coverage"], 1 / 21)
        self.assertEqual(one["cells"]["opportunity"]["end"]["coverage"], 0)

    def test_known_shared_and_fully_observed(self):
        obs = [observation(d, h, [["shared"]] * 3) for d in DIMENSIONS for h in HORIZONS]
        result = score_decision(fixture(obs))
        self.assertEqual((result["lower"], result["upper"], result["coverage"]), (0, 0, 1))

    def test_mixed_pairs_and_weight_normalization(self):
        obs = observation("route", "now", [["a"], ["a"], ["c"]])
        cells = score_decision(fixture([obs]))["cells"]
        dw = {d: 100 if d == "route" else 0 for d in DIMENSIONS}
        hw = {"now": 5, "later": 0, "end": 0}
        self.assertAlmostEqual(evaluate(cells, dw, hw)["lower"], 2 / 3)
        self.assertAlmostEqual(evaluate(cells, dw, hw)["upper"], 2 / 3)

    def test_bad_input_and_empty_group(self):
        a = observation("route", "now", [[], [], []])
        for obs in ([a, a], [observation("route", "now", [[], []])]):
            with self.assertRaises(ValueError):
                score_decision(fixture(obs))
        self.assertIsNone(weighted_mean([]))
        for w in ([0], [-1], [float("nan")], [1, 2]):
            with self.assertRaises(ValueError):
                weighted_mean([{"lower": 0, "upper": 1}], w)

    def test_threshold_at_boundary_and_empty_denominator(self):
        result = threshold_counts([{"lower": .25, "upper": .25}, {"lower": 0, "upper": .24},
                                   {"lower": .20, "upper": .25}], .25)
        self.assertEqual((result["atLeast"], result["below"], result["unresolved"]), (1, 1, 1))
        self.assertAlmostEqual(result["shareUpper"], 2 / 3)
        self.assertIsNone(threshold_counts([], .25)["shareLower"])

    def test_convergence_uses_the_same_pair_and_requires_followup(self):
        d = fixture([observation("route", "now", [["a"], ["b"], ["c"]]),
                     observation("route", "later", [["next"], ["next"], None])])
        result = route_convergence([d])
        self.assertEqual((result["allPairs"], result["knownBoth"], result["divergentWithFollowup"],
                          result["divergentMissingFollowup"], result["merged"]), (3, 1, 1, 2, 1))
        self.assertEqual(result["rate"], 1)
        self.assertIsNone(route_convergence([fixture([])])["rate"])

    def test_disjoint_intervals_required_for_direction(self):
        a, b = {"lower": .1, "upper": .5}, {"lower": .4, "upper": .8}
        self.assertEqual(contrast(a, b)["direction"], "unresolved")
        self.assertAlmostEqual(contrast(a, b)["lower"], -.7)
        self.assertEqual(contrast({"lower": .9, "upper": 1}, b)["direction"], "cp")


class AtlasTests(unittest.TestCase):
    def test_absence_does_not_match_an_explicit_false(self):
        edge = {"requires": {"ally": False}}
        self.assertFalse(enabled(edge, {}))
        self.assertTrue(enabled(edge, {"ally": False}))

    def test_reconvergence_preserves_flag_and_shared_bottleneck(self):
        nodes = [{"id": i, "label": i, "kind": k} for i, k in
                 (("start", "decision"), ("join", "scene"), ("gate", "decision"),
                  ("safe", "ending"), ("ally", "ending"))]

        def edge(a, b, label, requires=None, sets=None):
            return {"from": a, "to": b, "label": label, "requires": requires or {}, "sets": sets or {}}

        edges = [edge("start", "join", "help", sets={"helped": True}),
                 edge("start", "join", "pass", sets={"helped": False}), edge("join", "gate", "later"),
                 edge("gate", "safe", "default"), edge("gate", "ally", "call", {"helped": True})]
        result = analyze_atlas({"start": "start", "nodes": nodes, "edges": edges})
        self.assertEqual(result["reachableLocations"], 5)
        self.assertEqual(result["reachableConfigurations"], 8)
        self.assertEqual(result["reachableTerminalCount"], 2)
        self.assertEqual(result["deadEnds"], [])
        self.assertEqual({b["id"] for b in result["bottlenecks"] if b["all"]}, {"gate", "join"})
        first = result["stateSpecificOptions"][0]
        self.assertAlmostEqual(first["meanEndpointSetDistance"], .5)

    def test_cycles_and_impossible_edges(self):
        graph = {
            "start": "a", "nodes": [{"id": x, "label": x, "kind": k} for x, k in
                                     (("a", "decision"), ("b", "scene"), ("z", "ending"), ("ghost", "ending"))],
            "edges": [{"from": a, "to": b, "label": b, "requires": guard} for a, b, guard in
                      (("a", "b", {}), ("b", "a", {}), ("a", "z", {}), ("b", "ghost", {"no": True}))],
        }
        result = analyze_atlas(graph)
        self.assertEqual(result["unreachableNodes"], ["ghost"])
        self.assertEqual(result["unreachableEdgeIndices"], [3])
        self.assertEqual(result["reachableConfigurations"], 3)


if __name__ == "__main__":
    unittest.main()
