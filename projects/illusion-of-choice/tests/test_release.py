"""Integrity checks for the deliverable's offline and linked presentation."""
import hashlib
import json
import re
import shutil
import subprocess
import unittest
import zipfile
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
ROUTES = {'essay', 'play', 'agency', 'beyond', 'analysis', 'atlas', 'decision', 'quests',
          'research', 'method', 'methods', 'literature', 'sources', 'source', 'downloads'}


class Document(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.links = []
        self.ids = set()
        self.feed(path.read_text(encoding='utf-8'))

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if 'id' in values:
            self.ids.add(values['id'])
        for key in ('href', 'src'):
            if values.get(key):
                self.links.append(values[key])


class ReleaseTests(unittest.TestCase):
    def test_internal_links_assets_and_fragments(self):
        pages = {p.resolve(): Document(p) for p in (ROOT / 'read').glob('*.html')}
        pages[ROOT / 'index.html'] = Document(ROOT / 'index.html')
        for page, doc in pages.items():
            for href in doc.links:
                with self.subTest(page=page.name, link=href):
                    parsed = urlsplit(href)
                    if parsed.scheme or parsed.netloc:
                        continue
                    target = (page.parent / unquote(parsed.path)).resolve() if parsed.path else page
                    self.assertTrue(target.is_file(), target)
                    fragment = unquote(parsed.fragment)
                    if fragment and target in pages:
                        if target.name == 'index.html' and fragment.split('/')[0] in ROUTES:
                            continue
                        self.assertIn(fragment, pages[target].ids)
        styles = (ROOT / 'style.css').read_text(encoding='utf-8')
        for asset in re.findall(r'url\(["\']?(assets/[^)"\']+)', styles):
            self.assertTrue((ROOT / asset).is_file(), asset)

    def test_offline_snapshot_matches_source_json(self):
        bundle = (ROOT / 'js/offline.js').read_text(encoding='utf-8')
        raw = bundle.split('window.NARRATIVE_OFFLINE_DATA=', 1)[1].split(';\n', 1)[0]
        snapshot = json.loads(raw)
        files = [*sorted((ROOT / 'data').glob('*.json')), ROOT / 'outputs/graph-analysis.json']
        self.assertEqual(set(snapshot), {p.relative_to(ROOT).as_posix() for p in files})
        for path in files:
            self.assertEqual(snapshot[path.relative_to(ROOT).as_posix()], json.loads(path.read_text(encoding='utf-8')))

    def test_notebooks_contain_executed_outputs(self):
        notebooks = list((ROOT / 'notebooks').glob('*.ipynb'))
        self.assertEqual(len(notebooks), 2)
        for path in notebooks:
            codes = [c for c in json.loads(path.read_text(encoding='utf-8'))['cells'] if c['cell_type'] == 'code']
            self.assertTrue(codes)
            self.assertEqual([c['execution_count'] for c in codes], list(range(1, len(codes) + 1)))
            outputs = [o for c in codes for o in c['outputs']]
            self.assertTrue(outputs)
            self.assertFalse(any(o['output_type'] == 'error' for o in outputs))

    def test_assets_and_research_kit(self):
        manifest = json.loads((ROOT / 'assets/manifest.json').read_text())
        for image in manifest['images']:
            body = (ROOT / 'assets' / image['path']).read_bytes()
            self.assertEqual(hashlib.sha256(body).hexdigest(), image['sha256'])
            self.assertTrue(image['alt'])
        for stem in ('barlow-condensed-bold', 'dm-sans'):
            self.assertTrue((ROOT / 'assets/fonts' / (stem + '-OFL.txt')).is_file())
        with zipfile.ZipFile(ROOT / 'downloads/research-kit.zip') as archive:
            self.assertIsNone(archive.testzip())
            for key in ('data/fo-decisions.json', 'data/cp-decisions.json', 'js/metric.js', 'analysis/run.py',
                        'outputs/sensitivity.json', 'notebooks/02_sensitivity_and_atlas.ipynb', 'research/analysis.md'):
                self.assertEqual(archive.read(key), (ROOT / key).read_bytes())

    @unittest.skipUnless(shutil.which('node'), 'Node required for browser graph parity')
    def test_browser_and_python_reachability(self):
        script = """
import {readFileSync as read} from 'node:fs';
const source=read('js/graph.js').toString('base64');
const {reach,endingRoutes}=await import('data:text/javascript;base64,'+source);
const saved=JSON.parse(read('outputs/graph-analysis.json'));
for(const g of ['cp','fo']){
 const graph=JSON.parse(read('data/'+g+'-atlas.json')), result=reach(graph), expected=saved[g];
 if(result.states.size!==expected.reachableConfigurations || result.transitions.length!==expected.reachableTransitions)process.exit(1);
 if(result.terminals.size!==expected.reachableTerminalCount)process.exit(2);
 for(const id of result.terminals){
  const paths=endingRoutes(result,id);
  if(!paths.nodes.has(graph.start)||!paths.nodes.has(id)||!paths.edges.size)process.exit(3);
 }
}
"""
        subprocess.run(['node', '--input-type=module', '-e', script], cwd=ROOT, check=True)


if __name__ == '__main__':
    unittest.main()
