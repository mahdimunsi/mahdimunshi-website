import csv
import json
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

from analysis.run import build, export
from analysis.report import render
from analysis.validation import GAMES, ROOT, load_game, validate_game


class CorpusTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = {g: load_game(ROOT, g) for g in GAMES}

    def test_sources_observations_and_feasible_graphs(self):
        for game, corpus in self.data.items():
            with self.subTest(game=game):
                self.assertEqual(validate_game(game, corpus), [])

    def test_identifiers_unique_across_files_of_the_same_kind(self):
        for kind in ("decisions", "quests", "sources"):
            ids = [row["id"] for dataset in self.data.values() for row in dataset[kind]]
            self.assertEqual(len(ids), len(set(ids)), kind)

    def test_packaged_numeric_results_reproduce(self):
        results = build()
        with tempfile.TemporaryDirectory() as work:
            dest = Path(work)
            export(results, dest)
            for path in dest.iterdir():
                with self.subTest(output=path.name):
                    self.assertEqual(path.read_bytes(), (ROOT / "outputs" / path.name).read_bytes())

    def test_sample_counts_in_outputs_and_closed_intervals(self):
        scores = json.loads((ROOT / "outputs/scores.json").read_text(encoding="utf-8"))
        with (ROOT / "outputs/decision-scores.csv").open(newline="", encoding="utf-8") as handle:
            rows = list(csv.DictReader(handle))
        self.assertEqual([x["id"] for x in rows], [x["id"] for x in scores])
        self.assertEqual(len(rows), sum(len(d["decisions"]) for d in self.data.values()))
        for s in scores:
            self.assertTrue(0 <= s["lower"] <= s["upper"] <= 1, s["id"])
            self.assertAlmostEqual(s["coverage"], 1 - s["upper"] + s["lower"])

    def test_published_results_report_reproduces(self):
        self.assertEqual(render(build(), self.data), (ROOT / "research/analysis.md").read_text(encoding="utf-8"))

    @unittest.skipUnless(shutil.which("node"), "Node is optional for browser implementation parity")
    def test_javascript_scoring_matches_python_cells_and_four_presets(self):
        # A data URL preserves the browser module's exact source while avoiding a
        # repository-level package.json requirement for local .js file imports.
        script = """
import {readFileSync} from "node:fs";
const text = path => readFileSync(path, "utf8");
const source = Buffer.from(text("js/metric.js")).toString("base64");
const {cellsFor, summarize, presets, temporalProfiles} = await import("data:text/javascript;base64," + source);
const decisions = ["cp","fo"].flatMap(g => JSON.parse(text("data/" + g + "-decisions.json")));
const rows = decisions.map(d => {
    const cells = cellsFor(d);
    const summaries = Object.fromEntries(Object.entries(presets).flatMap(([k,w]) =>
      Object.entries(temporalProfiles).map(([t,h]) => [k+'/'+t,summarize(cells,w,h)])));
    return {id: d.id, cells, summaries};
});
process.stdout.write(JSON.stringify(rows));
"""
        output = subprocess.run(["node", "--input-type=module", "-e", script], cwd=ROOT, check=True,
                                capture_output=True, text=True)
        from analysis.metrics import DIMENSIONS, HORIZONS, SCHEMES, TIME_SCHEMES, evaluate
        reference = {s["id"]: s for s in build()["scores"]}
        browser = json.loads(output.stdout)
        self.assertEqual(len(browser), len(reference))
        for row in browser:
            cp = reference[row["id"]]["cells"]
            for d in DIMENSIONS:
                for h in HORIZONS:
                    for key in ("lower", "upper", "coverage"):
                        self.assertAlmostEqual(cp[d][h][key], row["cells"][d][h][key], places=12)
            for name, weights in SCHEMES.items():
                for timing, time_weights in TIME_SCHEMES.items():
                    score = evaluate(cp, weights, time_weights)
                    for key in ("lower", "upper", "coverage"):
                        self.assertAlmostEqual(score[key], row["summaries"][name + "/" + timing][key], places=12)


if __name__ == "__main__":
    unittest.main()
