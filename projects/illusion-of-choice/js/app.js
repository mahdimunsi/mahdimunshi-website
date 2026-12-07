import {
  byId,
  fetchJSON,
  flash,
  configureSourceLinks
} from './common.js';
import { createStory } from './story.js';
import { createAnalysis } from './analysis.js';
import { createAtlas } from './atlas.js';
import { createResearch } from './research.js';

// Controls which sections are currently available.
const FEATURES = {
  analysis: false,
  research: false
};
const routeGroups = {
  essay: 'essay',
  play: 'essay',
  agency: 'essay',
  beyond: 'essay',
  analysis: 'analysis',
  atlas: 'atlas',
  decision: 'atlas',
  quests: 'atlas',
  research: 'research',
  method: 'research',
  methods: 'research',
  literature: 'research',
  sources: 'research',
  source: 'research',
  downloads: 'research'
};
const pages = {
  essay: 'The Illusion of Choice',
  analysis: 'Comparative analysis',
  atlas: 'Narrative atlas',
  research: 'Research and resources'
};
function hashParts() {
  return location.hash
    .slice(1)
    .split('/')
    .map((x) => {
      try {
        return decodeURIComponent(x);
      } catch {
        return x;
      }
    });
}
async function init() {
  const names = [
    'cp-decisions',
    'fo-decisions',
    'cp-atlas',
    'fo-atlas',
    'cp-quests',
    'fo-quests',
    'cp-sources',
    'fo-sources',
    'literature',
    'method-references'
  ];
  const files = await Promise.all(names.map((n) => fetchJSON('data/' + n + '.json')));
  const graphStats = await fetchJSON('outputs/graph-analysis.json');
  const app = {
    decisions: [...files[0], ...files[1]],
    graphs: { cp: files[2], fo: files[3] },
    quests: { cp: files[4], fo: files[5] },
    sources: [...files[6], ...files[7]],
    literature: files[8],
    methodReferences: files[9],
    spoilers: false,
    graphStats
  };
  try {
    app.spoilers = sessionStorage.getItem('ioc-show-spoilers') === 'yes';
  } catch {}
  const initialToggle = byId('spoiler-toggle');
  initialToggle.setAttribute('aria-pressed', String(app.spoilers));
  initialToggle.querySelector('span').textContent = app.spoilers ? 'Spoilers on' : 'Spoilers off';
  configureSourceLinks(app.sources, FEATURES.research);
  const story = createStory(app),
    analysis = createAnalysis(app),
    atlas = createAtlas(app),
    research = createResearch(app);
  const dialog = byId('spoiler-dialog');
  // Show or hide optional sections.
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  const key = link.hash.slice(1).split('/')[0];
  const group = routeGroups[key];

  if (Object.hasOwn(FEATURES, group)) {
    link.hidden = !FEATURES[group];
  }
});
  let lastTrigger = null,
    previousPage = '';
  function navigate(scroll = true) {
    let [key = 'essay', detail] = hashParts();
    const legacy = {
      choose: ['play', 'CP01'],
      arrival: ['play', 'CP01'],
      evidence: ['decision', 'CP01'],
      interpret: ['agency', '']
    };
    if (Object.hasOwn(legacy, key)) [key, detail] = legacy[key];
    if (key === 'content-start' && previousPage) {
      byId('content-start').focus();
      return;
    }
    let page = routeGroups[key] || 'essay';

    // Redirect disabled sections to the essay.
    if (FEATURES[page] === false) {
      key = 'essay';
      detail = undefined;
      page = 'essay';
      history.replaceState(null, '', '#essay');
    }
    document.querySelectorAll('[data-page]').forEach((x) => {
      x.hidden = x.dataset.page !== page;
    });
    document.querySelectorAll('[data-nav]').forEach((a) => {
      if (a.dataset.nav === page) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    document.title = pages[page] + ' · Mahdi Munshi';
    if (page === 'essay') {
      if (key === 'play' && detail) story.pick(detail);
      story.render();
    }
    if (page === 'analysis') analysis.render();
    if (page === 'atlas') {
      if (key === 'decision' && detail) atlas.openDecision(detail);
      if (key === 'quests') {
        atlas.selectGame(detail);
        atlas.setMode('quests');
      }
      if (key === 'atlas' && detail) {
        atlas.selectGame(detail);
        atlas.setMode('route');
      }
      atlas.render();
    }
    if (page === 'research') {
      if (key === 'source') research.selectSource(detail);
      else if (key === 'sources') research.selectSource('');
      research.render();
    }
    if (scroll) {
      const subsection = [
        'play',
        'agency',
        'beyond',
        'method',
        'methods',
        'literature',
        'sources',
        'downloads'
      ].includes(key);
      const target =
        key === 'source'
          ? (app.spoilers ? byId('source-' + detail) : null) || byId('sources')
          : subsection
            ? byId(key)
            : null;
      if (target) {
        target.scrollIntoView({ block: 'start', behavior: 'instant' });
        flash(target);
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' });
        if (previousPage) flash(document.querySelector('[data-page="' + page + '"] h1'));
      }
    }
    previousPage = page;
  }
  function spoilerState(value) {
    app.spoilers = value;
    try {
      sessionStorage.setItem('ioc-show-spoilers', value ? 'yes' : 'no');
    } catch {}
    const btn = byId('spoiler-toggle');
    btn.setAttribute('aria-pressed', String(value));
    btn.querySelector('span').textContent = value ? 'Spoilers on' : 'Spoilers off';
    if (!value) {
      story.protect();
      atlas.protect();
    }
    navigate(false);
  }
  document.addEventListener('click', (ev) => {
    const trigger = ev.target.closest('#spoiler-toggle,[data-unlock]');
    if (trigger) {
      if (app.spoilers) {
        spoilerState(false);
        byId('spoiler-toggle').focus({ preventScroll: true });
      } else {
        lastTrigger = trigger;
        dialog.returnValue = 'cancel';
        dialog.showModal();
      }
      return;
    }
    const loc = ev.target.closest('[data-locale]');
    if (loc) {
      document.querySelector('.cover-art').classList.toggle('commonwealth', loc.dataset.locale === 'fo');
      document
        .querySelectorAll('[data-locale]')
        .forEach((b) => b.setAttribute('aria-pressed', String(b === loc)));
    }
    const anchor = ev.target.closest('a[href^="#"]');
    if (anchor && anchor.hash === location.hash && anchor.hash !== '#content-start') {
      ev.preventDefault();
      navigate();
    }
  });
  dialog.addEventListener('close', () => {
    if (dialog.returnValue === 'confirm') spoilerState(true);
    if (lastTrigger?.isConnected) lastTrigger.focus({ preventScroll: true });
    else byId('spoiler-toggle').focus({ preventScroll: true });
  });
  window.addEventListener('hashchange', () => navigate());
  navigate(Boolean(location.hash));
  if (location.hash === '#content-start') navigate(false);
}
init().catch((err) => {
  const box = byId('load-error');
  box.hidden = false;
  box.textContent =
    'The decision files could not be loaded. Keep the extracted project directory together and reopen index.html. ' +
    err.message;
  const p = byId('player');
  p.textContent = 'The interactive data could not be loaded.';
});
