THE ILLUSION OF CHOICE — RESEARCH MATERIALS
Mahdi Munshi · University of Helsinki · December 2026

This download contains worked examples and major story spoilers for both games.

From the extracted folder use Python 3.10+:
  python analysis/run.py
  python analysis/report.py
  python -m unittest discover -s tests -p "test_*.py" -v

For Jupyter and the stand-alone vector figures:
  python -m pip install -r analysis/requirements-notebooks.txt
  python analysis/figures.py
  python analysis/execute_notebooks.py

Start with research/methodology.md, research/codebook.md and research/analysis.md.
The data files are the canonical inputs. Outputs are included for comparison.
The Node.js frontend parity check uses the bundled js/metric.js when Node supports ES modules.
This research-only download omits the interactive website.
