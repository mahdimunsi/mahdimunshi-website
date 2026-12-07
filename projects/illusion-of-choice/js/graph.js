// The same quest node can be reached with different flag assignments.
export const allows = (edge, flags) =>
  Object.entries(edge.requires || {}).every(([k, v]) => Object.hasOwn(flags, k) && flags[k] === v);
export const after = (edge, flags) => ({ ...flags, ...edge.sets });
function stateId(node, flags) {
  return JSON.stringify([node, Object.entries(flags).sort(([a], [b]) => a.localeCompare(b))]);
}
export function reach(graph, node = graph.start, flags = graph.initial || {}) {
  const states = new Map(),
    transitions = [],
    root = stateId(node, flags);
  const outgoing = new Map(graph.nodes.map((n) => [n.id, []]));
  graph.edges.forEach((edge, i) => outgoing.get(edge.from).push([edge, i]));
  const queue = [[node, flags, root]];
  states.set(root, node);
  for (let head = 0; head < queue.length; head++) {
    const [here, vars, k] = queue[head];
    for (const [edge, id] of outgoing.get(here) || []) {
      if (!allows(edge, vars)) continue;
      const next = after(edge, vars),
        key = stateId(edge.to, next);
      transitions.push({ from: k, to: key, id });
      if (!states.has(key)) {
        states.set(key, edge.to);
        queue.push([edge.to, next, key]);
      }
    }
  }
  const terminals = new Set(
    graph.nodes
      .filter((n) => n.kind === 'ending' && [...states.values()].includes(n.id))
      .map((n) => n.id)
  );
  return { states, transitions, terminals, root };
}
export function endingRoutes(r, ending) {
  const states = new Set([...r.states].filter(([, n]) => n === ending).map(([k]) => k));
  const incoming = new Map();
  for (const t of r.transitions) {
    if (!incoming.has(t.to)) incoming.set(t.to, []);
    incoming.get(t.to).push(t);
  }
  const todo = [...states],
    edges = new Set();
  for (let i = 0; i < todo.length; i++) {
    for (const t of incoming.get(todo[i]) || []) {
      edges.add(t.id);
      if (!states.has(t.from)) {
        states.add(t.from);
        todo.push(t.from);
      }
    }
  }
  return { nodes: new Set([...states].map((k) => r.states.get(k))), edges };
}
export function layout(graph) {
  const incoming = new Map(graph.nodes.map((n) => [n.id, 0])),
    out = new Map(graph.nodes.map((n) => [n.id, []]));
  for (const e of graph.edges) {
    incoming.set(e.to, incoming.get(e.to) + 1);
    out.get(e.from).push(e.to);
  }
  const levels = new Map(graph.nodes.map((n) => [n.id, 0])),
    q = graph.nodes.filter((n) => incoming.get(n.id) === 0).map((n) => n.id);
  for (let i = 0; i < q.length; i++) {
    const node = q[i];
    for (const v of out.get(node)) {
      levels.set(v, Math.max(levels.get(v), levels.get(node) + 1));
      incoming.set(v, incoming.get(v) - 1);
      if (incoming.get(v) === 0) q.push(v);
    }
  }
  const groups = [];
  for (const n of graph.nodes) {
    const l = levels.get(n.id);
    (groups[l] ??= []).push(n.id);
  }
  const depth = groups.length,
    max = Math.max(...groups.map((ns) => ns.length)),
    width = 40 + depth * 192,
    height = Math.max(210, max * 77 + 40),
    loc = {};
  for (let col = 0; col < depth; col++) {
    const group = groups[col];
    for (let row = 0; row < group.length; row++)
      loc[group[row]] = { x: 22 + col * 192, y: (height - group.length * 77) / 2 + row * 77 + 10 };
  }
  return { loc, width, height };
}
