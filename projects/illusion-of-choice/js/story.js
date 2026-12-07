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

const sceneNarratives = {
  CP01: {
    mission: "Character creation · Lifepath selection",

    background: [
      "It is the year 2077. Night City is a sprawling metropolis where powerful corporations influence almost every aspect of life. Technology allows people to replace parts of their bodies with machines, but wealth, security and opportunity remain deeply unequal.",

      "You are V, a person trying to make a name for yourself in this unforgiving world. Before your adventure begins, however, you must decide what kind of life you have lived up until this moment."
    ],

    situation: [
      "Perhaps you grew up travelling beyond the city, relying on a close-knit nomadic community to survive. Perhaps you learned to navigate Night City's streets, where reputation and personal connections mean everything. Or perhaps you worked inside Arasaka, one of the most powerful corporations in the world.",

      "Each background represents a different relationship with the city, its people and its institutions. It determines the circumstances in which your story begins."
    ],

    stakes: [
      "You are not simply choosing an appearance or a profession. You are choosing the history, social environment and experiences that define your character.",

      "How much of your future will be shaped by your past? Will these three identities lead to fundamentally different adventures, or will their differences primarily shape how you experience the same world?"
    ],

    question: "Who were you before your story began?",

    options: [
      "Grow up beyond Night City among nomadic communities. Value independence, loyalty and survival outside corporate control.",

      "Grow up within Night City. Understand its criminal networks, neighbourhoods, gangs and unwritten rules.",

      "Build a career within Arasaka. Experience the privileges, competition and manipulation of corporate society."
    ]
  },

  FO01: {
    mission: "War Never Changes · Prologue",

    background: [
      "It is October 23, 2077. You live with your spouse and infant son, Shaun, in a quiet residential neighbourhood near Boston. Your home appears comfortable and secure, but the world outside is experiencing escalating international tensions and the threat of nuclear war.",

      "A corporation called Vault-Tec has constructed underground shelters designed to protect selected citizens in the event of a nuclear catastrophe. Admission to these shelters is not necessarily available to everyone."
    ],

    situation: [
      "On what appears to be an ordinary morning, someone knocks on your front door. A representative from Vault-Tec informs you that your family has been selected for admission to a nearby shelter, Vault 111.",

      "He wants to complete your registration. You have not yet experienced the catastrophe that these shelters are supposed to protect you from. To you, this is a stranger appearing unexpectedly at your home with an offer concerning an uncertain future."
    ],

    stakes: [
      "The offer concerns the potential safety of your family. Accepting it means cooperating with an organisation you may know little about. Dismissing the representative allows you to express distrust or unwillingness to engage with him.",

      "Your response appears to determine whether you cooperate with a potentially life-changing opportunity."
    ],

    question: "How will you respond to the Vault-Tec representative?",

    options: [
      "Respond positively and cooperate with the representative regarding your family's admission.",

      "Respond dismissively and attempt to end the conversation."
    ]
  },

  CP04: {
    mission: "The Heist · Aftermath",

    background: [
      "In Night City, becoming a successful mercenary means taking dangerous jobs for people with money and influence. Jackie Welles has become your closest friend and partner in this line of work.",

      "Together, you accept an ambitious assignment: steal an experimental piece of technology from Arasaka. The job represents an opportunity to escape your ordinary lives and establish yourselves among the city's most successful mercenaries.",

      "The operation goes catastrophically wrong. During your escape, Jackie suffers fatal injuries."
    ],

    situation: [
      "You are sitting inside an automated taxi operated by an artificial intelligence called Delamain. The vehicle has carried you away from the immediate danger, but your friend has died beside you.",

      "You still have obligations to fulfil and cannot remain in the taxi indefinitely. Before you leave, Delamain needs to know what should happen to Jackie."
    ],

    stakes: [
      "You cannot undo what has happened. The decision concerns how you respond to the death of someone who trusted you and shared your ambitions.",

      "His family may need the opportunity to mourn him. A trusted doctor may be able to take responsibility for his body. Alternatively, you may prefer to leave him somewhere safe until you can return.",

      "In a moment of grief and uncertainty, you must decide what it means to take responsibility for your friend."
    ],

    question: "Where should Delamain take Jackie?",

    options: [
      "Return Jackie to his family, allowing those closest to him to take responsibility for his remains.",

      "Leave Jackie inside the taxi and ask Delamain to wait while you attend to your immediate obligations.",

      "Send Jackie to Viktor, a doctor whom you know and trust."
    ]
  },

  CP10: {
    mission: "Search and Destroy · A hidden decision",

    background: [
      "You are V, a mercenary whose attempt to steal experimental technology from Arasaka has left you fighting for your survival. A device implanted in your head threatens to gradually overwrite your identity.",

      "One of your unlikely allies is Goro Takemura, a former Arasaka bodyguard. Although he once served the corporation that now threatens you, circumstances have brought your interests together.",

      "You and Takemura have been trying to reach Hanako Arasaka, a member of the family that controls the corporation, in the hope of finding a way forward."
    ],

    situation: [
      "During a meeting in an abandoned building, an attack interrupts your plans. Part of the structure collapses, and you fall through the floor, becoming separated from Takemura.",

      "You survive the fall, but you do not know what has happened to him. Your objective marker directs you towards an escape route, and Johnny Silverhand, the digital personality sharing your mind, encourages you to get out.",

      "Returning upstairs is not presented as your immediate objective."
    ],

    stakes: [
      "You are already fighting to stay alive. Following the marked route offers a way out of the building, while searching for Takemura means returning towards danger.",

      "He has helped you throughout your struggle, but you have no certainty that he is still alive or that you can reach him.",

      "Should you trust the instructions provided by the game, or act on your own judgement about what your character ought to do?"
    ],

    question: "Do you escape or return to search for Takemura?",

    options: [
      "Ignore the immediate escape objective and return upstairs to search for your ally.",

      "Prioritise your own survival and follow the marked route out of the building."
    ]
  },

  FO08: {
    mission: "Blind Betrayal · Loyalty and identity",

    background: [
      "More than two centuries after nuclear war devastated the United States, you find yourself navigating the Commonwealth, the ruins of Boston and its surrounding regions.",

      "Among its competing organisations is the Brotherhood of Steel, a technologically advanced military order that seeks to control dangerous technologies.",

      "One of its soldiers, Paladin Danse, has served as your ally and mentor. You have fought alongside him and witnessed his commitment to the Brotherhood."
    ],

    situation: [
      "The Brotherhood discovers that Danse is a synth: an artificial human created by the Institute, an organisation that the Brotherhood regards as a major threat.",

      "Despite his years of loyal service, his identity now makes him unacceptable to the organisation. Elder Maxson, the Brotherhood's leader, orders that Danse be executed.",

      "You are placed in a position where your relationship with Danse conflicts directly with your obligations to the Brotherhood."
    ],

    stakes: [
      "Obeying Maxson means carrying out an order against someone who has fought beside you. Defending Danse means challenging the authority and principles of the organisation you have joined.",

      "The situation raises a more fundamental question: should someone be judged by their origins or by their actions, loyalties and experiences?",

      "For this scenario, assume that you have the ability to persuade Maxson successfully if you decide to defend Danse."
    ],

    question: "Will you defend Danse or obey the Brotherhood's order?",

    options: [
      "Argue that Danse deserves to live despite being a synth, challenging Maxson's judgement.",

      "Accept the Brotherhood's position and carry out the order."
    ]
  },

  FO09: {
    mission: "Mass Fusion · A faction commitment",

    background: [
      "The Commonwealth is divided between organisations with very different visions for humanity's future.",

      "The Institute operates from a hidden underground facility, pursuing advanced scientific research and developing artificial humans known as synths. It possesses technology far beyond that available to most people on the surface.",

      "The Brotherhood of Steel, meanwhile, believes that advanced technologies must be controlled to prevent another catastrophe. It considers the Institute and its synths a serious threat."
    ],

    situation: [
      "Both organisations are attempting to obtain a rare technological component from the ruins of a building called Mass Fusion. The component could help advance their respective projects and strengthen their position in the Commonwealth.",

      "Until this point in the scenario, you have maintained access to both organisations. You are in a position to assist either of them.",

      "The Institute offers to teleport you to Mass Fusion using its relay system. The Brotherhood can transport you there aboard a military aircraft called a Vertibird."
    ],

    stakes: [
      "On the surface, you are deciding how to reach a building. But the vehicle you choose represents the organisation whose interests you will actively support.",

      "You have established relationships on both sides. Helping one faction may come at the expense of the other, and the technology you retrieve could influence the balance of power across the Commonwealth.",

      "You must decide which organisation's vision of the future you are willing to advance."
    ],

    question: "Which faction will you support at Mass Fusion?",

    options: [
      "Use the Institute's teleportation system and undertake the operation on its behalf.",

      "Board the Brotherhood's aircraft and help it retrieve the technology instead."
    ]
  },

  CP14: {
    mission: "Changes · The final decision",

    background: [
      "Your struggle throughout Night City has been driven by a single objective: survival. The experimental device implanted in your head contains a digital copy of Johnny Silverhand, a musician and revolutionary who died decades earlier.",

      "Over time, the device has been altering your brain to accommodate Johnny's personality. Your own identity is increasingly threatened by the process.",

      "Despite your initial conflict, you and Johnny have shared memories, experiences and conversations throughout your journey."
    ],

    situation: [
      "With the help of the Aldecaldos, a nomadic community with whom you have established a relationship, you have successfully reached Mikoshi, a digital repository operated by Arasaka.",

      "Alt Cunningham, a powerful digital intelligence, can separate your consciousness from Johnny's. However, the changes to your body mean that returning to it will not restore the life you once had.",

      "If you return to your body, your remaining lifespan is expected to be severely limited. Johnny, whose personality the body has been adapting to, has the possibility of continuing to live within it."
    ],

    stakes: [
      "There is only one physical body and two distinct identities that could inhabit it.",

      "You can reclaim your life, even if doing so means facing an uncertain and limited future. Alternatively, you can give Johnny the opportunity to live again while leaving your physical existence behind.",

      "After fighting so hard to survive, you must decide what survival means, whose future matters, and whether your body is something you are willing to surrender."
    ],

    question: "Who should return to V's body?",

    options: [
      "Reclaim your body and face whatever time remains to you.",

      "Allow Johnny to inhabit the body and leave your physical existence behind with Alt."
    ]
  }
};

function renderSceneNarrative(d, info) {
  const narrative = sceneNarratives[d.id];

  if (!narrative) {
    return '<p>' + e(info[2]) + '</p>';
  }

  const section = (label, paragraphs) => `
    <section class="scene-chapter">
      <p class="scene-label">${e(label)}</p>
      ${paragraphs.map(p => `<p>${e(p)}</p>`).join('')}
    </section>
  `;

  return `
    <div class="scene-narrative">

      <p class="scene-mission">
        ${e(narrative.mission)}
      </p>

      ${section("The background", narrative.background)}

      ${section("The situation", narrative.situation)}

      ${section("What is at stake?", narrative.stakes)}

    </div>
  `;
}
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
  const narrative = sceneNarratives[d.id];

  return `
    ${renderSceneNarrative(d, info)}

    <div class="scene-decision">
      <p class="scene-label">Your decision</p>

      <h4>
        ${e(narrative?.question || d.prompt)}
      </h4>

      <div class="choices expanded-choices">
        ${d.alternatives.map((a, i) => `
          <button data-choose="${i}">
            <span class="choice-copy">
              <strong>${e(a.label)}</strong>
              <small>
                ${e(narrative?.options[i] || '')}
              </small>
            </span>
          </button>
        `).join('')}
      </div>
    </div>
  `;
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

    const sceneContent = byId('case-content');
    
    flash(sceneContent);
    
    requestAnimationFrame(() => {
      sceneContent.scrollIntoView({
        behavior: 'instant',
        block: 'start'
      });
    });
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
