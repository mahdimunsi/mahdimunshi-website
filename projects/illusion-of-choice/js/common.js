export const GAMES = { cp: 'Cyberpunk 2077', fo: 'Fallout 4' };
export const DIMS = {
  route: 'Story route',
  ending: 'Ending',
  world: 'World state',
  character: 'Character fate',
  opportunity: 'Future options',
  relationship: 'Relationships',
  identity: 'Identity & expression'
};
export const HORIZONS = { now: 'At the decision', later: 'Later in the story', end: 'At the endpoint' };
export const PHASES = { early: 'Early', middle: 'Middle', late: 'Late' };
export const SAFE = new Set(['CP01', 'FO01']);
export const byId = (id) => document.getElementById(id);
export const escape = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
export const icon = (key) => '<svg class="icon" aria-hidden="true"><use href="#i-' + key + '"/></svg>';
export const pct = (n) => (Number.isFinite(n) ? (100 * n).toFixed(1) + '%' : '—');
export const integerPct = (n) => Math.round(100 * n) + '%';
export const opts = (entries, selected) =>
  entries
    .map(
      ([value, label]) =>
        '<option value="' +
        escape(value) +
        '"' +
        (selected === value ? ' selected' : '') +
        '>' +
        escape(label) +
        '</option>'
    )
    .join('');
export const titleFor = (d, app) => (app.spoilers || SAFE.has(d.id) ? d.title : 'Decision ' + d.id);
let sourceRegistry = new Map();
let researchLinksEnabled = false;

export function configureSourceLinks(sources, enabled = false) {
  sourceRegistry = new Map(
    sources.map((source) => [source.id, source])
  );

  researchLinksEnabled = enabled;
}

export const sourceLinks = (ids) =>
  [...new Set(ids)]
    .map((id) => {
      const source = sourceRegistry.get(id);

      if (researchLinksEnabled) {
        return '<a class="source-id" href="#source/' +
          encodeURIComponent(id) + '">' +
          escape(id) + '</a>';
      }

      if (!source || !source.url) {
        return '<span class="source-id">' +
          escape(id) + '</span>';
      }

      return '<a class="source-id" href="' +
        escape(source.url) +
        '" title="' + escape(source.title) +
        '" target="_blank" rel="noopener noreferrer">' +
        escape(id) + ' ↗</a>';
    })
    .join(' ');
export const action = (label, cls = 'secondary', attrs = '') =>
  '<button class="btn ' + cls + '" ' + attrs + '>' + escape(label) + '</button>';
export function notice(text, button = 'Reveal story details') {
  return (
    '<div class="notice">' +
    icon('shield') +
    '<span>' +
    escape(text) +
    '</span><button class="text-link" data-unlock>' +
    escape(button) +
    '</button></div>'
  );
}
export function flash(target) {
  if (!target) return;
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
}
export function fetchJSON(path) {
  if (
    location.protocol === 'file:' &&
    window.NARRATIVE_OFFLINE_DATA &&
    Object.hasOwn(window.NARRATIVE_OFFLINE_DATA, path)
  )
    return Promise.resolve(window.NARRATIVE_OFFLINE_DATA[path]);
  return fetch(path).then((r) => {
    if (!r.ok) throw new Error(path + ' (' + r.status + ')');
    return r.json();
  });
}
export function normalWords(s) {
  return String(s).replace(/[_-]+/g, ' ');
}
