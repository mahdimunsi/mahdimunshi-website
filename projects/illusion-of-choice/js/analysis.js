import {
  GAMES,
  DIMS,
  HORIZONS,
  PHASES,
  escape as e,
  pct,
  integerPct,
  opts,
  byId,
  titleFor,
  sourceLinks
} from './common.js';
import {
  dimensions,
  horizons,
  presets,
  temporalProfiles,
  cellsFor,
  summarize,
  meanBounds,
  jaccard
} from './metric.js';

const schemes = {
  equal: 'Equal weights',
  prior: 'Earlier proposal',
  endings: 'Ending emphasis',
  expression: 'Expression emphasis',
  custom: 'Custom weights'
};
const el = byId('analysis');
function strip(row, game) {
  return (
    '<div class="interval ' +
    game +
    '" aria-hidden="true"><i class="confirmed" style="width:' +
    row.lower * 100 +
    '%"></i><i class="same" style="width:' +
    Math.max(0, 1 - row.upper) * 100 +
    '%"></i><i class="unknown" style="width:' +
    Math.max(0, row.upper - row.lower) * 100 +
    '%"></i></div>'
  );
}
const legend =
  '<div class="legend"><span><i class="confirmed"></i><i class="confirmed fo"></i> Documented distance</span><span><i class="same"></i> Documented similarity</span><span><i class="unknown"></i> Unobserved weight</span></div>';
function thresholds(rows, t) {
  return [
    rows.filter((x) => x.lower + 1e-10 >= t).length,
    rows.filter((x) => x.upper + 1e-10 >= t).length
  ];
}
function routeComparisons(decisions) {
  const count = { followed: 0, rejoined: 0, missing: 0, sharedLater: 0, otherDifference: 0 };
  for (const decision of decisions) {
    const route = (horizon) =>
      decision.observations.find((o) => o.dimension === 'route' && o.horizon === horizon);
    const first = route('now'),
      next = route('later');
    const other = decision.observations.filter((o) => o.dimension !== 'route' && o.horizon !== 'now');
    for (let i = 0; i < decision.alternatives.length; i++) {
      for (let j = i + 1; j < decision.alternatives.length; j++) {
        const distance = (obs) => (obs ? jaccard(obs.values[i], obs.values[j]) : null);
        const earlier = distance(first),
          later = distance(next);
        if (earlier !== null && earlier > 0) {
          if (later === null) count.missing++;
          else {
            count.followed++;
            if (later === 0) count.rejoined++;
          }
        }
        if (later === 0) {
          count.sharedLater++;
          if (other.some((ob) => distance(ob) > 0)) count.otherDifference++;
        }
      }
    }
  }
  return count;
}
export function createAnalysis(app) {
  let scheme = 'equal',
    timing = 'balanced',
    weights = [...presets.equal],
    phase = 'all',
    visibility = 'all',
    verification = 'all',
    heatGame = 'cp',
    threshold = 0.25,
    heatDim = 'route',
    heatTime = 'later',
    spot = 'CP01';
  const cache = Object.fromEntries(app.decisions.map((d) => [d.id, cellsFor(d)]));
  const filtered = () =>
    app.decisions.filter(
      (d) =>
        (phase === 'all' || d.phase === phase) &&
        (visibility === 'all' || d.visibility === visibility) &&
        (verification === 'all' || d.validation === verification)
    );
  function controls() {
    return (
      '<div class="panel"><div class="section-intro"><div><p class="overline">Metric development</p><h3>What counts as a consequence?</h3></div><a class="text-link" href="#method">Read the formula ↗</a></div><p class="reading">Each pair of alternatives is compared at three moments across seven dimensions. Sliders change the importance of a dimension. A blank cell contributes uncertainty.</p><div class="controls"><label class="field"><span>Weighting scheme</span><select id="scheme">' +
      opts(
        Object.entries(schemes).filter(([v]) => v !== 'custom' || scheme === 'custom'),
        scheme
      ) +
      '</select></label><label class="field"><span>Time emphasis</span><select id="timing">' +
      opts(
        [
          ['balanced', 'Equal across time'],
          ['immediate', 'Immediate · 70 / 20 / 10'],
          ['lasting', 'Lasting · 10 / 30 / 60']
        ],
        timing
      ) +
      '</select></label><span class="hint">Time shares are shown as now / later / endpoint. Sliders are relative dimension weights.</span></div><div class="weights">' +
      dimensions
        .map(
          (d, i) =>
            '<label>' +
            e(DIMS[d]) +
            ' <output id="wt-' +
            d +
            '">' +
            weights[i] +
            '</output><input type="range" min="0" max="100" step="1" value="' +
            weights[i] +
            '" data-w="' +
            i +
            '" aria-label="' +
            e(DIMS[d]) +
            ' weight"></label>'
        )
        .join('') +
      '</div></div><div class="controls"><label class="field"><span>Decision phase</span><select id="phase">' +
      opts([['all', 'All phases'], ...Object.entries(PHASES)], phase) +
      '</select></label><label class="field"><span>Choice visibility</span><select id="visibility">' +
      opts(
        [
          ['all', 'All visibility'],
          ['explicit', 'Explicit'],
          ['implicit', 'Implicit'],
          ['hidden', 'Hidden']
        ],
        visibility
      ) +
      '</select></label><label class="field"><span>Evidence status</span><select id="verification">' +
      opts(
        [
          ['all', 'All records'],
          ...Array.from(new Set(app.decisions.map((d) => d.validation))).map((v) => [v, v])
        ],
        verification
      ) +
      '</select></label></div><div id="lab-results"></div>'
    );
  }
  function card(g, ds, scored) {
    const r = meanBounds(scored);
    return (
      '<div class="result-card ' +
      g +
      '"><p class="field-label">' +
      e(GAMES[g]) +
      ' · ' +
      ds.length +
      ' decisions</p>' +
      (r
        ? '<p class="score">' +
          pct(r.lower) +
          ' <span>to</span> ' +
          pct(r.upper) +
          '</p>' +
          strip(r, g) +
          '<p class="hint">' +
          pct(r.coverage) +
          ' of the weighted comparisons have evidence.</p>'
        : '<p>No cases match these filters.</p>') +
      '</div>'
    );
  }
  function heatmap(ds) {
    const gameRows = ds.filter((d) => d.game === heatGame);
    const meanCell = (dim, t) => meanBounds(gameRows.map((d) => cache[d.id][dim][t]));
    const rows = dimensions
      .map(
        (dim) =>
          '<tr><th scope="row">' +
          e(DIMS[dim]) +
          '</th>' +
          horizons
            .map((t) => {
              const r = meanCell(dim, t);
              if (!r) return '<td>—</td>';
              const active = dim === heatDim && t === heatTime;
              const shade = 'hsl(160 27% ' + (94 - 46 * r.lower) + '%)';
              return (
                '<td class="heat" style="background:' +
                shade +
                '"><button data-cell="' +
                dim +
                '/' +
                t +
                '" aria-pressed="' +
                active +
                '" title="' +
                e(
                  DIMS[dim] +
                    ', ' +
                    HORIZONS[t] +
                    '. Documented ' +
                    pct(r.lower) +
                    ', observed weight ' +
                    pct(r.coverage)
                ) +
                '">' +
                (active ? '▸ ' : '') +
                pct(r.lower) +
                '</button></td>'
              );
            })
            .join('') +
          '</tr>'
      )
      .join('');
    const current = meanCell(heatDim, heatTime);
    return (
      '<div class="report-block" id="heat"><h3>Where the evidence falls.</h3><p class="hint">Select a cell to see its coverage. Each value is the mean documented distance for one dimension and time. The weight sliders affect the combined score above.</p><div class="controls"><label class="field"><span>Game in the matrix</span><select id="heat-game">' +
      opts(Object.entries(GAMES), heatGame) +
      '</select></label></div><div class="matrix-wrap"><table class="matrix"><thead><tr><th scope="col">Dimension</th>' +
      horizons.map((t) => '<th scope="col">' + HORIZONS[t] + '</th>').join('') +
      '</tr></thead><tbody>' +
      rows +
      '</tbody></table></div><p class="callout" id="heat-note">' +
      e(DIMS[heatDim] + ' · ' + HORIZONS[heatTime]) +
      '. ' +
      (current
        ? 'Documented distance ' +
          pct(current.lower) +
          '. The evidence covers ' +
          pct(current.coverage) +
          ' of alternative-pair weight across ' +
          gameRows.length +
          ' decisions. The compatible range is ' +
          pct(current.lower) +
          '–' +
          pct(current.upper) +
          '.'
        : 'No cases match.') +
      '</p></div>'
    );
  }
  function distribution(ds, rows) {
    const cut = (v) => (v < 0.1 - 1e-10 ? 0 : v < 0.25 - 1e-10 ? 1 : v < 0.5 - 1e-10 ? 2 : 3);
    const bins = ['Below 10%', '10–<25%', '25–<50%', '50–100%'];
    const b = {};
    for (const g of Object.keys(GAMES)) {
      b[g] = [0, 0, 0, 0];
      for (const d of ds.filter((x) => x.game === g)) b[g][cut(rows[d.id].lower)]++;
    }
    return (
      '<div class="report-block"><h3>How the sampled decisions are distributed.</h3><p class="hint">Bins use only the documented lower endpoint. Each bar is a count of decisions; cases with thin evidence can fall in the first bin.</p><div class="matrix-wrap charts"><table><thead><tr><th>Documented distance</th><th>Cyberpunk 2077</th><th>Fallout 4</th></tr></thead><tbody>' +
      bins
        .map(
          (label, i) =>
            '<tr><th>' +
            label +
            '</th>' +
            Object.keys(GAMES)
              .map(
                (g) =>
                  '<td><div class="dist-cell"><span class="countbar ' +
                  g +
                  '" style="width:' +
                  Math.round((b[g][i] * 100) / Math.max(1, ...b.cp, ...b.fo)) +
                  '%"></span><b>' +
                  b[g][i] +
                  '</b></div></td>'
              )
              .join('') +
            '</tr>'
        )
        .join('') +
      '</tbody></table></div><label class="threshold">Consequentiality threshold <input type="range" min="0" max="100" value="' +
      Math.round(100 * threshold) +
      '" id="threshold"><output id="threshold-value">' +
      integerPct(threshold) +
      '</output></label><div id="threshold-explanation" class="callout"></div></div>'
    );
  }
  function renderThreshold() {
    const ds = filtered();
    const notes = [];
    for (const g of Object.keys(GAMES)) {
      const rs = ds
        .filter((d) => d.game === g)
        .map((d) => summarize(cache[d.id], weights, temporalProfiles[timing]));
      const [a, b] = thresholds(rs, threshold);
      notes.push(
        GAMES[g] +
          ': ' +
          a +
          ' definitely reach the threshold; as many as ' +
          b +
          ' of ' +
          rs.length +
          ' could reach it.'
      );
    }
    byId('threshold-value').textContent = integerPct(threshold);
    byId('threshold-explanation').textContent = notes.join(' ');
  }
  function grouped(ds, rows) {
    const groups = Object.entries(PHASES)
      .map(
        ([v, label]) =>
          '<tr><th>' +
          label +
          '</th>' +
          Object.keys(GAMES)
            .map((g) => {
              const a = ds.filter((x) => x.game === g && x.phase === v);
              const s = meanBounds(a.map((x) => rows[x.id]));
              return (
                '<td>' +
                (s
                  ? pct(s.lower) + '–' + pct(s.upper) + ' <small>(n = ' + a.length + ')</small>'
                  : '—') +
                '</td>'
              );
            })
            .join('') +
          '</tr>'
      )
      .join('');
    return (
      '<div class="report-block"><h3>When do paths come back together?</h3><p class="hint">Early, middle and late mark narrative phases. Decisions are equally weighted within each cell.</p><div class="matrix-wrap charts"><table><thead><tr><th>Phase</th><th>Cyberpunk 2077 range</th><th>Fallout 4 range</th></tr></thead><tbody>' +
      groups +
      '</tbody></table></div><div class="grid2">' +
      Object.keys(GAMES)
        .map((g) => {
          const a = ds.filter((x) => x.game === g),
            { rejoined: n, followed: d, missing, sharedLater, otherDifference } = routeComparisons(a);
          return (
            '<div class="panel"><h4>' +
            GAMES[g] +
            '</h4><p>' +
            (d
              ? '<strong>' +
                n +
                ' of ' +
                d +
                '</strong> comparable, initially divergent route pairs have identical coded later routes.'
              : 'No initially divergent route pair has an observed later route in this selection.') +
            '</p><p class="hint">' +
            missing +
            ' initially divergent pairs lack a later route observation.</p>' +
            (sharedLater
              ? '<p>Across all ' +
                sharedLater +
                ' pairs with a documented shared later route, <strong>' +
                otherDifference +
                '</strong> still differ on another later or endpoint observation.</p>'
              : '') +
            '<p class="hint">Visibility in these decisions: ' +
            ['explicit', 'implicit', 'hidden']
              .map((v) => a.filter((x) => x.visibility === v).length + ' ' + v)
              .join(' · ') +
            '.</p></div>'
          );
        })
        .join('') +
      '</div><p class="hint">Pairs from the same decision share a context. A common route can preserve different world states.</p></div>'
    );
  }
  function spotHTML(ds, rows) {
    if (!ds.length) return '';
    if (!ds.some((x) => x.id === spot)) spot = ds[0].id;
    const d = ds.find((x) => x.id === spot),
      r = rows[d.id];
    return (
      '<div class="report-block"><h3>Inspect a decision.</h3><label class="field"><span>Record</span><select id="lab-spot">' +
      opts(
        ds.map((x) => [x.id, x.id + ' · ' + titleFor(x, app)]),
        spot
      ) +
      '</select></label><p>' +
      e(GAMES[d.game]) +
      ', ' +
      d.phase +
      ' phase · ' +
      r.pairs +
      ' alternative pairs · ' +
      pct(r.lower) +
      '–' +
      pct(r.upper) +
      '.</p><p class="hint">' +
      d.observations.length +
      ' named dimension–time observations. ' +
      sourceLinks(d.sources) +
      '</p><a class="text-link" href="#decision/' +
      d.id +
      '">Open the coding and alternatives ↗</a></div>'
    );
  }
  function results() {
    const target = byId('lab-results'),
      ds = filtered();
    if (!weights.some((x) => x > 0)) {
      target.innerHTML =
        '<p class="notice" role="status">Give at least one dimension a positive weight to calculate a score.</p>';
      return;
    }
    const rows = Object.fromEntries(
      ds.map((d) => [
        d.id,
        {
          ...summarize(cache[d.id], weights, temporalProfiles[timing]),
          pairs: (d.alternatives.length * (d.alternatives.length - 1)) / 2
        }
      ])
    );
    const cp = ds.filter((x) => x.game === 'cp'),
      fo = ds.filter((x) => x.game === 'fo');
    const overlap =
      cp.length &&
      fo.length &&
      (() => {
        const a = meanBounds(cp.map((x) => rows[x.id])),
          b = meanBounds(fo.map((x) => rows[x.id]));
        return a.lower <= b.upper && b.lower <= a.upper;
      })();
    target.innerHTML =
      '<h3>How much divergence can the records establish?</h3><p class="hint">The first number is the distance supported by coded evidence. The second allows every missing comparison to differ completely. These are conservative bounds on the selected sample means.</p><div class="grid2 charts">' +
      card(
        'cp',
        cp,
        cp.map((x) => rows[x.id])
      ) +
      card(
        'fo',
        fo,
        fo.map((x) => rows[x.id])
      ) +
      '</div>' +
      legend +
      '<p class="callout">' +
      (cp.length && fo.length
        ? overlap
          ? 'The ranges overlap. The available evidence and these weights leave the ordering of the selected games’ samples open.'
          : 'These filtered sample ranges separate under the selected weights. Selection and game coverage still limit the comparison.'
        : 'Both games need matching cases for a comparison.') +
      '</p>' +
      heatmap(ds) +
      distribution(ds, rows) +
      grouped(ds, rows) +
      spotHTML(ds, rows);
    renderThreshold();
  }
  function render() {
    el.innerHTML = controls();
    results();
  }
  el.addEventListener('change', (ev) => {
    const id = ev.target.id,
      v = ev.target.value;
    if (id === 'scheme') {
      if (v === 'custom') return;
      scheme = v;
      weights = presets[v].map((x) => (v === 'equal' ? 20 : x));
      render();
      byId('scheme').focus({ preventScroll: true });
      return;
    }
    if (id === 'timing') timing = v;
    else if (id === 'phase') phase = v;
    else if (id === 'visibility') visibility = v;
    else if (id === 'verification') verification = v;
    else if (id === 'heat-game') heatGame = v;
    else if (id === 'lab-spot') spot = v;
    else return;
    results();
    byId(id)?.focus({ preventScroll: true });
  });
  el.addEventListener('input', (ev) => {
    if (ev.target.hasAttribute('data-w')) {
      const i = Number(ev.target.dataset.w);
      weights[i] = Number(ev.target.value);
      byId('wt-' + dimensions[i]).textContent = weights[i];
      scheme = 'custom';
      byId('scheme').innerHTML = opts(Object.entries(schemes), scheme);
      results();
    } else if (ev.target.id === 'threshold') {
      threshold = Number(ev.target.value) / 100;
      renderThreshold();
    }
  });
  el.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-cell]');
    if (!b) return;
    [heatDim, heatTime] = b.dataset.cell.split('/');
    results();
    el.querySelector('[data-cell="' + heatDim + '/' + heatTime + '"]').focus({ preventScroll: true });
  });
  weights = presets.equal.map(() => 20);
  return { render };
}
