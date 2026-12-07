import { GAMES, escape as e, byId, notice, opts, flash } from './common.js';
const el = byId('research');
const docs = [
  [
    'literature-review',
    'Literature review',
    'Agency, choice poetics, computational measures and what can be learned from player studies.',
    false
  ],
  [
    'metric',
    'Mathematical framework',
    'Counterfactual distances, time horizons, uncertainty and worked examples.',
    true
  ],
  [
    'methodology',
    'Research methodology',
    'Case selection, coding, comparison contexts and the limits of a documentary sample.',
    true
  ],
  [
    'codebook',
    'Data codebook',
    'Definitions, field names, inclusion rules and a guide to reading the JSON.',
    true
  ],
  [
    'analysis',
    'Comparative findings',
    'Numerical results, alternate weightings and sensitivity to coding and aggregation.',
    true
  ],
  [
    'cyberpunk-coverage',
    'Cyberpunk coverage',
    'Which quests and outcomes have evidence and which threads remain open.',
    true
  ],
  [
    'fallout-coverage',
    'Fallout coverage',
    'Faction routes, conditional continuations and the inventory of quests.',
    true
  ],
  [
    'evidence-audit',
    'Evidence audit',
    'Disputed claims checked against guides, decision records and playable graph states.',
    true
  ],
  [
    'player-study',
    'A future player study',
    'A consent-based design to test expectations against matched outcomes.',
    true
  ],
  [
    'references',
    'APA 7 references',
    'Alphabetical bibliography with DOI or institutional links.',
    false
  ],
  [
    'limitations',
    'Limitations and roadmap',
    'What would change the scope or credibility of the comparison.',
    false
  ],
  ['quality', 'Release tests', 'What was run, what passed, and what remains untested.', false]
];
function resource(url, title, desc, type) {
  return (
    '<div class="resource-card"><span class="field-label">' +
    e(type) +
    '</span><h4><a href="' +
    e(url) +
    '">' +
    e(title) +
    ' ↗</a></h4><p>' +
    e(desc) +
    '</p></div>'
  );
}
export function createResearch(app) {
  let sourceQ = '',
    sourceGame = 'all',
    refQ = '';
  function methods() {
    const qs = Object.values(app.quests).flat(),
      nAlt = app.decisions.reduce((a, x) => a + x.alternatives.length, 0);
    return (
      '<nav class="quick-nav" aria-label="Research contents"><a href="#method">Metric</a><a href="#methods">Methodology</a><a href="#literature">Literature</a><a href="#sources">Game sources</a><a href="#downloads">Downloads</a></nav><section id="method" class="report-block"><p class="overline">Metric development</p><h2>Compare two paths at a time.</h2><p class="reading">Start at the same decision. Take two feasible actions. For one specific outcome, list what is true after each action. If the lists share everything, the distance is zero. If they share nothing, it is one.</p><div class="formula"><span aria-hidden="true">J(A, B) = 1 − |A ∩ B| / |A ∪ B|</span><span class="sr-only">Jaccard distance is one minus the number of shared outcomes divided by the number of distinct outcomes across both lists.</span></div><p class="reading">Two known empty lists give zero. When an outcome is unknown, its contribution can range from zero to one. Average the pairs, then weight the seven dimensions and three horizons. The lower bound adds only documented differences. The upper bound allows the missing evidence to take its largest possible value.</p><div class="callout"><strong>A worked comparison.</strong> In the opening of Cyberpunk, a Nomad and a Corpo have different introductory jobs. That route comparison scores 1. At their first shared contract the route comparison scores 0. Both observations belong to the same decision.</div><a class="text-link" href="#analysis">Adjust the weights ↗</a></section><section id="methods" class="report-block"><p class="overline">Research methodology</p><h2>What went into the sample?</h2><p class="reading">The corpus includes ' +
      app.decisions.length +
      ' situated decisions and ' +
      nAlt +
      ' alternatives across two base games. The broader inventory contains ' +
      qs.length +
      ' quest or subquest entries. Walkthroughs, quest indexes and game documentation were checked at the level of named observations. Each record states the comparison context and its limits. The release uses AI-assisted source coding and a separate documentary audit.</p><p class="reading">Selection favored documented routes, consequential exceptions and instructive convergences. Downloadable source IDs connect observations to a specific guide passage. No play frequencies, participant ratings or firsthand replay logs enter the scores.</p></section>'
    );
  }
  function documentCards() {
    const cards = docs.filter((x) => app.spoilers || !x[3]);
    return (
      '<div class="resource-grid">' +
      cards.map(([id, t, d]) => resource('read/' + id + '.html', t, d, 'Research reader')).join('') +
      '</div>' +
      (app.spoilers
        ? ''
        : notice(
            'The full metric, results, game notes, codebook and study protocol contain worked examples with spoilers.'
          ))
    );
  }
  function litRows() {
    const q = refQ.trim().toLowerCase(),
      items = [...app.literature, ...app.methodReferences].filter((l) =>
        [l.citation, l.theme, l.contribution, l.id].join(' ').toLowerCase().includes(q)
      );
    return (
      '<p class="hint">' +
      items.length +
      ' references match.</p>' +
      items
        .map(
          (l) =>
            '<article class="record" id="ref-' +
            l.id +
            '"><p class="meta">' +
            e(l.id + ' · ' + l.theme) +
            '</p><p>' +
            e(l.citation.replace(l.url, '').trim()) +
            ' <a href="' +
            e(l.url) +
            '">Publisher or archive ↗</a></p><p class="hint">' +
            e(l.contribution) +
            '</p></article>'
        )
        .join('')
    );
  }
  function sourceRows() {
    if (!app.spoilers)
      return notice(
        'Game-source titles and passage notes can identify an ending or a character’s fate.'
      );
    const q = sourceQ.trim().toLowerCase(),
      items = app.sources.filter(
        (s) =>
          (sourceGame === 'all' || s.id.startsWith(sourceGame.toUpperCase())) &&
          [s.id, s.site, s.title, s.claim, s.locator].join(' ').toLowerCase().includes(q)
      );
    return (
      '<p class="hint">' +
      items.length +
      ' source records match.</p>' +
      items
        .map(
          (s) =>
            '<article class="record" id="source-' +
            s.id +
            '"><p class="meta">' +
            e(s.id + ' · ' + s.kind + ' · ' + s.site) +
            '</p><h4><a href="' +
            e(s.url) +
            '">' +
            e(s.title) +
            ' ↗</a></h4><p>' +
            e(s.claim) +
            '</p><p class="hint">' +
            e(s.author) +
            ' · ' +
            e(s.locator) +
            '</p></article>'
        )
        .join('')
    );
  }
  function downloads() {
    const base = [
      [
        'read/README.html',
        'Deployment and reproduction',
        'Open locally, replace the project directory, or regenerate the outputs.',
        'Guide'
      ],
      [
        'read/project-log.html',
        'Project plan and decisions',
        'Release tracker, choices made before analysis and implementation notes.',
        'Record'
      ],
      [
        'assets/manifest.json',
        'Illustration and media manifest',
        'Image provenance, descriptive text, and optional footage and audio slots.',
        'JSON'
      ]
    ];
    const data = [];
    for (const [g, name] of Object.entries(GAMES)) {
      for (const [key, what] of Object.entries({
        decisions: 'Coded decisions',
        quests: 'Quest index',
        sources: 'Source register',
        atlas: 'State graph'
      }))
        data.push([
          'data/' + g + '-' + key + '.json',
          name + ' · ' + what,
          'Machine-readable ' + what.toLowerCase() + '.',
          'JSON'
        ]);
    }
    const sensitive = [
      [
        'downloads/research-kit.zip',
        'Complete research kit',
        'Data, Python, executed notebooks, figures, documentation and numerical tests.',
        'ZIP'
      ],
      [
        'notebooks/01_decision_evidence.ipynb',
        'Notebook 1 · Decision evidence',
        'Inspect the unit, sets, missing observations and worked examples.',
        'Jupyter'
      ],
      [
        'notebooks/02_sensitivity_and_atlas.ipynb',
        'Notebook 2 · Sensitivity and routes',
        'Recompute comparisons, alternate weightings and guarded reachability.',
        'Jupyter'
      ],
      [
        'outputs/decision-scores.csv',
        'Decision-level scores',
        'Reference weights, bounds and evidence coverage for each decision.',
        'CSV'
      ],
      [
        'outputs/cell-scores.csv',
        'Dimension–time results',
        'One row per decision, dimension and time horizon.',
        'CSV'
      ],
      [
        'outputs/sensitivity.json',
        'Sensitivity analysis',
        'Weighting schemes, alternative aggregation and leave-one-out results.',
        'JSON'
      ],
      [
        'outputs/graph-analysis.json',
        'Graph analysis',
        'State configurations, bottlenecks and reachable endpoints.',
        'JSON'
      ],
      ...data
    ];
    return (
      '<section id="downloads" class="report-block"><p class="overline">Open research resources</p><h2>Take the analysis apart.</h2><p class="hint">All files open or download directly. Each notebook includes its executed outputs.</p><div class="resource-grid">' +
      [...base, ...(app.spoilers ? sensitive : [])].map((x) => resource(...x)).join('') +
      '</div>' +
      (app.spoilers
        ? ''
        : notice('The research kit, data files and notebooks contain the full story coding.')) +
      '</section>'
    );
  }
  function render() {
    el.innerHTML =
      methods() +
      documentCards() +
      '<section id="literature" class="report-block"><p class="overline">References</p><h2>What researchers have measured.</h2><p class="reading">This focused review brings together ' +
      app.literature.length +
      ' works. The register also includes three sources on measurement. Search by author or topic, or read the <a href="read/literature-review.html">thematic review</a>.</p><label class="field"><span>Find a reference</span><input id="lit-query" class="textbox" value="' +
      e(refQ) +
      '" placeholder="Author, title or theme"></label><details id="lit-details" class="fold"><summary>Browse academic references</summary><div id="lit-rows">' +
      litRows() +
      '</div></details></section><section id="sources" class="report-block"><p class="overline">Game evidence</p><h2>Follow a source.</h2><p class="hint">' +
      app.sources.length +
      ' source records link the coded decisions and quest inventories to game guides or documentation.</p>' +
      (app.spoilers
        ? '<div class="controls"><label class="field"><span>Source game</span><select id="source-game">' +
          opts([['all', 'Both games'], ...Object.entries(GAMES)], sourceGame) +
          '</select></label><label class="field"><span>Find a game source</span><input id="source-query" class="textbox" value="' +
          e(sourceQ) +
          '" placeholder="ID, quest or publication"></label></div>'
        : '') +
      '<div id="src-rows">' +
      sourceRows() +
      '</div></section>' +
      downloads();
  }
  el.addEventListener('input', (ev) => {
    if (ev.target.id === 'lit-query') {
      refQ = ev.target.value;
      byId('lit-details').open = true;
      byId('lit-rows').innerHTML = litRows();
    }
    if (ev.target.id === 'source-query') {
      sourceQ = ev.target.value;
      byId('src-rows').innerHTML = sourceRows();
    }
  });
  el.addEventListener('change', (ev) => {
    if (ev.target.id === 'source-game') {
      sourceGame = ev.target.value;
      byId('src-rows').innerHTML = sourceRows();
    }
  });
  return {
    render,
    selectSource(id) {
      sourceQ = id || '';
      sourceGame = 'all';
    },
    focusSource(id) {
      if (app.spoilers) flash(byId('source-' + id));
    }
  };
}
