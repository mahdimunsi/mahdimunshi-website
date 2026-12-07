import {
  GAMES,
  SAFE,
  byId,
  escape as e,
  action,
  icon,
  notice,
  opts,
  sourceLinks,
  flash
} from './common.js';

import { probeMap } from './probe-map.js';

const CASES = [
  [
    'CP01',
    'A past for V',
    'You play V, a mercenary trying to make a living in Night City. Before you take a job, you choose where you come from.',
    'route',
    'later'
  ],
  [
    'FO01',
    'The visitor at the door',
    'In a Boston suburb, a Vault-Tec representative has come to your door. He wants to talk about a place in an underground shelter.',
    'route',
    'later'
  ],
  [
    'CP04',
    'A promise to a friend',
    'A journey in an automated cab is coming to an end. Its driver needs an instruction from V.',
    'opportunity',
    'later'
  ],
  [
    'CP10',
    'The unmarked way back',
    'V has a way out of a damaged building. A former ally may still be inside. For the later comparison, assume V takes Hanako’s route.',
    'character',
    'end'
  ],
  [
    'FO08',
    'Loyalty under orders',
    'A military order asks you to act against someone you know. There may be room to challenge the order.',
    'character',
    'now'
  ],
  [
    'FO09',
    'Taking a side',
    'Two factions want the same piece of pre-war technology. Each can take you to the building where it is stored.',
    'relationship',
    'now'
  ],
  [
    'CP14',
    'Who gets a future?',
    'Two minds share a body. At the end of one route, V has to decide who gets to keep it.',
    'ending',
    'end'
  ]
];
const predictionLabels = {
  different: 'I expect a difference',
  same: 'I expect the same outcome',
  unsure: 'I’m unsure'
};
const guide = {
  cp: 'V is the playable character. Jackie Welles is a friend and fellow mercenary. Arasaka is a powerful corporation in Night City.',
  fo: 'You play a survivor from Vault 111, an underground shelter near Boston. Different groups in the Commonwealth compete for technology and authority.'
};
const sceneTerms = {
  CP01: 'A lifepath is V’s background. A Nomad grew up outside the city, a Streetkid knows its neighborhoods, and a Corpo worked for a powerful company.',
  FO01: 'Vault-Tec sells access to underground shelters called vaults. Signing up determines who is registered for a place.',
  CP04: 'Delamain operates the cab. Viktor is V’s doctor. An ofrenda is a memorial gathering where friends and family honor someone who has died.',
  CP10: 'Takemura is a former corporate bodyguard allied with V. Hanako belongs to the family that controls Arasaka. This comparison follows her story route later.',
  FO08: 'Danse is a soldier in the Brotherhood of Steel. The group’s leader, Elder Maxson, has ordered his execution. A companion is someone who can travel with the player.',
  FO09: 'The Institute is an underground research organization. The Brotherhood of Steel is a military order. A relay teleports the player; a Vertibird is an aircraft.',
  CP14: 'The Aldecaldos are a nomad clan. Johnny Silverhand survives as a digital copy sharing V’s body. Mikoshi is a digital repository where the two can be separated.'
};
export function createStory(app) {
  let selected = 'CP01',
    choice = null,
    prediction = 'unsure',
    stage = 'choose',
    compareIndex = 0;
  const journal = [];
  const host = byId('player');
  function record() {
    return app.decisions.find((x) => x.id === selected);
  }
  function caseInfo() {
    return CASES.find((c) => c[0] === selected);
  }
  function probe(d) {
    const info = caseInfo();
    return d.observations.find((o) => o.dimension === info[3] && o.horizon === info[4]);
  }
  function reset(id) {
    selected = id;
    choice = null;
    prediction = 'unsure';
    stage = 'choose';
    compareIndex = 0;
  }
  function pick(id) {
    if (CASES.some((c) => c[0] === id) && record()?.id !== id) reset(id);
  }
  function appendJournal() {
    const d = record(),
      s = probe(d);
    journal.push({
      id: d.id,
      choice: d.alternatives[choice].label,
      pred: predictionLabels[prediction],
      question: s.label
    });
  }
  function body(d, info) {
    if (!app.spoilers && !SAFE.has(d.id))
      return notice(
        'This case reveals a later decision and its consequences. The two opening cases are available with spoilers off.'
      );
    if (stage === 'choose') {
      return (
        '<p>' +
        e(info[2]) +
        '</p><details class="fold"><summary>Who is involved?</summary><p>' +
        e(guide[d.game]) +
        '</p><p>' +
        e(sceneTerms[d.id]) +
        '</p></details><h4>' +
        e(d.prompt) +
        '</h4><div class="choices">' +
        d.alternatives
          .map((a, i) => '<button data-choose="' + i + '">' + e(a.label) + '</button>')
          .join('') +
        '</div>'
      );
    }
    const a = d.alternatives[choice],
      p = probe(d);
    if (stage === 'predict')
      return (
        '<p class="field-label">Your decision</p><h4>' +
        e(a.label) +
        '</h4><fieldset class="prediction"><legend>Would switching to ' +
        e(d.alternatives[compareIndex].label) +
        ' change this outcome?</legend><p class="reading">' +
        e(p.label) +
        '</p>' +
        Object.entries(predictionLabels)
          .map(
            ([v, l]) =>
              '<label><input type="radio" name="prediction" value="' +
              v +
              '"' +
              (v === prediction ? ' checked' : '') +
              '> ' +
              e(l) +
              '</label>'
          )
          .join('') +
        '</fieldset><div class="actions">' +
        action('Reveal the consequences', 'primary', 'data-reveal') +
        action('Change my choice', 'secondary', 'data-replay') +
        '</div>'
      );
    const b = d.alternatives[compareIndex],
      left = p.values[choice],
      right = p.values[compareIndex];
    const known = Array.isArray(left) && Array.isArray(right);
    const same =
      known &&
      new Set([...left, ...right]).size === new Set(left).size &&
      new Set(left).size === new Set(right).size;
    const originalIndex = choice === 0 ? 1 : 0;
    const desc = !known
      ? 'The sources leave this comparison open.'
      : same
        ? 'These two options share the coded outcome.'
        : 'The coded outcome differs between these options.';
    const words = (x) =>
      x === null ? 'Unobserved' : x.length ? x.join(' · ') : 'No members of the specified set';
    return (
      '<p class="field-label">Your outcome</p><div class="outcome ' +
      d.game +
      '"><h4>' +
      e(a.label) +
      '</h4><p>' +
      e(a.immediate) +
      '</p><p>' +
      e(a.later) +
      '</p></div><label class="field"><span>Compare with the path you passed up</span><select data-counter>' +
      opts(
        d.alternatives.flatMap((item, i) => (i === choice ? [] : [[String(i), item.label]])),
        String(compareIndex)
      ) +
      '</select></label><div class="counter-grid"><div><p class="field-label">Your path</p><h4>' +
      e(a.label) +
      '</h4><p>' +
      e(words(left)) +
      '</p></div><div><p class="field-label">Other path</p><h4>' +
      e(b.label) +
      '</h4><p>' +
      e(words(right)) +
      '</p></div></div><p><strong>' +
      e(p.label) +
      '</strong> ' +
      e(desc) +
      '</p><p class="hint">Your prediction was “' +
      e(predictionLabels[prediction]) +
      '”. You predicted against ' +
      e(d.alternatives[originalIndex].label) +
      '.</p>' +
      probeMap(d, p, choice) +
      '<details class="fold"><summary>Read the other path and evidence</summary><p>' +
      e(b.immediate) +
      ' ' +
      e(b.later) +
      '</p><p class="hint">' +
      e(d.context) +
      '</p><p>' +
      sourceLinks(p.sources) +
      '</p></details><div class="actions">' +
      action('Replay this case', 'secondary', 'data-replay') +
      '<a class="text-link" href="#decision/' +
      d.id +
      '">Inspect every coded consequence ↗</a></div>'
    );
  }
  function journalHTML() {
    const rows = journal.filter((j) => app.spoilers || SAFE.has(j.id));
    return (
      '<details class="journal"><summary>My decision journal (' +
      rows.length +
      ')</summary>' +
      (rows.length
        ? '<ol>' +
          rows
            .map(
              (j) =>
                '<li><b>' +
                e(j.choice) +
                '</b> · ' +
                e(j.pred) +
                '<br><small>' +
                e(j.question) +
                '</small></li>'
            )
            .join('') +
          '</ol><button class="text-link" data-clear>Clear journal</button>'
        : '<p class="hint">Your predictions appear here after a reveal.</p>') +
      '<p class="hint">Private to this tab. Reloading clears the journal.</p></details>'
    );
  }
  function render() {
    const d = record(),
      info = caseInfo();
    if (!d) {
      host.innerHTML = '<p>Decision data unavailable.</p>';
      return;
    }
    const options = CASES.filter((c) => app.decisions.some((d) => d.id === c[0]));
    const index = options
      .map(
        (c) =>
          '<button data-case="' +
          c[0] +
          '" aria-pressed="' +
          (c[0] === selected) +
          '"><small>' +
          GAMES[c[0].startsWith('CP') ? 'cp' : 'fo'] +
          '</small><b>' +
          e(c[1]) +
          '</b></button>'
      )
      .join('');
    host.innerHTML =
      '<div class="case-layout"><aside class="case-index" aria-label="Cases"><span class="field-label">Choose a scene</span><div class="index-buttons">' +
      index +
      '</div></aside><article class="case-stage"><div class="case-banner ' +
      d.game +
      '"><div><p class="micro">' +
      GAMES[d.game] +
      '</p><h3>' +
      e(info[1]) +
      '</h3></div><span class="field-label">' +
      { choose: 'Choice', predict: 'Prediction', reveal: 'Reveal' }[stage] +
      '</span></div><div class="case-content" id="case-content">' +
      body(d, info) +
      journalHTML() +
      '</div></article></div>';
    const list = host.querySelector('.index-buttons'),
      active = list.querySelector('[aria-pressed=true]');
    if (active && list.scrollWidth > list.clientWidth) {
      list.scrollLeft =
        active.getBoundingClientRect().left - list.getBoundingClientRect().left + list.scrollLeft - 5;
    }
  }
  host.addEventListener('click', (ev) => {
    const c = ev.target.closest('button');
    if (!c) return;
    if (c.dataset.case) {
      reset(c.dataset.case);
    } else if (c.hasAttribute('data-choose')) {
      choice = Number(c.dataset.choose);
      compareIndex = choice === 0 ? 1 : 0;
      stage = 'predict';
    } else if (c.hasAttribute('data-reveal')) {
      prediction = host.querySelector('input[name="prediction"]:checked')?.value || 'unsure';
      appendJournal();
      stage = 'reveal';
    } else if (c.hasAttribute('data-replay')) {
      reset(selected);
    } else if (c.hasAttribute('data-clear')) {
      journal.length = 0;
      render();
      const t = host.querySelector('.journal');
      t.open = true;
      t.querySelector('summary').focus();
      return;
    } else return;
    render();
    flash(byId('case-content'));
  });
  host.addEventListener('change', (ev) => {
    if (ev.target.matches('[data-counter]')) {
      compareIndex = Number(ev.target.value);
      render();
      host.querySelector('[data-counter]').focus({ preventScroll: true });
    }
  });
  return {
    render,
    pick,
    protect() {
      if (!SAFE.has(selected)) reset('CP01');
    }
  };
}
