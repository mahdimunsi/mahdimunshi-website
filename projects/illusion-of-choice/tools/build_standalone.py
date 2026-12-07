"""Export the current Illusion of Choice website as one offline HTML file.
Requires Python 3.10+ and either esbuild or Node.js/npm (npx).
Usage from the project directory: py tools/build_standalone.py
"""
import argparse
import base64
import json
import mimetypes
import re
import shutil
import subprocess
import tempfile
from pathlib import Path


def data_uri(path):
    mime = {'.ttf': 'font/ttf', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png'}.get(path.suffix.lower()) or mimetypes.guess_type(path.name)[0]
    if not mime:
        raise ValueError(f'Unknown media type: {path}')
    return 'data:' + mime + ';base64,' + base64.b64encode(path.read_bytes()).decode('ascii')


def replace_once(text, pattern, replacement):
    result, count = re.subn(pattern, lambda _: replacement, text, flags=re.I | re.S)
    if count != 1:
        raise ValueError(f'Expected exactly one match, found {count}: {pattern}')
    return result


def assemble(root, bundle):
    html = (root / 'index.html').read_text(encoding='utf-8')
    css = (root / 'style.css').read_text(encoding='utf-8')
    cache = {}
    def embed_url(match):
        url = match.group(1).strip().strip('"\'')
        if url.startswith(('data:', 'https:', 'http:', '#', '//')):
            if url.startswith(('https:', 'http:', '//')):
                raise ValueError(f'External CSS resource prevents offline use: {url}')
            return match.group(0)
        if url not in cache:
            cache[url] = data_uri(root / url)
        return 'url("' + cache[url] + '")'
    css = re.sub(r'url\(([^)]+)\)', embed_url, css)
    html = replace_once(html, r'<link\b(?=[^>]*\brel="stylesheet")(?=[^>]*\bhref="style\.css")[^>]*>', '<style>\n' + css + '\n</style>')
    html = re.sub(r'<link\b(?=[^>]*\brel="preload")[^>]*>', '', html, flags=re.I | re.S)
    html = replace_once(html, r'(<link\b[^>]*\brel="icon"[^>]*>)', '<link rel="icon" type="image/svg+xml" href="' + data_uri(root / 'assets/branch.svg') + '">')
    paths = sorted((root / 'data').glob('*.json')) + [root / 'outputs/graph-analysis.json']
    payload = {p.relative_to(root).as_posix(): json.loads(p.read_text(encoding='utf-8-sig')) for p in paths}
    # Escape less-than characters in JSON to prevent accidental HTML script terminators.
    data = json.dumps(payload, ensure_ascii=True, separators=(',', ':')).replace('<', '\\u003c')
    # esbuild escapes script end tags by default; retain an extra safeguard.
    bundle = re.sub(r'</script', lambda _: r'<\/script', bundle, flags=re.I)
    inline = '<script>\nwindow.NARRATIVE_OFFLINE_DATA=' + data + ';\n' + bundle + '\n</script>'
    return replace_once(html, r'<script\b[^>]*\bsrc="js/start\.js"[^>]*>\s*</script>', inline)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=Path(__file__).resolve().parent.parent, help='Project directory containing index.html')
    parser.add_argument('--output', type=Path, help='Output HTML path (default: beside project directory)')
    args = parser.parse_args()
    root = args.root.resolve()
    output = (args.output or root.parent / 'The-Illusion-of-Choice.html').resolve()
    if output == root / 'index.html':
        parser.error('Choose an output path other than the original index.html.')
    if not (root / 'js/app.js').is_file():
        parser.error('Project not found. Put this script in tools/ or pass --root.')
    esbuild = shutil.which('esbuild')
    npx = shutil.which('npx.cmd') or shutil.which('npx')
    if esbuild:
        cmd = [esbuild]
    elif npx:
        cmd = [npx, '--yes', '--package=esbuild@0.25.12', 'esbuild']
    else:
        parser.error('Install Node.js LTS first, or install esbuild and put it on PATH.')
    with tempfile.TemporaryDirectory() as tmp:
        target = Path(tmp) / 'bundle.js'
        subprocess.run(cmd + [str(root / 'js/app.js'), '--bundle', '--format=iife', '--target=es2020', '--charset=utf8', '--log-level=warning', '--outfile=' + str(target)], cwd=root, check=True)
        bundle = target.read_text(encoding='utf-8')
    # The source application reads embedded data only in file: mode. Make the
    # standalone edition work from either file: or an LMS HTTP preview.
    bundle, count = re.subn(r'location\.protocol\s*===\s*["\']file:["\']\s*&&\s*window\.NARRATIVE_OFFLINE_DATA', 'window.NARRATIVE_OFFLINE_DATA', bundle)
    if not count:
        raise ValueError('Could not locate offline data guard in compiled application; check js/common.js.')
    result = assemble(root, bundle)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(result, encoding='utf-8')
    print(f'Created: {output}\nSize: {output.stat().st_size / 1024 / 1024:.2f} MiB')


if __name__ == '__main__':
    main()
