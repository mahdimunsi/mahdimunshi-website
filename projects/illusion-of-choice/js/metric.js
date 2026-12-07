// Inputs are sets at a common observation. null denotes missing evidence.
export const dimensions = [
  'route',
  'ending',
  'world',
  'character',
  'opportunity',
  'relationship',
  'identity'
];
export const horizons = ['now', 'later', 'end'];
export const temporalProfiles = {
  balanced: { now: 1 / 3, later: 1 / 3, end: 1 / 3 },
  immediate: { now: 0.7, later: 0.2, end: 0.1 },
  lasting: { now: 0.1, later: 0.3, end: 0.6 }
};
export const presets = {
  equal: [1, 1, 1, 1, 1, 1, 1],
  prior: [20, 20, 15, 15, 10, 10, 10],
  endings: [10, 50, 10, 12, 8, 5, 5],
  expression: [7, 4, 5, 14, 10, 25, 35]
};
export function jaccard(a, b) {
  if (a == null || b == null) return null;
  const x = new Set(a),
    y = new Set(b),
    all = new Set([...x, ...y]);
  if (!all.size) return 0;
  let shared = 0;
  for (const value of x) if (y.has(value)) shared++;
  return 1 - shared / all.size;
}
export function cellsFor(d) {
  const pairs = (d.alternatives.length * (d.alternatives.length - 1)) / 2;
  const result = {};
  for (const dim of dimensions) {
    result[dim] = {};
    for (const time of horizons) {
      const o = d.observations.find((x) => x.dimension === dim && x.horizon === time);
      let sum = 0,
        known = 0;
      if (o)
        for (let i = 0; i < o.values.length; i++)
          for (let j = i + 1; j < o.values.length; j++) {
            const v = jaccard(o.values[i], o.values[j]);
            if (v !== null) {
              known++;
              sum += v;
            }
          }
      result[dim][time] = {
        lower: sum / pairs,
        upper: (sum + pairs - known) / pairs,
        coverage: known / pairs
      };
    }
  }
  return result;
}
export function summarize(cells, weights, timeWeights = temporalProfiles.balanced) {
  const mass = weights.reduce((a, b) => a + b, 0);
  if (!mass) return null;
  let lower = 0,
    upper = 0,
    coverage = 0;
  dimensions.forEach((dim, i) => {
    for (const t of horizons) {
      const f = (weights[i] * timeWeights[t]) / mass,
        s = cells[dim][t];
      lower += s.lower * f;
      upper += s.upper * f;
      coverage += s.coverage * f;
    }
  });
  return { lower, upper, coverage };
}
export function meanBounds(rows) {
  if (!rows.length) return null;
  const avg = (field) => rows.reduce((s, v) => s + v[field], 0) / rows.length;
  return { lower: avg('lower'), upper: avg('upper'), coverage: avg('coverage') };
}
