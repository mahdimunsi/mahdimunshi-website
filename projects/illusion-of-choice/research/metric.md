# Measuring what a narrative decision changes

The unit of analysis is a **decision in a specified state of the story**. The quantity of interest is the average difference between the outcomes of its feasible, coded alternatives across named dimensions and time horizons. It ranges from 0 to 1. Its value depends on how the analyst describes outcomes, which alternatives enter the comparison and what the reader weights. The project calls it structural consequentiality.

## What goes into a comparison

Let \(A_i\) contain \(n_i\ge2\) alternatives feasible in context \(i\). There are \(m_i=n_i(n_i-1)/2\) unordered pairs. Hold fixed the baseline conditions in the decision's `context`. Some decisions compare the availability of later actions. Others describe outcomes under a stated continuation, such as completing a particular route. An outcome that *can* become available and an outcome that *must* follow have different meanings. The observation label gives the comparison its scope.

Use seven dimensions \(d\) and three horizons \(h\). For alternative \(a\), \(S_{iadh}\) is the set of distinct documented outcome labels for that observation. A documented empty set means that no member of the specified set is present. A missing set means that the evidence does not establish its contents. A relationship could be recorded as a discrete ally/hostile distinction, for example. It does not imply a numerical measure of affection.

For two known sets \(A,B\), calculate Jaccard distance

\[
J(A,B)=
\begin{cases}
0 & \text{if }A=B=\varnothing,\\
|A\triangle B|/|A\cup B| & \text{otherwise.}
\end{cases}
\]

A shared named outcome gives distance 0. Disjoint sets give 1. Two sets with one shared label and one unique label each give \(2/3\). Tokens are categorical. A distance of 1 between two location names and a distance of 1 between two character fates say that those codings are disjoint. They do not measure equal emotional or ethical significance. Splitting one label into several can change Jaccard distance. Use a single granularity within each cell and compare recodings during replication.

Each cell covers **one named question**. Two actions that lead to the same building can follow different quests and change faction allegiance. A match for the named destination is compatible with those changes. Some missing cells have no fully specified probe in this release. Their bounds cover any future bounded coding at that slot. Before confirmatory comparison, preregister a probe vocabulary and common checkpoint rules for both games. Changing an already observed probe changes the estimand and can move a result outside the earlier interval.

## Missing observations and score bounds

Let \(K_{idh}\) be the subset of alternative pairs with two known sets for a cell. Compute

\[
L_{idh}=\frac{\sum_{(a,b)\in K_{idh}}J(S_{iadh},S_{ibdh})}{m_i},
\quad U_{idh}=L_{idh}+\frac{m_i-|K_{idh}|}{m_i}.
\]

With three alternatives, two conflicting known sets and one missing set, one of three distances is known. The cell runs from \(1/3\) to \(1\). With two documented empty sets the interval is \([0,0]\). With an unregistered cell the interval is \([0,1]\). These are conservative outer bounds. Shared missing alternatives can constrain two or more unknown distances jointly, so the extreme totals need not be simultaneously attainable. Known labels, context assumptions and source accuracy are taken as given.

Choose nonnegative dimension weights \(w_d\) and horizon weights \(v_h\), each normalized to sum to one. The two endpoints for decision \(i\) are

\[
[L_i,U_i]=
\left[\sum_{d,h} w_d v_h L_{idh},\,\sum_{d,h}w_d v_h U_{idh}\right].
\]

Weighted observation coverage is \(C_i=1-(U_i-L_i)\). It equals the weighted mass of pairs with observed values. Give the lower endpoint, upper endpoint and coverage together. Comparing lower endpoints alone compares documented divergence, which depends on coverage. Width measures missing observations under this coding. A second coder or a direct replay could also challenge a value counted as known.

## Weights, time and persistence

| Weight profile | Route | Ending | World | Character | Opportunity | Relationship | Identity |
|---|---:|---:|---:|---:|---:|---:|---:|
| Equal | 1/7 | 1/7 | 1/7 | 1/7 | 1/7 | 1/7 | 1/7 |
| Earlier project proposal | .20 | .20 | .15 | .15 | .10 | .10 | .10 |
| Endings | .10 | .50 | .10 | .12 | .08 | .05 | .05 |
| Expression | .07 | .04 | .05 | .14 | .10 | .25 | .35 |

| Horizon profile | Now | Later | End |
|---|---:|---:|---:|
| Balanced | 1/3 | 1/3 | 1/3 |
| Immediate | .70 | .20 | .10 |
| Lasting | .10 | .30 | .60 |

The earlier proposed composite supplied the second row. Here the weights are explicit value judgments. The twelve profile combinations test the effect of privileging identity, endings or timing. Repeated evidence at distinct horizons gives persistent effects more weight. A late observation can establish a delayed effect. An absent earlier observation leaves onset unknown. The qualitative label `later` can refer to a different interval in each decision. Measuring time to consequence in hours would require comparable play traces.

The three axes of expression, relationships and character fate sometimes describe consequences of the same event. Scores are additive analytical summaries. The dimensions do not represent statistically independent effects. Injury to a companion and loss of that companion's quest can affect several dimensions. Reporting dimension profiles shows where this matters.

## From individual choices to sample comparisons

Default sample bounds average the endpoints over **decisions**, giving each opportunity equal weight. This avoids giving a four-alternative opportunity six times the influence of a two-alternative opportunity solely because it admits six pairings. A separate pair-weighted mean does exactly that as a granularity check. Other checks compare marginal medians, restrict the sample to cross-checked rows, and omit each decision in turn. Splitting one game interaction into several coded decisions can still change any sample summary. Inspect the decision IDs and conditional contexts.

For threshold \(\tau\), the lower and upper fractions of the \(N\) sampled decisions with consequentiality at least \(\tau\) are

\[
\left[N^{-1}\sum_i \mathbf{1}(L_i\ge\tau),\quad N^{-1}\sum_i \mathbf{1}(U_i\ge\tau)\right].
\]

The middle count contains decisions whose intervals straddle the threshold. This gives a range for a **specified structural criterion**. Calling it the fraction of all meaningful choices would require an agreed meaning criterion and a defensible decision sampling frame. At a threshold of zero every nonnegative score qualifies, hence the release uses positive thresholds.

For a signed contrast between sample means the outer interval is \([L_{CP}-U_{FO},\,U_{CP}-L_{FO}]\). Its sign is identified by these bounds only if it excludes zero. The procedure makes no inference about the prevalence of consequential choices in either complete game. Neither gameplay frequencies nor sampling probabilities enter the calculation.

## Related quantities

- **Route reconvergence.** Among alternative pairs with a documented route difference now *and* a known later route, count how many become equal at that later observation. Publish the paired denominator, the number missing follow-up and the decision IDs. Alternatives can reach the same quest with different allies or options.
- **Atlas optionality.** Expand the directed graph into reachable \((\text{location},\text{flag state})\) configurations. For each enabled outgoing transition, find the set of reachable declared terminal locations. Compare these endpoint sets with Jaccard distance. This is reachability in the authored subgraph. No path probability is assigned.
- **Bottlenecks.** Remove a location and all its flag configurations. An endpoint lost from the start then requires that location along every modeled path to that endpoint. A location required for every reachable endpoint is a common bottleneck. Start and terminal locations are excluded from the test.
- **Visibility.** Explicit, implicit and hidden refer to how the opportunity is presented or discoverable under the register's rules. They are categorical annotations. Weighting them by playing frequency or discovery rates would require a player sample.

## A possible perception study

For one decision, choose one concrete event with a matched reference branch, such as whether the next required mission differs. Before revealing the outcome, ask a participant for a probability \(p\) that it will differ. Establish the corresponding verified binary contrast \(y\in\{0,1\}\) under the same baseline and policy. The signed difference \(p-y\) measures over- or underprediction for that event. A Brier score \((p-y)^2\) measures predictive accuracy without direction. An unresolved comparison should remain excluded or interval-valued.

Ask separately whether the choice expressed the participant's intentions and whether they felt able to shape events. Randomize vignette order, record game familiarity and assess repeated responses at participant level. Preregister the questions, comparisons, exclusions and plan for uncertainty. A systematic mismatch in a matched study could support a claim about misperceived structural influence. Expressive satisfaction, interface cues and prior knowledge are plausible competing explanations for an undifferentiated agency rating. This release has no participant observations. Local reflection in the essay supplies no study dataset.

The [proposed player-study protocol](player-study.md) gives the measurement steps and a prospective scorer.

## Methodological references

Kosub, S. (2019). A note on the triangle inequality for the Jaccard distance. *Pattern Recognition Letters, 120*, 36–38. https://doi.org/10.1016/j.patrec.2018.12.007

Manski, C. F. (2005). Partial identification with missing data: Concepts and findings. *International Journal of Approximate Reasoning, 39*(2–3), 151–165. https://doi.org/10.1016/j.ijar.2004.10.006

The project operationalizes these ideas for a small observational game corpus. It claims neither validation as a psychometric instrument nor priority as a measure of game agency. A worked example using the release data appears in [Sample analysis](analysis.md) and [the first notebook](../notebooks/01_decision_evidence.ipynb).
