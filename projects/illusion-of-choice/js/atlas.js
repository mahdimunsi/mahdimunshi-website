import {
  GAMES,
  DIMS,
  HORIZONS,
  SAFE,
  escape as e,
  byId,
  opts,
  action,
  notice,
  titleFor,
  sourceLinks,
  normalWords,
  flash
} from './common.js';
import { allows, after, reach, endingRoutes, layout } from './graph.js';
import { probeMap } from './probe-map.js';

const el = byId('atlas');
function splitLabel(s) {
  const a = [];
  let line = '';
  for (const w of s.split(' ')) {
    if (line && line.length + w.length + 1 > 19) {
      a.push(line);
      line = '';
    }
    line += (line ? ' ' : '') + w;
  }
  if (line) a.push(line);
  return a;
}
function flagText(flags) {
  return Object.entries(flags || {}).map(([k, v]) => normalWords(k) + ' = ' + normalWords(v));
}
export function createAtlas(app) {
  let game = 'cp',
    current,
    flags,
    history,
    inspect,
    chart,
    reachAll,
    endFilter = '',
    character = '',
    gates = true,
    zoom = 1,
    selected = 'CP01',
    probe = 0,
    altA = 0,
    altB = 1,
    search = '',
    nodeSearch = '',
    mode = 'route';
  const layouts = Object.fromEntries(Object.entries(app.graphs).map(([k, g]) => [k, layout(g)]));
  const graph = () => app.graphs[game],
    index = () => graph().nodes.findIndex((n) => n.id === inspect),
    node = (id) => graph().nodes.find((n) => n.id === id);
  const caption = (n) =>
    app.spoilers
      ? n.label
      : n.kind[0].toUpperCase() +
        n.kind.slice(1) +
        ' ' +
        String(graph().nodes.indexOf(n) + 1).padStart(2, '0');
  function reset(g) {
    game = g;
    current = graph().start;
    flags = { ...(graph().initial || {}) };
    history = [];
    inspect = current;
    chart = layouts[g];
    reachAll = reach(graph());
    endFilter = '';
    character = '';
    nodeSearch = '';
    zoom = 1;
    search = '';
    setDecision(app.decisions.find((x) => x.game === g).id);
  }
  function setDecision(id) {
    selected = id;
    probe = 0;
    altA = 0;
    altB = 1;
  }
  function openDecision(id) {
    const d = app.decisions.find((x) => x.id === id);
    if (!d) return;
    if (game !== d.game) reset(d.game);
    setDecision(id);
    search = '';
    mode = 'cases';
  }
  function edgeName(ed, i) {
    return app.spoilers ? ed.label : 'Path ' + String(i + 1).padStart(2, '0');
  }
  function edgesAt(id) {
    return graph()
      .edges.map((ed, i) => ({ ed, i }))
      .filter((v) => v.ed.from === id);
  }
  function graphMarkup() {
    const { loc, width, height } = chart;
    const permitted = endFilter ? endingRoutes(reachAll, endFilter) : null;
    const incomingPath = new Set(history.map((x) => x.edge));
    const q = nodeSearch.trim().toLowerCase();
    const defs =
      '<defs><marker id="arrow-atlas" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 1L7 4L0 7" fill="none" stroke="#aabbab" stroke-width="1.5"/></marker></defs>';
    const links = graph()
      .edges.map((ed, i) => {
        const guarded = Object.keys(ed.requires || {}).length > 0;
        if (guarded && !gates) return '';
        const a = loc[ed.from],
          b = loc[ed.to];
        const x = a.x + 149,
          y = a.y + 21,
          tx = b.x - 2,
          ty = b.y + 21,
          bend = Math.max(22, (tx - x) / 2);
        const cls =
          'graph-edge' +
          (guarded ? ' gated' : '') +
          (incomingPath.has(i) || (ed.from === inspect && (!permitted || permitted.edges.has(i)))
            ? ' relevant'
            : '') +
          (permitted && !permitted.edges.has(i) ? ' faded' : '');
        return (
          '<path class="' +
          cls +
          '" marker-end="url(#arrow-atlas)" d="M' +
          x +
          ' ' +
          y +
          ' C' +
          (x + bend) +
          ' ' +
          y +
          ' ' +
          (tx - bend) +
          ' ' +
          ty +
          ' ' +
          tx +
          ' ' +
          ty +
          '"><title>' +
          e(edgeName(ed, i)) +
          '</title></path>'
        );
      })
      .join('');
    const nodes = graph()
      .nodes.map((n) => {
        const { x, y } = loc[n.id];
        const text = caption(n);
        const words = splitLabel(text).slice(0, 2);
        if (splitLabel(text).length > 2) words[1] = words[1] + '…';
        const match =
          (!q ||
            [caption(n), n.decision || '', app.spoilers ? n.id : '']
              .join(' ')
              .toLowerCase()
              .includes(q)) &&
          (!character || n.tags.includes(character));
        const cls = [
          'graph-node',
          'is-' + n.kind,
          n.id === inspect ? 'selected' : '',
          n.id === current ? 'current' : '',
          !match || (permitted && !permitted.nodes.has(n.id)) ? 'is-dim' : ''
        ].join(' ');
        return (
          '<g transform="translate(' +
          x +
          ' ' +
          y +
          ')" class="' +
          cls +
          '" role="button" aria-label="' +
          e(text) +
          '" aria-pressed="' +
          (n.id === inspect) +
          '" tabindex="0" data-node="' +
          e(n.id) +
          '"><title>' +
          e(text) +
          '</title><rect width="148" height="43" rx="' +
          (n.kind === 'ending' ? 15 : 2) +
          '"/><text x="9" y="' +
          (words.length === 1 ? 26 : 18) +
          '">' +
          words.map((w, i) => '<tspan x="9" dy="' + (i ? 14 : 0) + '">' + e(w) + '</tspan>').join('') +
          '</text></g>'
        );
      })
      .join('');
    return (
      '<svg viewBox="0 0 ' +
      width +
      ' ' +
      height +
      '" style="width:' +
      Math.round(width * zoom) +
      'px;height:' +
      Math.round(height * zoom) +
      'px" aria-label="Interactive directed graph of selected quest transitions">' +
      defs +
      links +
      nodes +
      '</svg>'
    );
  }
  function center(id, behavior = 'instant') {
    const c = byId('graph-container');
    if (!c) return;
    const { x, y } = chart.loc[id];
    const left = (x + 74) * zoom - c.clientWidth / 2,
      top = (y + 22) * zoom - c.clientHeight / 2;
    c.scrollTo({ left: Math.max(0, left), top: Math.max(0, top), behavior });
  }
  function redraw(centerNode = false) {
    const c = byId('graph-container');
    if (!c) return;
    c.innerHTML = graphMarkup();
    byId('zoom-label').textContent = Math.round(zoom * 100) + '%';
    if (centerNode) center(inspect);
    byId('route-detail').innerHTML = detail();
  }
  function simulation() {
    const local = reach(graph(), current, flags);
    const available = edgesAt(current);
    const next = available
      .map(({ ed, i }) => {
        const valid = allows(ed, flags),
          condition = flagText(ed.requires);
        const count = valid ? reach(graph(), ed.to, after(ed, flags)).terminals.size : 0;
        const access = valid
          ? '<small class="hint">After this step, ' +
            count +
            ' terminal ' +
            (count === 1 ? 'node is' : 'nodes are') +
            ' reachable.</small>'
          : '';
        const why =
          condition.length && app.spoilers
            ? '<small class="hint">Requires ' + e(condition.join(' and ')) + '.</small>'
            : '';
        return (
          '<button class="btn ' +
          (valid ? 'secondary' : 'locked') +
          '" data-step="' +
          i +
          '"' +
          (valid ? '' : ' disabled') +
          '>' +
          e(edgeName(ed, i)) +
          (valid ? ' →' : ' · locked') +
          '</button>' +
          access +
          why
        );
      })
      .join('');
    return (
      '<div class="report-block" id="simulate"><p class="overline">Playthrough simulator</p><h3>' +
      e(caption(node(current))) +
      '</h3><p class="hint">' +
      local.terminals.size +
      ' of ' +
      reachAll.terminals.size +
      ' terminal nodes are reachable from your current state. Only the displayed thread is included.</p><div class="step-list">' +
      (next || '<p class="callout">Your playthrough has reached the edge of this route model.</p>') +
      '</div><div class="actions">' +
      action('Undo last step', 'secondary', 'data-undo' + (history.length ? '' : ' disabled')) +
      action('Restart route', 'secondary', 'data-restart' + (history.length ? '' : ' disabled')) +
      '</div><details class="fold"><summary>Route history and saved conditions</summary><ol class="atlas-log"><li>' +
      e(caption(node(graph().start))) +
      '</li>' +
      history
        .map(
          (h) =>
            '<li>' +
            e(edgeName(graph().edges[h.edge], h.edge)) +
            ' → ' +
            e(caption(node(graph().edges[h.edge].to))) +
            '</li>'
        )
        .join('') +
      '</ol><p class="hint">' +
      (app.spoilers
        ? e(flagText(flags).join(' · ') || 'No flags recorded yet.')
        : 'Flag names are hidden while spoiler protection is on.') +
      '</p></details></div>'
    );
  }
  function detail() {
    const n = graph().nodes[index()];
    const outgoing = edgesAt(inspect);
    return (
      '<p class="field-label">Selected ' +
      e(n.kind) +
      '</p><h3>' +
      e(caption(n)) +
      '</h3><p>' +
      (app.spoilers
        ? e(n.detail)
        : 'The topology stays visible in spoiler-protected mode. Reveal the story details to read the quest and its conditions.') +
      '</p><p class="hint">' +
      outgoing.length +
      ' displayed outgoing transitions' +
      (current === inspect ? ' · Current playthrough position' : '') +
      '.</p>' +
      (n.decision
        ? '<a class="text-link" href="#decision/' +
          encodeURIComponent(n.decision) +
          '">Open decision ' +
          e(n.decision) +
          ' ↗</a>'
        : '') +
      (outgoing.length
        ? '<details class="fold"><summary>Outgoing transitions and sources</summary>' +
          outgoing
            .map(
              ({ ed, i }) =>
                '<div class="record"><b>' +
                e(edgeName(ed, i)) +
                '</b> → ' +
                e(caption(node(ed.to))) +
                (app.spoilers
                  ? '<p>' +
                    e(flagText(ed.requires).join(' and ') || 'No extra gate in this model.') +
                    '</p>'
                  : '') +
                '<p>' +
                sourceLinks(ed.sources) +
                '</p></div>'
            )
            .join('') +
          '</details>'
        : '')
    );
  }
  function bottlenecks() {
    const stats = app.graphStats[game];
    const common = stats.bottlenecks.filter((b) => b.all);
    return (
      '<details class="fold"><summary>Which intermediate locations does every completed route pass?</summary><p class="hint">Removing any of these ' +
      common.length +
      ' locations makes all ' +
      stats.reachableTerminalCount +
      ' terminal nodes unreachable from the start in this model. Some common locations arise from the order used to connect episodes in this essay.</p><div class="chips">' +
      common
        .map(
          (b) =>
            '<button class="btn secondary" data-jump="' +
            e(b.id) +
            '">' +
            e(caption(node(b.id))) +
            '</button>'
        )
        .join('') +
      '</div><p class="hint">' +
      stats.reachableConfigurations +
      ' distinct combinations of location and saved flags are reachable.</p></details>'
    );
  }
  function routeHTML() {
    const tags = [...new Set(graph().nodes.flatMap((n) => n.tags))].sort();
    const ends = graph().nodes.filter((n) => n.kind === 'ending');
    const hits = graph().nodes.filter(
      (n) =>
        (!nodeSearch ||
          [caption(n), n.decision || '', app.spoilers ? n.id : '']
            .join(' ')
            .toLowerCase()
            .includes(nodeSearch.toLowerCase())) &&
        (!character || n.tags.includes(character))
    );
    return (
      '<p class="hint">' +
      graph().nodes.length +
      ' nodes · ' +
      graph().edges.length +
      ' directed transitions · ' +
      reachAll.terminals.size +
      ' reachable terminal nodes in this curated thread. Some links summarize intervening quests.</p>' +
      (app.spoilers ? '' : notice('Story labels are masked. You can still trace the connections.')) +
      '<div class="controls"><label class="field"><span>Search route nodes</span><input id="node-search" class="textbox" value="' +
      e(nodeSearch) +
      '" placeholder="' +
      (app.spoilers ? 'Quest, node or decision ID' : 'Scene number or decision ID') +
      '"></label><label class="field"><span>Jump to a node</span><select id="jump-node">' +
      opts(
        [['', 'Choose a node'], ...hits.map((n) => [n.id, caption(n)])],
        hits.some((n) => n.id === inspect) ? inspect : ''
      ) +
      '</select></label><label class="field"><span>Highlight routes to an endpoint</span><select id="end-filter">' +
      opts([['', 'All endpoints'], ...ends.map((n) => [n.id, caption(n)])], endFilter) +
      '</select></label>' +
      (app.spoilers
        ? '<label class="field"><span>Character, faction or theme</span><select id="character">' +
          opts([['', 'All tags'], ...tags.map((t) => [t, t])], character) +
          '</select></label>'
        : '') +
      '</div><div class="atlas-layout"><div class="graph-stage"><div class="graph-toolbar"><button aria-label="Zoom out" data-zoom="out">−</button><span class="micro" id="zoom-label"></span><button aria-label="Zoom in" data-zoom="in">+</button><button data-zoom="fit">Fit</button><button data-center>Center selection</button><label class="check"><input type="checkbox" id="gates" ' +
      (gates ? 'checked' : '') +
      '> Show gated links</label></div><div id="graph-container" class="graph-container" tabindex="0" aria-label="Scrollable route diagram. Use the node selector for a text alternative."></div><p class="graph-legend">Rounded = endpoint · dashed = conditional · yellow outline = playthrough position. Drag the background or use scrollbars to pan.</p></div><aside class="graph-detail panel" id="route-detail"></aside></div>' +
      bottlenecks() +
      simulation()
    );
  }
  function decisionHTML() {
    const rows = app.decisions.filter((d) => d.game === game);
    const q = search.toLowerCase();
    const hits = rows.filter((d) =>
      [d.id, titleFor(d, app), ...(app.spoilers ? [d.quest, ...d.tags] : [])]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
    return (
      '<div class="catalog"><div class="panel"><h3>Decision index</h3><label class="field"><span>Find a decision</span><input id="case-search" class="textbox" value="' +
      e(search) +
      '" placeholder="' +
      (app.spoilers ? 'Quest, character, or ID' : 'Search by decision ID') +
      '"></label><p class="hint">' +
      hits.length +
      ' of ' +
      rows.length +
      ' records</p><div class="entry-list">' +
      hits
        .map(
          (d) =>
            '<button data-record="' +
            d.id +
            '" aria-pressed="' +
            (d.id === selected) +
            '"><small>' +
            d.id +
            '</small>' +
            e(titleFor(d, app)) +
            '</button>'
        )
        .join('') +
      (hits.length ? '' : '<p>No matching decisions.</p>') +
      '</div></div><div class="catalog-detail panel" id="catalog-detail">' +
      decisionDetail() +
      '</div></div>'
    );
  }
  function decisionDetail() {
    const d = app.decisions.find((x) => x.id === selected);
    if (!d) return '';
    if (!app.spoilers && !SAFE.has(d.id))
      return (
        '<p class="field-label">' +
        e(GAMES[game]) +
        ' · ' +
        d.id +
        '</p><h3>Protected decision</h3>' +
        notice('This record includes named outcomes and character fates.')
      );
    const o = d.observations[probe],
      a = d.alternatives[altA],
      b = d.alternatives[altB];
    return (
      '<p class="field-label">' +
      d.id +
      ' · ' +
      e(d.quest) +
      '</p><h3>' +
      e(d.title) +
      '</h3><p>' +
      e(d.context) +
      '</p><div class="chips"><span class="badge">' +
      e(d.phase) +
      ' phase</span><span class="badge">' +
      e(d.visibility) +
      ' choice</span><span class="badge">' +
      e(d.validation) +
      '</span></div><label class="field"><span>Outcome to map</span><select id="local-probe">' +
      opts(
        d.observations.map((ob, i) => [String(i), ob.label + ' · ' + HORIZONS[ob.horizon]]),
        String(probe)
      ) +
      '</select></label>' +
      probeMap(d, o, altA) +
      '<div class="controls"><label class="field"><span>First alternative</span><select id="alt-a">' +
      opts(
        d.alternatives.map((a, i) => [String(i), a.label]),
        String(altA)
      ) +
      '</select></label><label class="field"><span>Compare with</span><select id="alt-b">' +
      opts(
        d.alternatives.flatMap((a, i) => (i === altA ? [] : [[String(i), a.label]])),
        String(altB)
      ) +
      '</select></label></div><div class="counter-grid">' +
      [a, b]
        .map(
          (t) =>
            '<div><h4>' +
            e(t.label) +
            '</h4><p>' +
            e(t.immediate) +
            '</p><p>' +
            e(t.later) +
            '</p></div>'
        )
        .join('') +
      '</div><details class="fold"><summary>Compare every coded observation</summary><div class="matrix-wrap"><table><thead><tr><th>Observation</th><th>' +
      e(a.label) +
      '</th><th>' +
      e(b.label) +
      '</th><th>Evidence</th></tr></thead><tbody>' +
      d.observations
        .map(
          (ob) =>
            '<tr><th>' +
            e(ob.label) +
            '<br><small>' +
            e(DIMS[ob.dimension] + ' · ' + HORIZONS[ob.horizon]) +
            '</small></th>' +
            [altA, altB]
              .map(
                (i) =>
                  '<td>' +
                  e(ob.values[i] === null ? 'Unobserved' : ob.values[i].join(', ') || 'Empty set') +
                  '</td>'
              )
              .join('') +
            '<td>' +
            sourceLinks(ob.sources) +
            '</td></tr>'
        )
        .join('') +
      '</tbody></table></div></details><p class="hint"><b>Coding note.</b> ' +
      e(d.uncertainty) +
      '</p><p>' +
      sourceLinks(d.sources) +
      '</p>'
    );
  }
  function questHTML() {
    const qs = app.quests[game],
      ds = app.decisions.filter((d) => d.game === game);
    if (!app.spoilers)
      return (
        notice('The quest index includes mission titles from the endings.') +
        '<p>' +
        qs.length +
        ' indexed records. ' +
        qs.filter((q) => q.coverage === 'coded').length +
        ' are marked as coded.</p>'
      );
    const groups = [...new Set(qs.map((q) => q.group))];
    return (
      '<p class="hint">Indexing a quest records its place in the inventory. Coded records contain at least one decision or a scoped link described in the coverage notes.</p>' +
      groups
        .map(
          (group) =>
            '<details class="fold"><summary>' +
            e(group) +
            ' (' +
            qs.filter((q) => q.group === group).length +
            ')</summary><div class="matrix-wrap"><table><thead><tr><th>Quest</th><th>Coverage</th><th>Evidence</th></tr></thead><tbody>' +
            qs
              .filter((q) => q.group === group)
              .map(
                (q) =>
                  '<tr><th>' +
                  e(q.name) +
                  '</th><td>' +
                  e(q.coverage) +
                  ' ' +
                  ds
                    .filter((d) => d.quest === q.name)
                    .map((d) => '<a href="#decision/' + d.id + '">' + d.id + '</a>')
                    .join(' ') +
                  '</td><td>' +
                  sourceLinks(q.sources) +
                  '</td></tr>'
              )
              .join('') +
            '</tbody></table></div></details>'
        )
        .join('')
    );
  }
  function render() {
    el.innerHTML =
      '<div class="controls"><label class="field"><span>Game</span><select id="atlas-game">' +
      opts(Object.entries(GAMES), game) +
      '</select></label><div class="seg" role="group" aria-label="Atlas view">' +
      [
        ['route', 'Route simulator'],
        ['cases', 'Decision explorer'],
        ['quests', 'Quest inventory']
      ]
        .map(
          ([id, l]) =>
            '<button data-atlas-mode="' +
            id +
            '" aria-pressed="' +
            (mode === id) +
            '">' +
            l +
            '</button>'
        )
        .join('') +
      '</div></div><div id="atlas-body">' +
      (mode === 'route' ? routeHTML() : mode === 'cases' ? decisionHTML() : questHTML()) +
      '</div>';
    if (mode === 'route') {
      redraw(true);
      wirePan();
    }
  }
  function changeInspect(id) {
    if (!node(id)) return;
    inspect = id;
    byId('jump-node').value = id;
    redraw(true);
  }
  function simRender() {
    render();
    const area = byId('simulate');
    if (area) {
      flash(area);
      area.scrollIntoView({ block: 'nearest' });
    }
  }
  el.addEventListener('click', (ev) => {
    const b = ev.target.closest('button,[data-node]');
    if (!b) return;
    if (b.dataset.atlasMode) {
      mode = b.dataset.atlasMode;
      render();
      el.querySelector('[data-atlas-mode="' + mode + '"]').focus({ preventScroll: true });
    } else if (b.dataset.jump) {
      changeInspect(b.dataset.jump);
      byId('graph-container').scrollIntoView({ block: 'nearest' });
      flash(byId('route-detail'));
    } else if (b.dataset.node) {
      changeInspect(b.dataset.node);
      el.querySelector('[data-node="' + inspect + '"]')?.focus({ preventScroll: true });
    } else if (b.dataset.record) {
      setDecision(b.dataset.record);
      render();
      flash(byId('catalog-detail'));
    } else if (b.dataset.zoom) {
      const c = byId('graph-container');
      zoom =
        b.dataset.zoom === 'fit'
          ? Math.max(0.08, Math.min(c.clientWidth / chart.width, c.clientHeight / chart.height, 1))
          : Math.max(0.12, Math.min(2.4, zoom * (b.dataset.zoom === 'in' ? 1.3 : 1 / 1.3)));
      redraw(true);
    } else if (b.hasAttribute('data-center')) center(inspect);
    else if (b.hasAttribute('data-step')) {
      const i = Number(b.dataset.step),
        ed = graph().edges[i];
      if (ed.from !== current || !allows(ed, flags)) return;
      history.push({ node: current, flags, edge: i });
      flags = after(ed, flags);
      current = ed.to;
      inspect = current;
      simRender();
    } else if (b.hasAttribute('data-undo') && history.length) {
      const h = history.pop();
      current = h.node;
      flags = h.flags;
      inspect = current;
      simRender();
    } else if (b.hasAttribute('data-restart')) {
      reset(game);
      simRender();
    }
  });
  el.addEventListener('keydown', (ev) => {
    const n = ev.target.closest('[data-node]');
    if (n && ['Enter', ' '].includes(ev.key)) {
      ev.preventDefault();
      n.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    }
  });
  el.addEventListener('input', (ev) => {
    const t = ev.target;
    if (t.id !== 'node-search' && t.id !== 'case-search') return;
    const cursor = t.selectionStart;
    if (t.id === 'node-search') nodeSearch = t.value;
    else search = t.value;
    const id = t.id;
    render();
    const n = byId(id);
    n.focus({ preventScroll: true });
    n.setSelectionRange(cursor, cursor);
  });
  el.addEventListener('change', (ev) => {
    const { id, value } = ev.target;
    if (id === 'atlas-game') reset(value);
    else if (id === 'jump-node') {
      changeInspect(value);
      return;
    } else if (id === 'end-filter') endFilter = value;
    else if (id === 'character') character = value;
    else if (id === 'gates') {
      gates = ev.target.checked;
      redraw();
      return;
    } else if (id === 'local-probe') probe = Number(value);
    else if (id === 'alt-a') {
      altA = Number(value);
      if (altB === altA) altB = altA === 0 ? 1 : 0;
    } else if (id === 'alt-b') altB = Number(value);
    else return;
    render();
    byId(id)?.focus({ preventScroll: true });
  });
  function wirePan() {
    const c = byId('graph-container');
    let drag = null;
    c.addEventListener('pointerdown', (ev) => {
      if (ev.pointerType !== 'mouse' || ev.button !== 0 || ev.target.closest('[data-node]')) return;
      drag = [ev.clientX, ev.clientY, c.scrollLeft, c.scrollTop];
      c.setPointerCapture(ev.pointerId);
      c.classList.add('dragging');
    });
    c.addEventListener('pointermove', (ev) => {
      if (drag) {
        c.scrollLeft = drag[2] + drag[0] - ev.clientX;
        c.scrollTop = drag[3] + drag[1] - ev.clientY;
      }
    });
    const stop = () => {
      drag = null;
      c.classList.remove('dragging');
    };
    c.addEventListener('pointerup', stop);
    c.addEventListener('pointercancel', stop);
  }
  reset('cp');
  return {
    render,
    openDecision,
    protect() {
      character = '';
      nodeSearch = '';
      search = '';
    },
    setMode(m) {
      mode = m;
    },
    selectGame(g) {
      if (GAMES[g] && game !== g) reset(g);
    }
  };
}
