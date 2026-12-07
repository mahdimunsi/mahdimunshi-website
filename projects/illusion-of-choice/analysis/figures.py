"""Export two standalone, labeled comparisons from the calculated tables."""

import sys
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.lines import Line2D
from matplotlib.ticker import PercentFormatter

if __package__ in (None, ""):
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from analysis.metrics import DIMENSIONS
from analysis.validation import GAMES, ROOT, read_json


COLORS = {"cp": "#995126", "fo": "#166f69"}
INK = "#26332f"
PAPER = "#fbfaf4"
DIMENSION_NAMES = ("Story route", "Ending", "World state", "Character fate", "Future options",
                   "Relationships", "Identity / expression")
SCHEME_NAMES = {"equal": "Equal dimensions", "prior": "Earlier proposal", "endings": "Endings",
                "expression": "Expression"}


def layout(labels, title, subtitle, note):
    with plt.rc_context({"svg.fonttype": "none"}):
        fig, ax = plt.subplots(figsize=(9.0, 3.2 + .47 * len(labels)), facecolor=PAPER)
    ax.set_facecolor(PAPER)
    fig.subplots_adjust(left=.245, right=.95, top=.75, bottom=.22)
    fig.text(.055, .92, title, fontsize=18, color=INK, fontweight="bold")
    fig.text(.055, .855, subtitle, fontsize=10.4, color=INK)
    fig.text(.055, .045, note, fontsize=8.5, color="#45544e")
    ax.set_yticks(range(len(labels)), labels, fontsize=10)
    ax.tick_params(axis="both", length=0, pad=5, colors=INK)
    ax.set_xlim(-.015, 1.015)
    ax.set_xticks([0, .25, .50, .75, 1])
    ax.xaxis.set_major_formatter(PercentFormatter(1, decimals=0))
    ax.set_ylim(len(labels) - .55, -.55)
    ax.grid(axis="x", color="#d7d9d0", linewidth=.8)
    for spine in ax.spines.values():
        spine.set_visible(False)
    legend = [Line2D([], [], color=COLORS[g], marker="o" if g == "cp" else "s", label=GAMES[g],
                     lw=2.2, markersize=5) for g in GAMES]
    fig.legend(handles=legend, loc="upper left", bbox_to_anchor=(.05, .825), ncol=2,
               frameon=False, handlelength=2.2, fontsize=9)
    return fig, ax


def draw_interval(ax, y, score, game):
    lo, hi = score["lower"], score["upper"]
    color, marker = COLORS[game], ("o" if game == "cp" else "s")
    ax.plot([lo, hi], [y, y], color=color, alpha=.72, lw=2.8, zorder=2)
    ax.plot(lo, y, marker=marker, markersize=6, markeredgecolor=color, markerfacecolor=color, zorder=3)
    ax.plot(hi, y, marker=marker, markersize=6, markeredgecolor=color, markerfacecolor=PAPER, zorder=3)


def dimension_figure(summary):
    counts = "  ·  ".join(f"{GAMES[g]} n = {summary[g]['decisions']}" for g in GAMES)
    fig, ax = layout(DIMENSION_NAMES, "Where the two decision samples can diverge",
                     "Each line runs from the documented minimum (filled) to the possible maximum (open).",
                     f"{counts}\nEqual weights across three horizons and across sampled decisions. Width comes from missing observations.")
    for row, dimension in enumerate(DIMENSIONS):
        for g, offset in (("cp", -.125), ("fo", .125)):
            draw_interval(ax, row + offset, summary[g]["byDimension"][dimension], g)
    ax.set_xlabel("Mean pairwise outcome distance", fontsize=9, color=INK)
    return fig


def sensitivity_figure(analysis):
    rows = [r for r in analysis["presets"] if r["timing"] == "balanced"]
    names = [SCHEME_NAMES[r["scheme"]] for r in rows]
    fig, ax = layout(names, "How much does the weighting choice change?",
                     "Documented minimum (filled) and possible maximum (open) under four dimension profiles.",
                     "Balanced time weights across all four profiles. Each coded decision receives equal weight.\n"
                     "Intervals express uncertainty about unobserved outcome cells. They are not sampling confidence intervals.")
    for ir, row in enumerate(rows):
        for g, offset in (("cp", -.125), ("fo", .125)):
            draw_interval(ax, ir + offset, row["games"][g], g)
    ax.set_xlabel("Sample mean structural consequentiality", fontsize=9, color=INK)
    return fig


def main():
    out = ROOT / "outputs"
    pairs = [("dimension-profile", dimension_figure(read_json(out / "summary.json"))),
             ("sensitivity-profile", sensitivity_figure(read_json(out / "sensitivity.json")))]
    with plt.rc_context({"svg.fonttype": "none", "svg.hashsalt": "choice-study-v1"}):
        for slug, fig in pairs:
            path = out / (slug + ".svg")
            fig.savefig(path, facecolor=fig.get_facecolor(), metadata={"Date": None, "Title": slug.replace("-", " ")})
            plt.close(fig)
            print(f"Wrote {path.name}")


if __name__ == "__main__":
    main()
