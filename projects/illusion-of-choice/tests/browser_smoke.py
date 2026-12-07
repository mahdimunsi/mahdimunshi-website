"""Exercise the unpacked web application at its nested Pages URL and from disk."""
import argparse
import functools
import http.server
import json
import re
import threading
from contextlib import contextmanager
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


@contextmanager
def serve():
    handler = functools.partial(QuietHandler, directory=str(ROOT.parents[1]))
    with http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield f'http://127.0.0.1:{server.server_port}/{ROOT.relative_to(ROOT.parents[1]).as_posix()}/'
        finally:
            server.shutdown()
            thread.join()


def open_hash(page, url, key):
    page.goto(url + '#' + key)
    page.wait_for_function('document.querySelector("[data-case]") || document.querySelector("#atlas-game") || document.querySelector("#scheme") || document.querySelector("#lit-query")')


def axe_check(page, axe, section):
    if not axe:
        return
    page.add_script_tag(path=str(axe))
    problems = page.evaluate("""async () => (await axe.run(document, {runOnly:
      {type:'tag', values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations
      .map(v => ({id:v.id, nodes:v.nodes.map(n => [n.target, n.failureSummary])}))""")
    if problems:
        raise AssertionError(f'Accessibility scan, {section}: {json.dumps(problems, ensure_ascii=False)}')


def no_overflow(page):
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), 'Page spills horizontally'


def shot(page, dest, name):
    if dest:
        dest.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(dest / (name + '.png')), animations='disabled')


def verify_desktop(page, url, prefix, axe, screenshots):
    page.goto(url)
    expect(page.locator('[data-case="CP01"]')).to_be_visible()
    page.evaluate('document.fonts.ready')
    page.locator('[data-locale="fo"]').click()
    expect(page.locator('.cover-art')).to_have_class(re.compile('commonwealth'))
    page.locator('[data-locale="cp"]').click()
    shot(page, screenshots, prefix + '-cover')
    axe_check(page, axe, 'essay')
    # Keyboard entry and prediction. The poll remains private in memory.
    page.locator('a[href="#play"].primary').focus()
    page.keyboard.press('Enter')
    expect(page).to_have_url(re.compile('#play$'))
    page.locator('[data-choose="0"]').focus()
    page.keyboard.press('Enter')
    page.locator('input[value="same"]').check()
    page.locator('[data-reveal]').click()
    expect(page.locator('.case-content')).to_contain_text('The Rescue')
    expect(page.locator('.case-content')).to_contain_text('I expect the same outcome')
    graph = page.locator('.case-content .mini-net svg')
    expect(graph).to_be_visible()
    page.locator('[data-counter]').select_option('2')
    expect(page.locator('.case-content .counter-grid')).to_contain_text('Corpo')
    page.locator('[data-case="CP10"]').click()
    expect(page.locator('.case-content [data-unlock]')).to_be_visible()
    page.locator('.case-content [data-unlock]').click()
    page.keyboard.press('Escape')
    expect(page.locator('#spoiler-dialog')).not_to_be_visible()
    expect(page.locator('#spoiler-toggle')).to_have_attribute('aria-pressed', 'false')
    page.locator('.case-content [data-unlock]').click()
    page.get_by_role('button', name='Reveal spoilers', exact=True).click()
    for case in ['CP04', 'CP10', 'FO08', 'FO09', 'CP14', 'FO01']:
        page.locator(f'[data-case="{case}"]').click()
        page.locator('[data-choose="0"]').click()
        page.locator('[data-reveal]').click()
        expect(page.locator('.case-content .mini-net svg')).to_be_visible()
    expect(page.locator('.journal summary')).to_contain_text('(7)')
    page.locator('.journal summary').click()
    page.locator('[data-clear]').click()
    expect(page.locator('.journal summary')).to_contain_text('(0)')
    # Analysis and empty states.
    page.locator('[data-nav="analysis"]').click()
    expect(page.locator('.result-card.cp .score')).to_contain_text('10.3%')
    expect(page.locator('.result-card.fo .score')).to_contain_text('94.2%')
    page.locator('#scheme').select_option('endings')
    expect(page.locator('.result-card.cp .score')).to_contain_text('7.5%')
    page.locator('#timing').select_option('lasting')
    sensitivity = json.loads((ROOT / 'outputs/sensitivity.json').read_text(encoding='utf-8'))
    preset = next(r for r in sensitivity['presets'] if r['scheme'] == 'endings' and r['timing'] == 'lasting')
    expect(page.locator('.result-card.cp .score')).to_contain_text(f"{100*preset['games']['cp']['lower']:.1f}%")
    page.locator('#timing').select_option('balanced')
    page.locator('#heat-game').select_option('fo')
    page.locator('[data-cell="relationship/now"]').click()
    expect(page.locator('#heat-note')).to_contain_text('Relationships')
    page.locator('#threshold').focus()
    page.keyboard.press('End')
    expect(page.locator('#threshold-value')).to_have_text('100%')
    page.locator('#phase').select_option('early')
    page.locator('#visibility').select_option('hidden')
    expect(page.locator('.result-card')).to_have_count(2)
    page.locator('#phase').select_option('all')
    page.locator('#visibility').select_option('all')
    for slider in page.locator('[data-w]').all():
        slider.fill('0')
    expect(page.locator('#lab-results')).to_contain_text('positive weight')
    page.locator('#scheme').select_option('equal')
    expect(page.locator('.result-card.cp .score')).to_contain_text('10.3%')
    no_overflow(page)
    shot(page, screenshots, prefix + '-analysis')
    axe_check(page, axe, 'analysis')
    # Atlas manipulation, keyboard node inspection, conditional endings and history.
    page.locator('[data-nav="atlas"]').click()
    expect(page.locator('.graph-node')).to_have_count(30)
    node = page.locator('.graph-node').nth(1)
    node.focus()
    page.keyboard.press('Enter')
    expect(page.locator('#route-detail h3')).to_contain_text('Nomad')
    page.locator('[data-zoom="in"]').click()
    expect(page.locator('#zoom-label')).to_contain_text('130%')
    page.locator('[data-zoom="fit"]').click()
    page.locator('#node-search').fill('rooftop')
    page.locator('#node-search').fill('')
    page.locator('#gates').uncheck()
    expect(page.locator('.graph-edge.gated')).to_have_count(0)
    page.locator('#gates').check()
    assert page.locator('.graph-edge.gated').count() > 0
    page.locator('#end-filter').select_option(index=1)
    assert page.locator('.graph-edge.faded').count() > 0
    page.locator('#end-filter').select_option('')
    page.locator('[data-step]:enabled').first.click()
    expect(page.locator('[data-undo]')).to_be_enabled()
    page.locator('[data-undo]').click()
    expect(page.locator('[data-undo]')).to_be_disabled()
    page.locator('#atlas-game').select_option('fo')
    expect(page.locator('.graph-node')).to_have_count(31)
    for _ in range(32):
        choices = page.locator('[data-step]:enabled')
        if not choices.count():
            break
        choices.first.click()
    expect(page.locator('#simulate')).to_contain_text('has reached the edge')
    page.locator('[data-restart]').click()
    page.locator('[data-atlas-mode="quests"]').click()
    expect(page.locator('#atlas-body details')).not_to_have_count(0)
    page.locator('[data-atlas-mode="cases"]').click()
    page.locator('#case-search').fill('fusion')
    page.locator('[data-record="FO09"]').click()
    expect(page.locator('#catalog-detail h3')).to_contain_text('Mass Fusion')
    page.locator('#local-probe').select_option(index=1)
    page.locator('#alt-a').select_option('1')
    page.locator('#catalog-detail details summary').click()
    assert page.locator('#catalog-detail table tbody tr').count() == 6
    expect(page.locator('#catalog-detail .source-id').first).to_be_visible()
    page.locator('#catalog-detail .source-id').first.click()
    expect(page.locator('#source-query')).to_have_value(re.compile('FO-S'))
    expect(page.locator('#src-rows .record')).to_have_count(1)
    # Research source search and generated document links.
    page.locator('a[href="#literature"]').last.click()
    page.locator('#lit-query').fill('Cardona-Rivera')
    expect(page.locator('#lit-rows')).to_contain_text('Foreseeing')
    page.locator('#lit-query').fill('zzzz-unmatched')
    expect(page.locator('#lit-rows')).to_contain_text('0 references')
    page.locator('[data-nav="research"]').click()
    expect(page.locator('a[href="downloads/research-kit.zip"]')).to_have_count(1)
    axe_check(page, axe, 'research')
    page.locator('#spoiler-toggle').click()
    expect(page.locator('a[href="downloads/research-kit.zip"]')).to_have_count(0)
    open_hash(page, url, 'decision/CP10')
    expect(page.locator('#catalog-detail')).to_contain_text('Protected decision')
    open_hash(page, url, 'atlas/cp')
    expect(page.locator('#route-detail')).not_to_contain_text('Takemura')
    axe_check(page, axe, 'atlas')
    shot(page, screenshots, prefix + '-atlas')
    no_overflow(page)


def verify_mobile(page, url, prefix, axe, screenshots):
    page.goto(url)
    expect(page.locator('[data-case="CP01"]')).to_be_visible()
    no_overflow(page)
    shot(page, screenshots, prefix + '-mobile')
    page.locator('a[href="#play"].primary').tap()
    page.locator('[data-case="FO01"]').tap()
    page.locator('[data-choose="0"]').tap()
    page.locator('[data-reveal]').tap()
    expect(page.locator('.case-content .mini-net')).to_be_visible()
    for section in ['analysis', 'atlas', 'research']:
        page.locator(f'[data-nav="{section}"]').tap()
        no_overflow(page)
    page.locator('[data-nav="atlas"]').tap()
    page.locator('[data-zoom="in"]').tap()
    page.locator('[data-step]:enabled').first.tap()
    expect(page.locator('[data-undo]')).to_be_enabled()
    no_overflow(page)
    axe_check(page, axe, 'mobile atlas')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--engines', default='chromium,firefox,webkit')
    parser.add_argument('--chromium-path', help='Use an existing Chromium executable')
    parser.add_argument('--axe', type=Path, help='Optional path to axe-core axe.min.js')
    parser.add_argument('--screenshots', type=Path)
    parser.add_argument('--file-only', action='store_true')
    parser.add_argument('--http-only', action='store_true')
    args = parser.parse_args()
    with sync_playwright() as pw, serve() as nested:
        modes = [] if args.file_only else [('http', nested)]
        if not args.http_only:
            modes.append(('file', (ROOT / 'index.html').as_uri()))
        for engine in args.engines.split(','):
            opts = {}
            if engine == 'chromium' and args.chromium_path:
                opts = {'executable_path': args.chromium_path, 'args': ['--no-sandbox', '--disable-gpu']}
            browser = getattr(pw, engine).launch(**opts)
            try:
                for mode, url in modes:
                    for device, runner in [('desktop', verify_desktop), ('mobile', verify_mobile)]:
                        mobile = device == 'mobile'
                        height, width = (844, 390) if mobile else (940, 1420)
                        ctx = browser.new_context(viewport={'width': width, 'height': height}, has_touch=mobile,
                                                  reduced_motion='reduce')
                        page = ctx.new_page()
                        errors = []
                        page.on('pageerror', lambda error: errors.append(str(error)))
                        page.on('response', lambda r: errors.append(f'{r.status}: {r.url}') if r.status >= 400 else None)
                        page.on('request', lambda req: errors.append('Unexpected external request: '+req.url)
                                if urlsplit(req.url).scheme in ('http','https') and urlsplit(req.url).hostname != '127.0.0.1' else None)
                        page.set_default_timeout(7000)
                        try:
                            runner(page, url, f'{engine}-{mode}', args.axe, args.screenshots)
                            assert not errors, errors
                            print(f'PASS {engine} {browser.version} {mode} {device}', flush=True)
                        finally:
                            ctx.close()
            finally:
                browser.close()


if __name__ == '__main__':
    main()
