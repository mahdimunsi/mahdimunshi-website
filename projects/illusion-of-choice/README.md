# The Illusion of Choice

An interactive game-studies essay by Mahdi Munshi comparing selected decisions in *Cyberpunk 2077* and *Fallout 4*. The opening is designed for people who have never played either game.

## Open it

Extract the entire ZIP. Open **projects/illusion-of-choice/index.html** in a modern browser. The extracted site includes an offline edition, both illustrations, both fonts, and its own data. Keep the directory together. External source links require an internet connection.

For local HTTP preview, open a terminal in the extracted directory **containing** `projects/` and run the following command. On Windows, `py -m http.server 8000` is an alternative.

```sh
python -m http.server 8000
```

Open [the local project](http://localhost:8000/projects/illusion-of-choice/). Stop the server with Ctrl+C.

## Install in the existing repository

1. Extract the archive outside the website repository. The archive begins with `projects/illusion-of-choice/`.
2. In your own checkout of `mahdimunsi/mahdimunshi-website`, replace the existing `projects/illusion-of-choice/` directory with the extracted directory of that name. Check that `index.html` sits directly inside it. If using GitHub’s upload UI, upload the contents of that directory into the existing project directory. The old prototype's separate `script.js` is no longer referenced.
3. Preview the nested path and review your changes. When ready, commit through your normal workflow to the branch that currently publishes the site. The existing homepage, domain and Pages settings can stay as configured.
4. After your chosen host completes deployment, visit [the project URL](https://mahdimunshi.com/projects/illusion-of-choice/). Test a case, a weight slider, an atlas step and a research download. All site and data URLs are relative to the project folder. Deployment needs no build, secret, API key or backend.

### Hosting this directory

The repository includes a Cloudflare Wrangler configuration with its static assets directory set to `./`. Placing the project at the path above fits that configuration. For the existing domain, use the repository’s established deployment workflow when you are ready to publish. [Repository configuration](https://github.com/mahdimunsi/mahdimunshi-website/blob/main/wrangler.jsonc)

For a GitHub Pages deployment from a branch, open **Settings → Pages**, choose **Deploy from a branch**, select the branch containing the website and choose **/(root)**. Save, wait for the Pages deployment, then append `projects/illusion-of-choice/` to the published repository-site URL. The project keeps working when the repository name appears in the base path. Readers and research downloads include their own assets. [GitHub Pages publishing instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## A five-minute presentation route

- Open **Essay → Make your first choice**. Compare two origins. Pause before revealing whether the next contract changes. Switch the counterfactual and inspect the outcome graph.
- With the audience’s permission, enable spoilers. Play **Taking a side** in Fallout. Ask separately about a destination and access to a faction. The story record names the continuation assumed for later events.
- Open **Analysis**. Compare documented differences with unobserved weight. Switch from **Equal weights** to **Ending emphasis**; inspect a dimension–time cell and its evidence coverage.
- Open **Atlas**. Take a branch, inspect which endpoints remain reachable, then undo and explore the alternative. Use **Decision explorer** for observation-level sources. The **Research** section contains the method, full findings and downloads.

## Package guide

| Path | Contents |
| --- | --- |
| `index.html`, `style.css`, `js/` | Static essay, case player, comparative lab, directed atlas, two local data-loading modes |
| `data/` | Coded decisions, observations, alternatives, quest inventories, source registers, state graphs and academic bibliography |
| `assets/` | Original editorial illustrations, vector site mark, two locally bundled typefaces, licenses and media manifest |
| `analysis/` | Standard-library scoring, input validation, uncertainty, graph reachability, figure/report generation and notebook execution |
| `notebooks/` | Two executable notebooks with saved tables and figures |
| `outputs/` | Per-cell/decision tables, aggregates, sensitivity results, route analysis and printable vector charts |
| `research/`, `read/` | Editable Markdown research documents and offline HTML editions with native MathML |
| `tests/` | Numerical regression, data integrity, frontend parity and browser interaction checks |
| `tools/` | Local packaging and reader generation |
| `downloads/research-kit.zip` | Portable subset for readers who want the data and analytical work without the website |

## Reproduce the analysis

From the extracted `projects/illusion-of-choice/` directory, use Python 3.10 or later. Numeric calculations, tables and the findings report require only the standard library. Regenerating the SVG figures also requires Matplotlib. The parity check uses Node.js when available.

```sh
python analysis/run.py
python analysis/report.py
python -m unittest discover -s tests -p "test_*.py" -v
```

Install the notebook extras into your chosen Python environment, then rerun the notebooks.

```sh
python -m pip install -r analysis/requirements-notebooks.txt
python analysis/figures.py
python analysis/execute_notebooks.py
```

The same runner accepts `--in-process` for environments where local kernel sockets are unavailable. To rerun browser interactions, install Python Playwright, install its browsers, and run `python tests/browser_smoke.py`. Its command-line help lists engine selection, file-mode and optional accessibility checks.

## Update the site after editing data

HTTP mode reads the canonical JSON and source modules. Re-run the analytical commands after editing data. To update the offline script, research readers, and research ZIP, install Pandoc 3.x and esbuild 0.25.12 on your path, then run `python tools/build_release.py`. An explicit esbuild executable can be passed with `--esbuild`. The shipped derivative files are ready to use.

## Scope of this edition

The pilot codes 37 decisions, 81 alternatives, 127 observation cells and 114 quest or subquest inventory entries. Its 91 game-source records document its evidence. Each of the 22 academic review references links to a DOI, publisher or archive. Research on the metric also draws on two methodological references in the mathematical documentation and a forecast-scoring reference in the proposed player study.

All gameplay descriptions are paraphrased. The two landscapes are original illustrations. The atlas models selected, conditional routes. The project includes no player-response dataset or direct game-build replication. See the [limitations](research/limitations.md), [release tests](research/quality.md), [project log](research/project-log.md), and [media manifest](assets/manifest.json).

Predictions, path history and custom weights live in memory and disappear on reload. The spoiler preference is remembered within the tab when the browser supports session storage.
