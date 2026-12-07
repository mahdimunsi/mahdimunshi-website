"""Explore the finite atlas while retaining the persistent flags on each path."""

from collections import defaultdict, deque
from itertools import combinations
from statistics import mean

from .metrics import jaccard_distance


def enabled(edge, state):
    return all(key in state and state[key] == value for key, value in edge.get("requires", {}).items())


def freeze(node, state):
    return node, tuple(sorted(state.items()))


def expand(graph):
    """Breadth-first product of atlas locations and reachable flag configurations."""
    by_origin = defaultdict(list)
    for edge_index, edge in enumerate(graph["edges"]):
        by_origin[edge["from"]].append((edge_index, edge))
    start = freeze(graph["start"], graph.get("initial", {}))
    distance, transitions = {start: 0}, {}
    queue = deque([start])
    while queue:
        current = queue.popleft()
        node, flags = current
        state = dict(flags)
        next_states = []
        for edge_index, edge in by_origin[node]:
            if not enabled(edge, state):
                continue
            target = freeze(edge["to"], {**state, **edge.get("sets", {})})
            next_states.append((edge_index, target))
            if target not in distance:
                distance[target] = distance[current] + 1
                queue.append(target)
        transitions[current] = next_states
    return start, distance, transitions


def reachable_locations(start, transitions, excluded=None):
    """Location IDs reachable without ever entering the optionally excluded location."""
    if start[0] == excluded:
        return set()
    seen = {start}
    queue = deque([start])
    while queue:
        current = queue.popleft()
        for _, target in transitions[current]:
            if target[0] != excluded and target not in seen:
                seen.add(target)
                queue.append(target)
    return {s[0] for s in seen}


def terminal_sets(transitions, endings):
    """Inclusive terminal reachability, including graphs with cycles."""
    parents = defaultdict(set)
    for source, targets in transitions.items():
        for _, target in targets:
            parents[target].add(source)
    outcomes = {s: set() for s in transitions}
    for end in sorted(endings):
        seeds = {s for s in transitions if s[0] == end}
        seen, queue = set(seeds), deque(seeds)
        while queue:
            node = queue.popleft()
            outcomes[node].add(end)
            for parent in parents[node] - seen:
                seen.add(parent)
                queue.append(parent)
    return outcomes


def analyze_atlas(graph):
    start, distance, transitions = expand(graph)
    nodes = {n["id"]: n for n in graph["nodes"]}
    visited = {s[0] for s in distance}
    declared = {i for i, n in nodes.items() if n["kind"] == "ending"}
    endings = declared & visited
    outcomes = terminal_sets(transitions, endings)
    used_edges = {i for targets in transitions.values() for i, _ in targets}
    terminals = []
    for endpoint in sorted(endings):
        instances = [s for s in distance if s[0] == endpoint]
        terminals.append({
            "id": endpoint, "label": nodes[endpoint]["label"], "flagConfigurations": len(instances),
            "shortestAtlasSteps": min(distance[s] for s in instances),
        })
    bottlenecks = []
    for location in sorted(visited - endings - {start[0]}):
        lost = endings - reachable_locations(start, transitions, excluded=location)
        if lost:
            bottlenecks.append({"id": location, "requiredFor": sorted(lost), "all": lost == endings})
    decisions = []
    for state, targets in transitions.items():
        if nodes[state[0]]["kind"] != "decision" or len(targets) < 2:
            continue
        branches = [{"edge": i, "label": graph["edges"][i]["label"], "terminals": sorted(outcomes[t])}
                    for i, t in targets]
        pair_distances = [jaccard_distance(a["terminals"], b["terminals"])
                          for a, b in combinations(branches, 2)]
        decisions.append({
            "node": state[0], "state": dict(state[1]), "enabled": len(branches), "branches": branches,
            "meanEndpointSetDistance": mean(pair_distances),
        })
    return {
        "authoredNodes": len(nodes), "authoredEdges": len(graph["edges"]), "reachableLocations": len(visited),
        "reachableConfigurations": len(transitions), "reachableTransitions": sum(map(len, transitions.values())),
        "guardedEdges": sum(bool(e.get("requires")) for e in graph["edges"]),
        "unreachableNodes": sorted(set(nodes) - visited), "unreachableEdgeIndices": sorted(set(range(len(graph["edges"]))) - used_edges),
        "deadEnds": sorted({s[0] for s, edges in transitions.items() if not edges and s[0] not in endings}),
        "declaredTerminalCount": len(declared), "reachableTerminalCount": len(terminals),
        "terminals": terminals, "bottlenecks": bottlenecks, "stateSpecificOptions": decisions,
    }
