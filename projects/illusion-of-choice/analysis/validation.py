"""Check referential, categorical and token alignment invariants in the source files."""

import json
from pathlib import Path
from urllib.parse import urlparse

from .atlas import analyze_atlas
from .metrics import DIMENSIONS, HORIZONS


ROOT = Path(__file__).resolve().parents[1]
GAMES = {"cp": "Cyberpunk 2077", "fo": "Fallout 4"}


def read_json(path):
    with path.open(encoding="utf-8") as handle:
        return json.load(handle)


def load_game(root, game):
    return {name: read_json(root / "data" / f"{game}-{name}.json")
            for name in ("decisions", "sources", "quests", "atlas")}


def validate_game(game, data):
    problems = []

    def check(condition, message):
        if not condition:
            problems.append(f"{game}: {message}")

    def unique(rows, label, key="id"):
        ids = [r.get(key) for r in rows]
        check(all(isinstance(x, str) and x.strip() for x in ids) and len(ids) == len(set(ids)),
              f"Missing or duplicate {label} identifier")
        return set(ids)

    def fields(item, names, context):
        for name in names.split():
            check(isinstance(item.get(name), str) and item[name].strip(), f"{context} lacks {name}")

    sources = unique(data["sources"], "source")
    decision_ids = unique(data["decisions"], "decision")
    unique(data["quests"], "quest")

    def references(refs, context):
        check(isinstance(refs, list) and bool(refs) and set(refs) <= sources,
              f"Unknown or empty references at {context}: {refs}")

    for source in data["sources"]:
        fields(source, "title author site url kind locator claim", source["id"])
        url = urlparse(source.get("url", ""))
        check(url.scheme in ("https", "http") and bool(url.netloc), f"Invalid URL at {source['id']}")
    for quest in data["quests"]:
        fields(quest, "name group", quest["id"])
        check(quest.get("coverage") in ("coded", "indexed"), f"Invalid quest coverage: {quest['id']}")
        references(quest.get("sources"), quest["id"])
    for decision in data["decisions"]:
        ident = decision["id"]
        fields(decision, "title quest context prompt uncertainty", ident)
        check(decision.get("game") == game, f"Wrong game code in {ident}")
        check(decision.get("phase") in ("early", "middle", "late"), f"Invalid phase in {ident}")
        check(decision.get("visibility") in ("explicit", "implicit", "hidden"), f"Invalid visibility in {ident}")
        check(decision.get("validation") in ("cross-checked", "single-source", "direct-play"),
              f"Invalid validation label in {ident}")
        references(decision.get("sources"), ident)
        if decision.get("validation") == "cross-checked":
            check(len(set(decision["sources"])) >= 2, f"{ident} claims cross-checking with fewer than two sources")
        alternatives = decision["alternatives"]
        check(len(alternatives) >= 2, f"{ident} needs at least two alternatives")
        unique(alternatives, f"{ident} alternative")
        for alt in alternatives:
            fields(alt, "label immediate later", f"{ident}/{alt['id']}")
        cells = set()
        check(bool(decision["observations"]), f"{ident} has no observations")
        for obs in decision["observations"]:
            key = obs.get("dimension"), obs.get("horizon")
            where = f"{ident}/{key[0]}/{key[1]}"
            check(key[0] in DIMENSIONS and key[1] in HORIZONS and key not in cells, f"Invalid/duplicate cell {where}")
            cells.add(key)
            fields(obs, "label", where)
            references(obs.get("sources"), where)
            values = obs.get("values", [])
            check(len(values) == len(alternatives), f"Alternative/value length mismatch at {where}")
            for val in values:
                check(val is None or (isinstance(val, list) and all(isinstance(t, str) and t.strip() for t in val)
                      and len(val) == len(set(val))), f"Value must be null or a set of unique labels at {where}")
    graph = data["atlas"]
    node_ids = unique(graph["nodes"], "atlas location")
    check(graph["start"] in node_ids, "Atlas start is absent")
    for node in graph["nodes"]:
        fields(node, "label detail", node["id"])
        check(node["kind"] in ("scene", "decision", "ending"), f"Invalid location kind {node['id']}")
        check(not node.get("decision") or node["decision"] in decision_ids, f"Unknown linked decision at {node['id']}")
    for i, e in enumerate(graph["edges"]):
        check(e["from"] in node_ids and e["to"] in node_ids, f"Unresolved edge {i}")
        check(e["kind"] in ("choice", "bridge", "conditional"), f"Invalid edge kind at {i}")
        fields(e, "label", f"edge {i}")
        references(e.get("sources"), f"edge {i}")
        for field in ("requires", "sets"):
            flags = e.get(field, {})
            check(isinstance(flags, dict) and all(isinstance(k, str) and isinstance(v, (bool, str)) for k, v in flags.items()),
                  f"Invalid flag at edge {i}/{field}")
    if not problems:
        traversal = analyze_atlas(graph)
        check(not traversal["unreachableNodes"], f"Unreachable locations: {traversal['unreachableNodes']}")
        check(not traversal["unreachableEdgeIndices"], f"Unreachable gated edges: {traversal['unreachableEdgeIndices']}")
        check(not traversal["deadEnds"], f"Nonterminal dead ends: {traversal['deadEnds']}")
        check(traversal["reachableTerminalCount"] > 0, "No reachable terminal")
    return problems
