import { escape as e, HORIZONS } from './common.js';
function split(text, limit) {
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    if (line && line.length + word.length + 1 > limit) {
      lines.push(line);
      line = '';
    }
    line += (line ? ' ' : '') + word;
  }
  if (line) lines.push(line);
  return lines;
}
function lines(x, y, words) {
  const rows = split(words, 23);
  return (
    '<text x="' +
    x +
    '" y="' +
    (y - (rows.length - 1) * 6) +
    '">' +
    rows.map((r, i) => '<tspan x="' + x + '" dy="' + (i ? 13 : 0) + '">' + e(r) + '</tspan>').join('') +
    '</text>'
  );
}
export function probeMap(d, obs, selected) {
  if (!obs) return '';
  const keys = obs.values.map((v) => (v == null ? null : JSON.stringify([...new Set(v)].sort())));
  const classes = [...new Set(keys.filter((v) => v !== null))];
  if (keys.includes(null)) classes.push(null);
  const lane = 74,
    top = 39,
    height = top + lane * Math.max(keys.length, classes.length) + 8;
  const position = (i, count) => top + ((height - top - 8) * (i + 0.5)) / count;
  const left = keys.map((v, i) => position(i, keys.length)),
    right = classes.map((v, i) => position(i, classes.length));
  const paths = keys
    .map((v, i) => {
      const y = right[classes.indexOf(v)];
      return (
        '<path d="M170 ' +
        left[i] +
        ' C240 ' +
        left[i] +
        ' 255 ' +
        y +
        ' 321 ' +
        y +
        '" fill="none" stroke="' +
        (selected === i ? '#eedc7a' : '#719085') +
        '" stroke-width="' +
        (selected === i ? 3 : 2) +
        '"' +
        (v === null ? ' stroke-dasharray="4 4"' : '') +
        '/>'
      );
    })
    .join('');
  const nodes = left
    .map(
      (y, i) =>
        lines(8, y + 4, d.alternatives[i].label) +
        '<circle cx="168" cy="' +
        y +
        '" r="4" fill="' +
        (selected === i ? '#f1dd74' : '#a3b6a6') +
        '"/>'
    )
    .join('');
  const outcomes = right
    .map((y, i) => {
      const a = classes[i] === null ? null : JSON.parse(classes[i]);
      const full = a === null ? 'Unknown' : a.length ? a.join(' · ') : 'None in the named set';
      const label = full.length > 66 ? full.slice(0, 63) + '…' : full;
      return (
        '<g><title>' +
        e(full) +
        '</title><rect x="317" y="' +
        (y - 4) +
        '" width="8" height="8" fill="#b9d8bd"/>' +
        lines(333, y + 4, label) +
        '</g>'
      );
    })
    .join('');
  return (
    '<figure class="mini-net"><svg viewBox="0 0 530 ' +
    height +
    '" role="img" aria-label="' +
    e(obs.label) +
    '. ' +
    keys.length +
    ' options lead to ' +
    classes.filter((x) => x !== null).length +
    ' documented outcome sets."><text x="8" y="18" class="smalltxt">AVAILABLE OPTIONS</text><text x="316" y="18" class="smalltxt">' +
    e(HORIZONS[obs.horizon].toUpperCase()) +
    '</text>' +
    paths +
    nodes +
    outcomes +
    '</svg><figcaption class="graph-legend">' +
    e(obs.label) +
    '. Lines represent alternatives. Width does not encode play frequency.</figcaption></figure>'
  );
}
